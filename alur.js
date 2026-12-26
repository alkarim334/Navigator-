/* L3.9.1: alur auto semi manual (edit, simpan di Supabase) + posisi LIVE. */
(()=>{
const T=(i,e)=>LG=='en'?e:i,ED=()=>!!S.set.edit;
const L={on:0,id:null,cur:null,from:null,to:null,t0:0,dur:1000,sog:0,cog:0,start:null,frz:0,E:null,wake:null,open:0};
let C={key:'',W:[],asal:null,saved:0,dirty:0};
const oSh=shPos;window.shPos=()=>{const a=L.frz&&(C.asal||L.start);if(a)return{...oSh(),ok:true,lat:a.la,lon:a.lo};return L.on&&L.cur?{...oSh(),ok:true,lat:L.cur.la,lon:L.cur.lo}:oSh()};
/* alur mengikuti air: dipakai untuk gambar, jarak, ETA, selat, cuaca, negara */
const FC=new Map(),oSea=seaExpand;window.seaExpand=pts=>{const o=oSea(pts);if(S.set.rsea==='0'||typeof kdFit!='function'||o.length<2)return o;
 const k=!!window.LXD+KDA.map(a=>a.id+(a.m?a.m.length:0)).join()+kdS().on+o.map(p=>p.la.toFixed(3)+','+p.lo.toFixed(3)).join(';');if(FC.has(k))return FC.get(k);
 const r=[o[0]];let s=0,f0=0;for(let i=1;i<o.length;i++){if(o[i].auto&&i<o.length-1)continue;const run=o.slice(s,i+1);s=i;let u=run[0].lo;
  const xy=run.map(p=>{u=unw(p.lo,u);return[mx(u),my(p.la)]});let f=xy;try{f=kdFit(xy)}catch(e){console.warn('jalur',e.message)}
  if(f.gagal)f0=1;if(f===xy)r.push(...run.slice(1));else{f.slice(1,-1).forEach(q=>r.push({n:'',la:Math.atan(Math.sinh((500-q[1])*Math.PI/500))*R2D,lo:((q[0]/1000*360)%360+360)%360-180,auto:1,st:0}));r.push(run[run.length-1])}}
 if(f0)r.gagal=1;if(FC.size>40)FC.clear();FC.set(k,r);return r};
const oEta=etaCalc;window.etaCalc=()=>{const wp=S.wp,base=wp.filter(w=>!w.dn),R=rt();
 const key=(R.ro||'kapal')+'>'+base.map(w=>w.la.toFixed(2)+','+w.lo.toFixed(2)).join(';');
 if(key!=C.key){C={key,W:[],asal:null,saved:0,dirty:0};L.start=null;if(base.length)load(C)}
 const m=[];let n=0;base.forEach((d,s)=>{C.W.filter(w=>w.s==s).forEach(w=>m.push({id:'E'+n,n:'Waypoint '+(++n),la:w.la,lo:w.lo,st:0,user:1}));m.push(d)});
 L.frz=1;try{S.wp=m;return oEta()}finally{S.wp=wp;L.frz=0}};
/* simpan / muat: Supabase, dengan salinan di HP per akun untuk saat offline */
async function who(){const c=window.NVERR?.sb();if(!c)return{};const{data}=await c.auth.getSession();return{c,u:data.session?.user.id}}
async function load(x){try{const{c,u}=await who();if(!u)return;const lk='nvr_'+u+'_'+x.key;
  const{data,error}=await c.from('rute_simpan').select('data').eq('kunci',x.key).maybeSingle();
  const v=error?JSON.parse(localStorage.getItem(lk)||'null'):data?.data;if(!v||x!==C||x.dirty)return;
  if(x.key.startsWith('kapal')&&v.asal){const sp=oSh(),p=[v.asal,...v.W,...S.wp.filter(w=>!w.dn)];
   if(sp.ok&&remain({pts:p,legs:p.slice(1).map((b,i)=>({a:p[i],d:gcDist(p[i],b)}))},{la:sp.lat,lo:sp.lon}).off>50)return;x.asal=v.asal}
  x.W=v.W;x.saved=1;if(!error)localStorage.setItem(lk,JSON.stringify(v));redraw(1)}catch(e){console.warn('muat',e.message)}}
async function save(){const x=C,E=etaCalc();if(!E.legs.length)return;try{const{c,u}=await who();if(!u)throw new Error(T('belum login','not signed in'));
  const v={W:x.W,asal:x.key.startsWith('kapal')?{la:E.pts[0].la,lo:E.pts[0].lo}:null,daftar:marks(E).map(i=>({n:name(E,i),la:E.pts[i].la,lo:E.pts[i].lo}))};
  const{error}=await c.from('rute_simpan').upsert({user_id:u,kunci:x.key,data:v,diubah:new Date().toISOString()},{onConflict:'user_id,kunci'});if(error)throw error;
  x.asal=v.asal;x.saved=1;x.dirty=0;localStorage.setItem('nvr_'+u+'_'+x.key,JSON.stringify(v));toast(T('Alur tersimpan ✓','Route saved ✓'));upd()}
 catch(e){toast(T('BELUM tersimpan: ','NOT saved: ')+e.message)}}
const marks=E=>E.pts.map((p,i)=>p.auto?-1:i).filter(i=>i>=0),name=(E,i)=>i==0?T('Asal','Origin'):i==E.pts.length-1?T('Tujuan','Destination'):E.pts[i].n;
function redraw(full){if(MV)ovl();upd();if(full){const s=$('#mp');if(s&&s.clientHeight<innerHeight*.8){const y=scrollY;go('pk');scrollTo(0,y)}}}
const changed=()=>{C.dirty=1;redraw(1)};
window.alur={edit(){S.set.edit=ED()?0:1;L.open=S.set.edit;if(ED()&&RU.on)p8RuOn();persist();const b=$('#mnb');if(b)b.className='bt sm '+(ED()?'':'d');redraw()},
 open(){L.open=!L.open;upd()},del(i){C.W.splice(i,1);changed()},clear(){C.W=[];changed()},save,live(){L.on?stop():start()}};
/* geser waypoint, atau tarik garis alur untuk membuat waypoint baru */
let dg=null;const oD=p8Down,oM=p8Move,oU=p8Up,px=(e,p)=>{const q=p8Scr(p);return[q[0]-e.clientX,q[1]-e.clientY]};
window.p8Down=e=>{if(!ED()||RU.on||(typeof ZN!='undefined'&&ZN.mode)||dg)return oD(e);const E=etaCalc(),M=marks(E);
 let k=-1;M.slice(1,-1).forEach(i=>{if(E.pts[i].user&&Math.hypot(...px(e,E.pts[i]))<24)k=+E.pts[i].id.slice(1)});
 if(k<0){let best=18,at=-1;for(let i=0;i<E.pts.length-1;i++){const a=px(e,E.pts[i]),b=px(e,E.pts[i+1]),vx=b[0]-a[0],vy=b[1]-a[1],t=Math.max(0,Math.min(1,-(a[0]*vx+a[1]*vy)/(vx*vx+vy*vy||1))),h=Math.hypot(a[0]+t*vx,a[1]+t*vy);if(h<best){best=h;at=i}}
  if(at<0)return oD(e);const before=M.filter(i=>i>0&&i<=at);k=before.filter(i=>E.pts[i].user).length;C.W.splice(k,0,{...p8Ll(e.clientX,e.clientY),s:before.length-before.filter(i=>E.pts[i].user).length+(E.og||E.fromShip?0:1)})}
 dg={k,id:e.pointerId};try{$('#mp').setPointerCapture(e.pointerId)}catch(x){}return true};
window.p8Move=e=>{if(!dg)return oM(e);if(e.pointerId==dg.id){const p=p8Ll(e.clientX,e.clientY);Object.assign(C.W[dg.k],p);const g=$('#ov');let c=g.querySelector('#dgc');if(!c){g.insertAdjacentHTML('beforeend','<circle id="dgc" fill="#fbbf24"/>');c=g.lastChild}c.setAttribute('cx',mx(unw(p.lo,(MV.x+MV.w/2)/1000*360-180)));c.setAttribute('cy',my(p.la));c.setAttribute('r',MV.w/($('#mp').clientWidth||340)*8)}return true};
window.p8Up=e=>{if(!dg)return oU(e);if(e.pointerId==dg.id){dg=null;changed()}return true};
const oTap=p8Tap;window.p8Tap=(x,y)=>{if(!ED()||RU.on)oTap(x,y)};
const oB=p8Btns;window.p8Btns=()=>oB().replace(/(<button id="rub"[^>]*>📏<\/button>)/,`$1<button id="mnb" class="bt sm ${ED()?'':'d'}" onclick="alur.edit()" aria-label="${T('Edit alur','Edit route')}">✏️</button>`);
/* sisa jarak dihitung dari posisi kapal sepanjang alur */
function remain(E,s){let best=1e18,k=0;const c=Math.cos(s.la*D2R),dl=(a,b)=>((b-a+540)%360)-180;
 for(let i=0;i<E.pts.length-1;i++){const a=E.pts[i],b=E.pts[i+1],ax=dl(s.lo,a.lo)*c,ay=a.la-s.la,vx=dl(a.lo,b.lo)*c,vy=b.la-a.la,t=Math.max(0,Math.min(1,-(ax*vx+ay*vy)/(vx*vx+vy*vy||1))),q=(ax+t*vx)**2+(ay+t*vy)**2;if(q<best){best=q;k=i}}
 let d=gcDist(s,E.pts[k+1]),st=0;for(let i=k+1;i<E.legs.length;i++){d+=E.legs[i].d;st+=+E.legs[i].a.st||0}
 return{d,st,next:E.pts[k+1],off:Math.sqrt(best)*60}}
const row=(l,v)=>`<div style="display:flex;justify-content:space-between;gap:10px"><span style="opacity:.75">${l}</span><b>${v}</b></div>`;
const B='class="bt d sm" style="min-height:0;padding:3px 8px;font-size:11px"';
function body(){const E=L.E||(L.E=etaCalc()),sp=shPos();let h='';
 if(E.legs.length){let d=E.tot,hr=E.hrs,c=E.legs[0].c,eta=E.eta;const spd=L.on&&L.sog>1?L.sog:E.spd;
  if(sp.ok&&(L.on||E.fromShip)){const s={la:sp.lat,lo:sp.lon},r=remain(E,s);d=r.d;hr=spd>0?d/spd+r.st:0;eta=Date.now()+hr*36e5;c=legInfo(s,r.next,'gc').c}
  if(L.on&&L.sog>1)c=L.cog;
  h+=row(sp.ok&&(L.on||E.fromShip)?T('Sisa jarak','Distance left'):T('Jarak rute','Route distance'),p8nf(d)+' nm')+(spd>0?row(T('Sisa waktu','Time left'),fmtH(hr))+row('ETA',fmtT(eta,E.z)):'')+row(T('Haluan','Heading'),pad(Math.round(c)%360,3)+'°')+row('Speed',L.on?L.sog.toFixed(1)+' kn':(spd||0).toFixed(1)+' kn '+T('(rencana)','(planned)'));
  if(E.pts.gagal)h+=`<div style="color:#ff9a9a">⚠️ ${T('Cek alur: unduh kedalaman di area ini','Check route: download depth here')}</div>`}
 return h+`<button ${B} onclick="alur.live()">${L.on?'🟢 LIVE':'⚪ LIVE'}</button>`}
function table(){const E=L.E||etaCalc();if(!E.legs.length||(P8FS&&RU.on))return'';const M=marks(E);
 let h=`<button ${B} onclick="alur.open()">Total ${p8nf(E.tot)} nm ${L.open?'▾':'▸'}${C.dirty?' •':''}</button>`;if(!L.open)return h;
 h+='<div style="max-height:max(22vh,100px);overflow:auto;touch-action:pan-y">';
 M.forEach((i,n)=>{const p=E.pts[i];if(n){const a=E.pts[M[n-1]];let d=0;for(let k=M[n-1];k<i;k++)d+=E.legs[k].d;h+=`<div style="padding-left:10px">↓ <b>${p8nf(d)} nm</b> · ${T('arah','course')} ${pad(Math.round(legInfo(a,p,'rhumb').c)%360,3)}°</div>`}
  h+=`<div><b style="color:#fbbf24">${esc(name(E,i))}</b> ${fmtLat(p.la)} ${fmtLon(p.lo)}${p.user?` <button ${B} onclick="alur.del(${+p.id.slice(1)})" aria-label="${T('Hapus','Delete')}">✕</button>`:''}</div>`});
 return h+`</div><div><b>Total ${p8nf(E.tot)} nm</b>${E.spd>0?` ≈ ${fmtH(E.tot/E.spd)} (${E.spd.toFixed(1)} kn)`:''}</div><button ${B} onclick="alur.save()">💾 Save</button> <button ${B} onclick="alur.clear()">${T('Hapus semua titik','Delete all points')}</button>`}
const box='position:absolute;left:8px;z-index:4;background:#06101dd9;border:1px solid #2a4468;border-radius:7px;padding:3px 6px;font-size:11px;line-height:1.4;color:var(--t)';
window.p8Panel=()=>{L.E=null;return `<div id="lvp" style="${box};top:8px;min-width:120px">${body()}</div>`};
function place(){const rl=$('#rl'),m=$('#lvp');if(!rl||!m)return null;let t=$('#tbl');if(!t){t=document.createElement('div');t.id='tbl'}
 if(P8FS){const w=m.parentNode;if(t.parentNode!==w)w.appendChild(t);t.style.cssText=box+';bottom:54px;max-width:52%;max-height:60%;overflow:auto'}
 else{if(t.previousElementSibling!==rl)rl.after(t);t.style.cssText='';t.className='mt-2'}
 return t}
function upd(){L.E=null;const e=$('#lvp');if(e)e.innerHTML=body();const t=place();if(t){const h=table();t.innerHTML=h&&!P8FS?'<div class="cd" style="padding:5px 7px;width:fit-content;max-width:100%;font-size:11px">'+h+'</div>':h;t.style.display=h?'':'none'}const a=$('#rub'),m=$('#mnb'),z=$('#znb');if(a&&m&&z&&m.offsetLeft!=a.offsetLeft)z.after(m)}
const oOvl=ovl;window.ovl=()=>{oOvl();upd();mark()};
function mark(){const g=$('#ov');if(!g||!L.on||!L.cur||!MV)return;g.querySelectorAll('path[fill="#5DCAA5"]').forEach(p=>p.parentNode.id!='lvm'&&p.parentNode.remove());
 let m=g.querySelector('#lvm');if(!m){g.insertAdjacentHTML('beforeend','<g id="lvm"><path d="M0-2L1.2 1.6L0 1L-1.2 1.6Z" fill="#5DCAA5" stroke="#06101d" stroke-width=".25"/></g>');m=g.lastChild}
 const r=MV.w/($('#mp').clientWidth||340)*9,c=(MV.x+MV.w/2)/1000*360-180;m.setAttribute('transform',`translate(${mx(unw(L.cur.lo,c))} ${my(L.cur.la)}) rotate(${L.cog}) scale(${r})`)}
let tx=0;function anim(t){if(!L.on)return;if(L.to){const f=Math.min(1,(t-L.t0)/L.dur),a=L.from,b=L.to;L.cur={la:a.la+(b.la-a.la)*f,lo:a.lo+(((b.lo-a.lo+540)%360)-180)*f};mark();if(t-tx>500){tx=t;const e=$('#lvp');if(e)e.innerHTML=body()}}requestAnimationFrame(anim)}
let last=null;function fix(p){const c=p.coords,n={la:c.latitude,lo:c.longitude},t=p.timestamp;if(c.accuracy>2000)return;
 let kn=c.speed!=null?c.speed*1.94384:null,hd=c.heading;
 if(last){const d=gcDist(last,n),h=(t-last.t)/36e5;if(kn==null&&h>0)kn=d/h;if((hd==null||isNaN(hd))&&d>.02)hd=legInfo(last,n,'gc').c;L.dur=Math.max(500,Math.min(5000,t-last.t))}
 if(!last||gcDist(last,n)>.02||t-last.t>3e4)last={...n,t};
 if(kn!=null&&kn<60)L.sog=L.sog?L.sog*.6+kn*.4:kn;if(L.sog<.3)L.sog=0;if(hd!=null&&!isNaN(hd)&&kn>1)L.cog=hd;
 L.from=L.cur||n;L.to=n;L.t0=performance.now();if(!L.cur){L.cur=n;L.start=n;redraw(1)}
 const E=L.E||etaCalc();if(E.fromShip&&!C.W.length&&!C.saved&&E.legs.length&&remain(E,n).off>5){L.start=n;redraw()}}
function start(){if(!navigator.geolocation)return toast(T('GPS tidak tersedia','GPS unavailable'));L.on=1;L.cur=L.to=last=null;L.sog=0;
 L.id=navigator.geolocation.watchPosition(fix,e=>{toast(T('GPS: ','GPS: ')+e.message);if(e.code==1)stop()},{enableHighAccuracy:true,maximumAge:0});
 navigator.wakeLock?.request('screen').then(w=>L.wake=w).catch(()=>{});requestAnimationFrame(anim);upd()}
function stop(){L.on=0;navigator.geolocation.clearWatch(L.id);L.wake?.release();L.start=null;redraw(1)}
})();
