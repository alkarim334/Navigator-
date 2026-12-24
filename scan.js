/* © 2026 Alkarim Aprillyanto. Scan koordinat dari foto dengan AI (Edge Function scan-koordinat). Aplikasi tidak menyimpan foto. */
const SC={mark:{}};
const scRe=/(\d{1,2})\s*[°ºo\s]\s*(\d{1,2}(?:[.,]\d+)?)\s*['’′]?\s*([NSU])[\s,;\/|-]*(\d{1,3})\s*[°ºo\s]\s*(\d{1,2}(?:[.,]\d+)?)\s*['’′]?\s*([EWTB])/i;
function scParse(l){const m=l.match(scRe);if(!m)return null;const am=+m[2].replace(',','.'),om=+m[5].replace(',','.'),la=(+m[1]+am/60)*(/s/i.test(m[3])?-1:1),lo=(+m[4]+om/60)*(/[wb]/i.test(m[6])?-1:1);
 if(am>=60||om>=60||Math.abs(la)>90||Math.abs(lo)>180)return null;const t=l.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);return{la,lo,t:t?+t[1]+t[2]/60:null}}
function scLeg(a,b){const r=Math.PI/180,x=(b.lo-a.lo)*r,p=a.la*r,q=b.la*r;const d=Math.acos(Math.min(1,Math.sin(p)*Math.sin(q)+Math.cos(p)*Math.cos(q)*Math.cos(x)))/r*60;
 const c=(Math.atan2(Math.sin(x)*Math.cos(q),Math.cos(p)*Math.sin(q)-Math.sin(p)*Math.cos(q)*Math.cos(x))/r+360)%360;let h=1;if(a.t!=null&&b.t!=null)h=((b.t-a.t+24)%24)||1;return{d,c,v:d/h,h}}
function scLand(p){try{return landInit().rings.some(r=>{const b=r.b;if(p.lo<b[0]||p.lo>b[1]||p.la<b[2]||p.la>b[3])return false;let c=0;for(let i=0,j=r.lo.length-1;i<r.lo.length;j=i++)if((r.la[i]>p.la)!=(r.la[j]>p.la)&&p.lo<(r.lo[j]-r.lo[i])*(p.la-r.la[i])/(r.la[j]-r.la[i])+r.lo[i])c^=1;return c})}catch(e){return false}}
function scCheck(){const L=document.getElementById('sct').value.split('\n').filter(x=>x.trim()),w=[],P=[];let d=0,h=0,prev=null;
 L.forEach((l,i)=>{const p=scParse(l),n='Baris '+(i+1)+': ';if(!p){w.push(n+'tidak terbaca / menit lebih dari 59.9');return}
  if(P.length){const g=scLeg(P[P.length-1],p);d+=g.d;h+=g.h;if(g.v>25)w.push(n+'loncat '+Math.round(g.d)+' nm ('+Math.round(g.v)+' kn), cek derajat/menit');
   else if(prev!=null&&g.d>1&&Math.abs((g.c-prev+540)%360-180)>90)w.push(n+'haluan belok tajam, cek lagi');prev=g.c}
  if(scLand(p))w.push(n+'jatuh di darat, cek (abaikan kalau pelabuhan sungai)');P.push(p)});
 return{P,w,v:h?d/h:0}}
