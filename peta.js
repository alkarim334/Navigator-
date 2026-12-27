/* © 2026 Alkarim Aprillyanto. Seluruh hak dilindungi. Dilarang menyalin atau menjual ulang tanpa izin tertulis. */
/* ===== PETA v10.9 (modul tambahan: grid & label, skala, layer, anchorage, pengukur jarak, panel GPS, share WhatsApp) =====
   AI NOTES: dimuat sebelum <script> utama di index.html; fungsi di sini dipanggil dari mvApply/ovl/mapInit/pPk (index.html).
   Rasio tinggi/lebar tampilan peta = AR (didefinisikan di index.html). Teks di dalam SVG & hasil ukur memakai LG langsung (bukan kamus I18N). */
const P8C={sea:'#0a1d36',land:'#3a5470',ice:'#5d7a99',coast:'#a9c4e6',grid:'#6d9bd0'};
const P8NM=21.6; /* mil laut per satuan peta di khatulistiwa (1000 satuan = 360° × 60 nm) */
const P8OC=[['Samudra Pasifik','Pacific Ocean',16,-150],['Samudra Pasifik','Pacific Ocean',-24,-118],['Samudra Pasifik','Pacific Ocean',6,168],['Samudra Atlantik','Atlantic Ocean',28,-42],['Samudra Atlantik','Atlantic Ocean',-22,-14],['Samudra Hindia','Indian Ocean',-18,80],['Samudra Arktik','Arctic Ocean',80,-140],['Samudra Selatan','Southern Ocean',-61,20],['Samudra Selatan','Southern Ocean',-61,-125]];
const P8SE=[['Laut Jawa',-5.5,111],['Laut Banda',-5.5,127],['Laut Flores',-7.6,121],['Laut Sulawesi',3,122],['Laut Cina Selatan',12,114],['Teluk Benggala',14,88],['Laut Arab',16,64],['Laut Andaman',11,96],['Laut Merah',20,38.4],['Laut Tengah',34.5,18],['Laut Hitam',43.3,34],['Laut Utara',56,3],['Laut Baltik',58,19.5],['Teluk Meksiko',25,-90],['Laut Karibia',15,-74],['Laut Filipina',17,133],['Laut Jepang',40,134],['Laut Cina Timur',29,124],['Laut Kuning',36,123],['Teluk Persia',27,51.5],['Laut Arafura',-9,135],['Laut Timor',-11.5,127],['Teluk Aden',12.2,48]];
/* Antartika: bentuk kasar (hanya untuk tampilan; tidak dipakai menghitung posisi/jarak pantai) */
const P8AN=[[-180,-78.5],[-165,-78],[-155,-78],[-150,-77],[-145,-76],[-135,-74.5],[-125,-74.5],[-110,-74],[-100,-73.5],[-90,-72.5],[-80,-73],[-75,-72],[-72,-70],[-68,-67.5],[-67,-65],[-62,-64.3],[-57,-63.4],[-60,-64.3],[-62,-65.5],[-64,-67],[-60,-68],[-62,-70.5],[-60,-73],[-62,-75],[-58,-77],[-50,-78],[-40,-78],[-32,-77.5],[-30,-74.5],[-25,-73],[-15,-72],[-5,-70.5],[10,-70],[20,-70],[30,-70],[40,-68],[50,-67],[60,-67.5],[68,-68.5],[72,-69.5],[77,-69],[85,-66.5],[95,-66],[105,-66],[115,-66.5],[125,-66.5],[135,-66],[142,-66.7],[150,-69],[160,-70.5],[166,-71],[170,-73],[168,-76],[165,-77.5],[172,-78.3],[180,-78.5],[180,-85],[-180,-85]];
let P8CL=null,P8AD=null;
const RU={on:0,pts:[]};const RLB=i=>{let r='',n=i;do{r=String.fromCharCode(65+n%26)+r;n=Math.floor(n/26)-1}while(n>=0);return r};let RUD=-1,RUP=-1;
const p8en=()=>LG=='en';
const p8nf=v=>Math.round(v).toLocaleString(LG=='en'?'en-US':'id-ID');
const p8Ly=()=>{const o=S.set.ly||{};const r={lb:o.lb??1,wx:o.wx??1,an:o.an??1,st:o.st??1,pl:o.pl??1,wr:o.wr??0,tz:o.tz??1,pd:o.pd??1,bt:o.bt??1,ni:o.ni??1,ns:o.ns??1,pk:o.pk??1,pt:o.pt??1,pp:o.pp??1,pu:o.pu??0,wz:o.wz??1,nw:o.nw??1,ct:o.ct??1,zn:o.zn??1};return window.NVF?NVF(r):r};
function p8LySet(k,v){S.set.ly={...S.set.ly,[k]:v?1:0};persist();if(k=='ct'&&v&&typeof ctLoad=='function'&&!(S.set.ct&&Date.now()-S.set.ct.t<36e5))ctLoad();if(typeof mvApply=='function')mvApply()}
function p8LyToggle(f){const e=document.getElementById('lyp');if(!e)return;const o=f===undefined?e.style.display=='none':f;if(o){const b=document.getElementById('mbt');e.style.right=((b?b.offsetWidth:44)+16)+'px'}e.style.display=o?'block':'none'}
/* garis tanggal: poligon yang melintasi 180° digambar menerus (tidak melompat dari 180 ke -180) */
function p8Path(lo,la,n){n=n||1;let pv=lo[0],s='';for(let i=0;i<lo.length;i++){pv=unw(lo[i],pv);s+=(i?'L':'M')+mx(pv).toFixed(n)+' '+my(la[i]).toFixed(n)}return s+'Z'}
function p8AntD(){return 'M'+P8AN.map(p=>mx(p[0]).toFixed(1)+' '+my(p[1]).toFixed(1)).join('L')+'Z'}
function p8Hit(B,x,y,w,h){for(const b of B)if(Math.abs(b[0]-x)<(b[2]+w)/2&&Math.abs(b[1]-y)<(b[3]+h)/2)return true;B.push([x,y,w,h]);return false}
/* ---- tampilan: lintang/bujur ---- */
function p8Ext(){const s=document.getElementById('mp'),h=MV.w*AR,la=y=>Math.atan(Math.sinh((500-y)*Math.PI/500))*R2D;return{s,h,px:MV.w/((s&&s.clientWidth)||340),X0:MV.x/1000*360-180,X1:(MV.x+MV.w)/1000*360-180,Y0:la(MV.y+h),Y1:la(MV.y)}}
function p8Deg(v,lat){const tm=Math.round(Math.abs(v)*60),d=Math.floor(tm/60),m=tm%60,en=p8en(),hm=lat?(v<0?'S':en?'N':'U'):(v<0?(en?'W':'B'):(en?'E':'T'));return d+'°'+(m?pad(m)+'′':'')+(tm==0||(!lat&&tm==10800)?'':hm)}
function p8Static(){const g=document.getElementById('gr');if(!g||!MV)return;const X=p8Ext(),px=X.px,en=p8en(),LY=p8Ly(),vis=MV.w*0.36;
const st=[0.01,0.02,0.05,0.1,0.25,0.5,1,2,5,10,15,30,60].find(v=>vis/v<=12)||60;let h='';
if(LY.tz){const zw=15/360*1000/px,sh=shPos(),loC=(MV.x+MV.w/2)/1000*360-180;if(sh.ok){const zc=unw(Math.round(sh.lon/15)*15,loC);h+=`<rect x="${mx(zc-7.5)}" y="${MV.y-5}" width="${15/360*1000}" height="${X.h+10}" fill="#5DCAA5" fill-opacity=".07"/>`}
for(let n=Math.ceil((X.X0-7.5)/15-1e-9);n*15+7.5<=X.X1+1e-9;n++){const x=mx(n*15+7.5);h+=`<path d="M${x.toFixed(2)} ${MV.y-5}L${x.toFixed(2)} ${(MV.y+X.h+5).toFixed(2)}" fill="none" stroke="#9db8d9" stroke-opacity=".15" stroke-width=".8" stroke-dasharray="4 5" vector-effect="non-scaling-stroke"/>`}
for(let m=Math.ceil(X.X0/15-1e-9);m*15<=X.X1+1e-9;m++){const z=((m+12)%24+24)%24-12,a=Math.abs(z)==12?'±12':(z>=0?'+':'−')+Math.abs(z),t=zw<46?a:(z==0?'UTC':'UTC'+a);h+=`<text x="${mx(m*15).toFixed(2)}" y="${(MV.y+px*12).toFixed(2)}" text-anchor="middle" font-size="${px*10}" fill="#b9cfe9" fill-opacity=".5" vector-effect="non-scaling-stroke">${t}</text>`}}
const gs=`stroke="${P8C.grid}" stroke-opacity=".32" stroke-width=".7" vector-effect="non-scaling-stroke"`,tx=`font-size="${px*10}" fill="#bcd3ef" stroke="#06101d" stroke-width="3" style="paint-order:stroke" vector-effect="non-scaling-stroke"`;
const yA=my(Math.min(84,X.Y1)),yB=my(Math.max(-84,X.Y0));
for(let n=Math.ceil(X.X0/st-1e-9);n*st<=X.X1+1e-9;n++){const l=n*st,x=mx(l);let v=((l+180)%360+360)%360-180;if(v==-180)v=180;h+=`<path d="M${x.toFixed(2)} ${yA.toFixed(2)}L${x.toFixed(2)} ${yB.toFixed(2)}" fill="none" ${gs}/><text x="${(x+px*3).toFixed(2)}" y="${(MV.y+X.h-px*4).toFixed(2)}" ${tx}>${p8Deg(v,0)}</text>`}
for(let n=Math.ceil(X.Y0/st-1e-9);n*st<=X.Y1+1e-9;n++){const l=n*st;if(Math.abs(l)>84)continue;const y=my(l);h+=`<path d="M${(MV.x-1000).toFixed(1)} ${y.toFixed(2)}L${(MV.x+MV.w+1000).toFixed(1)} ${y.toFixed(2)}" fill="none" ${gs}${l==0?' stroke-opacity=".5"':''}/><text x="${(MV.x+px*4).toFixed(2)}" y="${(y-px*3).toFixed(2)}" ${tx}>${p8Deg(l,1)}</text>`}
if(LY.lb)h+=p8Labels(X,px,en);g.innerHTML=h}
function p8Cl(){if(P8CL)return P8CL;const L=landInit(),by=new Map();for(const r of L.rings){let pv=r.lo[0],a=1e9,b=-1e9,c=1e9,e=-1e9;for(let i=0;i<r.lo.length;i++){pv=unw(r.lo[i],pv);if(pv<a)a=pv;if(pv>b)b=pv;if(r.la[i]<c)c=r.la[i];if(r.la[i]>e)e=r.la[i]}if(!by.has(r.n))by.set(r.n,[]);by.get(r.n).push({a,b,c,e,ar:(b-a)*(e-c)})}
const o=[];by.forEach((rs,n)=>{const M=Math.max(...rs.map(x=>x.ar)),u=rs.filter(x=>x.ar>=M*0.5);let a=1e9,b=-1e9,c=1e9,e=-1e9;u.forEach(x=>{a=Math.min(a,x.a);b=Math.max(b,x.b);c=Math.min(c,x.c);e=Math.max(e,x.e)});if(b-a>200)return;o.push({n,lo:(a+b)/2,la:(c+e)/2,w:b-a,h:e-c})});
o.push({n:'Antarctica',lo:60,la:-79,w:120,h:8});o.sort((x,y)=>y.w*y.h-x.w*x.h);return P8CL=o}
function p8Labels(X,px,en){const B=[],xs=[-1000,0,1000];let h='';const loC=(MV.x+MV.w/2)/1000*360-180,vx0=MV.x,vx1=MV.x+MV.w,vy0=MV.y,vy1=MV.y+X.h;
const put=(x,y,t,fs,st)=>{const w=t.length*fs*0.55,u=w*px;if(x<vx0-u||x>vx1+u||y<vy0||y>vy1)return false;if(p8Hit(B,x,y,w*px,fs*px*1.2))return false;h+=`<text x="${x.toFixed(2)}" y="${y.toFixed(2)}" text-anchor="middle" font-size="${fs*px}" ${st}>${esc(t)}</text>`;return true};
const oc=`fill="#7fa6d6" fill-opacity=".55" font-style="italic" letter-spacing="${px*2}" vector-effect="non-scaling-stroke"`;
if(MV.w>=120)P8OC.forEach(o=>xs.forEach(k=>put(mx(o[3])+k,my(o[2]),en?o[1]:o[0],MV.w>500?11:15,oc)));
if(MV.w<=520)P8SE.forEach(o=>{const s=SEAS.find(q=>q[0]==o[0]);if(!s)return;xs.forEach(k=>put(mx(o[2])+k,my(o[1]),en?s[1]:s[0],11,oc))});
const ct=`fill="#dbe8f8" fill-opacity=".85" stroke="#06101d" stroke-width="2.5" style="paint-order:stroke" vector-effect="non-scaling-stroke"`;
/* suhu asal & tujuan: gaya dan data sama dengan suhu negara */
if(typeof ctPts=='function')try{const E=etaCalc(),p=ctPts()[0],t=p&&E.fromShip?ctTxt(p.n):'';if(t)h+=`<text x="${mx(p.lo)}" y="${my(p.la)+30*px}" text-anchor="middle" font-size="${11*px}" ${ct}>${en?'Origin':'Asal'}${t}</text>`}catch(e){console.warn('suhu',e.message)}
p8Cl().forEach(c=>{const nm=(c.n=='Antarctica'?(en?'Antarctica':'Antartika'):cname(c.n))+(typeof ctTxt=='function'?ctTxt(c.n):''),fs=10,wpx=c.w/360*1000/px;if(wpx<nm.length*fs*0.55*0.85)return;const x0=mx(c.lo),y=my(c.la);xs.forEach(k=>put(x0+k,y,nm,fs,ct))});
return h}
/* ---- skala jarak (berlaku untuk lintang di tengah layar) ---- */
function p8Scale(){const e=document.getElementById('sbl'),t=document.getElementById('sbt'),s=document.getElementById('mp');if(!e||!t||!s||!MV)return;const yc=MV.y+MV.w*AR/2,lat=Math.atan(Math.sinh((500-yc)*Math.PI/500)),w=s.clientWidth||340,npp=P8NM*Math.cos(lat)*MV.w/w,tg=90*npp,p=Math.pow(10,Math.floor(Math.log10(tg))),f=tg/p,nice=(f>=5?5:f>=2?2:1)*p;e.style.width=Math.max(20,nice/npp)+'px';t.textContent=p8nf(nice)+' nm'}
/* ---- lapisan di atas peta: anchorage, pelabuhan saya, garis kapal→tujuan ---- */
function p8Ovl(E,px,tx,fs,r,LY){let h='';const sp=shPos(),loC=(MV.x+MV.w/2)/1000*360-180,vx0=MV.x-20*px,vx1=MV.x+MV.w+20*px,vy0=MV.y-20*px,vy1=MV.y+MV.w*AR+20*px,B=[];
const t2=`font-size="${fs}" fill="#fde7b0" stroke="#06101d" stroke-width="3" style="paint-order:stroke" vector-effect="non-scaling-stroke"`,t3=`font-size="${fs}" fill="#a5f3fc" stroke="#06101d" stroke-width="3" style="paint-order:stroke" vector-effect="non-scaling-stroke"`;

if(LY.an&&MV.w<=300){if(!P8AD){P8AD=[];TJ.forEach((c,i)=>c[1].forEach((a,j)=>P8AD.push({k:i+':'+j,n:a[0],la:a[1],lo:a[2]})))}const cur=typeof tjCur=='function'?tjCur():'';
P8AD.forEach(a=>{const x=mx(unw(a.lo,loC)),y=my(a.la);if(x<vx0||x>vx1||y<vy0||y>vy1)return;const on=a.k==cur;h+=`<path d="M${x} ${y-r*0.9}L${x+r*0.8} ${y}L${x} ${y+r*0.9}L${x-r*0.8} ${y}Z" fill="${on?'#fff':'#f2b84b'}" stroke="#06101d" stroke-width="1" vector-effect="non-scaling-stroke"/>`;if(MV.w<150&&!p8Hit(B,x+r*1.2+tjn(a.n).length*fs*0.28,y,tjn(a.n).length*fs*0.55+r*2,fs*1.2))h+=`<text x="${x+r*1.3}" y="${y+fs*0.35}" ${t2}>${esc(tjn(a.n))}</text>`})}
if(LY.pl)(S.pr||[]).forEach(p=>{const x=mx(unw(p.lo,loC)),y=my(p.la);if(x<vx0||x>vx1||y<vy0||y>vy1)return;h+=`<rect x="${x-r*0.7}" y="${y-r*0.7}" width="${r*1.4}" height="${r*1.4}" fill="#67e8f9" stroke="#06101d" stroke-width="1" vector-effect="non-scaling-stroke"/>`;if(MV.w<700&&!p8Hit(B,x+r*1.3+(p.n||'').length*fs*0.28,y,(p.n||'').length*fs*0.55+r*2,fs*1.2))h+=`<text x="${x+r*1.3}" y="${y+fs*0.35}" ${t3}>${esc(p.n||'')}</text>`});
return h}
/* ---- pengukur jarak & arah (lingkaran besar): titik A–D, bisa digeser, dihapus, ditambah ---- */
function p8Ll(cx,cy){const s=document.getElementById('mp'),r=s.getBoundingClientRect(),k=MV.w/(r.width||340),x=MV.x+(cx-r.left)*k,y=MV.y+(cy-r.top)*k;return{la:Math.max(-85,Math.min(85,Math.atan(Math.sinh((500-y)*Math.PI/500))*R2D)),lo:((x/1000*360)%360+360)%360-180}}
function p8Scr(p){const s=document.getElementById('mp'),r=s.getBoundingClientRect(),k=MV.w/(r.width||340),c=(MV.x+MV.w/2)/1000*360-180;return[r.left+(mx(unw(p.lo,c))-MV.x)/k,r.top+(my(p.la)-MV.y)/k]}
function p8Down(e){if(typeof znDown=='function'&&znDown(e))return true;if(RUD>=0)return true;if(!RU.on)return false;let b=-1,bd=30;RU.pts.forEach((p,i)=>{const q=p8Scr(p),d=Math.hypot(q[0]-e.clientX,q[1]-e.clientY);if(d<bd){bd=d;b=i}});if(b<0)return false;RUD=b;RUP=e.pointerId;try{document.getElementById('mp').setPointerCapture(e.pointerId)}catch(x){}return true}
function p8Move(e){if(typeof znMove=='function'&&znMove(e))return true;if(RUD<0)return false;if(e.pointerId==RUP){RU.pts[RUD]=p8Ll(e.clientX,e.clientY);ovl();p8RuText()}return true}
function p8Up(e){if(typeof znUp=='function'&&znUp(e))return true;if(RUD<0)return false;if(e.pointerId==RUP){RUD=-1;RUP=-1}return true}
function p8Ruler(px,fs,r){const P=RU.pts;if(!P.length)return'';const loC=(MV.x+MV.w/2)/1000*360-180;let h='';
for(let i=0;i<P.length-1;i++){const A=P[i],B=P[i+1];let q=loC;const d=gcDist(A,B),pts=gcPts(A,B,Math.max(2,Math.ceil(d/100))).map(v=>{q=unw(v[1],q);return[mx(q),my(v[0])]}),m=pts[Math.floor(pts.length/2)],c=legInfo(A,B,'gc').c;
h+=`<polyline points="${pts.map(v=>v[0].toFixed(2)+','+v[1].toFixed(2)).join(' ')}" fill="none" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="7 4" stroke-linecap="round" vector-effect="non-scaling-stroke"/><text x="${m[0]+r}" y="${m[1]-r*1.6}" font-size="${fs*1.1}" font-weight="700" fill="#fde68a" stroke="#06101d" stroke-width="3.5" style="paint-order:stroke" vector-effect="non-scaling-stroke">${p8nf(d)} nm · ${pad(Math.round(c)%360,3)}°</text>`}
P.forEach((p,i)=>{const x=mx(unw(p.lo,loC)),y=my(p.la);h+=`<circle cx="${x}" cy="${y}" r="${r*1.5}" fill="#fbbf24" fill-opacity=".18" stroke="#fbbf24" stroke-width="1.2" vector-effect="non-scaling-stroke"/><circle cx="${x}" cy="${y}" r="${r*0.55}" fill="#fbbf24" stroke="#06101d" stroke-width="1.5" vector-effect="non-scaling-stroke"/><text x="${x+r*1.8}" y="${y-r*1.3}" font-size="${fs*1.2}" font-weight="700" fill="#fbbf24" stroke="#06101d" stroke-width="3" style="paint-order:stroke" vector-effect="non-scaling-stroke">${RLB(i)}</text>`});return h}
function p8Tap(cx,cy){if(typeof znTap=='function'&&znTap(cx,cy))return;if(!RU.on){if(typeof lxTap=='function')lxTap(cx,cy);return}RU.pts.push(p8Ll(cx,cy));p8RuText();ovl()}
function p8RuSave(){if(!RU.on)return;const j=JSON.stringify(RU.pts);if(j!==JSON.stringify(S.set.ru||[])){S.set.ru=JSON.parse(j);persist()}}
function p8RuOn(){if(!RU.on&&typeof ZN!='undefined'&&ZN.mode)znCancel(true);RU.on=RU.on?0:1;RU.pts=RU.on?JSON.parse(JSON.stringify(S.set.ru||[])):[];p8RuText();const b=document.getElementById('rub');if(b)b.className='bt sm '+(RU.on?'':'d');if(typeof ovl=='function'&&MV)ovl()}
function p8RuClear(){RU.pts=[];p8RuText();ovl()}
function p8RuDel(i){RU.pts.splice(i,1);p8RuText();ovl()}
function p8RuText(){p8RuSave();const e=document.getElementById('rl');if(!e)return;const en=p8en();if(!RU.on){e.style.display='none';e.innerHTML='';return}e.style.display='block';const P=RU.pts;let t='',tot=0;
if(!P.length)t=en?'📏 Tap the map to set point A.':'📏 Ketuk peta untuk titik A.';
else{P.forEach((p,i)=>{if(i){const f=legInfo(P[i-1],p,'gc');tot+=f.d;t+=`<div style="padding-left:14px;opacity:.9">↓ ${RLB(i-1)}→${RLB(i)}: <b style="color:var(--t)">${p8nf(f.d)} nm</b> · ${en?'bearing':'arah'} ${pad(Math.round(f.c)%360,3)}°</div>`}
t+=`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin:3px 0"><span><b style="color:#fbbf24">${RLB(i)}</b> ${fmtLat(p.la)} ${fmtLon(p.lo)}</span><button class="bt d sm" style="min-height:0;padding:0 6px" onclick="p8RuDel(${i})" aria-label="${en?'Delete point':'Hapus titik'} ${RLB(i)}">✕</button></div>`});
if(P.length>1){const sp=(E=>E&&E.spd>0?E.spd:0)(etaCalc());t+=`<div style="margin-top:4px;color:var(--t)"><b style="font-size:12px">Total ${p8nf(tot)} nm</b>`+(sp?` ≈ ${fmtH(tot/sp)} (${sp.toFixed(1)} kn)`:'')+'</div>'}}
t+=`<div style="display:none">${en?'Tap the map to add a point (no limit). ':'Ketuk peta untuk menambah titik (tanpa batas). '}${en?'Drag a point to move it. Great-circle lines (shortest), not a sea route.':'Geser titik untuk memindahkannya. Garis lingkaran besar (terpendek), bukan jalur laut.'}</div>`;
const B='style="min-height:0;padding:2px 8px;font-size:11px"',sum=P.length>1?'Total '+p8nf(tot)+' nm':'📏 '+(P.length?'A':'');
e.innerHTML='<div class="cd" style="padding:5px 7px;width:fit-content;max-width:230px;font-size:11px"><button class="bt d sm" '+B+' onclick="RU.min=!RU.min;p8RuText()" aria-expanded="'+!RU.min+'">'+sum+(RU.min?' ▸':' ▾')+'</button>'+(RU.min?'</div>':'<div id="rls" style="max-height:max(24vh,110px);overflow-y:auto;touch-action:pan-y;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;line-height:1.3">'+t+'</div>'+(P.length?'<button class="bt d sm" '+B+' onclick="p8RuClear()">'+(en?'Delete all points':'Hapus semua titik')+'</button>':'')+'</div></div>')}
/* ---- panel kecil di atas peta: sisa jarak, sisa waktu, arah ke tujuan ---- */
function p8Panel(E,sp){if(!E.legs.length||!(E.spd>0)||!E.pts.length)return'';const R=E.R,en=p8en(),dst=E.pts[E.pts.length-1],a=(E.fromShip&&sp.ok)?{la:sp.lat,lo:sp.lon}:E.pts[0],c=legInfo(a,dst,R.mode).c;
const row=(l,v)=>`<div style="display:flex;justify-content:space-between;gap:10px"><span style="opacity:.75">${l}</span><b>${v}</b></div>`;
return `<div style="position:absolute;left:8px;top:8px;background:#06101dd9;border:1px solid #2a4468;border-radius:7px;padding:2px 6px;font-size:10px;line-height:1.3;color:var(--t);min-width:96px;pointer-events:none">${row(E.fromShip?(p8en()?'Distance left':'Sisa jarak'):(p8en()?'Route distance':'Jarak rute'),p8nf(E.tot)+' nm')}${row(p8en()?'Time remaining':'Sisa waktu',fmtH(E.hrs))}${row(p8en()?'Course to dest.':'Arah ke tujuan',pad(Math.round(c)%360,3)+'°')}</div>`}
/* ---- tombol & panel layer (HTML di dalam pembungkus peta) ---- */
function p8Ctl(){const LY=p8Ly(),it=(k,l)=>`<label style="display:flex;gap:8px;align-items:center;margin:5px 0;font-size:13px;color:var(--t)"><input type="checkbox" ${LY[k]?'checked':''} onchange="p8LySet('${k}',this.checked)" style="width:16px;min-height:0;height:16px;padding:0"> ${l}</label>`;
return `<div id="lyp" style="display:none;position:absolute;right:52px;top:8px;z-index:6;background:#081628f2;border:1px solid #2a4468;border-radius:12px;padding:6px 12px;min-width:190px;max-height:calc(100% - 16px);overflow:auto"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><div class="l">Lapisan peta</div><button class="bt d sm" style="padding:2px 10px" onclick="p8LyToggle(false)" aria-label="Tutup">✕</button></div>${it('wx','Cuaca')}${it('tz','Zona waktu (GMT/UTC)')}${it('an','Anchorage')}${it('st','Selat &amp; terusan')}${it('pl','Pelabuhan saya')}${it('zn','Area penanda saya')}${it('lb','Nama negara &amp; laut')}${it('wr','Ulangi peta di sisi (lintas 180°)')}${typeof kdCtl=='function'?kdCtl(it):''}${lxCtl(it)}<div class="s">Zona bahaya belum ada datanya di aplikasi.</div></div>`}
function p8Btns(){return `<button class="bt d sm" onclick="p8Fs()" aria-label="Layar penuh (landscape)">⛶</button><button class="bt d sm" onclick="p8Rat()" aria-label="Rasio tampilan peta">🖥</button><button class="bt d sm" onclick="p8LyToggle()" aria-label="Lapisan peta">📚</button><button id="rub" class="bt sm ${RU.on?'':'d'}" onclick="p8RuOn()" aria-label="Ukur jarak &amp; arah">📏</button><button id="znb" class="bt sm ${typeof ZN!='undefined'&&ZN.open?'':'d'}" onclick="znToggle()" aria-label="Area penanda">⬚</button>`}
function p8ScaleHtml(){return `<div style="position:absolute;left:10px;bottom:10px;pointer-events:none;color:#e8f1ff;font-size:12px;text-shadow:0 0 3px #06101d,0 0 3px #06101d"><div id="sbt">—</div><div id="sbl" style="height:6px;width:60px;border:2px solid #e8f1ff;border-top:none;box-shadow:0 0 3px #06101d"></div></div>`}
/* ---- bagikan ringkasan rute ke WhatsApp ---- */
function p8ShareText(E){const en=p8en(),R=E.R,sp=shPos(),L=[],dst=E.pts[E.pts.length-1],first=(E.fromShip&&sp.ok)?fmtLat(sp.lat)+' '+fmtLon(sp.lon):'@',z=E.z,zl='UTC'+(z>=0?'+':'')+z;
L.push('⚓ '+(S.akt||'')+(en?' — route summary':' — ringkasan rute'));const nm=w=>{const t=w&&w.tj&&typeof tjGet=='function'?tjGet(w.tj):null;return t?tjc(t.c)+' · '+tjn(t.n):(w&&w.n||'')};L.push((en?'From: ':'Dari: ')+(first=='@'?nm(E.pts[0]):first));L.push((en?'To: ':'Ke: ')+nm(dst));
L.push((en?'Distance: ':'Jarak: ')+p8nf(E.tot)+' nm ('+(R.mode=='gc'?(en?'great circle':'lingkaran besar'):'rhumb line')+')');L.push((en?'Speed: ':'Kecepatan: ')+E.spd.toFixed(1)+' kn');L.push((en?'Time left: ':'Sisa waktu: ')+fmtH(E.hrs));
L.push('ETA: '+fmtT(E.eta,z)+' ('+zl+') · '+fmtT(E.eta,0)+' UTC');const lo=typeof tjLocal=='function'?tjLocal(E):null;if(lo)L.push((en?'Local ETA: ':'ETA setempat: ')+lo.loc+' ('+lo.lb+')');
let wx;try{const c=typeof wxLoad=='function'&&wxLoad();if(!c)wx=en?'forecast not downloaded':'prakiraan belum diunduh';else{const v=wxEvalAll(E).filter(o=>o.r&&o.r.lv>=1),n2=v.filter(o=>o.r.lv==2).length;wx=v.length?(en?v.length+' risky point(s), '+n2+' severe':v.length+' titik berisiko, '+n2+' berat'):(en?'no risky point on the route':'tidak ada titik berisiko di rute')}}catch(e){wx=en?'unavailable':'tidak tersedia'}
L.push((en?'Weather: ':'Cuaca: ')+wx);L.push(en?'(Estimate only — not an official navigation tool.)':'(Perkiraan, bukan alat navigasi resmi.)');return L.join('\n')}
/* titik jalur laut (lon menerus) untuk tautan peta; mengikuti cara ovl() menggambar rute */
function p8RoutePts(E){const o=[];let q=null;const add=(la,lo)=>{q=q==null?lo:unw(lo,q);o.push([la,q])};
seaRuns(E).forEach(rn=>{if(!rn.sea&&E.R.mode=='gc'){const l=E.legs[rn.s];gcPts(l.a,l.b,Math.max(2,Math.ceil(l.d/120))).forEach(a=>add(a[0],a[1]))}else{for(let k=rn.s;k<=rn.e;k++)add(E.pts[k].la,E.pts[k].lo)}});return o}
const p8b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
/* tautan ke lihat.html: data posisi/rute/tujuan ada di bagian # (tidak dikirim ke server mana pun) */
async function p8Link(E,sp,has,X2){const nm=w=>{const t=w&&w.tj&&typeof tjGet=='function'?tjGet(w.tj):null;return t?tjc(t.c)+' · '+tjn(t.n):(w&&w.n||'')};
/* v10.9: data ringkas (koordinat 0,1°, selisih berurutan) agar tautan WhatsApp pendek; hak cipta ditampilkan oleh lihat.html sendiri */
const o={v:2,t:Date.now(),k:S.akt||'',lg:LG};if(X2){if(X2.tp)o.tp=X2.tp;if(X2.j)o.j=X2.j}if(sp.ok)o.s=[+sp.lat.toFixed(3),+sp.lon.toFixed(3),Math.round(+sv('hd')||0)];
let full=[],wxs=[];if(has){const d=E.pts[E.pts.length-1];o.d={n:nm(d),la:+d.la.toFixed(3),lo:+d.lo.toFixed(3)};o.m={tot:Math.round(E.tot),spd:+E.spd.toFixed(1),hrs:+E.hrs.toFixed(1),eta:E.eta,z:E.z,mode:E.R.mode};full=p8RoutePts(E);
try{const ids=strCalc(E).map(q=>q.s&&q.s.id).filter(Boolean);if(ids.length)o.st=ids.filter((x,i)=>ids.indexOf(x)==i)}catch(e){}
try{if(typeof wxLoad=='function'&&wxLoad()){let q=null;wxs=wxEvalAll(E).filter(x=>x.r&&!x.r.none).map(x=>{q=q==null?x.s.lo:unw(x.s.lo,q);return[Math.round(x.s.la*10),Math.round(q*10),x.r.lv,Math.round(x.r.w||0),Math.round(x.r.g||0),x.r.hs==null?-1:Math.round(x.r.hs*10)]})}}catch(e){}}
let mp=70,u=null;
for(let t=0;t<5;t++){const st=Math.max(1,Math.ceil(full.length/mp)),pp=full.filter((_,i)=>i%st==0||i==full.length-1);let pa=0,po=0;const f=[];pp.forEach(v=>{const a=Math.round(v[0]*10),b=Math.round(v[1]*10);f.push(a-pa,b-po);pa=a;po=b});if(f.length)o.p=f;
if(wxs.length){let pa=0,po=0;const W=(t>=3?wxs.filter(x=>x[2]>=1):wxs).map(x=>{const r=[x[0]-pa,x[1]-po,x[2],x[3],x[4],x[5]];pa=x[0];po=x[1];return r});o.w=W.flat()}
const j=JSON.stringify(o);let b;if(window.CompressionStream){const cs=new Blob([j]).stream().pipeThrough(new CompressionStream('deflate-raw'));b='z'+p8b64(new Uint8Array(await new Response(cs).arrayBuffer()))}else b='j'+p8b64(new TextEncoder().encode(j));
const W=window.NV_CFG?.web;if(!W&&location.hostname=='localhost')return null;u=new URL('lihat.html',W||location.href).href+'#'+b;if(u.length<=1100)break;mp=Math.max(20,Math.floor(mp*.7))}
return u}
async function p8Share(ch,X){if(!ch)return p8ShareAsk();const E=etaCalc(),sp=shPos(),en=p8en(),has=!!(E.legs.length&&E.spd>0);if(!has&&!sp.ok)return toast(en?'Add the ship position or a destination first':'Isi posisi kapal atau tujuan dulu');
let L=has?p8ShareText(E).split('\n'):['⚓ '+(S.akt||'')+(en?' — position':' — posisi')];const dis=has?L.pop():null;
if(sp.ok){if(!has)L.push((en?'Position: ':'Posisi: ')+fmtLat(sp.lat)+' '+fmtLon(sp.lon));L.push('Google Maps: https://www.google.com/maps?q='+sp.lat.toFixed(5)+','+sp.lon.toFixed(5))}
let K={};try{K=await kmExtra(E,sp,has,X)}catch(e){}
(K.lines||[]).forEach(x=>L.push(x));
try{const u=await p8Link(E,sp,has,K.o);if(u)L.push((en?'Map: ':'Peta: ')+u)}catch(e){}
if(dis)L.push(dis);const t=L.join('\n'),ph=((X&&X.phone)||'').replace(/[^\d+]/g,''),u='https://wa.me/'+ph.replace(/^\+/,'')+'?text='+encodeURIComponent(t);
if(ch=='sms'){location.href='sms:'+ph+'?&body='+encodeURIComponent(t);return}
if(ch=='cp'){try{await navigator.clipboard.writeText(t);toast(en?'Summary copied':'Ringkasan disalin')}catch(e){toast(en?'Could not copy':'Gagal menyalin')}return}
const w=window.open(u,'_blank');if(!w){try{await navigator.clipboard.writeText(t);toast(en?'Summary copied — paste it in WhatsApp':'Ringkasan disalin — tempel di WhatsApp')}catch(e){location.href=u}}}
/* ---- layar penuh (landscape) & rasio tampilan ---- */
let P8FS=0;const P8RT={'43':[.75,'4/3','4:3'],'169':[.5625,'16/9','16:9'],'11':[1,'1/1','1:1']};
function p8Ar(){const s=document.getElementById('mp'),w=document.getElementById('mw');if(!s||!w)return;
 if(P8FS){w.style.cssText='position:fixed;inset:0;z-index:40;background:#06101d;padding:env(safe-area-inset-top,0) env(safe-area-inset-right,0) env(safe-area-inset-bottom,0) env(safe-area-inset-left,0)';s.style.aspectRatio='auto';s.style.height='100%';s.style.borderRadius='0';const r=s.getBoundingClientRect();if(r.width>0&&r.height>0)AR=r.height/r.width}
 else{w.style.cssText='position:relative';const t=P8RT[S.set.mar]||P8RT['43'];AR=t[0];s.style.aspectRatio=t[1];s.style.height='';s.style.borderRadius='12px'}
 const b=document.getElementById('mbt');if(b){b.style.gridTemplateColumns=P8FS?'repeat(2,auto)':b.dataset.n||'';b.style.zIndex=7}
 const rl=document.getElementById('rl');if(rl){if(P8FS){if(rl.parentNode!==w)w.appendChild(rl);Object.assign(rl.style,{position:'absolute',left:'8px',bottom:'54px',maxWidth:'52%',maxHeight:'46%',overflow:'auto',zIndex:6,width:'fit-content',pointerEvents:'auto',opacity:'.94'})}else{if(rl.parentNode===w)w.after(rl);['position','left','bottom','maxWidth','maxHeight','overflow','width','zIndex','pointerEvents','opacity'].forEach(k=>rl.style[k=='zIndex'?'zIndex':k]='')}}}
