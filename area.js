/* © 2026 Alkarim Aprillyanto. Seluruh hak dilindungi. Dilarang menyalin atau menjual ulang tanpa izin tertulis. */
/* ===== AREA PENANDA & GARIS BATAS NEGARA (L2.0) =====
   AI NOTES: dimuat setelah peta.js/lapis2.js/kiriman.js, SEBELUM <script> utama (jangan pakai I18N di sini; pakai zT(id,en)).
   (1) AREA PENANDA: S.set.zn = [{id,t:'r'|'c'|'l',n,col,p:[[la,lo],...]}]  r = persegi (2 sudut), c = lingkaran (pusat + titik tepi; radius = jarak lingkaran besar),
       l = garis (>=2 titik). Digambar oleh znOvl() (dipanggil dari ovl() bila layer S.set.ly.zn). Mode gambar ZN.mode; ketukan peta masuk lewat znTap() dari p8Tap() (peta.js).
       Panel di <div id="zpn"> (index.html, di bawah #rl). Tombol ⬚ di p8Btns() membuka panel. Penggaris (RU) dan mode area saling mematikan.
   (2) GARIS BATAS NEGARA: grup #bd berisi sisi cincin GEO yang dipakai bersama dua negara (sisi yang sama persis berlawanan arah) = perbatasan darat.
       Digambar saat MV.w<=300, di antara #dl dan #wz/#lx, lebar tetap (vector-effect di <path>), supaya batas tidak hilang saat daratan detail (ld2/dl) menutupi daratan dasar
       dan tidak makin tebal saat zoom. Jangan memakai <use> untuk grup ini (dtl() di jalur.js menyembunyikan <use> langsung di SVG). */
