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
kdMsg(kdT('Mengambil garis pantai…','Getting coastline…'));try{await kdMask(A)}catch(e){console.warn('pantai',e.message)}
await kdDb('readwrite',s=>s.put(A));
/* area lama yang seluruhnya tertutup area baru dibuang */
const cover=o=>o.lo0>=A.lo0&&o.la0>=A.la0&&o.lo0+o.dlo*o.nx<=A.lo0+A.dlo*A.nx&&o.la0+o.dla*o.ny<=A.la0+A.dla*A.ny;
if(A.m)for(const o of KDA.filter(cover)){await kdDb('readwrite',s=>s.delete(o.id));KDA=KDA.filter(q=>q!==o)}
KDA.push(A);kdMsg(!A.m?kdT('Tersimpan, tapi garis pantai detail gagal diambil. Selat sempit bisa terputus, coba unduh lagi.','Saved, but the detailed coastline failed. Narrow straits may look broken, try again.'):A.src?kdT('Tersimpan (data cadangan, lebih kasar ±1,8 km).','Saved (backup data, coarser ±1.8 km).'):kdT('Tersimpan. Bisa dibuka offline.','Saved. Works offline.'));kdRedraw()}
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
/* bentuk pantai: poligon air OpenStreetMap (OpenFreeMap, vector tile MVT) digambar jadi topeng 1 bit per piksel,
   grid sama persis dengan gambar (x bujur, y Mercator). Selat/sungai sempit tetap nyambung walau GEBCO membacanya daratan. */
const KD_OSM='https://tiles.openfreemap.org/planet';
const kdBox=a=>({x:mx(a.lo0-a.dlo*.5),w:a.dlo*a.nx/360*1000,y:my(a.la0+a.dla*(a.ny-.5)),h:my(a.la0-a.dla*.5)-my(a.la0+a.dla*(a.ny-.5))});
const kdScale=a=>Math.max(2,Math.min(8,Math.floor(1600/Math.max(a.nx,a.ny))));
function kdPb(b){let p=0;const num=()=>{let v=0,m=1,c;do{c=b[p++];v+=(c&127)*m;m*=128}while(c&128);return v};
return{more:()=>p<b.length,num,sub:()=>{const n=num(),r=b.subarray(p,p+n);p+=n;return r},skip:w=>{if(w==0)num();else if(w==2){const n=num();p+=n}else p+=w==1?8:4}}}
function kdWater(buf){const out=[],T=kdPb(buf);while(T.more()){const t=T.num();if(t!=26){T.skip(t&7);continue}
const L=kdPb(T.sub()),f=[];let name='',ext=4096;while(L.more()){const k=L.num();if(k==10)name=new TextDecoder().decode(L.sub());else if(k==18)f.push(L.sub());else if(k==40)ext=L.num();else L.skip(k&7)}
if(name!='water')continue;for(const b of f){const F=kdPb(b);let type=0,geo=null;while(F.more()){const k=F.num();if(k==24)type=F.num();else if(k==34)geo=F.sub();else F.skip(k&7)}
if(type==3&&geo)out.push({geo,ext})}}return out}
function kdPath(g,geo,X,Y){const G=kdPb(geo),zz=()=>{const v=G.num();return v%2?-(v+1)/2:v/2};let x=0,y=0;g.beginPath();
while(G.more()){const c=G.num(),cmd=c&7,n=c>>>3;if(cmd==7){g.closePath();continue}for(let i=0;i<n;i++){x+=zz();y+=zz();cmd==1?g.moveTo(X(x),Y(y)):g.lineTo(X(x),Y(y))}}g.fill()}
async function kdMask(a){const c=new AbortController(),tm=setTimeout(()=>c.abort(),45000);
try{const get=async u=>{const r=await fetch(u,{signal:c.signal});if(!r.ok)throw new Error('HTTP '+r.status);return r};
const url=(await(await get(KD_OSM)).json()).tiles[0],B=kdBox(a),W=a.nx*kdScale(a),H=a.ny*kdScale(a);
let z=12,x0,x1,y0,y1,sz;do{z--;sz=1000/2**z;x0=Math.floor(B.x/sz);x1=Math.floor((B.x+B.w)/sz);y0=Math.floor(B.y/sz);y1=Math.floor((B.y+B.h)/sz)}while((x1-x0+1)*(y1-y0+1)>48&&z>8);
const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d',{willReadFrequently:true});g.fillStyle='#fff';
const jobs=[];for(let tx=x0;tx<=x1;tx++)for(let ty=y0;ty<=y1;ty++)jobs.push((async()=>{const buf=new Uint8Array(await(await get(url.replace('{z}',z).replace('{x}',tx).replace('{y}',ty))).arrayBuffer());
for(const f of kdWater(buf))kdPath(g,f.geo,v=>(tx*sz+v/f.ext*sz-B.x)*W/B.w,v=>(ty*sz+v/f.ext*sz-B.y)*H/B.h)})());
await Promise.all(jobs);const d=g.getImageData(0,0,W,H).data,m=new Uint8Array(Math.ceil(W*H/8));let n=0;
for(let i=0;i<W*H;i++)if(d[i*4+3]>127){m[i>>3]|=1<<(i&7);n++}
if(!n)throw new Error('kosong');a.m=m;a.W=W;a.H=H}
finally{clearTimeout(tm)}}
const kdBit=(a,i)=>a.m[i>>3]>>(i&7)&1;
/* hapus area yang menutupi titik tengah layar */
async function kdDel(){const X=p8Ext(),la=(X.Y0+X.Y1)/2,lo=(X.X0+X.X1)/2,h=KDA.filter(a=>la>=a.la0&&la<=a.la0+a.dla*a.ny&&lo>=a.lo0&&lo<=a.lo0+a.dlo*a.nx);
if(!h.length)return kdMsg(kdT('Tidak ada area tersimpan di tengah layar','No saved area at the screen centre'));
try{for(const a of h)await kdDb('readwrite',s=>s.delete(a.id));KDA=KDA.filter(a=>!h.includes(a));kdMsg(kdT('Area dihapus','Area deleted'));kdRedraw()}catch(e){kdMsg(kdT('Gagal menghapus','Delete failed'))}}
/* gambar warna sekali per area & mode. Kedalaman diinterpolasi (bilinear) supaya pantai & kontur halus; baris mengikuti Mercator.
   Hanya tampilan: ketelitian data tidak bertambah. */
