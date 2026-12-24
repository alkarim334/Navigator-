/* © 2026 Alkarim Aprillyanto. Sinkron data 'cks_nav_v1' ke tabel navigator_data. Tanpa internet tetap tersimpan di browser. */
(()=>{const K='cks_nav_v1',LS=localStorage;let ctx,busy,tm;
const st=s=>document.body.dataset.cloud=s,J=s=>{try{return JSON.parse(s)}catch{return null}};
async function run(){if(!ctx||busy)return;if(!navigator.onLine)return st('off');busy=1;
try{const{sb,uid}=ctx;let m=J(LS.nv_sync)||{};const raw=LS[K],d=J(raw);
 if(m.uid&&m.uid!==uid){ /* ganti akun di HP yang sama: data tidak boleh tercampur */
  if(raw)LS['nv_data_'+m.uid]=raw;const old=LS['nv_data_'+uid];old?LS[K]=old:LS.removeItem(K);LS.nv_sync=JSON.stringify({uid});return location.reload()}
 const{data:r,error}=await sb.from('navigator_data').select('data,updated_at').eq('user_id',uid).maybeSingle();if(error)throw error;
 const dirty=d&&d.ts!==m.ts;
 if(r&&r.updated_at!==m.at){const bentrok=d&&d.ts&&(!m.at||dirty);
  if(!bentrok||!confirm('Data di HP ini beda dengan data online.\nOK = unggah data HP ini\nBatal = pakai data online')){
   if(raw)LS.nv_backup=raw;LS[K]=JSON.stringify(r.data);LS.nv_sync=JSON.stringify({uid,at:r.updated_at,ts:r.data.ts});return location.reload()}}
 else if(r&&!dirty){LS.nv_sync=JSON.stringify(m);return st('ok')}
 if(!d){LS.nv_sync=JSON.stringify({uid});return st('ok')}
 st('wait');const up=J(raw);if(up.set){delete up.set.nwc;delete up.set.ct} /* cache berita & suhu tidak perlu disimpan */
 const w=await sb.from('navigator_data').upsert({user_id:uid,data:up,updated_at:new Date().toISOString()}).select('updated_at').single();if(w.error)throw w.error;
 LS.nv_sync=JSON.stringify({uid,at:w.data.updated_at,ts:d.ts});st('ok')}
catch(e){st('err');console.warn('sinkron',e.message)}finally{busy=0}}
const info=()=>{const m=J(LS.nv_sync)||{},c=document.body.dataset.cloud;return c==='off'?'📴 Offline, data aman di HP':c==='err'?'⚠️ Gagal simpan online':c==='wait'?'⏳ Menunggu dikirim':m.at?'☁️ Tersimpan online '+new Date(m.at).toLocaleString('id-ID'):'Belum ada data online'};
const show=()=>{const e=document.getElementById('nvinfo');if(e)e.textContent=info()};new MutationObserver(show).observe(document.body,{attributes:true,attributeFilter:['data-cloud']});
const more=window.pMore;window.pMore=()=>more()+(ctx?`<div style="margin-top:14px;padding:16px;border:1px solid #38bdf855;border-radius:16px"><b>☁️ AKUN &amp; SINKRON</b><p>Masuk sebagai <b>${String(ctx.email).replace(/[<>&]/g,'')}</b></p><p id="nvinfo">${info()}</p><div class="grid grid-cols-2 gap-3"><button class="bt" onclick="nvSave()">☁️ Simpan sekarang</button><button class="bt d" onclick="nvLoad()">⬇ Muat dari online</button></div><button class="bt d" style="margin-top:10px" onclick="nvOut()">🚪 Keluar (data HP tetap)</button><p style="font-size:12px;opacity:.7">Otomatis tersimpan setelah ada perubahan. Tanpa internet, data aman di browser dan dikirim saat internet kembali.</p></div>`:'');
window.nvSave=async()=>{await run();show();alert(info())};
window.nvLoad=async()=>{if(!ctx||!navigator.onLine)return alert('Tidak ada internet');if(!confirm('Ganti data di HP ini dengan data online?'))return;
 const{data:r,error}=await ctx.sb.from('navigator_data').select('data,updated_at').eq('user_id',ctx.uid).maybeSingle();if(error||!r)return alert('Data online belum ada / gagal dimuat');
 LS.nv_backup=LS[K]||'';LS[K]=JSON.stringify(r.data);LS.nv_sync=JSON.stringify({uid:ctx.uid,at:r.updated_at,ts:r.data.ts});location.reload()};
window.nvSync=(sb,uid,email)=>{ctx=sb&&{sb,uid,email};if(ctx)run()};
window.cloudQueue=()=>{st(navigator.onLine?'wait':'off');clearTimeout(tm);tm=setTimeout(run,1500)};
addEventListener('online',run);addEventListener('offline',()=>st('off'));})();
