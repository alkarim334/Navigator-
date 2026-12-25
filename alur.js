/* L3.9: waypoint manual + posisi LIVE. Dimuat sesudah v101.js, sebelum jaga.js. */
(()=>{
const T=(i,e)=>LG=='en'?e:i,M=()=>!!S.set.man,MW=()=>S.set.mw||(S.set.mw=[]);
const L={on:0,id:null,cur:null,from:null,to:null,t0:0,dur:1000,sog:0,cog:0,start:null,frz:0,E:null,wake:null};
const oSh=shPos;window.shPos=()=>L.on&&L.cur?{...oSh(),ok:true,lat:L.frz&&L.start?L.start.la:L.cur.la,lon:L.frz&&L.start?L.start.lo:L.cur.lo}:oSh();
const oEta=etaCalc;window.etaCalc=()=>{const wp=S.wp,rs=S.set.rsea;L.frz=1;try{
 if(!M())return oEta();
 const d=wp.filter(w=>!w.dn).pop(),m=MW().map((p,i)=>({id:'M'+i,n:'WP'+(i+1),la:p.la,lo:p.lo,st:0}));
 S.wp=m.length?(d?[...m,d]:m):[];S.set.rsea='0';const E=oEta();E.man=1;E.dest=m.length&&d;return E}
 finally{S.wp=wp;S.set.rsea=rs;L.frz=0}};
const oSel=selatLine;window.selatLine=(E,pts,ln)=>{if(!E.man)return oSel(E,pts,ln);
 const z=E.dest&&Math.abs(pts[pts.length-1][1]-my(E.dest.la))<1e-6;
 return oSel(E,pts,(p,c,d,w)=>c=='#378ADD'?ln(p,S.set.mc||'#c084fc',z?'2 8':S.set.md??'8 5',+S.set.ms||3):ln(p,c,d,w))};
function redraw(full){if(MV)ovl();upd();if(full){const s=$('#mp');if(s&&s.clientHeight<innerHeight*.8){const y=scrollY;go('pk');scrollTo(0,y)}}}
window.alur={
 man(){S.set.man=M()?0:1;if(M()&&RU.on)p8RuOn();persist();L.start=null;const b=$('#mnb');if(b)b.className='bt sm '+(M()?'':'d');redraw(1)},
 undo(){MW().pop();persist();redraw(1)},clear(){if(!MW().length)return;S.set.mw=[];persist();redraw(1)},
 set(k,v){S.set[k]=v;persist();redraw()},
 live(){L.on?stop():start()}};
const oTap=p8Tap;window.p8Tap=(x,y)=>{if(!M()||RU.on||(typeof ZN!='undefined'&&ZN.mode))return oTap(x,y);MW().push(p8Ll(x,y));persist();redraw(1)};
/* geser waypoint dengan jari */
let dg=-1,pid=-1;const oD=p8Down,oM=p8Move,oU=p8Up;
window.p8Down=e=>{if(M()&&!RU.on){dg=MW().findIndex(p=>{const q=p8Scr(p);return Math.hypot(q[0]-e.clientX,q[1]-e.clientY)<22});if(dg>=0){pid=e.pointerId;try{$('#mp').setPointerCapture(pid)}catch(x){}return true}}return oD(e)};
window.p8Move=e=>{if(dg<0)return oM(e);if(e.pointerId==pid){MW()[dg]=p8Ll(e.clientX,e.clientY);ovl();upd()}return true};
window.p8Up=e=>{if(dg<0)return oU(e);if(e.pointerId==pid){dg=-1;persist();redraw(1)}return true};
const oB=p8Btns;window.p8Btns=()=>oB().replace(/(<button id="rub"[^>]*>📏<\/button>)/,`$1<button id="mnb" class="bt sm ${M()?'':'d'}" onclick="alur.man()" aria-label="Waypoint manual">✏️</button>`);
/* sisa jarak dihitung dari posisi kapal sepanjang alur */
function remain(E,s){let best=1e18,k=0;const c=Math.cos(s.la*D2R),dl=(a,b)=>((b-a+540)%360)-180;
 for(let i=0;i<E.pts.length-1;i++){const a=E.pts[i],b=E.pts[i+1],ax=dl(s.lo,a.lo)*c,ay=a.la-s.la,vx=dl(a.lo,b.lo)*c,vy=b.la-a.la,t=Math.max(0,Math.min(1,-(ax*vx+ay*vy)/(vx*vx+vy*vy||1))),q=(ax+t*vx)**2+(ay+t*vy)**2;if(q<best){best=q;k=i}}
 let d=gcDist(s,E.pts[k+1]),st=0;for(let i=k+1;i<E.legs.length;i++){d+=E.legs[i].d;st+=+E.legs[i].a.st||0}
 return{d,st,next:E.pts[k+1],off:Math.sqrt(best)*60}}
const row=(l,v)=>`<div style="display:flex;justify-content:space-between;gap:10px"><span style="opacity:.75">${l}</span><b>${v}</b></div>`;
function body(){const E=L.E||(L.E=etaCalc()),sp=shPos();let h='';
 if(E.legs.length){let d=E.tot,hr=E.hrs,c,eta=E.eta;const spd=L.on&&L.sog>1?L.sog:E.spd;
  if(sp.ok&&(L.on||E.fromShip)){const s={la:sp.lat,lo:sp.lon},r=remain(E,s);d=r.d;hr=spd>0?d/spd+r.st:0;eta=Date.now()+hr*36e5;c=legInfo(s,r.next,'gc').c}else c=E.legs[0].c;
  if(L.on&&L.sog>1)c=L.cog;
  h+=row(sp.ok&&(L.on||E.fromShip)?T('Sisa jarak','Distance left'):T('Jarak rute','Route distance'),p8nf(d)+' nm')+(spd>0?row(T('Sisa waktu','Time left'),fmtH(hr))+row('ETA',fmtT(eta,E.z)):'')+row(T('Haluan','Heading'),pad(Math.round(c)%360,3)+'°')+row('Speed',L.on?L.sog.toFixed(1)+' kn':(spd||0).toFixed(1)+' kn '+T('(rencana)','(planned)'));
  if(E.man&&E.legs.some(l=>jCross(l.a,l.b)))h+=`<div style="color:#ff9a9a">⚠️ ${T('Alur memotong daratan','Route crosses land')}</div>`}
 const b='class="bt d sm" style="min-height:0;padding:3px 8px;font-size:11px"',sel=(k,o,v)=>`<select style="min-height:0;padding:1px;font-size:11px;width:auto" onchange="alur.set('${k}',this.value)">${o.map(x=>`<option value="${x[0]}" ${String(v)==x[0]?'selected':''}>${x[1]}</option>`).join('')}</select>`;
 h+=`<button ${b} onclick="alur.live()">${L.on?'🟢 LIVE':'⚪ LIVE'}</button>`;
 if(M())h+=`<div>✏️ ${MW().length?MW().length+' waypoint':T('Ketuk peta untuk WP1','Tap map for WP1')}</div><input type="color" value="${S.set.mc||'#c084fc'}" onchange="alur.set('mc',this.value)" style="width:30px;min-height:0;height:22px;padding:0" aria-label="${T('Warna','Colour')}"> ${sel('ms',[[2,T('Tipis','Thin')],[3,T('Sedang','Medium')],[5,T('Tebal','Thick')]],S.set.ms||3)} ${sel('md',[['8 5','- - -'],['','───'],['2 6','···']],S.set.md??'8 5')}<div><button ${b} onclick="alur.undo()">↶</button> <button ${b} onclick="alur.clear()">${T('Hapus','Clear')}</button></div>`;
 return h}
window.p8Panel=()=>{L.E=null;return `<div id="lvp" style="position:absolute;left:8px;top:8px;z-index:4;background:#06101dd9;border:1px solid #2a4468;border-radius:7px;padding:3px 6px;font-size:11px;line-height:1.4;color:var(--t);min-width:120px">${body()}</div>`};
function upd(){L.E=null;const e=$('#lvp');if(e&&!e.contains(document.activeElement))e.innerHTML=body();const a=$('#rub'),m=$('#mnb'),z=$('#znb');if(a&&m&&z&&m.offsetLeft!=a.offsetLeft)z.after(m)}
const oOvl=ovl;window.ovl=()=>{oOvl();upd();mark()};
function mark(){const g=$('#ov');if(!g||!L.on||!L.cur||!MV)return;g.querySelectorAll('path[fill="#5DCAA5"]').forEach(p=>p.parentNode.id!='lvm'&&p.parentNode.remove());
 let m=g.querySelector('#lvm');if(!m){g.insertAdjacentHTML('beforeend','<g id="lvm"><path d="M0-2L1.2 1.6L0 1L-1.2 1.6Z" fill="#5DCAA5" stroke="#06101d" stroke-width=".25"/></g>');m=g.lastChild}
 const r=MV.w/($('#mp').clientWidth||340)*9,c=(MV.x+MV.w/2)/1000*360-180;m.setAttribute('transform',`translate(${mx(unw(L.cur.lo,c))} ${my(L.cur.la)}) rotate(${L.cog}) scale(${r})`)}
let tx=0;function anim(t){if(!L.on)return;if(L.to){const f=Math.min(1,(t-L.t0)/L.dur),a=L.from,b=L.to;L.cur={la:a.la+(b.la-a.la)*f,lo:a.lo+(((b.lo-a.lo+540)%360)-180)*f};mark();if(t-tx>500){tx=t;const e=$('#lvp');if(e&&!e.contains(document.activeElement))e.innerHTML=body()}}requestAnimationFrame(anim)}
let last=null;function fix(p){const c=p.coords,n={la:c.latitude,lo:c.longitude},t=p.timestamp;if(c.accuracy>2000)return;
 let kn=c.speed!=null?c.speed*1.94384:null,hd=c.heading;
 if(last){const d=gcDist(last,n),h=(t-last.t)/36e5;if(kn==null&&h>0)kn=d/h;if((hd==null||isNaN(hd))&&d>.02)hd=legInfo(last,n,'gc').c;L.dur=Math.max(500,Math.min(5000,t-last.t))}
 if(!last||gcDist(last,n)>.02||t-last.t>3e4)last={...n,t};
 if(kn!=null&&kn<60)L.sog=L.sog?L.sog*.6+kn*.4:kn;if(L.sog<.3)L.sog=0;if(hd!=null&&!isNaN(hd)&&kn>1)L.cog=hd;
 L.from=L.cur||n;L.to=n;L.t0=performance.now();if(!L.cur){L.cur=n;L.start=n;redraw(1)}
 const E=L.E||etaCalc();if(E.fromShip&&!E.man&&E.legs.length&&remain(E,n).off>5){L.start=n;redraw()}}
function start(){if(!navigator.geolocation)return toast(T('GPS tidak tersedia','GPS unavailable'));L.on=1;L.cur=L.to=last=null;L.sog=0;
 L.id=navigator.geolocation.watchPosition(fix,e=>{toast(T('GPS: ','GPS: ')+e.message);if(e.code==1)stop()},{enableHighAccuracy:true,maximumAge:0});
 navigator.wakeLock?.request('screen').then(w=>L.wake=w).catch(()=>{});requestAnimationFrame(anim);upd()}
function stop(){L.on=0;navigator.geolocation.clearWatch(L.id);L.wake?.release();L.start=null;redraw(1)}
})();
