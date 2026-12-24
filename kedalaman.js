/* © 2026 Alkarim Aprillyanto. Seluruh hak dilindungi. Dilarang menyalin atau menjual ulang tanpa izin tertulis. */
/* ===== KEDALAMAN v3.0 (angka + warna, per area, offline) =====
   AI NOTES: fitur baru atas perintah pemilik. Data GEBCO_2020 (~460 m) diunduh sekali lewat NOAA ERDDAP, disimpan di IndexedDB 'nv-kd'.
   Pengaturan di S.set.kd {on,day}. Dipanggil dari mvApplyNow & p8Ctl; batas zoom lewat kdMin(). BUKAN untuk navigasi. */
const KD_URL='https://coastwatch.pfeg.noaa.gov/erddap/griddap/GEBCO_2020.json?elevation';
let KDA=[],KDB=0,KDREADY=0,KDM='';
/* status tampil di panel; #ts dipindah ke elemen layar penuh agar toast tetap terlihat */
function kdMsg(m){KDM=m;const e=document.getElementById('kdmsg');if(e)e.textContent=m;const t=document.getElementById('ts'),h=document.fullscreenElement||document.body;if(t&&t.parentNode!==h)h.appendChild(t);toast(m)}
const kdS=()=>Object.assign({on:0,day:0},S.set.kd);
const kdT=(i,e)=>LG=='en'?e:i;
function kdMin(){return kdS().on?0.5:4}
function kdDb(mode,fn){return new Promise((ok,no)=>{const o=indexedDB.open('nv-kd',1);o.onupgradeneeded=()=>o.result.createObjectStore('a',{keyPath:'id'});o.onerror=()=>no(o.error);o.onsuccess=()=>{const db=o.result,tx=db.transaction('a',mode),rq=fn(tx.objectStore('a'));tx.oncomplete=()=>{db.close();ok(rq&&rq.result)};tx.onabort=tx.onerror=()=>{db.close();no(tx.error)}}})}
const kdRedraw=()=>{if(typeof MV!='undefined'&&MV&&document.getElementById('mp'))mvApply()};
kdDb('readonly',s=>s.getAll()).then(r=>{KDA=r||[];KDREADY=1;kdRedraw()}).catch(()=>{KDREADY=1});
function kdSet(k,v){S.set.kd={...kdS(),[k]:v?1:0};persist();kdRedraw()}
async function kdGet(){if(KDB)return;let X=p8Ext();
/* layar terlalu lebar: otomatis zoom ke titik tengah (±1 derajat) */
if(MV.w>3){const cx=MV.x+MV.w/2,cy=MV.y+X.h/2,h=X.h*2.5/MV.w;MV.w=2.5;MV.x=cx-1.25;MV.y=cy-h/2;mvApply();X=p8Ext()}
if(X.X0<-180||X.X1>180)return kdMsg(kdT('Area melintasi garis 180°, geser sedikit','Area crosses the 180° line, pan a little'));
if(navigator.onLine===false)return kdMsg(kdT('Perlu internet untuk mengunduh','Internet needed to download'));
const q=(a,b)=>`%5B(${a.toFixed(4)}):1:(${b.toFixed(4)})%5D`;KDB=1;kdMsg(kdT('Mengunduh kedalaman…','Downloading depths…'));
try{let A;
try{A=await kdNoaa(X,q)}catch(e){kdMsg(kdT('Server NOAA lambat, pakai sumber cadangan…','NOAA is slow, using backup source…'));A=await kdTiles(X)}
await kdDb('readwrite',s=>s.put(A));KDA.push(A);kdMsg(A.src?kdT('Tersimpan (data cadangan, lebih kasar ±1,8 km).','Saved (backup data, coarser ±1.8 km).'):kdT('Tersimpan. Bisa dibuka offline.','Saved. Works offline.'));kdRedraw()}
catch(e){kdMsg(kdT('Gagal mengunduh atau menyimpan: ','Download or save failed: ')+(e.name=='AbortError'?'timeout':e.message))}
finally{KDB=0}}
async function kdNoaa(X,q){const c=new AbortController(),tm=setTimeout(()=>c.abort(),20000);
try{const r=await fetch(KD_URL+q(X.Y0,X.Y1)+q(X.X0,X.X1),{signal:c.signal});if(!r.ok)throw new Error('HTTP '+r.status);
const rows=(await r.json()).table.rows,la=[...new Set(rows.map(v=>v[0]))].sort((a,b)=>a-b),lo=[...new Set(rows.map(v=>v[1]))].sort((a,b)=>a-b);
if(la.length<2||lo.length<2||rows.length!=la.length*lo.length)throw new Error('data');
const li=new Map(la.map((v,i)=>[v,i])),oi=new Map(lo.map((v,i)=>[v,i])),z=new Int16Array(rows.length);
rows.forEach(v=>z[li.get(v[0])*lo.length+oi.get(v[1])]=v[2]);
return{id:Date.now(),la0:la[0],lo0:lo[0],dla:(la[la.length-1]-la[0])/(la.length-1),dlo:(lo[lo.length-1]-lo[0])/(lo.length-1),ny:la.length,nx:lo.length,z}}
finally{clearTimeout(tm)}}
/* cadangan bila NOAA gagal: AWS Terrain Tiles (Terrarium), laut dari ETOPO1 (±1,8 km). Zoom 8 saja. */
const KD_T='https://s3.amazonaws.com/elevation-tiles-prod/terrarium/8/';
async function kdTiles(X){const S8=65536,st=1/120,la=[],lo=[],tiles=new Map();
for(let v=X.Y0;v<=X.Y1;v+=st)la.push(v);for(let v=X.X0;v<=X.X1;v+=st)lo.push(v);
const px=o=>Math.min(S8-1,Math.max(0,Math.floor((o+180)/360*S8))),py=a=>Math.floor((1-Math.asinh(Math.tan(a/R2D))/Math.PI)/2*S8);
const need=new Set();for(const a of la)for(const o of lo)need.add((px(o)>>8)+'/'+(py(a)>>8));
const c=new AbortController(),tm=setTimeout(()=>c.abort(),30000);
try{await Promise.all([...need].map(async k=>{const r=await fetch(KD_T+k+'.png',{signal:c.signal});if(!r.ok)throw new Error('HTTP '+r.status);
const bm=await createImageBitmap(await r.blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'}),cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d');g.drawImage(bm,0,0);tiles.set(k,g.getImageData(0,0,256,256).data)}))}
finally{clearTimeout(tm)}
const z=new Int16Array(la.length*lo.length);
la.forEach((a,j)=>lo.forEach((o,i)=>{const x=px(o),y=py(a),d=tiles.get((x>>8)+'/'+(y>>8)),n=((y&255)*256+(x&255))*4;z[j*lo.length+i]=Math.round(d[n]*256+d[n+1]+d[n+2]/256-32768)}));
return{id:Date.now(),la0:la[0],lo0:lo[0],dla:st,dlo:st,ny:la.length,nx:lo.length,z,src:'ETOPO1'}}
/* hapus area yang menutupi titik tengah layar */
async function kdDel(){const X=p8Ext(),la=(X.Y0+X.Y1)/2,lo=(X.X0+X.X1)/2,h=KDA.filter(a=>la>=a.la0&&la<=a.la0+a.dla*a.ny&&lo>=a.lo0&&lo<=a.lo0+a.dlo*a.nx);
if(!h.length)return kdMsg(kdT('Tidak ada area tersimpan di tengah layar','No saved area at the screen centre'));
try{for(const a of h)await kdDb('readwrite',s=>s.delete(a.id));KDA=KDA.filter(a=>!h.includes(a));kdMsg(kdT('Area dihapus','Area deleted'));kdRedraw()}catch(e){kdMsg(kdT('Gagal menghapus','Delete failed'))}}
/* gambar warna sekali per area & mode. Kedalaman diinterpolasi (bilinear) supaya pantai & kontur halus; baris mengikuti Mercator.
   Hanya tampilan: ketelitian data tidak bertambah. */
