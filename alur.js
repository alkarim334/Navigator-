/* L3.9.1: alur auto semi manual (edit, simpan di Supabase) + posisi LIVE. */
(()=>{
const T=(i,e)=>LG=='en'?e:i,ED=()=>!!S.set.edit;
const L={on:0,id:null,cur:null,from:null,to:null,t0:0,dur:1000,sog:0,cog:0,start:null,frz:0,E:null,wake:null,open:0};
let C={key:'',W:[],asal:null,saved:0,dirty:0};
/* jejak LIVE (kuning): per sesi, disimpan di HP */
let J=[],jv=0,jc={k:'',d:''};try{J=JSON.parse(localStorage.getItem('nv_jejak')||'null')||S.set.jejak||[]}catch(e){}
let jT=0;const jSave=()=>{jv++;if(Date.now()-jT>6e4){jT=Date.now();S.set.jejak=J;persist()}try{localStorage.setItem('nv_jejak',JSON.stringify(J))}catch(e){}};
function jAdd(n){const t=Date.now();let s=J[J.length-1],q=s&&s.p[s.p.length-1];
 if(L.baru||!q||t-q[2]>18e5){J.push(s={p:[]});q=null;L.baru=0}
 if(q&&gcDist({la:q[0],lo:q[1]},n)<.03)return;s.p.push([+n.la.toFixed(5),+n.lo.toFixed(5),t]);
 let x=J.reduce((a,s)=>a+s.p.length,0);while(x>5000){J[0].p.shift();x--;if(!J[0].p.length)J.shift()}jSave()}
const jam=t=>new Date(t).toLocaleString(LG=='en'?'en-GB':'id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
function riwayat(){let h=`<b style="color:#fbbf24">${T('Riwayat jejak','Track history')}</b><div style="max-height:max(22vh,110px);overflow:auto;touch-action:pan-y">`;
 for(let i=J.length-1;i>=0;i--){const p=J[i].p;let d=0;for(let k=1;k<p.length;k++)d+=gcDist({la:p[k-1][0],lo:p[k-1][1]},{la:p[k][0],lo:p[k][1]});
  h+=`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:3px"><span>${jam(p[0][2])} – ${jam(p[p.length-1][2])} · <b>${d.toFixed(1)} nm</b></span><button ${B} onclick="alur.jdel(${i})" aria-label="${T('Hapus','Delete')}">🗑️</button></div>`}
 return h+(J.length?`</div><button ${B} onclick="alur.jclear()">${T('Hapus semua jejak','Delete all tracks')}</button>`:T('Belum ada jejak.','No track yet.')+'</div>')}
const oSh=shPos;window.shPos=()=>{if(L.frz)return{...oSh(),ok:true,lat:L.frz.la,lon:L.frz.lo};return L.on&&L.cur?{...oSh(),ok:true,lat:L.cur.la,lon:L.cur.lo}:oSh()};
/* alur mengikuti air: dipakai untuk gambar, jarak, ETA, selat, cuaca, negara */
const FC=new Map(),RC=new Map(),oSea=seaExpand;window.seaExpand=pts=>{const o=oSea(pts);if(S.set.rsea==='0'||typeof kdFit!='function'||o.length<2)return o;
 const k=!!window.LXD+KDA.map(a=>a.id+(a.m?a.m.length:0)).join()+kdS().on+o.map(p=>p.la.toFixed(3)+','+p.lo.toFixed(3)).join(';');if(FC.has(k))return FC.get(k);
 const r=[o[0]];let s=0,f0=0;for(let i=1;i<o.length;i++){if(o[i].auto&&i<o.length-1)continue;const run=o.slice(s,i+1);s=i;let u=run[0].lo;
  const xy=run.map(p=>{u=unw(p.lo,u);return[mx(u),my(p.la)]});const rk=k.split(';')[0].split(o[0].la.toFixed(3)+',')[0]+run.map(p=>p.la.toFixed(4)+','+p.lo.toFixed(4)).join(';');let f=RC.get(rk);
  if(!f){f=xy;try{f=kdFit(xy)}catch(e){console.warn('jalur',e.message)}if(RC.size>200)RC.clear();if(f===xy)f.asli=1;RC.set(rk,f)}else if(f.asli)f=xy
  if(f.gagal)f0=1;if(f===xy)r.push(...run.slice(1));else{f.slice(1,-1).forEach(q=>r.push({n:'',la:Math.atan(Math.sinh((500-q[1])*Math.PI/500))*R2D,lo:((q[0]/1000*360)%360+360)%360-180,auto:1,st:0}));r.push(run[run.length-1])}}
 if(f0)r.gagal=1;if(FC.size>40)FC.clear();FC.set(k,r);return r};
const oEta=etaCalc;window.etaCalc=()=>{const wp=S.wp,base=wp.filter(w=>!w.dn),R=rt();
 const key=(R.ro||'kapal')+'>'+base.map(w=>w.la.toFixed(2)+','+w.lo.toFixed(2)).join(';');
 if(key!=C.key){C={key,W:[],asal:null,saved:0,dirty:0};L.start=null;if(base.length)load(C)}
 let m=[];let n=0;base.forEach((d,s)=>{C.W.filter(w=>w.s==s).forEach(w=>m.push({id:'E'+C.W.indexOf(w),n:'Waypoint '+(++n),la:w.la,lo:w.lo,st:0,user:1}));m.push(d)});
 /* rute dari posisi kapal: waypoint yang sudah dilewati tidak diikutkan lagi */
 const sp=shPos();if(!R.ro&&C.W.length&&sp.ok){C.ref=C.asal||C.ref||{la:sp.lat,lo:sp.lon};/* bandingkan dengan jalur laut lengkap (mengikuti belokan), bukan garis lurus antar titik */
  const kk=JSON.stringify([C.ref,m.map(w=>[w.la,w.lo])]);if(C.fk!=kk){L.frz=C.ref;try{S.wp=m;C.full=oEta()}finally{S.wp=wp;L.frz=0}C.fk=kk}
  /* waypoint dianggap lewat hanya bila kapal sampai di sana (< 2 nm) atau jelas sudah di ruas sesudahnya */
  const F=C.full,P=F.pts,pos={la:sp.lat,lo:sp.lon},off=(i,j)=>remain({pts:P.slice(i,j+1),legs:F.legs.slice(i,j)},pos).off;
  C.done=C.done||[];let dari=0;for(const w of m.filter(w=>w.user)){const i=P.findIndex(p=>p.id===w.id),id=w.la+','+w.lo;if(i<1)break;
   if(!C.done.includes(id)){let j=i+1;while(j<P.length-1&&P[j].auto)j++;const B=off(i,j);if(!(gcDist(pos,w)<2||(B<=10&&B<off(dari,i)-2)))break;C.done.push(id)}dari=i}
  m=m.filter(w=>!w.user||!C.done.includes(w.la+','+w.lo))}
 try{S.wp=m;return oEta()}finally{S.wp=wp}};
/* simpan / muat: Supabase, dengan salinan di HP per akun untuk saat offline */
async function who(){const c=window.NVERR?.sb();if(!c)return{};const{data}=await c.auth.getSession();return{c,u:data.session?.user.id}}
async function load(x){try{const{c,u}=await who();if(!u)return;const lk='nvr_'+u+'_'+x.key;
  const{data,error}=await c.from('rute_simpan').select('data').eq('kunci',x.key).maybeSingle();
  const v=error?JSON.parse(localStorage.getItem(lk)||'null'):data?.data;if(!v||x!==C||x.dirty)return;
  if(x.key.startsWith('kapal')&&v.asal){const sp=oSh(),p=[v.asal,...v.W,...S.wp.filter(w=>!w.dn)];
   if(sp.ok&&remain({pts:p,legs:p.slice(1).map((b,i)=>({a:p[i],d:gcDist(p[i],b)}))},{la:sp.lat,lo:sp.lon}).off>50)return;x.asal=v.asal}
  x.W=v.W;x.saved=1;if(!error)localStorage.setItem(lk,JSON.stringify(v));redraw(1)}catch(e){console.warn('muat',e.message)}}
async function save(){const x=C,E=etaCalc();if(!E.legs.length)return;try{const{c,u}=await who();if(!u)throw new Error(T('belum login','not signed in'));
  const v={W:x.W,asal:x.key.startsWith('kapal')?C.ref||{la:E.pts[0].la,lo:E.pts[0].lo}:null,daftar:marks(E).map(i=>({n:name(E,i),la:E.pts[i].la,lo:E.pts[i].lo}))};
  const{error}=await c.from('rute_simpan').upsert({user_id:u,kunci:x.key,data:v,diubah:new Date().toISOString()},{onConflict:'user_id,kunci'});if(error)throw error;
  x.asal=v.asal;x.saved=1;x.dirty=0;localStorage.setItem('nvr_'+u+'_'+x.key,JSON.stringify(v));toast(T('Alur tersimpan ✓','Route saved ✓'));upd()}
 catch(e){toast(T('BELUM tersimpan: ','NOT saved: ')+e.message)}}
const marks=E=>E.pts.map((p,i)=>p.auto?-1:i).filter(i=>i>=0),name=(E,i)=>i==0?T('Asal','Origin'):i==E.pts.length-1?T('Tujuan','Destination'):E.pts[i].n;
function redraw(full){if(MV)ovl();upd();if(full){clearTimeout(tunda);tunda=setTimeout(()=>{if(dg)return redraw(1);const s=$('#mp');if(s&&s.clientHeight<innerHeight*.8){const y=scrollY;go('pk');scrollTo(0,y)}},1800)}}
const changed=()=>{C.dirty=1;redraw(1)};
window.alur={edit(){S.set.edit=ED()?0:1;L.open=S.set.edit;if(ED()&&RU.on)p8RuOn();persist();const b=$('#mnb');if(b)b.className='bt sm '+(ED()?'':'d');redraw()},
 open(){L.open=!L.open;upd()},del(i){C.W.splice(i,1);changed()},clear(){C.W=[];changed()},save,hist(){L.hist=!L.hist;upd();mark()},
 jdel(i){if(!confirm(T('Hapus jejak ini?','Delete this track?')))return;if(i==J.length-1)L.baru=1;J.splice(i,1);jT=0;jSave();upd();mark()},
 jclear(){if(!confirm(T('Hapus semua jejak?','Delete all tracks?')))return;J=[];L.baru=1;jT=0;jSave();upd();mark()},live(){L.on?stop():start()}};
/* geser waypoint, atau tarik garis alur untuk membuat waypoint baru */
let dg=null,tunda=0;const oD=p8Down,oM=p8Move,oU=p8Up,px=(e,p)=>{const q=p8Scr(p);return[q[0]-e.clientX,q[1]-e.clientY]},batal=()=>{dg=null;$('#dgc')?.remove()};
window.p8Down=e=>{if(dg){batal();return oD(e)}/* jari kedua = zoom, edit dibatalkan */
 if(!ED()||RU.on||(typeof ZN!='undefined'&&ZN.mode))return oD(e);const E=etaCalc(),M=marks(E);
 let k=-1,s=null;M.slice(1,-1).forEach(i=>{if(E.pts[i].user&&Math.hypot(...px(e,E.pts[i]))<24)k=+E.pts[i].id.slice(1)});
 if(k<0){let best=18,at=-1;for(let i=0;i<E.pts.length-1;i++){const a=px(e,E.pts[i]),b=px(e,E.pts[i+1]),vx=b[0]-a[0],vy=b[1]-a[1],t=Math.max(0,Math.min(1,-(a[0]*vx+a[1]*vy)/(vx*vx+vy*vy||1))),h=Math.hypot(a[0]+t*vx,a[1]+t*vy);if(h<best){best=h;at=i}}
  if(at<0)return oD(e);const before=M.filter(i=>i>0&&i<=at),u=before.filter(i=>E.pts[i].user),next=M.find(i=>i>at&&E.pts[i].user);k=u.length?+E.pts[u.at(-1)].id.slice(1)+1:next!=null?+E.pts[next].id.slice(1):C.W.length;s=before.length-u.length+(E.og||E.fromShip?0:1)}
 dg={k,s,id:e.pointerId,x:e.clientX,y:e.clientY,geser:0};try{$('#mp').setPointerCapture(e.pointerId)}catch(x){}return true};
window.p8Move=e=>{if(!dg||e.pointerId!=dg.id)return oM(e);if(Math.hypot(e.clientX-dg.x,e.clientY-dg.y)>8)dg.geser=1;if(dg.geser){const p=p8Ll(e.clientX,e.clientY),g=$('#ov');let c=g.querySelector('#dgc');if(!c){g.insertAdjacentHTML('beforeend','<circle id="dgc" fill="#fbbf24"/>');c=g.lastChild}c.setAttribute('cx',mx(unw(p.lo,(MV.x+MV.w/2)/1000*360-180)));c.setAttribute('cy',my(p.la));c.setAttribute('r',MV.w/($('#mp').clientWidth||340)*8)}return true};
window.p8Up=e=>{if(!dg||e.pointerId!=dg.id)return oU(e);const d=dg;batal();if(e.type=='pointercancel'||(d.s==null&&!d.geser))return true;
 const p=p8Ll(e.clientX,e.clientY);if(d.s==null)Object.assign(C.W[d.k],p);else C.W.splice(d.k,0,{...p,s:d.s});changed();return true};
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
 return h+`<button ${B} onclick="alur.live()">${L.on?'🟢 LIVE':'⚪ LIVE'}</button> <button ${B} onclick="alur.hist()">🟡 ${T('Jejak','Track')}</button>`+(L.on?`<div style="opacity:.75">Live ${jam(Date.now())}</div>`:'')}
/* riwayat jejak tampil DI ATAS tabel waypoint, tidak menggantikannya */
function table(){const h=tabelWp();return L.hist?riwayat()+(h?'<hr style="margin:6px 0;opacity:.3">'+h:''):h}
function tabelWp(){const E=L.E||etaCalc();if(!E.legs.length||(P8FS&&RU.on))return'';const M=marks(E);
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
function mark(){const g=$('#ov');if(!g||!MV)return;const c=(MV.x+MV.w/2)/1000*360-180,xy=(la,lo)=>mx(unw(lo,c))+' '+my(la),cur=L.on&&L.cur;
 let t=g.querySelector('#lvj');
 if(!cur&&!L.hist){t?.remove();g.querySelector('#lvm')?.remove();return}
 if(!t){g.insertAdjacentHTML('beforeend','<path id="lvj" fill="none" stroke="#facc15" stroke-width="6" stroke-opacity=".7" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" pointer-events="none"/>');t=g.lastChild}
 const k=jv+'|'+c+'|'+!!cur;if(k!=jc.k)jc={k,d:J.map((s,i)=>{const p=cur&&!L.baru&&i==J.length-1?s.p.slice(0,-1):s.p;return p.map((q,n)=>(n?'L':'M')+xy(q[0],q[1])).join('')}).join('')};
 let d=jc.d;const s=J[J.length-1];if(cur&&!L.baru&&s&&s.p.length>1)d+='L'+xy(L.cur.la,L.cur.lo);t.setAttribute('d',d);
 if(!cur){g.querySelector('#lvm')?.remove();return}
 g.querySelectorAll('path[fill="#5DCAA5"]').forEach(p=>p.parentNode.id!='lvm'&&p.parentNode.remove());
 let m=g.querySelector('#lvm');if(!m){g.insertAdjacentHTML('beforeend','<g id="lvm"><line y1="-2" y2="-16" stroke="#ff3b3b" stroke-width="2" vector-effect="non-scaling-stroke" pointer-events="none"/><path d="M0-2L1.2 1.6L0 1L-1.2 1.6Z" fill="#5DCAA5" stroke="#06101d" stroke-width=".25"/></g>');m=g.lastChild}
 m.firstChild.style.display=L.adaHd?'':'none';
 const r=MV.w/($('#mp').clientWidth||340)*9;m.setAttribute('transform',`translate(${xy(L.cur.la,L.cur.lo)}) rotate(${L.cog}) scale(${r})`)}
let tx=0;function anim(t){if(!L.on)return;if(L.to){const f=Math.min(1,(t-L.t0)/L.dur),a=L.from,b=L.to;L.cur={la:a.la+(b.la-a.la)*f,lo:a.lo+(((b.lo-a.lo+540)%360)-180)*f};mark();if(t-tx>500){tx=t;const e=$('#lvp');if(e)e.innerHTML=body()}}requestAnimationFrame(anim)}
let last=null;function fix(p){const c=p.coords,n={la:c.latitude,lo:c.longitude},t=p.timestamp;if(c.accuracy>2000)return;
 let kn=c.speed!=null?c.speed*1.94384:null,hd=c.heading;
 if(last){const d=gcDist(last,n),h=(t-last.t)/36e5;if(kn==null&&h>0)kn=d/h;if((hd==null||isNaN(hd))&&d>.02)hd=legInfo(last,n,'gc').c;L.dur=Math.max(500,Math.min(5000,t-last.t))}
 if(!last||gcDist(last,n)>.02||t-last.t>3e4)last={...n,t};
 if(kn!=null&&kn<60)L.sog=L.sog?L.sog*.6+kn*.4:kn;if(L.sog<.3)L.sog=0;if(hd!=null&&!isNaN(hd)&&kn>1){L.cog=hd;L.adaHd=1}
 jAdd(n);
 L.from=L.cur||n;L.to=n;L.t0=performance.now();if(!L.cur){L.cur=n;L.start=n;redraw(1)}
 const E=L.E||etaCalc();if(E.fromShip&&E.legs.length&&(!L.start||gcDist(L.start,n)>.2)){L.start=n;redraw()}}
function start(){if(!navigator.geolocation)return toast(T('GPS tidak tersedia','GPS unavailable'));L.on=1;L.cur=L.to=last=null;L.sog=0;L.adaHd=0;L.baru=1;
 L.id=navigator.geolocation.watchPosition(fix,e=>{toast(T('GPS: ','GPS: ')+e.message);if(e.code==1)stop()},{enableHighAccuracy:true,maximumAge:0});
 navigator.wakeLock?.request('screen').then(w=>L.wake=w).catch(()=>{});requestAnimationFrame(anim);upd()}
function stop(){L.on=0;navigator.geolocation.clearWatch(L.id);L.wake?.release();L.start=null;redraw(1);mark()}
})();
