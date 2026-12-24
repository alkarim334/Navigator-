/* © 2026 Alkarim Aprillyanto. Scan koordinat dari foto (OCR). Foto tidak disimpan. */
const SC={conf:[]};
const scRe=/(\d{1,2})\s*[°ºo\s]\s*(\d{1,2}(?:[.,]\d+)?)\s*['’′]?\s*([NSU])[\s,;\/|-]*(\d{1,3})\s*[°ºo\s]\s*(\d{1,2}(?:[.,]\d+)?)\s*['’′]?\s*([EWTB])/i;
function scParse(l){const m=l.match(scRe);if(!m)return null;const am=+m[2].replace(',','.'),om=+m[5].replace(',','.'),la=(+m[1]+am/60)*(/s/i.test(m[3])?-1:1),lo=(+m[4]+om/60)*(/[wb]/i.test(m[6])?-1:1);
 if(am>=60||om>=60||Math.abs(la)>90||Math.abs(lo)>180)return null;const t=l.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);return{la,lo,t:t?+t[1]+t[2]/60:null}}
function scLeg(a,b){const r=Math.PI/180,x=(b.lo-a.lo)*r,p=a.la*r,q=b.la*r;const d=Math.acos(Math.min(1,Math.sin(p)*Math.sin(q)+Math.cos(p)*Math.cos(q)*Math.cos(x)))/r*60;
 const c=(Math.atan2(Math.sin(x)*Math.cos(q),Math.cos(p)*Math.sin(q)-Math.sin(p)*Math.cos(q)*Math.cos(x))/r+360)%360;let h=1;if(a.t!=null&&b.t!=null)h=((b.t-a.t+24)%24)||1;return{d,c,v:d/h,h}}
function scLand(p){try{return landInit().rings.some(r=>{const b=r.b;if(p.lo<b[0]||p.lo>b[1]||p.la<b[2]||p.la>b[3])return false;let c=0;for(let i=0,j=r.lo.length-1;i<r.lo.length;j=i++)if((r.la[i]>p.la)!=(r.la[j]>p.la)&&p.lo<(r.lo[j]-r.lo[i])*(p.la-r.la[i])/(r.la[j]-r.la[i])+r.lo[i])c^=1;return c})}catch(e){return false}}
function scCheck(){const L=document.getElementById('sct').value.split('\n').filter(x=>x.trim()),w=[],P=[];let d=0,h=0,prev=null;
 L.forEach((l,i)=>{const p=scParse(l),n='Baris '+(i+1)+': ';if(!p){w.push(n+'tidak terbaca / menit lebih dari 59.9');return}
  if(SC.conf[i]<70)w.push(n+'OCR ragu ('+Math.round(SC.conf[i])+'%), cek angkanya');
  if(P.length){const g=scLeg(P[P.length-1],p);d+=g.d;h+=g.h;if(g.v>25)w.push(n+'loncat '+Math.round(g.d)+' nm ('+Math.round(g.v)+' kn), cek derajat/menit');
   else if(prev!=null&&g.d>1&&Math.abs((g.c-prev+540)%360-180)>90)w.push(n+'haluan belok tajam, cek lagi');prev=g.c}
  if(scLand(p))w.push(n+'jatuh di darat, cek (abaikan kalau pelabuhan sungai)');P.push(p)});
 return{P,w,v:h?d/h:0}}
/* Perbaikan otomatis hasil OCR: lintang, bujur, jam dicocokkan sendiri-sendiri ke garis median (Theil-Sen). Menyimpang >1,5' atau tidak terbaca = PERKIRAAN.
   Hanya bila minimal 3 nilai DAN setengah baris sudah segaris; selain itu tidak menebak. Asumsi: jalur lurus, satu baris = selang waktu tetap. */
