/* © 2026 Alkarim Aprillyanto. Seluruh hak dilindungi. Dilarang menyalin atau menjual ulang tanpa izin tertulis. */
/* ===== LAPISAN TAMBAHAN (L1.8, dipangkas di L2.0) =====
   AI NOTES: L2.0 MENGHAPUS fitur 'dw' (angka kedalaman GEBCO + label kontur) dan 'dk' (kedalaman saat diklik) karena berat. Jangan dipulihkan tanpa perintah pemilik.
   Tersisa: ct = suhu negara (Celsius) dari Open-Meteo, 1 permintaan per 100 negara, disimpan di S.set.ct, ditempel ke teks label negara lewat ctTxt() (dipakai peta.js),
   diperbarui bersama tombol cuaca (cuaca.js memanggil ctLoad()). Kedalaman 200/1000/3000 m yang tetap ada = lapisan 'bt' di lapis.js (data lokal). */
/* ---- suhu negara ---- */
const ctTxt=n=>{const c=S.set.ct;return(p8Ly().ct&&c&&c.m&&c.m[n]!=null)?' '+c.m[n]+'°C':''};
const ctKey=p=>'@'+p.la.toFixed(1)+','+p.lo.toFixed(1);
function ctPts(){try{const E=etaCalc();return E.legs.length?[E.pts[0],E.pts[E.pts.length-1]].map(p=>({n:ctKey(p),la:p.la,lo:p.lo})):[]}catch(e){return[]}}
async function ctLoad(){if(window.CTB)return;if(navigator.onLine===false)return;const C=p8Cl().filter(c=>c.n).concat(ctPts());window.CTB=1;const m={};
try{for(let i=0;i<C.length;i+=100){const A=C.slice(i,i+100),c=new AbortController();setTimeout(()=>c.abort(),15000);const r=await fetch('https://api.open-meteo.com/v1/forecast?latitude='+A.map(q=>q.la.toFixed(1))+'&longitude='+A.map(q=>q.lo.toFixed(1))+'&current=temperature_2m',{signal:c.signal}),j=await r.json(),L=Array.isArray(j)?j:[j];
L.forEach((x,k)=>{if(x&&x.current&&x.current.temperature_2m!=null)m[A[k].n]=Math.round(x.current.temperature_2m)})}
if(Object.keys(m).length){S.set.ct={t:Date.now(),m};persist();if(typeof mvApply=='function'&&MV)mvApply()}}catch(e){}
window.CTB=0}