function kdImg(a,day){const k=day?'iD':'iN';if(a[k])return a[k];
const S8=kdScale(a),W=a.nx*S8,H=a.ny*S8,B=kdBox(a),y0=B.y,y1=B.y+B.h,cv=document.createElement('canvas');cv.width=W;cv.height=H;
const g=cv.getContext('2d'),im=g.createImageData(W,H),hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
/* 0 darat, 1-5 kedalaman, 6 air tanpa data */
const P=(day?['#f0df98','#67b4ea','#93ccf1','#b9def6','#d9eefb','#f4fafe','#a9c6da']:['#3a5470','#2a6ea8','#1b5285','#123e68','#0b2b4c','#06182d','#27465f']).map(hex),coast=hex(day?'#6b6a3a':'#a9c4e6'),iso=hex(day?'#4f8fc4':'#3f79ad');
const band=d=>d<10?1:d<20?2:d<50?3:d<200?4:5,lim=(v,m)=>Math.max(0,Math.min(m,v)),M=a.m&&a.W==W&&a.H==H;let up=new Uint8Array(W);
for(let j=0;j<H;j++){const y=y0+(y1-y0)*(j+.5)/H,la=Math.atan(Math.sinh((500-y)*Math.PI/500))*R2D,r=lim((la-a.la0)/a.dla,a.ny-1),r0=Math.floor(r),r1=Math.min(r0+1,a.ny-1),fr=r-r0,row=new Uint8Array(W);
for(let i=0;i<W;i++){const c=lim((i+.5)/S8-.5,a.nx-1),c0=Math.floor(c),c1=Math.min(c0+1,a.nx-1),fc=c-c0;
const z=[a.z[r0*a.nx+c0],a.z[r0*a.nx+c1],a.z[r1*a.nx+c0],a.z[r1*a.nx+c1]],w=[(1-fc)*(1-fr),fc*(1-fr),(1-fc)*fr,fc*fr];let b=0;
if(M){if(kdBit(a,j*W+i)){let s=0,t=0;for(let n=0;n<4;n++)if(z[n]<0){s-=z[n]*w[n];t+=w[n]}b=t>.001?band(s/t):6}}
else{const d=-(z[0]*w[0]+z[1]*w[1]+z[2]*w[2]+z[3]*w[3]);b=d<=0?0:band(d)}
row[i]=b;const l=i?row[i-1]:b,u=j?up[i]:b;let col=P[b];
if((!b)!=(!l)||(!b)!=(!u))col=coast;else if(b&&b<6&&((l!=b&&l<6)||(u!=b&&u<6)))col=iso;
const o=(j*W+i)*4;im.data[o]=col[0];im.data[o+1]=col[1];im.data[o+2]=col[2];im.data[o+3]=255}up=row}
g.putImageData(im,0,0);return a[k]=cv.toDataURL()}
const kdRnd=(a,b,c)=>{let h=Math.imul(a,374761393)^Math.imul(b,668265263)^Math.imul(c,1274126177);h=Math.imul(h^(h>>>13),1103515245);return((h^(h>>>16))>>>0)/4294967296};
/* titik angka bertingkat: tiap tingkat zoom hanya MENAMBAH titik; yang sudah tampil tidak pindah atau berubah */
function kdPts(a,L){a.pt=a.pt||{};if(a.pt[L])return a.pt[L];
const gi=Math.round(a.lo0/a.dlo),gj=Math.round(a.la0/a.dla),B=kdBox(a),M=a.m&&a.W;
const ok=(x,y)=>{const i=x-gi,j=y-gj;if(i<0||j<0||i>=a.nx||j>=a.ny||a.z[j*a.nx+i]>=0)return 0;if(!M)return 1;
const px=Math.floor((mx(a.lo0+i*a.dlo)-B.x)/B.w*a.W),py=Math.floor((my(a.la0+j*a.dla)-B.y)/B.h*a.H);return px>=0&&py>=0&&px<a.W&&py<a.H&&kdBit(a,py*a.W+px)};
const pick=(l,x,y)=>{const n=2**l;if(x*n>=gi+a.nx||(x+1)*n<=gi||y*n>=gj+a.ny||(y+1)*n<=gj)return null;if(!l)return ok(x,y)?[x,y]:null;
const st=Math.floor(kdRnd(x,y,l)*4);for(let k=0;k<4;k++){const c=(st+k)&3,r=pick(l-1,2*x+(c&1),2*y+(c>>1));if(r)return r}return null};
const acc=[];for(let l=7;l>=L;l--){const n=2**l,min=.6*n,grid=new Map(),put=p=>{const k=Math.floor(p[0]/n)+','+Math.floor(p[1]/n);(grid.get(k)||grid.set(k,[]).get(k)).push(p)};acc.forEach(put);
for(let y=Math.floor(gj/n);y<=Math.floor((gj+a.ny-1)/n);y++)for(let x=Math.floor(gi/n);x<=Math.floor((gi+a.nx-1)/n);x++){const p=pick(l,x,y);if(!p)continue;let near=0;
const cx=Math.floor(p[0]/n),cy=Math.floor(p[1]/n);for(let v=-1;v<=1&&!near;v++)for(let u=-1;u<=1;u++)if((grid.get((cx+u)+','+(cy+v))||[]).some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<min)){near=1;break}
if(!near){acc.push(p);put(p)}}}
return a.pt[L]=acc.map(p=>({k:p[0]+','+p[1],lo:p[0]*a.dlo,la:p[1]*a.dla,d:-a.z[(p[1]-gj)*a.nx+p[0]-gi],s:10+Math.round(kdRnd(p[0],p[1],9))}))}
function kdDraw(){const s=document.getElementById('mp');if(!s||!MV)return;let g=document.getElementById('kd');
if(!g){g=document.createElementNS('http://www.w3.org/2000/svg','g');g.id='kd';g.setAttribute('pointer-events','none')}
const ref=document.getElementById('bd')||document.getElementById('lx');if(ref&&g.nextElementSibling!==ref)ref.before(g);
const o=kdS();if(!o.on||MV.w>40){g.innerHTML='';return}
const X=p8Ext(),px=X.px,day=o.day,seen=new Set();let h='';
for(let n=KDA.length-1;n>=0;n--){const a=KDA[n],x=mx(a.lo0-a.dlo*.5),w=a.dlo*a.nx/360*1000,y=my(a.la0+a.dla*(a.ny-.5)),ht=my(a.la0-a.dla*.5)-y;
if(x>MV.x+MV.w||x+w<MV.x||y>MV.y+X.h||y+ht<MV.y)continue;
h=`<image href="${kdImg(a,day)}" x="${x}" y="${y}" width="${w}" height="${ht}" preserveAspectRatio="none"/>`+h}
let t='';if(MV.w<=3)for(const a of KDA.slice().reverse()){const cw=a.dlo/360*1000/px,L=Math.max(0,Math.min(7,Math.ceil(Math.log2(32/cw))));
for(const p of kdPts(a,L)){if(p.lo<X.X0||p.lo>X.X1||p.la<X.Y0||p.la>X.Y1||seen.has(p.k))continue;seen.add(p.k);
t+=`<text transform="translate(${mx(p.lo)} ${my(p.la)}) scale(${px})" font-size="${p.s}" text-anchor="middle" fill="${day?'#14222e':'#a9d4f7'}">${p.d}</text>`}}
g.innerHTML=h+t}
/* ===== garis jalur auto mengikuti air di area terunduh (TAMPILAN saja; jarak & ETA tidak diubah) =====
   A* di topeng air OSM; biaya lebih mahal dekat pantai & jauh dari jalur asli. Tidak memperhitungkan kedalaman / TSS. */