/* Koreksi satu track: titik yang loncat jauh dari tetangganya dicoba ganti DERAJAT-nya (menit tetap). Tidak ketemu = merah, tidak dipaksa. */
function scFixTrack(P){const d=(a,b)=>scLeg(a,b).d,n=P.length,st=Array(n).fill('');P=P.map((p,i)=>{if(!p)st[i]='bad';return p&&{...p}});
 const legs=[];for(let i=1;i<n;i++)if(P[i]&&P[i-1])legs.push(d(P[i-1],P[i]));legs.sort((a,b)=>a-b);const typ=legs[Math.floor((legs.length-1)/3)]||0;
 const near=(i,s)=>{for(let k=i+s;k>=0&&k<n;k+=s)if(P[k]&&st[k]!='bad')return k;return-1};
 const idx=[...Array(n).keys()];for(const i of[...idx.slice(1,-1),0,n-1]){const p=P[i];if(!p||n<3)continue;let a=near(i,-1),b=near(i,1),e,bad;
  if(a>=0&&b>=0){const A=P[a],B=P[b],f=(i-a)/(b-a);e={la:A.la+(B.la-A.la)*f,lo:A.lo+(B.lo-A.lo)*f};bad=d(A,p)+d(p,B)-d(A,B)>Math.max(30,2.5*typ)}
  else{const s=a<0?1:-1,j=near(i,s),k=j<0?-1:near(j,s);if(k<0)continue;e={la:2*P[j].la-P[k].la,lo:2*P[j].lo-P[k].lo};bad=d(P[j],p)>Math.max(60,3*typ)}
  if(!bad)continue;
  const alt=(v,t,max)=>{const s=v<0?-1:1,m=Math.abs(v)%1,x=Math.floor(Math.abs(t));return[Math.floor(Math.abs(v)),x-1,x,x+1].filter(g=>g>=0&&g+m<=max).map(g=>s*(g+m))};
  let best=null,bd=Math.max(8,.6*typ);for(const la of alt(p.la,e.la,90))for(const lo of alt(p.lo,e.lo,180)){const c={la,lo,t:p.t},x=d(c,e);if(x<=bd&&!(scLand(c)&&!scLand(e))){best=c;bd=x}}
  if(best){P[i]=best;st[i]='fix'}else st[i]='bad'}
 return{P,st}}
/* Hasil JSON AI -> baris teks. */
function scLines(H){const num=v=>Number.isFinite(+v)?+v:NaN,dir=(v,m)=>m[String(v||'').trim().toUpperCase()[0]];
 return H.map(h=>{const a=num(h.lat_deg),am=num(h.lat_min),o=num(h.lon_deg),om=num(h.lon_min),ns=dir(h.lat_dir,{U:'N',N:'N',S:'S'}),ew=dir(h.lon_dir,{T:'E',E:'E',B:'W',W:'W'}),j=String(h.jam||'').match(/^([01]?\d|2[0-3])[:.]([0-5]\d)$/);
  const ok=ns&&ew&&am>=0&&am<60&&om>=0&&om<60&&a>=0&&o>=0&&a+am/60<=90&&o+om/60<=180,t=j?'  '+j[1].padStart(2,'0')+':'+j[2]:'';
  return{p:ok?{la:(a+am/60)*(ns=='S'?-1:1),lo:(o+om/60)*(ew=='W'?-1:1),t:j?+j[1]+j[2]/60:null}:null,raw:a+' '+am+' '+(ns||'?')+', '+o+' '+om+' '+(ew||'?')+t,t}})}
function scText(p,t){const f=(v,w,x,y)=>{const m=Math.round(Math.abs(v)*60000),g=Math.floor(m/60000);return String(g).padStart(w,'0')+' '+((m-g*60000)/1000).toFixed(3).padStart(6,'0')+' '+(v<0?y:x)};return f(p.la,2,'N','S')+', '+f(p.lo,3,'E','W')+t}
/* Merah = tidak masuk akal, jingga = dikoreksi otomatis. Warna hilang bila baris diubah. */
function scPaint(){const t=document.getElementById('sct'),h=document.getElementById('sch');if(!t||!h)return;let on=0;
 const html=t.value.split('\n').map(l=>{const c=SC.mark[l]||(SC.ai&&l.trim()&&!scParse(l)?'#ff5c5c':'');if(!c)return scEsc(l);on=1;return'<span style="color:'+c+'">'+scEsc(l)+'</span>'}).join('\n');
 h.innerHTML=on?html+'\n':'';t.style.color=on?'transparent':'#fff';h.scrollTop=t.scrollTop;h.scrollLeft=t.scrollLeft}
