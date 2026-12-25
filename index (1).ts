// Supabase Edge Function: scan-koordinat
import { createClient } from "npm:@supabase/supabase-js@2";

const FITUR = "scan_ai"; // baris di tabel pro_features
const MODEL = ["gemini-2.5-flash-lite", "gemini-3.5-flash-lite"]; // kedua = cadangan bila yang pertama 404
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const jawab = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const gagal = (status: number, error: string, extra = {}) => jawab(status, { error, ...extra });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return gagal(405, "Metode salah.");
  try {
    const auth = req.headers.get("Authorization") ?? "";
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: auth } },
      auth: { persistSession: false },
    });
    const { data: u } = await sb.auth.getUser(auth.replace(/^Bearer\s+/i, ""));
    if (!u?.user) return gagal(401, "Silakan login dulu untuk memakai scan AI.");

    const { image, mode, device } = await req.json();
    if (typeof image !== "string" || image.length < 100 || image.length > 6_000_000)
      return gagal(400, "Foto tidak valid atau terlalu besar.");

    // ---- limit (aturan sama dengan aplikasi) ----
    const [own, prof, subs, cfg, fit, blok] = await Promise.all([
      sb.rpc("is_owner"),
      sb.from("profiles").select("status,is_pro,is_free_granted,pro_until,device_id,device_id_2").eq("id", u.user.id).single(),
      sb.from("user_subscriptions").select("expires_at").eq("user_id", u.user.id).eq("status", "active")
        .gt("expires_at", new Date().toISOString()).limit(1),
      sb.from("app_config").select("is_pro_system_active").eq("id", 1).single(),
      sb.from("pro_features").select("is_locked").eq("feature_key", FITUR).maybeSingle(),
      sb.rpc("my_access"),
    ]);
    const p = prof.data;
    if (own.data !== true && (p?.status === "blocked" || p?.status === "rejected"))
      return gagal(403, "Akun kamu tidak aktif.");
    const pro = own.data === true || !!subs.data?.length ||
      (p?.status === "approved" && (!!p.is_pro || !!p.is_free_granted || Date.parse(p.pro_until ?? "") > Date.now()));
    if (blok.error) console.log("my_access:", blok.error.message);
    if (!pro && (cfg.error || fit.error)) return gagal(500, "Gagal memeriksa limit. Coba lagi.");
    if (!pro && !fit.data) return gagal(500, "Fitur scan AI belum diatur admin (baris scan_ai).");
    const dibatasi = !pro && cfg.data?.is_pro_system_active !== false && fit.data?.is_locked === true;
    const pakai = () => sb.rpc("use_feature", { p_key: FITUR, p_device: device });
    const habis = (until?: string) =>
      gagal(429, "Limit gratis habis." + (until ? " Coba lagi setelah waktu tunggu, atau upgrade ke PRO." : " Upgrade ke PRO."), { until });

    // limit dihitung per HP: hanya HP yang terdaftar di akun ini, supaya kode HP tidak bisa dikarang
    if (dibatasi && (typeof device !== "string" || (device !== p?.device_id && device !== p?.device_id_2)))
      return gagal(403, "HP ini belum terdaftar di akun kamu. Buka ulang aplikasi lalu login.");

    let sudahDipotong = false;
    if (dibatasi) {
      const st = await sb.rpc("use_feature", { p_key: null, p_device: device }); // hanya cek
      if (st.error) return gagal(500, "Gagal memeriksa limit. Coba lagi.");
      if (st.data?.until && Date.parse(st.data.until) > Date.now()) return habis(st.data.until);
      if (typeof st.data?.sisa === "number" && st.data.sisa <= 0) {
        // biarkan aturan lama yang memutuskan (mulai cooldown atau reset)
        const r = await pakai();
        if (r.error || !r.data?.ok) return habis(r.data?.until);
        sudahDipotong = true;
      }
    }

    // ---- Gemini ----
    const key = Deno.env.get("GEMINI_API_KEY");
    if (!key) return gagal(500, "Secret GEMINI_API_KEY belum diisi di Supabase.");
    const prompt = "Baca koordinat (tulisan tangan, cetak, atau layar GPS) di foto ini. " +
      (mode === "gps" ? "Ambil HANYA SATU posisi GPS. " : "Ambil SEMUA posisi sesuai urutan baris di logbook. ") +
      "Format derajat dan menit desimal. lat_dir: U (utara) atau S. lon_dir: T (timur) atau B (barat). " +
      "jam: waktu di baris itu, ubah ke HH:MM (0100 = 01:00), kosongkan bila tidak ada. " +
      "tanggal: tanggal yang TERTULIS di baris itu, format DD/MM/YYYY (231226 = 23/12/2026); kosongkan bila sel tanggalnya kosong. " +
      "Menit seperti 56'5 atau 56,5 berarti 56.5 menit. Tulis angka apa adanya, jangan memperbaiki atau mengarang. " +
      "Bila tidak ada koordinat, jawab [].";
    const skema = {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          no: { type: "INTEGER" }, lat_deg: { type: "INTEGER" }, lat_min: { type: "NUMBER" }, lat_dir: { type: "STRING" },
          lon_deg: { type: "INTEGER" }, lon_min: { type: "NUMBER" }, lon_dir: { type: "STRING" }, jam: { type: "STRING" }, tanggal: { type: "STRING" },
        },
        required: ["no", "lat_deg", "lat_min", "lat_dir", "lon_deg", "lon_min", "lon_dir"],
      },
    };
    let res: Response | null = null;
    for (const m of MODEL) {
      res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: "image/jpeg", data: image } }] }],
          generationConfig: { responseMimeType: "application/json", responseSchema: skema },
        }),
        signal: AbortSignal.timeout(45000),
      });
      if (res.status !== 404) break;
    }
    if (!res!.ok) {
      console.log("gemini", res!.status, await res!.text());
      return gagal(502, res!.status === 429 ? "Kuota AI sedang penuh. Coba lagi nanti." : `AI gagal (kode ${res!.status}).`);
    }
    const g = await res!.json();
    let hasil;
    try {
      hasil = JSON.parse(g.candidates[0].content.parts.map((x: { text?: string }) => x.text ?? "").join(""));
    } catch {
      return gagal(502, "Jawaban AI tidak bisa dibaca. Coba foto ulang.");
    }
    if (!Array.isArray(hasil) || !hasil.length)
      return gagal(422, "Koordinat tidak terbaca. Foto lebih dekat dan terang.");
    if (mode === "gps") hasil = hasil.slice(0, 1);

    // ---- potong limit hanya setelah berhasil ----
    if (dibatasi && !sudahDipotong) {
      const r = await pakai();
      if (r.error) return gagal(500, "Gagal mencatat limit. Coba lagi.");
      if (!r.data?.ok) return habis(r.data?.until);
    }
    return jawab(200, { hasil });
  } catch (e) {
    console.log(e);
    return gagal(500, (e as Error)?.name === "TimeoutError" ? "AI terlalu lama menjawab. Coba lagi." : "Terjadi kesalahan di server.");
  }
});