const KDRC=new Map();
function kdGrid(a){if(a.g)return a.g;const f=2,W=Math.floor(a.W/f),H=Math.floor(a.H/f),d=new Uint8Array(W*H),q=[];
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(kdBit(a,(y*f+1)*a.W+x*f+1))d[i]=8;else q.push(i)}
for(let h=0;h<q.length;h++){const i=q[h],x=i%W,v=d[i]+1;if(v>=8)continue;for(const n of[x?i-1:-1,x<W-1?i+1:-1,i-W,i+W])if(n>=0&&n<d.length&&d[n]>v){d[n]=v;q.push(n)}}
return a.g={W,H,d}}
/* sel air terdekat (maks. 25 sel) */
function kdNear(G,x,y){x=Math.round(x);y=Math.round(y);for(let r=0;r<=25;r++){let best=-1,bd=1e9;for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++){if(Math.max(Math.abs(u),Math.abs(v))!=r)continue;const X=x+u,Y=y+v;if(X<0||Y<0||X>=G.W||Y>=G.H||!G.d[Y*G.W+X])continue;const k=u*u+v*v;if(k<bd){bd=k;best=Y*G.W+X}}if(best>=0)return best}return -1}
function kdAstar(G,s,t,off){const{W,H,d}=G,g=new Float32Array(W*H).fill(1e9),from=new Int32Array(W*H).fill(-1),done=new Uint8Array(W*H),F=[],N=[];
const push=(f,n)=>{let i=F.length;F.push(f);N.push(n);while(i){const p=(i-1)>>1;if(F[p]<=f)break;F[i]=F[p];N[i]=N[p];i=p}F[i]=f;N[i]=n};
const pop=()=>{const top=N[0],f=F.pop(),n=N.pop();if(F.length){let i=0;for(;;){let c=2*i+1;if(c>=F.length)break;if(c+1<F.length&&F[c+1]<F[c])c++;if(F[c]>=f)break;F[i]=F[c];N[i]=N[c];i=c}F[i]=f;N[i]=n}return top};
const tx=t%W,ty=t/W|0;g[s]=0;push(0,s);
while(F.length){const u=pop();if(u==t){const p=[];for(let k=t;k>=0;k=from[k])p.push([k%W,k/W|0]);return p.reverse()}if(done[u])continue;done[u]=1;const x=u%W,y=u/W|0;
for(let v=-1;v<=1;v++)for(let w=-1;w<=1;w++){const X=x+w,Y=y+v;if((!v&&!w)||X<0||Y<0||X>=W||Y>=H)continue;const n=Y*W+X;if(!d[n]||done[n])continue;
const c=g[u]+(v&&w?1.414:1)*(1+(8-d[n])*.5+off(n));if(c<g[n]){g[n]=c;from[n]=u;push(c+Math.hypot(X-tx,Y-ty),n)}}}
return null}
/* sederhanakan (Douglas-Peucker, 1 sel) */
function kdSimp(p){if(p.length<3)return p;const[a,b]=[p[0],p[p.length-1]],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;let m=0,k=0;
for(let i=1;i<p.length-1;i++){const e=Math.abs(dy*(p[i][0]-a[0])-dx*(p[i][1]-a[1]))/l;if(e>m){m=e;k=i}}return m>1?kdSimp(p.slice(0,k+1)).slice(0,-1).concat(kdSimp(p.slice(k))):[a,b]}
/* L3.9.1: gabungkan area unduhan yang bersentuhan, lalu cocokkan alur dengan airnya */
const KDG=new Map();
/* kotak pantai detail: selat (kecuali terusan) + ruas mana pun yang memotong daratan; berlaku walau belum diunduh */
const kdLa=y=>Math.atan(Math.sinh((500-y)*Math.PI/500))*180/Math.PI,kdLo=x=>((x/1000*360)%360+360)%360-180;
function kdPantai(pts){if(!window.LXD){if(typeof lxLoad=='function')lxLoad();return[]}
const out=[],kotak=(lo0,lo1,la0,la1,m)=>{const x=mx(lo0-m),X=mx(lo1+m),y=my(la1+m),Y=my(la0-m);out.push({x,y,X,Y,A:[],cell:Math.max(.003*1000/360,(X-x)/900)})};
const terusan=typeof STR=='undefined'?[]:STR.filter(s=>s.id=='sue'||s.id=='pan').flatMap(s=>s.p);
let lo=pts.map(p=>p[0]),x0=Math.min(...lo),x1=Math.max(...lo);
if(typeof STR!='undefined')for(const s of STR){if(s.id=='sue'||s.id=='pan')continue;const la=s.p.map(p=>p[0]),l=s.p.map(p=>p[1]),a=Math.min(...l),b=Math.max(...l);
 if(pts.some((p,i)=>i&&Math.min(p[0],pts[i-1][0])<=mx(b+1)&&Math.max(p[0],pts[i-1][0])>=mx(a-1)&&Math.min(p[1],pts[i-1][1])<=my(Math.min(...la)-1)&&Math.max(p[1],pts[i-1][1])>=my(Math.max(...la)+1)))kotak(a,b,Math.min(...la),Math.max(...la),.35)}
for(let i=1;i<pts.length;i++){const p=pts[i-1],q=pts[i],n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/8)||1;
 for(let k=0;k<n;k++){const a=[kdLo(p[0]+(q[0]-p[0])*k/n),kdLa(p[1]+(q[1]-p[1])*k/n)],b=[kdLo(p[0]+(q[0]-p[0])*(k+1)/n),kdLa(p[1]+(q[1]-p[1])*(k+1)/n)];
  const l0=Math.min(a[0],b[0]),l1=Math.max(a[0],b[0]),t0=Math.min(a[1],b[1]),t1=Math.max(a[1],b[1]);if(l1-l0>20||terusan.some(c=>c[1]>l0-.5&&c[1]<l1+.5&&c[0]>t0-.5&&c[0]<t1+.5))continue;
  const w=daratMask(l0-.02,l1+.02,t0-.02,t1+.02,Math.min(900,Math.ceil((l1-l0+.04)/.004)),Math.min(900,Math.ceil((t1-t0+.04)/.004))),m=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.004);
  for(let j=1;j<m;j++)if(!w(a[0]+(b[0]-a[0])*j/m,a[1]+(b[1]-a[1])*j/m)){kotak(l0,l1,t0,t1,.5);break}}}
