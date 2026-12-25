/* © 2026 Alkarim Aprillyanto. Seluruh hak dilindungi. */
/* AI NOTES L3.7: pengaman & alarm. Dimuat PALING AKHIR.
   OWNER: kotak merah + tombol 🚨 (laporan error semua pengguna, tabel error_log).
   PELANGGAN: lapisan yang error 2x dimatikan sementara sampai versi baru; rute tetap digambar.
   Laporan TIDAK berisi lokasi, email, atau nama. */
(()=>{
const T=(i,e)=>typeof LG!='undefined'&&LG=='en'?e:i;
const P=()=>window.NVERR||{},isOwn=()=>!!P().own?.(),sb=()=>P().sb?.();
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const ver=self.APP_VERSION||'?';
let off=get('nv_off',{});if(off.v!==ver)off={v:ver,n:{}};
const seen=new Set();

function box(id,css){let b=document.getElementById(id);if(!b){b=document.createElement('div');b.id=id;b.style.cssText='position:fixed;z-index:2147483000;border-radius:10px;padding:10px;color:#fff;font:12px/16px monospace;'+css;document.body.append(b)}return b}
function layar(msg){
 if(isOwn()){const b=box('jg','left:8px;right:8px;bottom:90px;background:#7f1d1d;max-height:40vh;overflow:auto;user-select:text');b.onclick=()=>b.remove();const d=document.createElement('div');d.textContent='🚨 '+msg;b.append(d);return}
 const b=box('jgu','left:8px;right:8px;bottom:90px;background:#1e3a8a');b.textContent=T('Ada gangguan kecil di peta. Bagian yang bermasalah dimatikan sementara bila perlu. Rute hanya perkiraan.','A small map problem occurred. The affected part is switched off temporarily if needed. Routes are estimates only.');setTimeout(()=>b.remove(),7000)}

async function kirim(){const c=sb();let q=get('nv_errq',[]);if(!c||!q.length)return;
 try{const{data}=await c.auth.getSession();if(!data.session)return;const{error}=await c.from('error_log').insert(q);if(!error)put('nv_errq',[])}catch(e){}}
function lapor(langkah,pesan){const k=langkah+pesan;if(seen.has(k)||seen.size>=10)return;seen.add(k);
 const q=get('nv_errq',[]);q.push({versi:ver,langkah:String(langkah).slice(0,39),pesan:String(pesan).slice(0,300),perangkat:navigator.userAgent.slice(0,160)});put('nv_errq',q.slice(-10));
 setTimeout(()=>{layar(langkah+': '+pesan);kirim()},isOwn()?0:4000)}
window.nvLapor=lapor;
const gagal=n=>{off.n[n]=(off.n[n]||0)+1;put('nv_off',off)};

/* aplikasi mati di tengah menggambar pada pemakaian sebelumnya */
let last='';try{last=localStorage.getItem('nv_step')||'';localStorage.removeItem('nv_step')}catch(e){}
if(last){gagal(last);lapor(last,'aplikasi berhenti di langkah ini')}

/* cadangan bila gambar rute utama error: garis sederhana antar titik */
function garis(){const g=document.getElementById('ov');if(!g||!MV)return;let q=null;
 const p=etaCalc().pts.map(a=>{q=q===null?a.lo:unw(a.lo,q);return mx(q).toFixed(2)+','+my(a.la).toFixed(2)});
 g.innerHTML='<polyline points="'+p.join(' ')+'" fill="none" stroke="#378ADD" stroke-width="2" stroke-dasharray="6 4" vector-effect="non-scaling-stroke"/>'}

const empty=()=>'',none=()=>{};
const F={ovl:()=>{try{garis()}catch(e){}},fdMarks:empty,selatOvl:empty,wxOvl:empty,p8Ovl:empty,znOvl:empty,p8Ruler:empty,
 selatLine:a=>a[2](a[1],'#378ADD','6 4',2),kdRoute:a=>a[0],
 dtl:none,p8Static:none,p8Scale:none,lxDraw:none,wzDraw:none,bdDraw:none,iwDraw:none,inDraw:none,kdDraw:none};
let cur='';
const mark=n=>{try{n?localStorage.setItem('nv_step',n):localStorage.removeItem('nv_step')}catch(e){}};
for(const n in F){const f=window[n];if(typeof f!='function')continue;
 window[n]=function(...a){
  if(n!='ovl'&&!isOwn()&&off.n[n]>=2)return F[n](a);
  const prev=cur;cur=n;mark(n);
  try{return f.apply(this,a)}catch(e){console.warn(n,e.message);gagal(n);lapor(n,e.message);return F[n](a)}
  finally{cur=prev;mark(prev)}}}
/* label dirapikan langsung setelah peta digambar (tanpa kedip nama dobel) */
if(typeof mvApplyNow=='function'){const f=window.mvApplyNow;window.mvApplyNow=function(){f();try{const s=document.getElementById('mp');if(s)dedup6(s)}catch(e){}}}
addEventListener('error',e=>{if(e.message&&e.filename&&e.filename.startsWith(location.origin))lapor(e.filename.split('/').pop()||'halaman',e.message+' :'+e.lineno)});
addEventListener('unhandledrejection',e=>{const m=e.reason&&e.reason.message;if(m&&!/fetch|network|abort|timeout/i.test(m))lapor('proses',m)});

/* alarm owner */
async function alarm(){kirim();const c=sb();let b=document.getElementById('jga');if(!isOwn()||!c){b?.remove();return}
 const{data,error}=await c.from('error_log').select('*').order('waktu',{ascending:false}).limit(30);
 if(error&&/fetch|network|abort|timeout|load failed/i.test(error.message)){b?.remove();return}
 if(!error&&!data.length){b?.remove();return}
 b=box('jga','right:8px;top:calc(70px + env(safe-area-inset-top,0px));background:#b91c1c;font-weight:700;cursor:pointer');
 b.textContent=error?T('⚠️ Alarm belum aktif','⚠️ Alarm not set up'):'🚨 '+data.length+(data.length==30?'+':'')+' error';
 b.onclick=()=>{const w=box('jgl','inset:60px 8px 90px;background:#111827;overflow:auto;user-select:text');w.textContent='';
  const btn=(t,f)=>{const x=document.createElement('button');x.textContent=t;x.style.cssText='margin:0 8px 8px 0;padding:8px 12px';x.onclick=f;w.append(x)};
  btn(T('Tutup','Close'),()=>w.remove());
  if(!error)btn(T('Tandai selesai (hapus)','Mark resolved (delete)'),async()=>{await c.from('error_log').delete().lte('id',Math.max(...data.map(r=>r.id)));w.remove();alarm()});
  for(const r of error?[{pesan:T('Tabel alarm belum bisa dibaca: ','The alarm table cannot be read: ')+error.message}]:data){const d=document.createElement('div');d.style.cssText='border-top:1px solid #374151;padding:6px 0';d.textContent=(r.waktu?new Date(r.waktu).toLocaleString()+' · L'+r.versi+' · '+r.langkah+': ':'')+r.pesan;w.append(d)}}}
const jalan=()=>alarm().catch(()=>{});setTimeout(jalan,6000);setInterval(jalan,60000);
})();
