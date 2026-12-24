/* © 2026 Alkarim Aprillyanto. Seluruh hak dilindungi. Dilarang menyalin atau menjual ulang tanpa izin tertulis. */
/* ===== LAPISAN PETA L1.1 (pesisir detail, kedalaman, nama pulau/selat, pelabuhan dunia) =====
   AI NOTES: data besar ada di lapis-data.js (window.LXD) dan dimuat malas saat ada lapisan yang menyala. Dipanggil dari mvApply (index.html),
   panel p8Ctl & p8Tap (peta.js). Kunci pengaturan di S.set.ly: pd,bt,ni,ns,pk,pt,pp,pu. Teks memakai LG langsung (bukan I18N).
   Data perkiraan, BUKAN untuk navigasi. Sumber: Natural Earth (domain publik) & NGA World Port Index (Pub 150, domain publik). */
const LXC={shelf:'#15456f',d200:'#0f3359',d1000:'#0a2745',d3000:'#061a31'};
let LXLD=0,LXPC=null,LXS={};
const lxOn=()=>{const y=p8Ly();return y.pd||y.bt||y.ni||y.ns||y.pk||y.pt||y.pp||y.pu};
function lxLoad(){if(window.LXD||LXLD)return;LXLD=1;const s=document.createElement('script');s.src='lapis-data.js';s.onload=()=>{LXLD=0;if(typeof tjRefresh=='function')tjRefresh();if(typeof mvApply=='function'&&MV)mvApply()};s.onerror=()=>{LXLD=0;toast(LG=='en'?'Layer data not available offline yet — connect once to download it':'Data lapisan belum tersedia offline — sambungkan internet sekali untuk mengunduhnya')};document.head.appendChild(s)}
function lxPath(e,sc,n){let x=e[0],y=e[1],s='M'+mx(x/sc).toFixed(n)+' '+my(y/sc).toFixed(n);for(let i=2;i<e.length;i+=2){x+=e[i];y+=e[i+1];s+='L'+mx(x/sc).toFixed(n)+' '+my(y/sc).toFixed(n)}return s+'Z'}
function lxStatic(){const D=window.LXD;if(!D)return false;const a=document.getElementById('lb'),b=document.getElementById('ld2');if(!a||!b)return false;
if(!LXS.b){LXS.b={};for(const k of ['200','1000','3000'])LXS.b[k]=D.bat[k].map(e=>lxPath(e,D.bs,2)).join('');LXS.l=D.land.map(r=>lxPath(r[4],D.ls,3)).join('')}
if(a.dataset.lx!='1'){const ds={200:LXC.d200,1000:LXC.d1000,3000:LXC.d3000};let h='<defs>';for(const k in ds)h+=`<path id="lbx${k}" d="${LXS.b[k]}" fill-rule="evenodd"/>`;h+='</defs><rect x="-1100" y="-100" width="3200" height="1200" fill="'+LXC.shelf+'"/>';for(const k in ds)for(const o of[-1000,0,1000])h+=`<use href="#lbx${k}" x="${o}" fill="${ds[k]}" fill-rule="evenodd"/>`;a.innerHTML=h;a.dataset.lx='1'}
if(b.dataset.lx!='1'){let h=`<defs><path id="ld2p" d="${LXS.l}" vector-effect="non-scaling-stroke"/></defs>`;for(const o of[-1000,0,1000])h+=`<use href="#ld2p" x="${o}" fill="${P8C.land}" stroke="${P8C.coast}" stroke-opacity=".55" stroke-width=".5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;b.innerHTML=h;b.dataset.lx='1'}return true}
const lxSet=(id,v)=>{const e=document.getElementById(id);if(e)e.style.display=v?'':'none'};
function lxPorts(){if(LXPC)return LXPC;LXPC=window.LXD.prt.map(p=>({n:p[0],c:p[1],la:p[2],lo:p[3],f:p[4],z:p[5],d:p[6],x:mx(p[3]),y:my(p[2])}));return LXPC}
const lxPW=z=>z>=3?1000:z==2?300:z==1?90:30;
function lxPvis(p,LY,w){if(w>lxPW(p.z))return false;const f=p.f;return !!((f&1&&LY.pk)||(f&2&&LY.pt)||(f&12&&LY.pp)||(!f&&LY.pu&&w<=30))}
function lxTypes(p,en){const t=[];if(p.f&1)t.push(en?'Container':'Kontainer');if(p.f&2)t.push(en?'Tanker / liquid bulk':'Tanker / curah cair');if(p.f&12)t.push(en?'Passenger / cruise / Ro-Ro':'Penumpang / pesiar / Ro-Ro');return t.length?t.join(', '):(en?'General':'Umum')}
function lxDraw(){const g=document.getElementById('lx');if(!g||!MV)return;const LY=p8Ly();
if(!lxOn()){g.innerHTML='';lxSet('lb',0);lxSet('ld2',0);return}
if(!window.LXD){lxLoad();return}
if(!lxStatic())return;const D=window.LXD,X=p8Ext(),px=X.px,en=p8en(),w=MV.w;
lxSet('lb',LY.bt);lxSet('ld2',LY.pd&&w<=300);
const vx0=MV.x-30*px,vx1=MV.x+w+30*px,vy0=MV.y-30*px,vy1=MV.y+X.h+30*px,B=[],xs=[-1000,0,1000];let h='';
const tx=`font-size="${px*10}" fill="#dbe8f8" fill-opacity=".9" stroke="#06101d" stroke-width="2.5" style="paint-order:stroke" vector-effect="non-scaling-stroke"`,
tm=`font-size="${px*10}" font-style="italic" fill="#8fc2f2" fill-opacity=".9" stroke="#06101d" stroke-width="2.5" style="paint-order:stroke" vector-effect="non-scaling-stroke"`;
const txt=(x,y,t,st,fs)=>{const wd=t.length*10*0.55*px;if(x<vx0-wd||x>vx1+wd||y<vy0||y>vy1)return;if(p8Hit(B,x,y,wd,px*12))return;h+=`<text x="${x.toFixed(2)}" y="${y.toFixed(2)}" text-anchor="middle" ${st}>${esc(t)}</text>`};
/* pelabuhan (penanda dulu supaya labelnya diutamakan) */
if(LY.pk||LY.pt||LY.pp||LY.pu){const P=lxPorts(),lab=[];for(const p of P){if(!lxPvis(p,LY,w))continue;const s=px*(w>400?2.6:p.z>=2?4.6:3.6),n=[p.f&1&&LY.pk,p.f&2&&LY.pt,p.f&12&&LY.pp].filter(Boolean).length||1;
for(const k of xs){const x=p.x+k;if(x<vx0||x>vx1||p.y<vy0||p.y>vy1)continue;let i=0;const off=()=>(i++-(n-1)/2)*2.3*s,st='stroke="#06101d" stroke-width="1" vector-effect="non-scaling-stroke"';
if(p.f&1&&LY.pk)h+=`<rect x="${(x+off()-s).toFixed(2)}" y="${(p.y-s).toFixed(2)}" width="${2*s}" height="${2*s}" fill="#4da3ff" ${st}/>`;
if(p.f&2&&LY.pt){const c=x+off();h+=`<polygon points="${c.toFixed(2)},${(p.y-s*1.2).toFixed(2)} ${(c+s*1.15).toFixed(2)},${(p.y+s*.9).toFixed(2)} ${(c-s*1.15).toFixed(2)},${(p.y+s*.9).toFixed(2)}" fill="#ffb347" ${st}/>`}
if(p.f&12&&LY.pp)h+=`<circle cx="${(x+off()).toFixed(2)}" cy="${p.y.toFixed(2)}" r="${s}" fill="#ff7eb6" ${st}/>`;
if(!p.f)h+=`<circle cx="${x.toFixed(2)}" cy="${p.y.toFixed(2)}" r="${s*.7}" fill="#9db8d9" ${st}/>`;
if(w<=(p.z>=3?140:p.z==2?60:p.z==1?25:12))lab.push([x,p.y+s*2.8+px*8,p.n.length>24?p.n.slice(0,23)+'…':p.n])}}
lab.sort((a,b)=>0);lab.forEach(l=>txt(l[0],l[1],l[2],tx))}
/* nama selat/teluk */
if(LY.ns)for(const m of D.mar){const t=m[4];if(t=='o'||t=='z')continue;const lim=(t=='s'||t=='c')?250:(m[5]<=4?300:120);if(w>lim)continue;const nm=en?m[1]:m[0];for(const k of xs)txt(mx(m[3])+k,my(m[2]),nm,tm)}
/* nama pulau */
if(LY.ni)for(const i of D.isl){const g2=i[5],mn=i[4],lim=mn>=9?35:mn<=4?400:mn<=6?200:mn<=7.5?100:50;if(w>lim)continue;const nm=en?i[1]:i[0];for(const k of xs)txt(mx(i[3])+k,my(i[2]),nm,g2?tm:tx)}
g.innerHTML=h}
function lxTap(cx,cy){if(typeof nwTap=='function'&&nwTap(cx,cy))return;const LY=p8Ly();const w=MV.w;let b=null,bd=18;if(window.LXD&&(LY.pk||LY.pt||LY.pp||LY.pu))for(const p of lxPorts()){if(!lxPvis(p,LY,w))continue;const q=p8Scr({la:p.la,lo:p.lo}),d=Math.hypot(q[0]-cx,q[1]-cy);if(d<bd){bd=d;b=p}}
if(!b)return;
if(b){const en=p8en();toast(b.n+' · '+b.c+' · '+lxTypes(b,en)+(b.d?' · '+(en?'channel ':'alur ')+b.d+' m':'')+(en?' (NGA WPI)':' (NGA WPI)'))}}
function lxCtl(it){const en=p8en(),T=(a,b)=>en?b:a,sw=(c,l)=>`<span style="display:inline-block;width:10px;height:10px;background:${c};margin-right:4px;border-radius:2px"></span>${l}`;
return `<div class="l" style="margin-top:8px">${T('Keamanan pelayaran','Shipping security')}</div>${it('wz','<span style="color:#ff5d5d">●</span> '+T('Zona perang / risiko (perkiraan)','War / risk zones (approx.)'))}${it('nw','<span style="color:#ffd23f">●</span> '+T('Pin berita pelayaran','Shipping news pins'))}${it('ct','<span style="color:#7dd3fc">●</span> '+T('Suhu negara (°C)','Country temperature (°C)'))}
<div class="l" style="margin-top:8px">${T('Pesisir, kedalaman &amp; nama','Coast, depth &amp; names')}</div>${it('pd',T('Pesisir &amp; pulau detail (zoom)','Detailed coast &amp; islands (zoom)'))}${it('bt',T('Kedalaman (200/1000/3000 m)','Depth (200/1000/3000 m)'))}${it('ni',T('Nama pulau','Island names'))}${it('ns',T('Nama selat &amp; teluk','Strait &amp; bay names'))}
<div class="l" style="margin-top:8px">${T('Pelabuhan dunia (NGA)','World ports (NGA)')}</div>${it('pk','<span style="color:#4da3ff">■</span> '+T('Kontainer','Container'))}${it('pt','<span style="color:#ffb347">▲</span> Tanker')}${it('pp','<span style="color:#ff7eb6">●</span> '+T('Penumpang / pesiar / Ro-Ro','Passenger / cruise / Ro-Ro'))}${it('pu','<span style="color:#9db8d9">●</span> '+T('Pelabuhan umum kecil','Small general ports'))}
<div class="s" style="font-size:11px;margin:4px 0">${T('Kedalaman:','Depth:')} ${sw(LXC.shelf,'&lt;200')} ${sw(LXC.d200,'200–1000')} ${sw(LXC.d1000,'1000–3000')} ${sw(LXC.d3000,'&gt;3000')} m</div>
<div class="s" style="font-size:11px;margin:4px 0">${T('Perkiraan untuk gambaran umum, bukan peta navigasi. Penanda pesiar/penumpang untuk pelabuhan besar ditandai berdasarkan nama (bukan kolom NGA). Ketuk penanda pelabuhan untuk info.','Approximate overview, not a navigation chart. Cruise/passenger markers for major ports are tagged by name (not an NGA field). Tap a port marker for details.')}</div>`}