function kdImg(a,day){const k=day?'iD':'iN';if(a[k])return a[k];
const S8=Math.max(2,Math.min(8,Math.floor(1600/Math.max(a.nx,a.ny)))),W=a.nx*S8,H=a.ny*S8,y0=my(a.la0+a.dla*(a.ny-.5)),y1=my(a.la0-a.dla*.5),cv=document.createElement('canvas');cv.width=W;cv.height=H;
const g=cv.getContext('2d'),im=g.createImageData(W,H),hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
const P=(day?['#f0df98','#67b4ea','#93ccf1','#b9def6','#d9eefb','#f4fafe']:['#3a5470','#2a6ea8','#1b5285','#123e68','#0b2b4c','#06182d']).map(hex),coast=hex(day?'#6b6a3a':'#a9c4e6'),iso=hex(day?'#4f8fc4':'#3f79ad');
const band=d=>d<=0?0:d<10?1:d<20?2:d<50?3:d<200?4:5,lim=(v,m)=>Math.max(0,Math.min(m,v));let up=new Uint8Array(W);
for(let j=0;j<H;j++){const y=y0+(y1-y0)*(j+.5)/H,la=Math.atan(Math.sinh((500-y)*Math.PI/500))*R2D,r=lim((la-a.la0)/a.dla,a.ny-1),r0=Math.floor(r),r1=Math.min(r0+1,a.ny-1),fr=r-r0,row=new Uint8Array(W);
for(let i=0;i<W;i++){const c=lim((i+.5)/S8-.5,a.nx-1),c0=Math.floor(c),c1=Math.min(c0+1,a.nx-1),fc=c-c0;
const d=-((a.z[r0*a.nx+c0]*(1-fc)+a.z[r0*a.nx+c1]*fc)*(1-fr)+(a.z[r1*a.nx+c0]*(1-fc)+a.z[r1*a.nx+c1]*fc)*fr),b=row[i]=band(d);
let col=P[b];const l=i?row[i-1]:b,u=j?up[i]:b;if(l!=b||u!=b)col=(!b||!l||!u)?coast:iso;
const o=(j*W+i)*4;im.data[o]=col[0];im.data[o+1]=col[1];im.data[o+2]=col[2];im.data[o+3]=255}up=row}
g.putImageData(im,0,0);return a[k]=cv.toDataURL()}
const kdRnd=(a,b,c)=>{let h=Math.imul(a,374761393)^Math.imul(b,668265263)^Math.imul(c,1274126177);h=Math.imul(h^(h>>>13),1103515245);return((h^(h>>>16))>>>0)/4294967296};
function kdDraw(){const s=document.getElementById('mp');if(!s||!MV)return;let g=document.getElementById('kd');
if(!g){g=document.createElementNS('http://www.w3.org/2000/svg','g');g.id='kd';g.setAttribute('pointer-events','none')}
const ref=document.getElementById('bd')||document.getElementById('lx');if(ref&&g.nextElementSibling!==ref)ref.before(g);
const o=kdS();if(!o.on||MV.w>40){g.innerHTML='';return}
const X=p8Ext(),px=X.px,day=o.day,seen=new Set();let h='';
for(let n=KDA.length-1;n>=0;n--){const a=KDA[n],x=mx(a.lo0-a.dlo*.5),w=a.dlo*a.nx/360*1000,y=my(a.la0+a.dla*(a.ny-.5)),ht=my(a.la0-a.dla*.5)-y;
if(x>MV.x+MV.w||x+w<MV.x||y>MV.y+X.h||y+ht<MV.y)continue;
h=`<image href="${kdImg(a,day)}" x="${x}" y="${y}" width="${w}" height="${ht}" preserveAspectRatio="none"/>`+h}
let t='';if(MV.w<=3)for(const a of KDA.slice().reverse()){const cw=a.dlo/360*1000/px,st=Math.max(1,Math.ceil(38/cw)),gi=Math.round(a.lo0/a.dlo),gj=Math.round(a.la0/a.dla);
const i0=Math.max(0,Math.floor((X.X0-a.lo0)/a.dlo)),i1=Math.min(a.nx-1,Math.ceil((X.X1-a.lo0)/a.dlo)),j0=Math.max(0,Math.floor((X.Y0-a.la0)/a.dla)),j1=Math.min(a.ny-1,Math.ceil((X.Y1-a.la0)/a.dla));
/* satu angka per blok, di sel acak (tetap, tidak berubah saat digeser); nilai selalu dari titik tempat angka ditulis */
for(let bj=Math.floor((gj+j0)/st);bj<=Math.floor((gj+j1)/st);bj++)for(let bi=Math.floor((gi+i0)/st);bi<=Math.floor((gi+i1)/st);bi++){
const key=st+':'+bi+','+bj;if(seen.has(key)||kdRnd(bi,bj,3)<.15)continue;
const u=.2+.6*kdRnd(bi,bj,1),v=.2+.6*kdRnd(bi,bj,2),ci=Math.floor((bi+u)*st),cj=Math.floor((bj+v)*st),i=ci-gi,j=cj-gj;if(i<0||j<0||i>=a.nx||j>=a.ny)continue;
const d=-a.z[j*a.nx+i];if(d<=0)continue;seen.add(key);
/* bila satu sel lebih besar dari blok, geser di dalam sel itu saja */
const ox=st==1?u-.5:0,oy=st==1?v-.5:0;
t+=`<text transform="translate(${mx(a.lo0+(i+ox)*a.dlo)} ${my(a.la0+(j+oy)*a.dla)}) scale(${px})" font-size="${10+Math.round(kdRnd(bi,bj,4))}" text-anchor="middle" fill="${day?'#14222e':'#a9d4f7'}">${d}</text>`}}
g.innerHTML=h+t}
function kdCtl(it){const o=kdS(),row=(k,l)=>`<label style="display:flex;gap:8px;align-items:center;margin:5px 0;font-size:13px;color:var(--t)"><input type="checkbox" ${o[k]?'checked':''} onchange="kdSet('${k}',this.checked)" style="width:16px;min-height:0;height:16px;padding:0"> ${l}</label>`;
return `<div class="l" style="margin-top:8px">${kdT('Angka kedalaman (baru)','Depth numbers (new)')}</div>${row('on',kdT('Tampilkan &amp; zoom dekat','Show &amp; zoom closer'))}${row('day',kdT('Warna siang (area terunduh)','Day colours (saved areas)'))}
<button class="bt d sm" onclick="kdSet('on',1);kdGet()">${kdT('Unduh area layar ini','Download this view')}</button> <button class="bt d sm" onclick="kdDel()">${kdT('Hapus area ini','Delete this area')}</button>
<div id="kdmsg" role="status" style="font-size:13px;color:#f2b84b;margin:6px 0">${KDM}</div>
<div class="s" style="font-size:11px;margin:4px 0">${kdT('Meter, perkiraan GEBCO 2020 (±460 m). Area tersimpan: ','Metres, GEBCO 2020 estimate (±460 m). Saved areas: ')}${KDA.length}. ${kdT('Cadangan: ETOPO1 NOAA via AWS Terrain Tiles (Mapzen).','Backup: NOAA ETOPO1 via AWS Terrain Tiles (Mapzen).')} ${kdT('Bukan untuk navigasi.','Not for navigation.')}</div>`}
