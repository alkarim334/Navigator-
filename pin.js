/* © 2026 Alkarim Aprillyanto. Seluruh hak dilindungi. */
/* L3.10.0: pin 📌 di peta (magnet ke posisi saya, tahan = edit) + bagikan lokasi tanpa rute. */
(()=>{
const T=(i,e)=>LG=='en'?e:i,KEY='nv_pin';
let P=[],mode=0,G=null,dg=null;try{P=JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){}
const simpan=()=>{try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}};
const gps=()=>new Promise(ok=>{if(!navigator.geolocation)return ok(null);navigator.geolocation.getCurrentPosition(p=>{G={la:p.coords.latitude,lo:p.coords.longitude,t:Date.now()};ok(G)},()=>ok(null),{enableHighAccuracy:true,timeout:8000,maximumAge:30000})});
const saya=()=>{if(G&&Date.now()-G.t<3e5)return G;const s=shPos();return s.ok?{la:s.lat,lo:s.lon}:null};
/* magnet: dalam 40 px dari posisi saya, pin menempel */
function tempat(x,y){const m=saya();if(m){const q=p8Scr(m);if(Math.hypot(q[0]-x,q[1]-y)<40)return{la:m.la,lo:m.lo,m:1}}return{...p8Ll(x,y),m:0}}
function gambar(){const g=$('#ov'),s=$('#mp');if(!g||!s||!MV)return;s.oncontextmenu=e=>e.preventDefault();g.querySelector('#pins')?.remove();
 const k=MV.w/(s.clientWidth||340),c=(MV.x+MV.w/2)/1000*360-180,at=p=>`translate(${mx(unw(p.lo,c))} ${my(p.la)}) scale(${k})`;
 let h=(mode||dg)&&saya()?`<g transform="${at(saya())}"><circle r="6" fill="#3b82f6" stroke="#fff" stroke-width="2"/></g>`:'';
 P.forEach(p=>h+=`<g transform="${at(p)}"><path d="M0 0C-2-6-7-9-7-14A7 7 0 1 1 7-14C7-9 2-6 0 0Z" fill="#ef4444" stroke="#fff" stroke-width="1.3"/><circle cy="-14" r="2.5" fill="#fff"/>${p.n?`<text y="-25" text-anchor="middle" font-size="11" font-weight="700" fill="#fff" stroke="#06101d" stroke-width="3" style="paint-order:stroke">${esc(p.n)}</text>`:''}</g>`);
 g.insertAdjacentHTML('beforeend',`<g id="pins" pointer-events="none">${h}</g>`)}
const kena=e=>P.findIndex(p=>{const q=p8Scr(p);return Math.hypot(q[0]-e.clientX,q[1]-10-e.clientY)<18});
function edit(i){const p=P[i];if(!p)return;const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:2147483000;background:#000a;display:flex;align-items:center;justify-content:center;padding:16px';
 const inp='style="width:100%;padding:8px;border:1px solid #99a;border-radius:8px;background:#fff;color:#0b1830;font-size:16px;min-width:0"',btn=(id,t,bg)=>`<button id="${id}" style="flex:1;padding:11px;border:0;border-radius:10px;background:${bg};color:#fff;font-weight:700">${t}</button>`;
 const baris=(id,v,max,pos,neg,lp,ln)=>{const a=Math.abs(v);let dr=Math.floor(a),mn=+((a-dr)*60).toFixed(3);if(mn>=60){dr++;mn=0}return`<div style="display:grid;grid-template-columns:1fr 1.4fr 1fr;gap:6px;margin-top:6px"><input ${inp} id="${id}d" type="number" min="0" max="${max}" value="${dr}" aria-label="°"><input ${inp} id="${id}m" type="number" step="any" value="${mn}" aria-label="′"><select ${inp} id="${id}h"><option value="1">${lp}</option><option value="-1" ${v<0?'selected':''}>${ln}</option></select></div>`};
 d.innerHTML=`<div style="background:#fff;color:#0b1830;border-radius:16px;padding:16px;width:100%;max-width:340px"><b>📌 ${T('Edit pin','Edit pin')}</b><input ${inp} id="pn" maxlength="30" placeholder="${T('Nama pin','Pin name')}" value="${esc(p.n||'')}"><div style="margin-top:8px">${T('Lintang (derajat, menit)','Latitude (deg, min)')}</div>${baris('a',p.la,85,'N','S',T('U','N'),'S')}<div style="margin-top:8px">${T('Bujur (derajat, menit)','Longitude (deg, min)')}</div>${baris('o',p.lo,180,'E','W',T('T','E'),T('B','W'))}<div style="display:flex;gap:8px;margin-top:14px">${btn('ph',T('Hapus','Delete'),'#dc2626')}${btn('pb',T('Batal','Cancel'),'#64748b')}${btn('ps',T('Simpan','Save'),'#2563eb')}</div></div>`;
 (document.fullscreenElement||document.body).appendChild(d);
 const $d=id=>d.querySelector('#'+id),tutup=()=>{d.remove();ovl()},baca=(id,max)=>{const dr=+$d(id+'d').value,mn=+$d(id+'m').value,v=dr+mn/60;return dr>=0&&mn>=0&&mn<60&&v<=max?v*$d(id+'h').value:null};
 $d('pb').onclick=tutup;$d('ph').onclick=()=>{if(confirm(T('Hapus pin ini?','Delete this pin?'))){P.splice(P.indexOf(p),1);simpan();tutup()}};
 $d('ps').onclick=()=>{const la=baca('a',85),lo=baca('o',180);if(la==null||lo==null)return toast(T('Koordinat tidak valid','Invalid coordinates'));Object.assign(p,{n:$d('pn').value.trim(),la,lo});simpan();tutup()}}
const batal=()=>{if(dg)clearTimeout(dg.tm);dg=null};
const oD=p8Down,oM=p8Move,oU=p8Up,oT=p8Tap,oB=p8Btns,oO=ovl;
window.p8Down=e=>{if(dg){batal();return oD(e)}const i=mode?-1:kena(e);if(i<0||(typeof ZN!='undefined'&&ZN.mode))return oD(e);
 const q=p8Scr(P[i]);dg={i,id:e.pointerId,x:e.clientX,y:e.clientY,ox:q[0]-e.clientX,oy:q[1]-e.clientY,geser:0,tm:setTimeout(()=>{const n=dg.i;batal();edit(n)},600)};gps();try{$('#mp').setPointerCapture(e.pointerId)}catch(x){}return true};
window.p8Move=e=>{if(!dg||e.pointerId!=dg.id)return oM(e);if(!dg.geser&&Math.hypot(e.clientX-dg.x,e.clientY-dg.y)>8){dg.geser=1;clearTimeout(dg.tm)}
 if(dg.geser){const t=tempat(e.clientX+dg.ox,e.clientY+dg.oy);Object.assign(P[dg.i],{la:t.la,lo:t.lo});dg.m=t.m;ovl()}return true};
window.p8Up=e=>{if(!dg||e.pointerId!=dg.id)return oU(e);const d=dg;batal();if(d.geser){simpan();if(d.m)toast(T('📍 Menempel di posisi saya','📍 Snapped to my position'))}else toast(T('Tahan pin untuk edit','Hold the pin to edit'));ovl();return true};
window.p8Tap=(x,y)=>{if(!mode)return oT(x,y);const t=tempat(x,y);mode=0;P.push({n:'',la:t.la,lo:t.lo});simpan();tombol();ovl();edit(P.length-1)};
const tombol=()=>{const b=$('#pnb');if(b)b.className='bt sm '+(mode?'':'d')};
window.p8Btns=()=>oB()+`<button id="pnb" class="bt sm ${mode?'':'d'}" onclick="pinMode()" aria-label="Pin">📌</button>`;
window.pinMode=()=>{mode=mode?0:1;tombol();if(mode){if(RU.on)p8RuOn();toast(T('Ketuk peta untuk pasang pin','Tap the map to drop a pin'));gps().then(()=>ovl())}ovl()};
window.ovl=()=>{oO();gambar()};
window.bagiLokasi=async()=>{toast(T('Mengambil posisi…','Getting position…'));const g=await gps(),s=shPos(),m=g||(s.ok?{la:s.lat,lo:s.lon}:null);
 if(!m)return toast(T('GPS tidak tersedia. Isi posisi kapal dulu.','No GPS. Set the ship position first.'));
 const t=['⚓ '+(S.akt||'')+T(' — posisi',' — position'),fmtLat(m.la)+' '+fmtLon(m.lo),(g?T('Waktu: ','Time: ')+new Date(g.t).toLocaleString(LG=='en'?'en-GB':'id-ID'):T('(posisi kapal tersimpan, bukan GPS saat ini)','(saved ship position, not live GPS)')),'Google Maps: https://www.google.com/maps?q='+m.la.toFixed(5)+','+m.lo.toFixed(5)].join('\n');
 let peta='';try{peta=await p8Link(etaCalc(),{ok:true,lat:m.la,lon:m.lo},false)}catch(e){console.warn('peta',e.message)}
 if(!peta)toast(T('Link Peta belum ada: isi alamat web di config.js','No map link: set the web address in config.js'));
 const teks=t+(peta?'\n'+T('Peta: ','Map: ')+peta:''),u='https://wa.me/?text='+encodeURIComponent(teks);
 if(!window.open(u,'_blank')){try{await navigator.clipboard.writeText(teks);toast(T('Disalin, tempel di WhatsApp','Copied, paste in WhatsApp'))}catch(e){location.href=u}}};
})();
