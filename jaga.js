/* © 2026 Alkarim Aprillyanto. Seluruh hak dilindungi. */
/* AI NOTES L3.6.4: pengaman gambar peta. Dimuat PALING AKHIR. Satu lapisan error tidak boleh menghentikan rute;
   error dan langkah yang macet ditampilkan di layar. */
(()=>{
const T=(i,e)=>typeof LG!='undefined'&&LG=='en'?e:i,seen=new Set();
function show(msg){if(seen.has(msg))return;seen.add(msg);let b=document.getElementById('jg');
 if(!b){b=document.createElement('div');b.id='jg';b.style.cssText='position:fixed;left:8px;right:8px;bottom:90px;z-index:2147483000;background:#7f1d1d;color:#fff;border-radius:10px;padding:10px;font:12px/16px monospace;max-height:40vh;overflow:auto;user-select:text';
  b.onclick=()=>{b.remove();seen.clear()};b.textContent=T('Ada error di peta. Screenshot kotak ini (ketuk untuk menutup).','Map error. Screenshot this box (tap to close).');document.body.append(b)}
 const d=document.createElement('div');d.textContent=msg;b.append(d)}
const mem=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch(e){return null}};
const last=mem('nv_step');mem('nv_step','');
if(last)setTimeout(()=>show(T('Sebelumnya aplikasi berhenti saat: ','Last time the app stopped during: ')+last),1500);
let cur='';
const empty=()=>'',none=()=>{};
const F={ovl:none,fdMarks:empty,selatOvl:empty,wxOvl:empty,p8Ovl:empty,znOvl:empty,p8Ruler:empty,
 selatLine:a=>a[2](a[1],'#378ADD','6 4',2),kdRoute:a=>a[0],
 dtl:none,p8Static:none,p8Scale:none,lxDraw:none,wzDraw:none,bdDraw:none,iwDraw:none,inDraw:none,kdDraw:none};
for(const n in F){const f=window[n];if(typeof f!='function')continue;
 window[n]=function(...a){const prev=cur;cur=n;mem('nv_step',n);
  try{return f.apply(this,a)}catch(e){console.warn(n,e.message);show(n+': '+e.message+' '+String(e.stack||'').split('\n')[1]);return F[n](a)}
  finally{cur=prev;mem('nv_step',prev)}}}
addEventListener('error',e=>{if(e.message&&e.filename)show(e.message+' @ '+e.filename.split('/').pop()+':'+e.lineno)});
})();