const scEsc=t=>t.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function scUndo(){SC.mark={};document.getElementById('sct').value=SC.raw;SC.ok=0;scShow()}
function scShow(){setTimeout(scPaint);const r=scCheck(),e=document.getElementById('scw');SC.ok=0;e.innerHTML=(r.w.map(x=>'<div style="color:#facc15">⚠ '+x+'</div>').join(''))+'<div>'+r.P.length+' titik'+(r.v?' · rata-rata '+r.v.toFixed(1)+' kn':'')+'</div>'}
/* Foto diubah dulu ke JPEG maks 1600 px; kalau HP tidak bisa membuka fotonya, beri tahu dengan jelas. */
async function scShrink(f,max=1600){let i,u;try{try{i=await createImageBitmap(f)}catch(e){u=URL.createObjectURL(f);i=new Image();i.src=u;await i.decode()}
  const k=Math.min(1,max/i.width),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);const x=c.getContext('2d');x.imageSmoothingQuality='high';x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);
  const j=await new Promise(ok=>c.toBlob(ok,'image/jpeg',.8));if(!j)throw 0;return j}
 catch(e){throw scEn('photo cannot be opened','foto tidak bisa dibuka')+' ['+(f.type||'?')+', '+Math.round(f.size/1024)+' KB, '+(e&&e.name||'?')+']'}finally{if(u)URL.revokeObjectURL(u)}}
/* HEIC/HEIF (Samsung, iPhone) tidak bisa dibuka Chrome: ubah dulu ke JPEG. Dikenali dari isi file, bukan nama. */
async function scHeic(f){const h=String.fromCharCode(...new Uint8Array(await f.slice(4,12).arrayBuffer()));if(!/^ftyp(hei|hev|mif1|msf1)/.test(h))return f;
 if(!window.HeicTo)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/heic-to@1.6.7/dist/iife/heic-to.js';s.onload=ok;s.onerror=()=>{s.remove();no(scEn('HEIC converter not downloaded, check internet','pengubah HEIC tidak terunduh, cek internet'))};document.head.appendChild(s)});
 return HeicTo({blob:f,type:'image/jpeg',quality:.95})}
/* XHR dipakai agar status "terkirim" akurat. */
function scSend(url,h,body,sent){return new Promise((ok,no)=>{const x=new XMLHttpRequest();x.open('POST',url);for(const k in h)x.setRequestHeader(k,h[k]);x.timeout=70000;x.upload.onload=sent;
 x.onload=()=>{let j={};try{j=JSON.parse(x.responseText)}catch(e){}ok({s:x.status,j})};x.onerror=()=>no(scEn('No internet or server unreachable.','Internet putus atau server tidak bisa dihubungi.'));x.ontimeout=()=>no(scEn('Timed out.','Waktu habis, coba lagi.'));x.send(body)})}