const zT=(a,b)=>LG=='en'?b:a,ZN={mode:'',pts:[],open:0,ed:''},ZCOL=['#22d3ee','#a3e635','#f472b6','#fb923c','#c084fc','#facc15'],ZIC={r:'▭',c:'◯',l:'╱'};
let ZB=null;
const znList=()=>S.set.zn||(S.set.zn=[]);
const znLocked=()=>!!(ZN.mode||ZN.ed);
function znToggle(){ZN.open=!ZN.open;if(!ZN.open){znCancel(true);ZN.ed=''}znRefresh();if(MV&&document.getElementById('mp'))ovl()}
function znEdit(id){ZN.ed=ZN.ed==id?'':id;ZN.mode='';ZN.pts=[];if(typeof RU!='undefined'&&RU.on&&typeof p8RuOn=='function')p8RuOn();znRefresh();ovl()}
/* L2.0b: sunting area — seret titik putih = ubah bentuk, seret tempat lain = pindahkan seluruh area. Peta terkunci (tidak bergeser) selama menggambar/menyunting; zoom tetap bisa (tombol +/−, cubit saat menggambar). */
let ZD=null;
const znHandles=z=>z.t=='c'?[z.p[0],znDest(z.p[0][0],z.p[0][1],Math.PI/2,znRad(z))]:z.p;
function znDown(e){if(ZD)return true;if(!ZN.ed)return false;const z=znList().find(q=>q.id==ZN.ed);if(!z)return false;let b=-1,bd=34;znHandles(z).forEach((p,i)=>{const q=p8Scr({la:p[0],lo:p[1]}),d=Math.hypot(q[0]-e.clientX,q[1]-e.clientY);if(d<bd){bd=d;b=i}});
ZD={z,i:b,id:e.pointerId,last:p8Ll(e.clientX,e.clientY)};try{document.getElementById('mp').setPointerCapture(e.pointerId)}catch(x){}return true}
function znMove(e){if(!ZD)return false;if(e.pointerId!=ZD.id)return true;const z=ZD.z,n=p8Ll(e.clientX,e.clientY),nl=lo=>((lo+540)%360)-180,cl=la=>Math.max(-85,Math.min(85,la));
if(ZD.i>=0){if(z.t=='c'){if(ZD.i==0)z.p[0]=[cl(n.la),nl(n.lo)];else z.r=Math.max(.2,gcDist({la:z.p[0][0],lo:z.p[0][1]},n))}else z.p[ZD.i]=[cl(n.la),nl(n.lo)]}
else{const dla=n.la-ZD.last.la,dlo=n.lo-ZD.last.lo;z.p=z.p.map(p=>[cl(p[0]+dla),nl(p[1]+dlo)]);ZD.last=n}
ovl();return true}
function znUp(e){if(!ZD)return false;if(e.pointerId==ZD.id){ZD=null;persist();znRefresh()}return true}
function znStart(m){ZN.ed='';if(typeof RU!='undefined'&&RU.on&&typeof p8RuOn=='function')p8RuOn();ZN.mode=m;ZN.pts=[];S.set.ly={...p8Ly(),zn:1};persist();znRefresh();if(typeof ovl=='function'&&MV)ovl()}
function znCancel(q){ZN.mode='';ZN.pts=[];if(!q){znRefresh();if(typeof ovl=='function'&&MV)ovl()}}
function znTap(cx,cy){if(!ZN.mode)return false;const p=p8Ll(cx,cy);ZN.pts.push([p.la,p.lo]);
if(ZN.mode!='l'&&ZN.pts.length>=2)return znFinish(),true;znRefresh();ovl();return true}
function znFinish(){const m=ZN.mode,P=ZN.pts.slice();if(!m||P.length<2){toast(zT('Minimal 2 titik','At least 2 points'));return}
const L=znList(),inp=document.getElementById('znn'),col=(document.getElementById('znc')||{}).value||ZCOL[L.length%ZCOL.length],n=(inp&&inp.value.trim())||(zT('Area ','Area ')+(L.length+1));
const nz={id:'ZN-'+Date.now().toString(36),t:m,n,col,p:P};if(m=='c'){nz.p=[P[0]];nz.r=Math.max(.2,gcDist({la:P[0][0],lo:P[0][1]},{la:P[1][0],lo:P[1][1]}))}L.push(nz);persist();ZN.mode='';ZN.pts=[];znRefresh();ovl();toast(zT('Area tersimpan ✓','Area saved ✓'))}
function znDel(id){if(!confirm(zT('Hapus area ini?','Delete this area?')))return;if(ZN.ed==id)ZN.ed='';S.set.zn=znList().filter(z=>z.id!=id);persist();znRefresh();ovl()}
function znRename(id){const z=znList().find(q=>q.id==id);if(!z)return;const v=prompt(zT('Nama area','Area name'),z.n);if(v&&v.trim()){z.n=v.trim();persist();znRefresh();ovl()}}
function znGo(id){const z=znList().find(q=>q.id==id);if(!z)return;const A=znPoly(z).map(v=>[v[0],v[1]]);let c=A[0][1];const xs=[],ys=[];A.forEach(a=>{c=unw(a[1],c);xs.push(mx(c));ys.push(my(a[0]))});
const a=Math.min(...xs),b=Math.max(...xs),e=Math.min(...ys),f=Math.max(...ys);let w=Math.max(b-a,(f-e)/AR,4)*1.5;w=Math.min(1000,w);MV={x:(a+b)/2-w/2,y:(e+f)/2-w*AR/2,w};S.set.ly={...p8Ly(),zn:1};persist();mvApply()}
/* geometri */
function znDest(la,lo,brg,nm){const d=nm/3440.065,f=la*D2R,l=lo*D2R,f2=Math.asin(Math.sin(f)*Math.cos(d)+Math.cos(f)*Math.sin(d)*Math.cos(brg)),l2=l+Math.atan2(Math.sin(brg)*Math.sin(d)*Math.cos(f),Math.cos(d)-Math.sin(f)*Math.sin(f2));return[f2*R2D,l2*R2D]}
function znRad(z){return z.r!=null?z.r:gcDist({la:z.p[0][0],lo:z.p[0][1]},{la:z.p[1][0],lo:z.p[1][1]})}
function znPoly(z){const P=z.p;if(z.t=='l')return P.map(a=>[a[0],a[1]]);
if(z.t=='r'){const a=P[0],b=P[1],lo2=unw(b[1],a[1]);return[[a[0],a[1]],[a[0],lo2],[b[0],lo2],[b[0],a[1]]]}
const r=znRad(z),o=[];for(let i=0;i<72;i++)o.push(znDest(P[0][0],P[0][1],i*Math.PI/36,r));return o}
function znSize(z){const nf=v=>p8nf(v);if(z.t=='l'){let d=0;for(let i=1;i<z.p.length;i++)d+=gcDist({la:z.p[i-1][0],lo:z.p[i-1][1]},{la:z.p[i][0],lo:z.p[i][1]});return nf(d)+' nm'}
if(z.t=='c')return zT('radius ','radius ')+nf(znRad(z))+' nm';const a=z.p[0],b=z.p[1],h=Math.abs(a[0]-b[0])*60,w=Math.abs(unw(b[1],a[1])-a[1])*60*Math.cos((a[0]+b[0])/2*D2R);return nf(w)+' × '+nf(h)+' nm'}
/* gambar di peta */
function znOvl(px,fs,r){const L=znList(),loC=(MV.x+MV.w/2)/1000*360-180;let h='';
const tx=(c)=>`font-size="${fs}" font-weight="700" fill="${c}" stroke="#06101d" stroke-width="3" style="paint-order:stroke" vector-effect="non-scaling-stroke"`,
pts=A=>{let q=loC;return A.map(a=>{q=unw(a[1],q);return[mx(q),my(a[0])]})},
str=A=>A.map(v=>v[0].toFixed(2)+','+v[1].toFixed(2)).join(' ');
const draw=(z,prev)=>{const A=pts(znPoly(z));if(!A.length)return'';let s='';const col=z.col,dash=prev?'stroke-dasharray="6 4"':'';
if(z.t=='l')s+=`<polyline points="${str(A)}" fill="none" stroke="${col}" stroke-width="3" ${dash} stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
else s+=`<polygon points="${str(A)}" fill="${col}" fill-opacity=".16" stroke="${col}" stroke-width="2.4" ${dash} stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
if(z.t=='l')z.p.forEach(p=>{const q=pts([p])[0];s+=`<circle cx="${q[0]}" cy="${q[1]}" r="${r*.6}" fill="${col}" stroke="#06101d" stroke-width="1" vector-effect="non-scaling-stroke"/>`});
let ax=1e9,ay=1e9;A.forEach(v=>{if(v[1]<ay||(v[1]==ay&&v[0]<ax)){ax=v[0];ay=v[1]}});
if(!prev)s+=`<text x="${(z.t=='c'?pts([z.p[0]])[0][0]:ax).toFixed(2)}" y="${(z.t=='c'?pts([z.p[0]])[0][1]:ay-r*.8).toFixed(2)}" ${z.t=='c'?'text-anchor="middle"':''} ${tx(col)}>${esc(z.n)} · ${znSize(z)}</text>`;return s};
L.forEach(z=>{h+=draw(z,0);if(ZN.ed==z.id)znHandles(z).forEach(p=>{const q=pts([p])[0];h+=`<circle cx="${q[0]}" cy="${q[1]}" r="${r*1.3}" fill="#fff" fill-opacity=".9" stroke="${z.col}" stroke-width="3" vector-effect="non-scaling-stroke"/>`})});
if(ZN.mode&&ZN.pts.length){const q=pts(ZN.pts);q.forEach(v=>{h+=`<circle cx="${v[0]}" cy="${v[1]}" r="${r*.8}" fill="#fff" stroke="#06101d" stroke-width="1.5" vector-effect="non-scaling-stroke"/>`});
if(ZN.mode=='l'&&ZN.pts.length>1)h+=`<polyline points="${str(q)}" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="6 4" vector-effect="non-scaling-stroke"/>`}
return h}
/* panel */
function znPanelHtml(){if(!ZN.open)return'';const L=znList(),en=LG=='en',b=(m,t)=>`<button class="bt ${ZN.mode==m?'':'d'} sm" onclick="znStart('${m}')">${t}</button>`,
msg=ZN.ed?zT('Mode pindah: seret titik putih untuk mengubah bentuk, seret di tempat lain untuk memindahkan area. Peta terkunci; zoom dengan tombol + / −. Tekan ✥ lagi untuk selesai.','Move mode: drag a white point to reshape, drag elsewhere to move the area. The map is locked; zoom with the + / − buttons. Press ✥ again to finish.'):ZN.mode=='r'?zT('Peta terkunci (hanya zoom). Ketuk 2 sudut persegi.','Map locked (zoom only). Tap 2 corners of the rectangle.'):ZN.mode=='c'?zT('Peta terkunci (hanya zoom). Ketuk pusat, lalu titik di tepi lingkaran.','Map locked (zoom only). Tap the centre, then a point on the circle edge.'):ZN.mode=='l'?zT('Peta terkunci (hanya zoom). Ketuk titik-titik garis, lalu tekan Selesai.','Map locked (zoom only). Tap the line points, then press Done.'):zT('Pilih bentuk untuk mulai menggambar.','Choose a shape to start drawing.');
return `<div class="cd" style="padding:10px;max-height:50vh;overflow:auto"><div class="flex justify-between items-center"><b>⬚ ${zT('Area penanda','Marked areas')}</b><button class="bt d sm" onclick="znToggle()" aria-label="${zT('Tutup','Close')}">✕</button></div>
<div class="grid grid-cols-2 gap-2 mt-2"><input id="znn" placeholder="${zT('Nama area (opsional)','Area name (optional)')}"><select id="znc">${ZCOL.map((c,i)=>`<option value="${c}" style="color:${c}">● ${zT('Warna','Colour')} ${i+1}</option>`).join('')}</select></div>
<div class="flex gap-2 mt-2" style="flex-wrap:wrap">${b('r','▭ '+zT('Persegi','Rectangle'))}${b('c','◯ '+zT('Lingkaran','Circle'))}${b('l','╱ '+zT('Garis','Line'))}${ZN.mode=='l'&&ZN.pts.length>=2?`<button class="bt sm" onclick="znFinish()">✓ ${zT('Selesai','Done')}</button>`:''}${ZN.mode?`<button class="bt x sm" onclick="znCancel()">${zT('Batal','Cancel')}</button>`:''}</div>
<div class="s mt-2">${msg}</div>
${L.length?L.map(z=>`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-top:1px solid #1d3452"><span style="min-width:0"><b style="color:${z.col}">${ZIC[z.t]}</b> ${esc(z.n)}<br><span class="s">${znSize(z)}</span></span><span class="flex gap-2"><button class="bt ${ZN.ed==z.id?'':'d'} sm" onclick="znEdit('${z.id}')" aria-label="${zT('Pindah / ubah','Move / edit')}">✥</button><button class="bt d sm" onclick="znGo('${z.id}')">🎯</button><button class="bt d sm" onclick="znRename('${z.id}')">✎</button><button class="bt x sm" onclick="znDel('${z.id}')">🗑</button></span></div>`).join(''):`<div class="s mt-2">${zT('Belum ada area tersimpan.','No saved areas yet.')}</div>`}
<div class="s mt-2">${zT('Area tersimpan di perangkat ini (ikut Backup JSON). Nyalakan/matikan di 📚 “Area penanda saya”.','Areas are stored on this device (included in the JSON backup). Toggle in 📚 “My marked areas”.')}</div></div>`}
function znRefresh(){const e=document.getElementById('zpn');if(e){const n=document.getElementById('znn'),v=n?n.value:'',c=document.getElementById('znc'),cv=c?c.value:'';e.innerHTML=znPanelHtml();const n2=document.getElementById('znn'),c2=document.getElementById('znc');if(n2)n2.value=v;if(c2&&cv)c2.value=cv}
const b=document.getElementById('znb');if(b)b.className='bt sm '+(ZN.open?'':'d')}
/* ===== garis batas negara ===== */
function bdBuild(){if(ZB!==null)return ZB;/* L2.0c: pakai data batas Natural Earth 1:50m (batas-data.js, BRD). Cincin GEO kasar (di bawah) hanya cadangan: hasilnya bergerigi/acak saat zoom */
try{if(typeof BRD!='undefined'&&BRD.length){let d='';for(const L of BRD){let x=L[0],y=L[1];d+='M'+mx(x/100).toFixed(2)+' '+my(y/100).toFixed(2);for(let i=2;i<L.length;i+=2){x+=L[i];y+=L[i+1];d+='L'+mx(x/100).toFixed(2)+' '+my(y/100).toFixed(2)}}return ZB=d}}catch(e){}
let out='';try{const G=typeof GEO!='undefined'?GEO:null;if(!G)return ZB='';
/* L2.0b: batas = potongan cincin negara A yang berada <=THR (1/50 derajat) dari cincin negara LAIN. Dulu hanya sisi yang persis sama -> batas putus-putus/acak saat zoom. */
const THR=1.3,CS=4,R=[],grid=new Map(),gk=(x,y)=>Math.floor(x/CS)+','+Math.floor(y/CS);let ci=0;
for(const[n,rs]of G){for(const f of rs){let x=f[0],y=f[1];const P=[[x,y]];for(let i=2;i<f.length;i+=2){x+=f[i];y+=f[i+1];P.push([x,y])}R.push([ci,P]);
for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(1,Math.ceil(L/.8));for(let k=0;k<m;k++){const px=a[0]+(b[0]-a[0])*k/m,py=a[1]+(b[1]-a[1])*k/m,key=gk(px,py);let c=grid.get(key);if(!c)grid.set(key,c=[]);c.push(px,py,ci)}}}ci++}
const near=(px,py,own)=>{const cx=Math.floor(px/CS),cy=Math.floor(py/CS);let best=-1;for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){const c=grid.get((cx+dx)+','+(cy+dy));if(!c)continue;for(let i=0;i<c.length;i+=3){if(c[i+2]==own)continue;if(Math.hypot(c[i]-px,c[i+1]-py)<=THR){if(best<0||c[i+2]<best)best=c[i+2]}}}return best};
for(const[own,P]of R){let cur=null;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(1,Math.ceil(L/.8));let hit=0,oth=1e9;for(let k=0;k<=m;k++){const o=near(a[0]+(b[0]-a[0])*k/m,a[1]+(b[1]-a[1])*k/m,own);if(o>=0){hit++;if(o<oth)oth=o}}
if(hit>=(m+1)*.75&&own<oth){if(!cur||cur[0]!=a[0]||cur[1]!=a[1])out+='M'+mx(a[0]/50).toFixed(2)+' '+my(a[1]/50).toFixed(2);out+='L'+mx(b[0]/50).toFixed(2)+' '+my(b[1]/50).toFixed(2);cur=b}else cur=null}}}catch(e){out=''}return ZB=out}
/* ===== terusan (L2.0b): data pesisir tidak memuat Terusan Suez/Panama -> digambar sebagai garis air (lat,lon) ===== */
const CANALS=[['Terusan Suez','Suez Canal',[[31.27,32.31],[31.10,32.34],[30.80,32.33],[30.60,32.28],[30.45,32.34],[30.33,32.38],[30.20,32.44],[30.05,32.55],[29.93,32.56]]],['Terusan Panama','Panama Canal',[[9.38,-79.92],[9.27,-79.92],[9.17,-79.84],[9.10,-79.70],[9.05,-79.62],[8.95,-79.57]]]];
function caDraw(ref){let g=document.getElementById('ca');if(!MV||MV.w>300){if(g)g.style.display='none';return}
if(!g){g=document.createElementNS('http://www.w3.org/2000/svg','g');g.id='ca';g.setAttribute('pointer-events','none')}ref.before(g);g.style.display='';
const px=MV.w/(document.getElementById('mp').clientWidth||340),sea=(typeof P8C!='undefined'&&P8C.sea)||'#27507a';let h='';
CANALS.forEach(c=>{const A=c[2].map(v=>mx(v[1]).toFixed(3)+','+my(v[0]).toFixed(3)).join(' ');h+=`<polyline points="${A}" fill="none" stroke="#6fa4dc" stroke-width="4.6" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><polyline points="${A}" fill="none" stroke="${sea}" stroke-width="2.8" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
if(MV.w<=120){const m=c[2][Math.floor(c[2].length/2)];h+=`<text x="${mx(m[1])+px*10}" y="${my(m[0])}" font-size="${px*12}" fill="#cfe6ff" stroke="#06101d" stroke-width="3" style="paint-order:stroke" vector-effect="non-scaling-stroke">${LG=='en'?c[1]:c[0]}</text>`}});g.innerHTML=h}
function bdDraw(){const sv=document.getElementById('mp');if(!sv||!MV)return;let g=document.getElementById('bd');const on=MV.w<=300;
const ref0=document.getElementById('wz')||document.getElementById('lx')||document.getElementById('gr');if(ref0)caDraw(ref0);
if(!on){if(g)g.style.display='none';return}
if(!g){g=document.createElementNS('http://www.w3.org/2000/svg','g');g.id='bd';g.setAttribute('pointer-events','none');g.dataset.k=''}
const ref=document.getElementById('wz')||document.getElementById('lx')||document.getElementById('gr');if(!ref)return;ref.before(g);g.style.display='';
if(g.dataset.k!='1'){const d=bdBuild();if(!d){g.innerHTML='';g.dataset.k='1';return}
const st=`fill="none" stroke="#a9c4e6" stroke-opacity=".6" stroke-width=".6" stroke-linejoin="round"`;
g.innerHTML=`<defs><path id="bdp" d="${d}" vector-effect="non-scaling-stroke"/></defs>`+[-1000,0,1000].map(o=>`<g transform="translate(${o} 0)"><use href="#bdp" ${st}/></g>`).join('');g.dataset.k='1'}}
/* L2.0b: hasil garis batas disimpan (localStorage 'cks_bd2') agar tidak dihitung ulang (±1-3 dtk sekali saja). Naikkan kunci bila data GEO atau THR berubah. */
(window.requestIdleCallback?(f=>requestIdleCallback(f,{timeout:9000})):(f=>setTimeout(f,4000)))(()=>{if(typeof BRD!='undefined'){try{localStorage.removeItem('cks_bd2')}catch(e){}return}try{const c=localStorage.getItem('cks_bd2');if(c){if(ZB===null)ZB=c;return}const d=bdBuild();if(d)localStorage.setItem('cks_bd2',d)}catch(e){}});