return out}
function kdFit(pts){if(pts.length<2)return pts;const C=[];let gagal=0;
const gabung=c=>{for(let i=C.length-1;i>=0;i--){const o=C[i];if(c.x<=o.X&&o.x<=c.X&&c.y<=o.Y&&o.y<=c.Y){c={x:Math.min(c.x,o.x),y:Math.min(c.y,o.y),X:Math.max(c.X,o.X),Y:Math.max(c.Y,o.Y),A:c.A.concat(o.A),cell:Math.min(c.cell,o.cell)};C.splice(i,1);i=C.length}}C.push(c)};
if(kdS().on)for(const a of KDA){if(!a.m)continue;const B=kdBox(a);gabung({x:B.x,y:B.y,X:B.x+B.w,Y:B.y+B.h,A:[[a,B]],cell:B.w/a.W})}
kdPantai(pts).forEach(gabung);
let out=pts;for(const c of C){const cell=Math.max(c.cell,(c.X-c.x)/1200,(c.Y-c.y)/1200),inside=p=>p[0]>=c.x&&p[0]<=c.X&&p[1]>=c.y&&p[1]<=c.Y;
const D=[out[0]];for(let i=1;i<out.length;i++){const p=out[i-1],q=out[i],n=Math.min(4000,Math.max(1,Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/(cell*4))));for(let k=1;k<=n;k++)D.push([p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n])}
if(!D.some(inside))continue;
const gk=[c.x,c.y,c.X,c.Y,cell].map(v=>v.toFixed(4))+c.A.map(z=>z[0].id+z[0].m.length)+!!window.LXD;let simpan=KDG.get(gk);if(!simpan){if(KDG.size>5)KDG.delete(KDG.keys().next().value);KDG.set(gk,simpan={})}
const darat=!simpan.d&&window.LXD&&daratMask(kdLo(c.x),kdLo(c.x)+(c.X-c.x)*.36,kdLa(c.Y),kdLa(c.y),Math.min(1500,Math.ceil((c.X-c.x)/cell*1.5)),Math.min(1500,Math.ceil((c.Y-c.y)/cell*1.5)));
const water=(x,y)=>{for(const[a,B]of c.A){const u=Math.floor((x-B.x)/B.w*a.W),v=Math.floor((y-B.y)/B.h*a.H);if(u>=0&&v>=0&&u<a.W&&v<a.H)return kdBit(a,v*a.W+u)}
return darat?darat(kdLo(x),kdLa(y)):!jLand(kdLa(y),kdLo(x))};
const R=[];let i=0,hit=0;while(i<D.length){if(!inside(D[i])){R.push(D[i++]);continue}let j=i;while(j+1<D.length&&inside(D[j+1]))j++;
const part=D.slice(i,j+1),f=part.length>1&&fitAir({x:c.x,y:c.y,w:c.X-c.x,h:c.Y-c.y},cell,water,part,simpan);
if(f===false)gagal=1;if(f){hit=1;if(!i)R.push(D[0]);R.push(...f);if(j==D.length-1)R.push(D[j])}else R.push(...part);i=j+1}
if(hit)out=R}
if(out!==pts){const u=[out[0]];for(let i=1;i<out.length-1;i++){const p=u[u.length-1],q=out[i],r=out[i+1],vx=r[0]-p[0],vy=r[1]-p[1];if(Math.abs(vx*(q[1]-p[1])-vy*(q[0]-p[0]))>1e-4*Math.hypot(vx,vy)||Math.hypot(vx,vy)>8)u.push(q)}u.push(out[out.length-1]);out=u}
if(gagal){out=out.slice();out.gagal=1}return out}
function kdRoute(p){return p}
/* ===== simpan / muat file peta (offline) ===== */
const kdB64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
const kdU8=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
function kdExport(){if(!KDA.length)return kdMsg(kdT('Belum ada area tersimpan','No saved areas yet'));
const areas=KDA.map(a=>({id:a.id,la0:a.la0,lo0:a.lo0,dla:a.dla,dlo:a.dlo,ny:a.ny,nx:a.nx,src:a.src,z:kdB64(new Uint8Array(a.z.buffer)),...(a.m?{W:a.W,H:a.H,m:kdB64(a.m)}:{})}));
const u=URL.createObjectURL(new Blob([JSON.stringify({type:'nv-kd',v:1,areas})],{type:'application/json'})),e=document.createElement('a');
e.href=u;e.download='peta-kedalaman-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(e);e.click();e.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);
kdMsg(kdT('File dibuat ('+areas.length+' area). Cek folder Download.','File created ('+areas.length+' areas). Check Downloads.'))}
/* periksa isi file sebelum disimpan */
function kdParse(o){const int=(v,m)=>Number.isInteger(v)&&v>=2&&v<=m,num=Number.isFinite;
if(!int(o.nx,600)||!int(o.ny,600)||![o.id,o.la0,o.lo0,o.dla,o.dlo].every(num)||!(o.dla>0&&o.dlo>0&&o.dla*o.ny<=3&&o.dlo*o.nx<=3&&Math.abs(o.la0)<=85&&Math.abs(o.lo0)<=180))throw new Error('format');
const z=kdU8(o.z);if(z.length!=o.nx*o.ny*2)throw new Error('format');
const a={id:o.id,la0:o.la0,lo0:o.lo0,dla:o.dla,dlo:o.dlo,ny:o.ny,nx:o.nx,z:new Int16Array(z.buffer)};if(o.src)a.src='ETOPO1';
if(o.m){const m=kdU8(o.m);if(!int(o.W,4800)||!int(o.H,4800)||m.length!=Math.ceil(o.W*o.H/8))throw new Error('format');Object.assign(a,{W:o.W,H:o.H,m})}return a}
async function kdImport(el){const f=el.files&&el.files[0];el.value='';if(!f)return;
try{if(f.size>60e6)throw new Error(kdT('file terlalu besar','file too large'));const j=JSON.parse(await f.text());if(j.type!='nv-kd'||!Array.isArray(j.areas)||!j.areas.length)throw new Error(kdT('bukan file peta','not a map file'));
const A=j.areas.map(kdParse);for(const a of A){await kdDb('readwrite',s=>s.put(a));KDA=KDA.filter(q=>q.id!==a.id);KDA.push(a)}
KDRC.clear();kdSet('on',1);kdMsg(kdT(A.length+' area dimuat. Buka petanya di lokasi area.',A.length+' areas loaded.'))}
catch(e){kdMsg(kdT('Gagal memuat file: ','Load failed: ')+e.message)}}
function kdCtl(it){const o=kdS(),row=(k,l)=>`<label style="display:flex;gap:8px;align-items:center;margin:5px 0;font-size:13px;color:var(--t)"><input type="checkbox" ${o[k]?'checked':''} onchange="kdSet('${k}',this.checked)" style="width:16px;min-height:0;height:16px;padding:0"> ${l}</label>`;
return `<div class="l" style="margin-top:8px">${kdT('Angka kedalaman (baru)','Depth numbers (new)')}</div>${row('on',kdT('Tampilkan &amp; zoom dekat','Show &amp; zoom closer'))}${row('day',kdT('Warna siang (area terunduh)','Day colours (saved areas)'))}
<button class="bt d sm" onclick="kdSet('on',1);kdGet()">${kdT('Unduh area layar ini','Download this view')}</button> <label class="bt d sm" style="display:inline-block;cursor:pointer">${kdT('Muat file peta','Load map file')}<input type="file" accept=".json,application/json" onchange="kdImport(this)" style="display:none"></label> <button class="bt d sm" onclick="kdExport()">${kdT('Simpan ke file','Save to file')}</button> <button class="bt d sm" onclick="kdDel()">${kdT('Hapus area ini','Delete this area')}</button>
<div id="kdmsg" role="status" style="font-size:13px;color:#f2b84b;margin:6px 0">${KDM}</div>
<div class="s" style="font-size:11px;margin:4px 0">${kdT('Meter, perkiraan GEBCO 2020 (±460 m). Area tersimpan: ','Metres, GEBCO 2020 estimate (±460 m). Saved areas: ')}${KDA.length}. ${kdT('Cadangan: ETOPO1 NOAA via AWS Terrain Tiles (Mapzen).','Backup: NOAA ETOPO1 via AWS Terrain Tiles (Mapzen).')} ${kdT('Pantai','Coast')}: © OpenMapTiles © OpenStreetMap (OpenFreeMap). ${kdT('Area lama: unduh ulang supaya selat nyambung.','Old areas: download again to connect straits.')} ${kdT('Bukan untuk navigasi.','Not for navigation.')}</div>`}
