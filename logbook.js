/* © 2026 Alkarim Aprillyanto. Seluruh hak dilindungi. */
/* AI NOTES L3.8: scan/ketik logbook -> Catatan posisi (S.nl) -> speed rata-rata -> ETA.
   Jarak mengikuti alur laut (seaExpand). Speed HANYA dihitung bila tiap baris ada tanggal DAN jam. */
(()=>{
const T=(i,e)=>LG=='en'?e:i,M={};
function jarak(a,b){const k=[a.la,a.lo,b.la,b.lo,S.set.rsea].join();if(M[k]==null){let d=0;try{const p=seaExpand([{la:a.la,lo:a.lo},{la:b.la,lo:b.lo}]);for(let i=1;i<p.length;i++)d+=legInfo(p[i-1],p[i],'rhumb').d}catch(e){d=0}M[k]=d||gcDist(a,b)}return M[k]}
/* selang di bawah 3 kn (labuh/drifting) atau di atas 25 kn (salah data) tidak dihitung */
window.logStats=function(){const a=[...S.nl].sort((x,y)=>x.ts-y.ts),rows=[];for(let i=1;i<a.length;i++){const d=jarak(a[i-1],a[i]),h=(a[i].ts-a[i-1].ts)/36e5,v=h>0.5?d/h:null;rows.push({a:a[i-1],b:a[i],d,h,v:v>=3&&v<=25?v:null})}
 let v=rows.filter(r=>r.v!=null);if(+(S.set.lgn??3))v=v.slice(-3);return{rows,n:v.length,avg:v.length?sum(v,r=>r.d)/sum(v,r=>r.h):0}};

const zona=()=>{const s=document.getElementById('lbz');if(s)return +s.value;try{return zoneEff(shPos())}catch(e){return 0}};
function waktu(l){const d=l.match(/\b(\d{1,2})[\/-](\d{1,2})(?:[\/-](\d{4}|\d\d))?\b/),t=l.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);if(!d||!t)return null;
 const now=new Date();let y=d[3]?(+d[3]<100?2000+ +d[3]:+d[3]):now.getUTCFullYear();let x=Date.UTC(y,d[2]-1,+d[1]);
 if(new Date(x).getUTCDate()!=+d[1]||+d[2]>12)return null;if(!d[3]&&x>now.getTime()+2*864e5)x=Date.UTC(y-1,d[2]-1,+d[1]);return x+(+t[1]*60+ +t[2])*6e4-zona()*36e5}
const baris=()=>document.getElementById('sct').value.split('\n').filter(x=>x.trim());

const asli=window.scCheck;
window.scCheck=function(){const r=asli(),L=baris(),P=[];L.forEach((l,i)=>{const p=scParse(l);if(p)P.push({...p,ts:waktu(l),i})});
 let w=r.w.filter(x=>!/loncat|belok/.test(x)),d=0,h=0,kurang=P.some(p=>p.ts==null);
 if(!kurang)for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],j=(b.ts-a.ts)/36e5,s=jarak(a,b),n=T('Baris ','Line ')+(b.i+1)+': ';
  if(j<=0){w.push(n+T('waktunya tidak sesudah baris sebelumnya','time is not after the previous line'));kurang=true;continue}
  const v=s/j;if(v>25)w.push(n+Math.round(v)+' kn, '+T('cek posisi/waktu','check position/time'));else if(v<3)w.push(n+T('di bawah 3 kn (labuh/drifting), tidak dihitung','below 3 kn (anchored/drifting), not counted'));else{d+=s;h+=j}}
 if(kurang&&P.length>1)w.push(T('Speed belum dihitung: tiap baris perlu tanggal (hh/bb) dan jam (jj:mm).','No speed yet: each line needs a date (dd/mm) and time (hh:mm).'));
 if(LG=='en')w=w.map(x=>x.replace('Baris ','Line ').replace('jatuh di darat, cek (abaikan kalau pelabuhan sungai)','falls on land, check (ignore for river ports)').replace('tidak terbaca / menit lebih dari 59.9','unreadable / minutes above 59.9'));
 return{P:P.map(p=>({...p,t:p.ts==null?null:p.t})),w,v:!kurang&&h?d/h:0}};

/* isi tanggal & jam ke baris yang belum punya, atas perintah pengguna */
function isi(){const s=document.getElementById('lbs').value,n=+document.getElementById('lbi').value,msg=document.getElementById('lbm');const m=s.match(/^(\d{4})-(\d\d)-(\d\d)T(\d\d:\d\d)/);
 if(!m||!(n>0)){msg.textContent=T('Isi waktu baris pertama dan selang jamnya.','Fill the first line time and the interval.');return}
 let k=0;const base=Date.UTC(+m[1],m[2]-1,+m[3],...m[4].split(':').map(Number)),t=document.getElementById('sct');
 t.value=t.value.split('\n').map(l=>{if(!l.trim())return l;const x=new Date(base+n*36e5*k++),p=v=>String(v).padStart(2,'0');return waktu(l)!=null?l:l.replace(/\s+\d{1,2}:\d\d\s*$/,'')+'  '+p(x.getUTCDate())+'/'+p(x.getUTCMonth()+1)+'/'+x.getUTCFullYear()+' '+p(x.getUTCHours())+':'+p(x.getUTCMinutes())}).join('\n');
 msg.textContent=T('Sudah diisi. Cocokkan dengan logbook sebelum menyimpan.','Filled in. Compare with the logbook before saving.');scShow()}