async function scRead(f){const e=document.getElementById('scw');if(!f||SC.busy)return;SC.busy=1;const say=t=>e.textContent=t;
 try{say(scEn('Preparing photo…','Menyiapkan foto…'));const C=window.NVAI&&await window.NVAI();if(!C||!C.token)throw scEn('Please log in to use AI scan.','Silakan login dulu untuk memakai scan AI.');
  f=new Blob([await f.arrayBuffer()],{type:f.type});const img=await scShrink(await scHeic(f));
  const b64=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=no;r.readAsDataURL(img)});
  say(scEn('Sending photo…','Mengirim foto...'));
  const r=await scSend(window.NV_CFG.url+'/functions/v1/scan-koordinat',{'Content-Type':'application/json',apikey:window.NV_CFG.key,Authorization:'Bearer '+C.token},JSON.stringify({image:b64,mode:SC.one?'gps':'log',device:C.dev}),()=>say(scEn('AI is reading…','AI sedang membaca...')));
  C.refresh();
  if(r.s!=200||!r.j.hasil)throw (r.j.error||(r.s==404?'Edge Function scan-koordinat belum dibuat.':'Server menolak (kode '+r.s+').'))+(r.j.until?' Bisa lagi: '+new Date(r.j.until).toLocaleString('id-ID'):'');
  const L=scLines(r.j.hasil),A=SC.one?{P:L.map(x=>x.p),st:L.map(x=>x.p?'':'bad')}:scFixTrack(L.map(x=>x.p));
  const out=L.map((x,i)=>A.st[i]=='fix'?scText(A.P[i],x.t):x.p?scText(x.p,x.t):x.raw);SC.raw=L.map(x=>x.p?scText(x.p,x.t):x.raw).join('\n');
  SC.mark={};out.forEach((l,i)=>{if(A.st[i])SC.mark[l]=A.st[i]=='fix'?'#fb923c':'#ff5c5c'});SC.ai=1;document.getElementById('sct').value=out.join('\n');scShow();
  e.insertAdjacentHTML('afterbegin','<b style="color:#f87171">'+scEn('AI reading can be WRONG. Compare every number with the photo.','Hasil AI bisa SALAH. Cocokkan setiap angka dengan foto.')+'</b>');
  const fx=A.st.map((s,i)=>s=='fix'?'<div>'+scEn('Line ','Baris ')+(i+1)+': '+scEsc(scText(L[i].p,''))+' → '+scText(A.P[i],'')+'</div>':'').join('');
  if(fx)e.insertAdjacentHTML('beforeend','<div style="color:#fb923c;margin-top:8px"><b>'+scEn('Auto-corrected, please check:','Dikoreksi otomatis, periksa lagi:')+'</b>'+fx+'<button class="bt" onclick="scUndo()">'+scEn('Restore original','Kembalikan hasil asli')+'</button></div>');
  if(A.st.includes('bad'))e.insertAdjacentHTML('beforeend','<div style="color:#ff5c5c">'+scEn('Red lines do not make sense, fix them by hand.','Baris merah tidak masuk akal, betulkan manual.')+'</div>')}
 catch(x){say(scEn('Scan failed: ','Scan gagal: ')+(x&&x.message||x))}finally{SC.busy=0}}
const scEn=(en,id)=>typeof p8en=='function'&&p8en()?en:id;
function scGps(){const e=document.getElementById('scw');navigator.geolocation.getCurrentPosition(p=>{const f=(v,a,b,w)=>{const x=Math.abs(v),d=Math.floor(x);return String(d).padStart(w,'0')+'° '+((x-d)*60).toFixed(3)+"' "+(v<0?b:a)};
 SC.mark={};document.getElementById('sct').value=f(p.coords.latitude,'N','S',2)+', '+f(p.coords.longitude,'E','W',3);scShow()},()=>e.textContent='GPS gagal. Cek izin lokasi.',{enableHighAccuracy:true,timeout:30000})}
function scSave(track){const r=scCheck();if(!r.P.length)return scShow();
 if((r.w.length||SC.ai)&&!SC.ok){scShow();SC.ok=1;document.getElementById('scw').insertAdjacentHTML('beforeend','<b>Cek dulu angkanya, tekan sekali lagi kalau sudah benar.</b>');return}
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
 if((r.w.length||SC.ai)&&!SC.ok){scShow();SC.ok=1;return document.getElementById('scw').insertAdjacentHTML('beforeend','<b>'+scEn('Check the numbers, press again if correct.','Cek dulu angkanya, tekan sekali lagi kalau sudah benar.')+'</b>')}
 if((S.set.ru||[]).length&&!confirm(scEn('Replace the old ruler line?','Garis penggaris yang lama akan diganti. Lanjut?')))return;
 S.set.ru=r.P.map(p=>({la:p.la,lo:p.lo}));RU.on=0;persist();document.getElementById('scn').remove();go('pk');setTimeout(p8RuOn,300)}