function scVal(l,lon){const re=/(\d{1,3})\s*[°ºo\s]\s*(\d{1,2}[.,]\d+)/g;let m;while((m=re.exec(l))){const d=+m[1],mn=+m[2].replace(',','.');if((m[1].length==3)==lon&&mn<60&&d<=(lon?180:90))return d+mn/60}return null}
function scLine(v,tol){const med=a=>{a.sort((x,y)=>x-y);const h=a.length>>1;return a.length%2?a[h]:(a[h-1]+a[h])/2},k=v.map((y,i)=>[i,y]).filter(p=>p[1]!=null);if(k.length<3)return null;
 const sl=[];k.forEach((p,i)=>k.slice(i+1).forEach(q=>sl.push((q[1]-p[1])/(q[0]-p[0]))));const m=med(sl),c=med(k.map(p=>p[1]-m*p[0])),f=i=>c+m*i,good=k.filter(p=>Math.abs(p[1]-f(p[0]))<=tol).length;
 return good>=3&&good>=v.length/2?f:null}
function scAuto(lines){const la=lines.map(l=>scVal(l,false)),lo=lines.map(l=>scVal(l,true)),all=lines.join(' '),ns=/\.\d+['’′]?\s*S\b/.test(all)?'S':'N',ew=/\.\d+['’′]?\s*[WB]\b/.test(all)?'W':'E',tol=1.5/60;
 const fa=scLine(la,tol),fo=scLine(lo,tol),out=lines.slice(),fix=[];if(!fa||!fo)return{out,fix,fail:true};
 const tm=lines.map(l=>{const m=l.match(/\b([01]?\d|2[0-3])[:.]([0-5]\d)\b(?!['’.\d])/);return m?+m[1]+m[2]/60:null}),ft=scLine(tm,.1);
 const dm=(v,w)=>{const t=Math.round(v*600),d=Math.floor(t/600);return String(d).padStart(w,'0')+'°'+((t-d*600)/10).toFixed(1).padStart(4,'0')+"'"};
 const land=(a,o)=>scLand({la:ns=='S'?-a:a,lo:ew=='W'?-o:o});
 lines.forEach((l,i)=>{let a=la[i],o=lo[i],t=tm[i],ch=0;const k=[0,0,0];
  if(a==null||Math.abs(a-fa(i))>tol){a=fa(i);ch=k[0]=1}
  if(o==null||Math.abs(o-fo(i))>tol){o=fo(i);ch=k[1]=1}
  if(!ch&&land(a,o)&&!land(fa(i),fo(i))){a=fa(i);o=fo(i);ch=k[0]=k[1]=1}
  if(ft&&(t==null||Math.abs(t-ft(i))>.1)){t=(ft(i)+24)%24;ch=k[2]=1}
  if(!ch&&scParse(l))return;const q=t==null?null:Math.round(t*60)%1440;
  out[i]=dm(a,2)+' '+ns+', '+dm(o,3)+' '+ew+(q==null?'':'  '+String(Math.floor(q/60)).padStart(2,'0')+':'+String(q%60).padStart(2,'0'));if(ch)fix.push({i,k,from:l,to:out[i],land:land(a,o)})});
 return{out,fix,fail:false}}
/* Merah = angka diganti mesin (hilang sendiri kalau diubah), kuning = baris belum terbaca. */
function scPaint(){const t=document.getElementById('sct'),h=document.getElementById('sch');if(!t||!h||!h.style)return;let on=0;
 const html=t.value.split('\n').map((l,i)=>{const x=(SC.fix||[]).find(f=>f.i==i&&f.to==l);if(x){on=1;let n=0;return scEsc(l).replace(/\d{1,3}°\d\d\.\d'(?: [NSEW])?|\b\d\d:\d\d\b/g,m=>x.k[m.includes(':')?2:n++]?'<span style="color:#ff5c5c">'+m+'</span>':m)}
  if(SC.ocr&&l.trim()&&!scParse(l)){on=1;return'<span style="color:#facc15">'+scEsc(l)+'</span>'}return scEsc(l)}).join('\n');
 h.innerHTML=on?html+'\n':'';t.style.color=on?'transparent':'#fff';h.scrollTop=t.scrollTop;h.scrollLeft=t.scrollLeft}
const scEsc=t=>t.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function scUndo(){SC.fix=[];document.getElementById('sct').value=SC.raw;SC.conf=SC.rawc;SC.ok=0;scShow()}
function scShow(){setTimeout(scPaint);const r=scCheck(),e=document.getElementById('scw');SC.ok=0;e.innerHTML=(r.w.map(x=>'<div style="color:#facc15">⚠ '+x+'</div>').join(''))+'<div>'+r.P.length+' titik'+(r.v?' · rata-rata '+r.v.toFixed(1)+' kn':'')+'</div>'}
/* OCR: perbaiki salah baca simbol yang pasti, tanpa menebak angka menit/arah. */
const scFix=t=>t.replace(/[€£]/g,'E').replace(/§/g,'8').trim().replace(/(\d[.,]\d+)\s*°+(?=['’′]?\s*[NSEW])/g,'$1').replace(/\b([01]?\d|2[0-3])\.([0-5]\d)$/,'$1:$2');
/* Layar GPS menulis lintang & bujur di dua baris: gabungkan. Hanya bila tepat satu lintang dan satu bujur (desimal menit 3-4 angka). */
function scGpsText(t){const g=(n,h)=>[...t.matchAll(new RegExp('(?<!\\d)(\\d{'+n+'})\\s*[°ºo\\s]\\s*(\\d{2}[.,]\\d{3,4})\\s*[\'’′]?\\s*(['+h+'])(?![A-Za-z])','g'))],a=g(2,'NS'),o=g(3,'EW');
 if(a.length!=1||o.length!=1)return null;const f=m=>m[1]+'°'+m[2].replace(',','.')+"' "+m[3],l=f(a[0])+', '+f(o[0]);return scParse(l)?l:null}
/* Foto diubah dulu ke JPEG maks 1600 px; kalau HP tidak bisa membuka fotonya, beri tahu dengan jelas. */
async function scShrink(f,max=1600){let i,u;try{try{i=await createImageBitmap(f)}catch(e){u=URL.createObjectURL(f);i=new Image();i.src=u;await i.decode()}
  const k=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);const x=c.getContext('2d');x.imageSmoothingQuality='high';x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);
  const j=await new Promise(ok=>c.toBlob(ok,'image/jpeg',.95));if(!j)throw 0;return j}
 catch(e){throw scEn('photo cannot be opened','foto tidak bisa dibuka')+' ['+(f.type||'?')+', '+Math.round(f.size/1024)+' KB, '+(e&&e.name||'?')+']'}finally{if(u)URL.revokeObjectURL(u)}}
/* HEIC/HEIF (Samsung, iPhone) tidak bisa dibuka Chrome: ubah dulu ke JPEG. Dikenali dari isi file, bukan nama. */
async function scHeic(f){const h=String.fromCharCode(...new Uint8Array(await f.slice(4,12).arrayBuffer()));if(!/^ftyp(hei|hev|mif1|msf1)/.test(h))return f;
 if(!window.HeicTo)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/heic-to@1.6.7/dist/iife/heic-to.js';s.onload=ok;s.onerror=()=>{s.remove();no(scEn('HEIC converter not downloaded, check internet','pengubah HEIC tidak terunduh, cek internet'))};document.head.appendChild(s)});
 return HeicTo({blob:f,type:'image/jpeg',quality:.95})}
async function scRead(f){const e=document.getElementById('scw');if(!f)return;e.textContent='Membaca foto…';
 const info=(f.type||'?')+', '+Math.round(f.size/1024)+' KB';
 try{f=new Blob([await f.arrayBuffer()],{type:f.type})}catch(x){e.textContent=scEn('The phone did not let the browser read this file','HP tidak mengizinkan browser membaca file ini')+' ('+x.name+', '+info+').';return}
 try{if(!window.Tesseract)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';s.onload=ok;s.onerror=()=>{s.remove();no()};document.head.appendChild(s)});
  f=await scHeic(f);
  const img=await scShrink(f),w=await Tesseract.createWorker('eng');let r;try{await w.setParameters({tessedit_pageseg_mode:'6'});r=await w.recognize(img);
   /* Foto layar GPS yang belum terbaca lengkap dicoba lagi dengan ukuran lain. */
   const T=d=>d.data.lines.map(l=>scFix(l.text)).join('\n');
   if(/\d{2}[.,]\d{4}/.test(T(r))&&!scGpsText(T(r)))for(const m of [2200,1200,1900]){const q=await w.recognize(await scShrink(f,m));if(scGpsText(T(q))){r=q;break}}}finally{await w.terminate()}
  const G=r.data.lines.some(l=>scParse(scFix(l.text)))?null:scGpsText(r.data.lines.map(l=>scFix(l.text)).join('\n'));
  if(G){SC.conf=[];SC.fix=[];SC.ocr=1;SC.ok=0;document.getElementById('sct').value=G;scShow();e.insertAdjacentHTML('afterbegin','<b style="color:#f87171">'+scEn('Read from a GPS screen. Compare every digit with the photo.','Terbaca dari layar GPS. Cocokkan setiap angka dengan foto.')+'</b>');return}
  /* Baris yang mirip koordinat ikut ditampilkan walau belum lengkap, supaya bisa dikoreksi. */
  const L=r.data.lines.map(l=>({s:scFix(l.text),c:l.confidence})).filter(l=>scRe.test(l.s)||/\d{2}[.,]\d/.test(l.s));
  if(!L.length){e.textContent=scEn('No coordinates read. Retake closer, or type them in.','Koordinat tidak terbaca. Foto ulang lebih dekat, atau ketik manual.');return}
  const t=document.getElementById('sct'),old=t.value.split('\n').map(scParse).filter(Boolean),neu=L.map(l=>scParse(l.s)).filter(Boolean);SC.conf=L.map(l=>l.c);SC.ok=0;SC.raw=L.map(l=>l.s).join('\n');SC.rawc=SC.conf;const A=scAuto(L.map(l=>l.s),SC.conf);SC.conf=SC.conf.map((c,i)=>A.fix.some(x=>x.i==i)?100:c);SC.fix=A.fix;SC.ocr=1;t.value=A.out.join('\n');scShow();
  e.insertAdjacentHTML('afterbegin','<b style="color:#f87171">'+scEn('OCR result, can be WRONG (especially handwriting). Compare every number with the photo.','Hasil OCR bisa SALAH (apalagi tulisan tangan). Cocokkan setiap angka dengan foto.')+'</b>');
  if(A.fix.length)e.insertAdjacentHTML('beforeend','<div style="color:#fb923c;margin-top:8px"><b>'+A.fix.length+scEn(' line(s) replaced by ESTIMATES, not logbook figures:',' baris diganti PERKIRAAN, bukan angka logbook:')+'</b>'+A.fix.map(x=>'<div>'+scEn('Line ','Baris ')+(x.i+1)+': '+scEsc(x.from)+' → '+x.to+(x.land?' ⚠ '+scEn('still on land','masih di darat'):'')+'</div>').join('')+'<button class="bt" onclick="scUndo()">'+scEn('Restore original scan','Kembalikan hasil asli')+'</button></div>');
  if(A.fail)e.insertAdjacentHTML('beforeend','<div style="color:#f87171">'+scEn('Too few reliable points, nothing auto-corrected.','Titik yang bisa dipercaya terlalu sedikit, tidak diperbaiki otomatis.')+'</div>');
  if(old.length==1&&neu.length==1){const d=scLeg(old[0],neu[0]).d;e.insertAdjacentHTML('beforeend','<div style="color:'+(d>2?'#f87171':'#86efac')+'">Cek silang dengan isian sebelumnya: beda '+d.toFixed(1)+' nm'+(d>2?', salah satu kemungkinan salah baca':'')+'</div>')}}
 catch(x){e.textContent=scEn('Scan failed','Scan gagal')+' ('+(x&&x.message||x||scEn('OCR library not downloaded','mesin OCR tidak terunduh'))+'). '+scEn('Or type manually.','Atau ketik manual.')}}
const scEn=(en,id)=>typeof p8en=='function'&&p8en()?en:id;
function scGps(){const e=document.getElementById('scw');navigator.geolocation.getCurrentPosition(p=>{const f=(v,a,b,w)=>{const x=Math.abs(v),d=Math.floor(x);return String(d).padStart(w,'0')+'° '+((x-d)*60).toFixed(3)+"' "+(v<0?b:a)};
 SC.conf=[];document.getElementById('sct').value=f(p.coords.latitude,'N','S',2)+', '+f(p.coords.longitude,'E','W',3);scShow()},()=>e.textContent='GPS gagal. Cek izin lokasi.',{enableHighAccuracy:true,timeout:30000})}
function scSave(track){const r=scCheck();if(!r.P.length)return scShow();
 if((r.w.length||SC.ocr)&&!SC.ok){scShow();SC.ok=1;document.getElementById('scw').insertAdjacentHTML('beforeend','<b>Cek dulu angkanya, tekan sekali lagi kalau sudah benar.</b>');return}
 if(track){if((S.set.ru||[]).length&&!confirm('Garis penggaris yang lama akan diganti. Lanjut?'))return;
  S.set.ru=r.P.map(p=>({la:p.la,lo:p.lo}));if(r.v&&r.v<=25){S.set.rspd=+r.v.toFixed(1);S.set.rspm='manual'}RU.on=0}
 else r.P.forEach((p,i)=>S.wp.push({id:'WPT-'+Date.now().toString(36)+i,n:'Scan '+(i+1),la:p.la,lo:p.lo,st:0}));
 persist();document.getElementById('scn').remove();go('pk');if(track)setTimeout(p8RuOn,300)}
/* Dua tombol terpisah: hitung speed rata-rata, dan plot ke peta (tanpa mengubah speed). */
function scSpeed(){scShow();const r=scCheck(),e=document.getElementById('scw'),say=(c,t)=>e.insertAdjacentHTML('beforeend','<div style="color:'+c+';margin-top:8px"><b>'+t+'</b></div>');
 const L=document.getElementById('sct').value.split('\n').filter(x=>x.trim());
 if(r.P.length<2||r.P.length<L.length||r.P.some(p=>p.t==null))return say('#f87171',scEn('Fix every line first: each needs a position and time (hh:mm), at least 2 lines.','Betulkan dulu semua baris: tiap baris perlu posisi dan jam (jj:mm), minimal 2 baris.'));
 if(!(r.v>0&&r.v<=25))return say('#f87171',scEn('Average is not plausible, check the numbers.','Rata-rata tidak masuk akal, cek angkanya.'));
 S.set.rspd=+r.v.toFixed(1);S.set.rspm='manual';persist();go(tab);say('#86efac',scEn('Average speed ','Speed rata-rata ')+r.v.toFixed(1)+' kn'+scEn(', now used for route ETA.',', sudah dipakai untuk ETA rute.'))}
function scPlot(){const r=scCheck();if(r.P.length<2){scShow();return document.getElementById('scw').insertAdjacentHTML('beforeend','<b>'+scEn('At least 2 points needed.','Minimal 2 titik.')+'</b>')}
 if((r.w.length||SC.ocr)&&!SC.ok){scShow();SC.ok=1;return document.getElementById('scw').insertAdjacentHTML('beforeend','<b>'+scEn('Check the numbers, press again if correct.','Cek dulu angkanya, tekan sekali lagi kalau sudah benar.')+'</b>')}
 if((S.set.ru||[]).length&&!confirm(scEn('Replace the old ruler line?','Garis penggaris yang lama akan diganti. Lanjut?')))return;
 S.set.ru=r.P.map(p=>({la:p.la,lo:p.lo}));RU.on=0;persist();document.getElementById('scn').remove();go('pk');setTimeout(p8RuOn,300)}
function scOpen(){SC.ocr=0;SC.fix=[];SC.ok=0;SC.conf=[];const d=document.createElement('div');d.id='scn';d.style.cssText='position:fixed;inset:0;z-index:9000;background:#06122bf2;color:#fff;padding:36px 14px 14px;overflow:auto;font-size:14px';
 const b='class="bt" style="display:block;width:100%;margin-top:8px;text-align:center"',inp=(t,c)=>`<label ${b}>${t}<input type="file" accept="image/*" ${c} hidden onchange="const i=this;scRead(i.files[0]).finally(()=>i.value='')"></label>`;
 d.innerHTML=inp('📷 Kamera','capture="environment"')+inp('🖼️ Galeri','').replace('accept="image/*"','accept="image/*,.heic,.heif"')+`<button ${b} onclick="scGps()">📍 Pakai GPS HP</button><div style="position:relative;margin-top:8px"><textarea id="sct" rows="8" wrap="off" spellcheck="false" onscroll="scPaint()" style="display:block;width:100%;background:#0b1830;color:#fff;caret-color:#fff;resize:none;overflow:auto;font:14px/20px monospace;padding:8px;border:1px solid #2a3f6b;border-radius:8px;box-sizing:border-box;white-space:pre;letter-spacing:0" placeholder="36 10.123 N, 029 35.456 E  10:00" oninput="SC.conf=[];scShow()"></textarea><div id="sch" aria-hidden="true" style="position:absolute;inset:0;overflow:hidden;pointer-events:none;color:#fff;font:14px/20px monospace;padding:8px;border:1px solid #2a3f6b;border-radius:8px;box-sizing:border-box;white-space:pre;letter-spacing:0;border-color:transparent"></div></div><div id="scw"></div><button ${b} onclick="scSpeed()">🧮 Hitung speed rata-rata</button><button ${b} onclick="scPlot()">🗺️ Plot di peta</button><button ${b} onclick="scSave(0)">Tambah ke titik jalur</button><button ${b} onclick="scSave(1)">Jadikan track logbook + speed</button><button ${b} onclick="document.getElementById('scn').remove()">Batal</button>`;
 document.body.appendChild(d)}
/* Posisi Sholat (kunci qpL*, qpG*) terpisah dari posisi Maps (pL*, pG*). */
const PKEYS=['pLd','pLm','pLh','pGd','pGm','pGh'];
const sk=(k,t=tab)=>t=='sh'&&PKEYS.includes(k)?'q'+k:k;
function sqInit(){if(S.set.qpLd===undefined)PKEYS.forEach(k=>{if(S.set[k]!==undefined)S.set['q'+k]=S.set[k]})}
function posPut(toSholat,la,lo){const f=(v,k,a,b)=>{const x=Math.abs(v),d=Math.floor(x),q=toSholat?'q':'';S.set[q+k+'d']=d;S.set[q+k+'m']=+((x-d)*60).toFixed(3);S.set[q+k+'h']=v<0?b:a};f(la,'pL','U','S');f(lo,'pG','T','B')}
function posUse(mode){const p=scParse(document.getElementById('sct').value.split('\n')[0]||'');if(!p)return toast('Isi koordinat yang benar dulu');
 if(mode!='sh'){posPut(0,p.la,p.lo);S.set.gpsSrc='manual';S.set.gpsT=Date.now()}if(mode!='map')posPut(1,p.la,p.lo);persist();document.getElementById('scn').remove();go(tab);toast('Tersimpan ✓')}
/* Titik & folder sendiri (S.set.fd). Nilai pilihan Asal/Tujuan: 'my:<id>'. */
const FDT={an:['⚓','Anchorage'],pk:['🟦','Kontainer'],pt:['🔺','Tanker'],pp:['🟣','Ro-Ro/penumpang']};
const FDB=[{id: 'r0', f: 'Indonesia sungai', t: 'pk', n: 'Dumai', la: 1.683, lo: 101.45}, {id: 'r1', f: 'Indonesia sungai', t: 'pk', n: 'Pekanbaru (Sungai Siak)', la: 0.5333, lo: 101.45}, {id: 'r2', f: 'Indonesia sungai', t: 'pk', n: 'Jambi (Talang Duku)', la: -1.5833, lo: 103.6166}, {id: 'r3', f: 'Indonesia sungai', t: 'pk', n: 'Palembang', la: -2.983, lo: 104.767}, {id: 'r4', f: 'Indonesia sungai', t: 'pk', n: 'Pontianak', la: -0.017, lo: 109.333}, {id: 'r5', f: 'Indonesia sungai', t: 'pk', n: 'Kumai', la: -2.75, lo: 111.717}, {id: 'r6', f: 'Indonesia sungai', t: 'pk', n: 'Sampit', la: -2.517, lo: 113.0}, {id: 'r7', f: 'Indonesia sungai', t: 'pk', n: 'Banjarmasin', la: -3.333, lo: 114.583}, {id: 'r8', f: 'Indonesia sungai', t: 'pk', n: 'Samarinda', la: -0.517, lo: 117.117}];
const fdAll=()=>S.set.fd||[],fdPub=()=>[...FDB,...fdAll()],fdFind=v=>fdPub().find(x=>'my:'+x.id==v);
function fdCat(f){const g={};fdPub().filter(x=>x.t==f).forEach(x=>(g['★ '+x.f]=g['★ '+x.f]||[]).push([x.n,'my:'+x.id]));return Object.entries(g)}
function fdMarks(px){const L=p8Ly(),w=MV.w,s=px*(w>400?2.6:3.6),st='stroke="#06101d" stroke-width="1" vector-effect="non-scaling-stroke"';return fdPub().filter(x=>L[x.t]).map(x=>{const X=mx(x.lo),Y=my(x.la);
 const m=x.t=='pk'?`<rect x="${X-s}" y="${Y-s}" width="${2*s}" height="${2*s}" fill="#4da3ff" ${st}/>`:x.t=='pt'?`<polygon points="${X},${Y-s*1.2} ${X+s*1.2},${Y+s} ${X-s*1.2},${Y+s}" fill="#f2b552" ${st}/>`:x.t=='an'?`<polygon points="${X},${Y-s*1.3} ${X+s*1.3},${Y} ${X},${Y+s*1.3} ${X-s*1.3},${Y}" fill="#f2c14e" ${st}/>`:`<circle cx="${X}" cy="${Y}" r="${s*1.1}" fill="#b07cff" ${st}/>`;
 return m+(w<=60?`<text x="${X}" y="${Y-s*2}" text-anchor="middle" font-size="${px*10}" fill="#dbe8f8" stroke="#06101d" stroke-width="2.5" style="paint-order:stroke" vector-effect="non-scaling-stroke">${esc(x.n)}</text>`:'')}).join('')}
function fdSave(use){const v=id=>document.getElementById(id).value.trim(),p=scParse(v('sct').split('\n')[0]||''),f=v('fdf'),n=v('fdn');if(!p||!f||!n)return toast('Isi folder, nama, dan koordinat yang benar');
 const id=Date.now().toString(36);S.set.fd=[...fdAll(),{id,f,n,t:v('fdt'),la:p.la,lo:p.lo}];persist();document.getElementById('scn').remove();if(use=='o')pilihAsal('my:'+id);else if(use=='t')pilihTj('my:'+id);else{go('pk');toast('Tersimpan ✓')}}
function fdDel(id){if(!confirm('Hapus titik ini?'))return;S.set.fd=fdAll().filter(x=>x.id!=id);persist();document.getElementById('scn').remove();fdOpen()}
function fdOpen(){const P=shPos();scOpen();if(P.ok){const f=(v,a,b,w)=>{const x=Math.abs(v),d=Math.floor(x);return String(d).padStart(w,'0')+' '+((x-d)*60).toFixed(3)+' '+(v<0?b:a)};document.getElementById('sct').value=f(P.lat,'N','S',2)+', '+f(P.lon,'E','W',3)}const d=document.getElementById('scn'),b='class="bt" style="display:block;width:100%;margin-top:8px"',s='style="width:100%;margin-top:8px;background:#0b1830;color:#fff"';
 [...d.querySelectorAll('button')].slice(-5).forEach(x=>x.remove());
 d.insertAdjacentHTML('beforeend',`<div class="l" style="margin-top:12px">Posisi dari koordinat di atas</div><button ${b} onclick="posUse('map')">Pakai untuk Maps</button><button ${b} onclick="posUse('sh')">Pakai untuk Sholat</button><button ${b} onclick="posUse('both')">🔄 Sinkron: pakai untuk keduanya</button><div class="l" style="margin-top:12px">Simpan sebagai titik</div><input id="fdf" ${s} placeholder="Nama folder, mis. Turki - Anchor Gua" list="fdl"><datalist id="fdl">${[...new Set(fdAll().map(x=>x.f))].map(x=>`<option value="${esc(x)}">`).join('')}</datalist><input id="fdn" ${s} placeholder="Nama titik"><select id="fdt" ${s}>${Object.entries(FDT).map(([k,v])=>`<option value="${k}">${v.join(' ')}</option>`).join('')}</select><button ${b} onclick="fdSave('o')">Simpan &amp; jadikan Asal</button><button ${b} onclick="fdSave('t')">Simpan &amp; jadikan Tujuan</button><button ${b} onclick="fdSave()">Simpan saja</button><button ${b} onclick="document.getElementById('scn').remove()">Tutup</button>${fdAll().map(x=>`<div style="display:flex;justify-content:space-between;margin-top:8px"><span>${FDT[x.t][0]} ${esc(x.f)} · ${esc(x.n)}</span><button onclick="fdDel('${x.id}')" aria-label="Hapus">🗑️</button></div>`).join('')}`)}