function simpan(){scShow();const r=scCheck(),msg=document.getElementById('lbm');
 if(r.P.length<2||r.P.length<baris().length||!(r.v>0)){msg.textContent=T('Belum bisa disimpan: betulkan baris (posisi, tanggal, jam), minimal 2.','Cannot save yet: fix the lines (position, date, time), at least 2.');return}
 if(document.getElementById('lbr').checked)S.nl=[];
 r.P.forEach((p,i)=>{if(!S.nl.some(n=>n.ts==p.ts))S.nl.push({id:'NLG-'+Date.now().toString(36)+i,ts:p.ts,la:p.la,lo:p.lo,ket:'logbook'})});
 S.set.rspm='log';S.set.lgn=+document.getElementById('lbn').value;persist();document.getElementById('scn').remove();go('pk');
 const g=logStats();toast(T('Speed dari logbook ','Logbook speed ')+g.avg.toFixed(1)+' kn'+T(', dipakai di ETA',', now used in ETA'))}

function pasang(){const t=document.getElementById('sct');if(!t)return;const h=document.getElementById('sch');for(const e of[t,h])if(e){e.style.whiteSpace='pre-wrap';e.style.wordBreak='normal'}t.setAttribute('wrap','soft');
 if(h){h.style.overflow='hidden';const x=t.offsetHeight+'px';if(t.offsetHeight&&h.style.height!=x){h.style.height=x;h.style.bottom='auto'}}
 const b=document.querySelector('#scn [onclick="scSpeed()"]');if(!b)return;
 for(const[o,i,e]of[['scSpeed()','🧮 Hitung speed rata-rata','🧮 Calculate average speed'],['scPlot()','🗺️ Plot di peta','🗺️ Plot on map'],['scSave(0)','Tambah ke titik jalur','Add to route points'],['scSave(1)','Jadikan track logbook + speed','Make logbook track + speed']]){const x=document.querySelector('#scn [onclick="'+o+'"]');if(x&&x.textContent!==T(i,e))x.textContent=T(i,e)}
 if(document.getElementById('lbx'))return;const z=zona(),d=document.createElement('div');d.id='lbx';d.style.cssText='margin:8px 0;padding:10px;border:1px solid #2a3f6b;border-radius:10px;color:#fff;font-size:13px';
 const zs=[];for(let i=-12;i<=14;i++)zs.push(`<option value="${i}" ${i==Math.round(z)?'selected':''}>UTC${i<0?i:'+'+i}</option>`);
 d.innerHTML=`<b>📒 ${T('Logbook ke ETA','Logbook to ETA')}</b><div>${T('Format tiap baris: posisi, lalu tanggal dan jam. Contoh: 41 37.9 N, 029 39.0 E 21/12 12:00','Each line: position, then date and time. Example: 41 37.9 N, 029 39.0 E 21/12 12:00')}</div>
<label>${T('Zona waktu logbook','Logbook time zone')}</label><select id="lbz">${zs.join('')}</select>
<label>${T('Baris belum bertanggal? Waktu baris pertama','Lines without dates? First line time')}</label><input type="datetime-local" id="lbs">
<label>${T('Selang antar baris (jam)','Hours between lines')}</label><input type="number" id="lbi" value="24" min="1"><button type="button" class="bt d sm" id="lbf">${T('Isi ke baris','Fill lines')}</button>
<label>${T('Rata-rata dari','Average over')}</label><select id="lbn"><option value="0">${T('semua selang','all intervals')}</option><option value="3">${T('3 selang terakhir','last 3 intervals')}</option></select>
<label><input type="checkbox" id="lbr" style="width:auto"> ${T('Hapus catatan posisi lama (pelayaran baru)','Delete old position log (new voyage)')}</label>
<button type="button" class="bt" id="lbg" style="margin-top:8px">${T('Simpan ke catatan posisi & pakai di ETA','Save to position log & use in ETA')}</button><div id="lbm" style="color:#facc15"></div>`;
 b.before(d);d.querySelector('#lbf').onclick=isi;d.querySelector('#lbg').onclick=simpan;d.querySelector('#lbz').onchange=()=>scShow()}
/* tanggal dari AI: ditulis sekali di logbook, berlaku untuk baris di bawahnya */
const garis=window.scLines;window.scLines=function(H){let tg='';const R=garis(H.map(h=>({...h,jam:String(h.jam||'').trim().replace(/^(\d\d)(\d\d)$/,'$1:$2')})));
 return R.map((x,i)=>{const m=String(H[i].tanggal||'').trim().match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4}|\d\d)$/)||String(H[i].tanggal||'').trim().match(/^(\d\d)(\d\d)(\d\d)$/);
  if(m)tg=m[1].padStart(2,'0')+'/'+m[2].padStart(2,'0')+'/'+(m[3].length<4?'20'+m[3]:m[3]);const d=tg&&x.t?' '+tg:'';return{...x,t:x.t+d,raw:x.raw+d}})};
const alt=window.scSpeed;window.scSpeed=function(){const r=scCheck();if(r.P.length>1&&!(r.v>0)){scShow();return}alt()};
let q;new MutationObserver(()=>{clearTimeout(q);q=setTimeout(()=>{try{pasang()}catch(e){window.nvLapor?.('logbook',e.message)}},200)}).observe(document.documentElement,{childList:true,subtree:true});
})();