function scOpen(){SC.ai=0;SC.one=0;SC.ok=0;SC.mark={};const d=document.createElement('div');d.id='scn';d.style.cssText='position:fixed;inset:0;z-index:9000;background:#06122bf2;color:#fff;padding:36px 14px 14px;overflow:auto;font-size:14px';
 const b='class="bt" style="display:block;width:100%;margin-top:8px;text-align:center"',inp=(t,c)=>`<label ${b}>${t}<input type="file" accept="image/*" ${c} hidden onchange="const i=this;scRead(i.files[0]).finally(()=>i.value='')"></label>`;
 d.innerHTML=inp(LG=='en'?'📷 Camera':'📷 Kamera','capture="environment"')+inp(LG=='en'?'🖼️ Gallery':'🖼️ Galeri','').replace('accept="image/*"','accept="image/*,.heic,.heif"')+`<button ${b} onclick="scGps()">📍 ${LG=='en'?'Use phone GPS':'Pakai GPS HP'}</button><div style="position:relative;margin-top:8px"><textarea id="sct" rows="8" wrap="off" spellcheck="false" onscroll="scPaint()" style="display:block;width:100%;background:#0b1830;color:#fff;caret-color:#fff;resize:none;overflow:auto;font:14px/20px monospace;padding:8px;border:1px solid #2a3f6b;border-radius:8px;box-sizing:border-box;white-space:pre;letter-spacing:0" placeholder="36 10.123 N, 029 35.456 E  10:00" oninput="scShow()"></textarea><div id="sch" aria-hidden="true" style="position:absolute;inset:0;overflow:hidden;pointer-events:none;color:#fff;font:14px/20px monospace;padding:8px;border:1px solid #2a3f6b;border-radius:8px;box-sizing:border-box;white-space:pre;letter-spacing:0;border-color:transparent"></div></div><div id="scw"></div><button ${b} onclick="scSpeed()">🧮 Hitung speed rata-rata</button><button ${b} onclick="scPlot()">🗺️ Plot di peta</button><button ${b} onclick="scSave(0)">Tambah ke titik jalur</button><button ${b} onclick="scSave(1)">Jadikan track logbook + speed</button><button ${b} onclick="document.getElementById('scn').remove()">Batal</button>`;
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
function fdOpen(){const P=shPos();scOpen();SC.one=1;document.getElementById('scn').insertAdjacentHTML('afterbegin','<div style="font-weight:700;text-align:center;margin-bottom:4px">Scanning Coordinate by AI</div>');if(P.ok){const f=(v,a,b,w)=>{const x=Math.abs(v),d=Math.floor(x);return String(d).padStart(w,'0')+' '+((x-d)*60).toFixed(3)+' '+(v<0?b:a)};document.getElementById('sct').value=f(P.lat,'N','S',2)+', '+f(P.lon,'E','W',3)}const d=document.getElementById('scn'),b='class="bt" style="display:block;width:100%;margin-top:8px"',s='style="width:100%;margin-top:8px;background:#0b1830;color:#fff"';
 [...d.querySelectorAll('button')].slice(-5).forEach(x=>x.remove());
 d.insertAdjacentHTML('beforeend',`<div class="l" style="margin-top:12px">Posisi dari koordinat di atas</div><button ${b} onclick="posUse('map')">Pakai untuk Maps</button><button ${b} onclick="posUse('sh')">Pakai untuk Sholat</button><button ${b} onclick="posUse('both')">🔄 Sinkron: pakai untuk keduanya</button><div class="l" style="margin-top:12px">Simpan sebagai titik</div><input id="fdf" ${s} placeholder="Nama folder, mis. Turki - Anchor Gua" list="fdl"><datalist id="fdl">${[...new Set(fdAll().map(x=>x.f))].map(x=>`<option value="${esc(x)}">`).join('')}</datalist><input id="fdn" ${s} placeholder="Nama titik"><select id="fdt" ${s}>${Object.entries(FDT).map(([k,v])=>`<option value="${k}">${v.join(' ')}</option>`).join('')}</select><button ${b} onclick="fdSave('o')">Simpan &amp; jadikan Asal</button><button ${b} onclick="fdSave('t')">Simpan &amp; jadikan Tujuan</button><button ${b} onclick="fdSave()">Simpan saja</button><button ${b} onclick="document.getElementById('scn').remove()">Tutup</button>${fdAll().map(x=>`<div style="display:flex;justify-content:space-between;margin-top:8px"><span>${FDT[x.t][0]} ${esc(x.f)} · ${esc(x.n)}</span><button onclick="fdDel('${x.id}')" aria-label="Hapus">🗑️</button></div>`).join('')}`)}