function p8Fs(){const w=document.getElementById('mw');if(!w)return;P8FS=P8FS?0:1;
 if(P8FS){try{if(w.requestFullscreen)w.requestFullscreen().then(()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}).catch(()=>{})}catch(e){}}
 else{try{if(document.fullscreenElement)document.exitFullscreen();screen.orientation.unlock()}catch(e){}}
 setTimeout(()=>{if(MV)mvApply()},120)}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&P8FS){P8FS=0;try{screen.orientation.unlock()}catch(e){}}setTimeout(()=>{if(typeof MV!='undefined'&&MV&&document.getElementById('mp'))mvApply()},120)});
window.addEventListener('resize',()=>{if(P8FS&&typeof MV!='undefined'&&MV&&document.getElementById('mp'))setTimeout(mvApply,150)});
function p8Rat(){const k=Object.keys(P8RT),c=S.set.mar||'43';S.set.mar=k[(k.indexOf(c)+1)%k.length];persist();if(P8FS){toast(LG=='en'?'Ratio applies when not in full screen':'Rasio berlaku saat tidak layar penuh')}else toast((LG=='en'?'Map ratio ':'Rasio peta ')+P8RT[S.set.mar][2]);if(MV)mvApply()}

(function(){const s=document.createElement('style');s.textContent='#mw #rl button{pointer-events:auto}';document.head.appendChild(s)})();
/* pernyataan hak cipta (nama dari APP_OWNER di index.html) */
function p8Copy(){const o=typeof APP_OWNER=='string'?APP_OWNER:'';return LG=='en'?'© 2026 '+o+'. All rights reserved. Copying or reselling without written permission is prohibited.':'© 2026 '+o+'. Seluruh hak dilindungi. Dilarang menyalin atau menjual ulang tanpa izin tertulis.'}
