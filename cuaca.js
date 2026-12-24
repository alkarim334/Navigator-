/* © 2026 Alkarim Aprillyanto. Seluruh hak dilindungi. Dilarang menyalin atau menjual ulang tanpa izin tertulis. */
/* ===== CUACA RUTE (v10.3): prakiraan sepanjang rute, di tujuan, dan di perairan negara yang dilewati =====
   Sumber data: Open-Meteo (angin, hujan, jarak pandang, gelombang). Perkiraan model, BUKAN pengganti
   NAVTEX / SafetyNet / WWMIWS. Teks sistem diterjemahkan saat render memakai T2(id,en). */
const WXK='cks_wx1',T2=(i,e)=>LG=='en'?e:i;
let WXC=null,WXB=0,WXE=null,WXAT=0;
const wxN=(x,d=1)=>{const s=(+x).toFixed(d);return LG=='en'?s:s.replace('.',',')};
function wxLoad(){if(WXC)return WXC;try{WXC=JSON.parse(localStorage.getItem(WXK)||'null')}catch(e){WXC=null}return WXC}
const bft=k=>{const L=[1,4,7,11,17,22,28,34,41,48,56,64];let b=0;while(b<12&&k>=L[b])b++;return b};
const wxAt=(o,k,t)=>{if(!o||!o[k])return null;const i=Math.round((t-o.t0)/36e5);if(i<0||i>=o[k].length)return null;const v=o[k][i];return v==null?null:v};
const wxRng=(o,k,t0,t1)=>{if(!o||!o[k])return[];const a=Math.max(0,Math.round((t0-o.t0)/36e5)),b=Math.min(o[k].length-1,Math.round((t1-o.t0)/36e5)),r=[];for(let i=a;i<=b;i++)if(o[k][i]!=null)r.push(o[k][i]);return r};
const wxInvY=y=>Math.atan(Math.sinh((500-y)*Math.PI/500))/D2R;
/* titik sampel di sepanjang rute: awal, setiap ±step nm, selat/terusan, tujuan */
function wxSamples(E){
 if(!E||!E.legs||!E.legs.length)return[];
 const step=Math.max(90,E.tot/22),out=[];let G=null,lon=E.legs[0].a.lo,cum=0,next=0;
 const mk=(l,f,xa,xb,ya,yb,kind,name)=>{const x=xa+(xb-xa)*f,y=ya+(yb-ya)*f,lo=x/1000*360-180;return{la:wxInvY(y),lo:((lo+540)%360)-180,x,y,t:l.eta-l.h*36e5*(1-f),kind,name}};
 E.legs.forEach((l,li)=>{const lonA=lon,lonB=unw(l.b.lo,lonA);lon=lonB;const xa=mx(lonA),xb=mx(lonB),ya=my(l.a.la),yb=my(l.b.la);
  while(next<=cum+l.d+1e-6&&out.length<30){const f=l.d>0?Math.min(1,Math.max(0,(next-cum)/l.d)):0;out.push(mk(l,f,xa,xb,ya,yb,next==0?'start':'sea'));next+=step}
  cum+=l.d;G=[l,xa,xb,ya,yb]});
 if(G){const p=out[out.length-1];if(p&&p.kind=='sea'&&G[0].eta-p.t<4*36e5)out.pop();out.push(mk(G[0],1,G[1],G[2],G[3],G[4],'dest'))}
 try{strCalc(E).forEach(o=>{if(!o.seg.length)return;const m=o.seg[Math.floor(o.seg.length/2)];if(out.length<40)out.push({la:wxInvY(m[1]),lo:(((m[0]/1000*360-180)+540)%360)-180,x:m[0],y:m[1],t:(o.t0+o.t1)/2,kind:'strait',name:sNmz(o.s)})})}catch(e){}
 return out.sort((a,b)=>a.t-b.t)}
/* ambil data Open-Meteo (manual / otomatis) */
async function wxFetch(E){
 if(WXB)return;const ss=wxSamples(E);if(!ss.length){toast(T2('Isi posisi kapal dan tujuan dulu','Set ship position and destination first'));return}
 if(navigator.onLine===false){toast(T2('Sedang offline — pakai data tersimpan','Offline — using saved data'));return}
 WXB=1;wxRefresh();
 try{const now=Date.now(),t0=Math.min(...ss.map(s=>s.t))-3*36e5,t1=Math.max(...ss.map(s=>s.t))+50*36e5,ymd=d=>new Date(d).toISOString().slice(0,10),d0=ymd(Math.max(t0,now-864e5)),dF=ymd(Math.min(t1,now+15*864e5)),dM=ymd(Math.min(t1,now+7.5*864e5));
  const pts=ss.map(s=>({la:+s.la.toFixed(2),lo:+s.lo.toFixed(2)})),out=pts.map(p=>({...p,f:null,m:null}));
  const get=async u=>{const c=new AbortController(),tm=setTimeout(()=>c.abort(),25000);try{const r=await fetch(u,{signal:c.signal});if(!r.ok)throw new Error('HTTP '+r.status);const j=await r.json();return Array.isArray(j)?j:[j]}finally{clearTimeout(tm)}};
  const R1=a=>a?a.map(v=>v==null?null:Math.round(v*10)/10):null;
  for(let i=0;i<pts.length;i+=15){const ch=pts.slice(i,i+15),la=ch.map(p=>p.la).join(','),lo=ch.map(p=>p.lo).join(',');
   const [f,m]=await Promise.all([get(`https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&hourly=wind_speed_10m,wind_gusts_10m,visibility,weather_code,precipitation&wind_speed_unit=kn&timezone=GMT&start_date=${d0}&end_date=${dF}`),get(`https://marine-api.open-meteo.com/v1/marine?latitude=${la}&longitude=${lo}&hourly=wave_height,wave_period,swell_wave_height&timezone=GMT&start_date=${d0}&end_date=${dM}`).catch(()=>[])]);
   ch.forEach((p,k)=>{const a=f[k]&&f[k].hourly,b=m[k]&&m[k].hourly;if(a&&a.time)out[i+k].f={t0:Date.parse(a.time[0]+'Z'),w:R1(a.wind_speed_10m),g:R1(a.wind_gusts_10m),v:a.visibility?a.visibility.map(v=>v==null?null:Math.round(v)):null,c:a.weather_code,p:R1(a.precipitation)};if(b&&b.time)out[i+k].m={t0:Date.parse(b.time[0]+'Z'),h:R1(b.wave_height),p:R1(b.wave_period),s:R1(b.swell_wave_height)}})}
  WXC={t:Date.now(),pts:out};try{localStorage.setItem(WXK,JSON.stringify(WXC))}catch(e){}WXE=null;toast(T2('Prakiraan cuaca diperbarui ✓','Weather forecast updated ✓'))}
 catch(e){toast(T2('Gagal mengambil cuaca (cek internet)','Could not fetch weather (check connection)'))}
 WXB=0;wxRefresh()}
function wxRefresh(){const el=$('#wxc');if(el){el.outerHTML=wxCard(etaCalc());try{tr()}catch(e){}}if(typeof ovl=='function'&&MV)try{ovl()}catch(e){}}
function WXS(k,v){S.set[k]=v;persist();wxRefresh()}
/* penilaian risiko */
function wxPt(c,s){let b=null,bd=1e9;for(const p of c.pts){const d=jnm(s.la,s.lo,p.la,p.lo);if(d<bd){bd=d;b=p}}return bd<=90?b:null}
function wxRisk(s,p){const f=p.f,m=p.m,t=s.t,w=wxAt(f,'w',t),g=wxAt(f,'g',t),vi=wxAt(f,'v',t),cd=wxAt(f,'c',t),pr=wxAt(f,'p',t),hs=wxAt(m,'h',t),pe=wxAt(m,'p',t);
 if(w==null&&hs==null)return{none:1};let lv=0;const why=[],up=(l,a,b)=>{if(l>lv)lv=l;why.push(T2(a,b))};const wm=w||0,gm=g||0;
 if(gm>=48)up(2,`Hembusan badai ${Math.round(gm)} kn (angin rata-rata ${Math.round(wm)} kn)`,`Storm-force gusts ${Math.round(gm)} kn (mean wind ${Math.round(wm)} kn)`);else if(wm>=34)up(2,`Angin kencang ${Math.round(wm)} kn (hembusan ${Math.round(gm)} kn)`,`Gale-force wind ${Math.round(wm)} kn (gusts ${Math.round(gm)} kn)`);else if(wm>=22||gm>=34)up(1,`Angin kuat ${Math.round(wm)} kn (hembusan ${Math.round(gm)} kn)`,`Strong wind ${Math.round(wm)} kn (gusts ${Math.round(gm)} kn)`);
 if(hs!=null){if(hs>=4)up(2,`Gelombang tinggi ${wxN(hs)} m`,`High waves ${wxN(hs)} m`);else if(hs>=2.5)up(1,`Gelombang agak tinggi ${wxN(hs)} m`,`Moderate-rough waves ${wxN(hs)} m`)}
 if(vi!=null&&vi<2000)up(1,`Jarak pandang rendah ${wxN(vi/1000)} km`,`Low visibility ${wxN(vi/1000)} km`);
 if(cd==96||cd==99)up(2,'Badai petir disertai es','Thunderstorm with hail');else if(cd==95)up(1,'Badai petir','Thunderstorm');else if([65,67,75,82,86].includes(cd))up(1,'Hujan/salju lebat','Heavy rain/snow');
 return{lv,why,w,g,vi,cd,pr,hs,pe}}
function wxEvalAll(E){const c=wxLoad(),key=[c&&c.t,E.spd,E.t0,LG,E.legs.map(l=>l.a.la.toFixed(1)+l.a.lo.toFixed(1)+(l.eta|0)).join(';')].join('|');if(WXE&&WXE.k===key)return WXE.v;
 const v=wxSamples(E).map(s=>{try{s.nr=near(s.la,s.lo)}catch(e){s.nr=null}const p=c&&wxPt(c,s);return{s,p,r:p?wxRisk(s,p):null}});WXE={k:key,v};return v}
/* penanda risiko di peta */
function wxOvl(E,px,tx){let h='';if(!E.legs.length||!wxLoad())return h;const r=px*4;wxEvalAll(E).forEach(o=>{if(!o.r||!(o.r.lv>=1))return;const c=o.r.lv==2?'#ef4444':'#f59e0b';h+=`<circle cx="${o.s.x.toFixed(2)}" cy="${o.s.y.toFixed(2)}" r="${r}" fill="${c}" fill-opacity=".85" stroke="#fff" stroke-width="1.5" vector-effect="non-scaling-stroke"/>`;if(px<14)h+=`<text x="${o.s.x+r*1.4}" y="${o.s.y-r}" ${tx} fill="${c}">${Math.round(Math.max(o.r.w||0,o.r.g||0))} kn${o.r.hs!=null?' · '+wxN(o.r.hs)+' m':''}</text>`});return h}
/* kartu */
const wxCol=l=>l==2?'#ff3b3b':l==1?'#f59e0b':'#22c55e',wxLb=l=>l==2?T2('BAHAYA','DANGER'):l==1?T2('WASPADA','CAUTION'):T2('AMAN','OK');
const wxCode=c=>{if(c==null)return'';const m=c==0?['Cerah','Clear']:c<=3?['Berawan','Cloudy']:c==45||c==48?['Kabut','Fog']:c<=57?['Gerimis','Drizzle']:c<=67?['Hujan','Rain']:c<=77?['Salju','Snow']:c<=82?['Hujan lebat/shower','Rain showers']:c<=86?['Hujan salju','Snow showers']:['Badai petir','Thunderstorm'];return T2(m[0],m[1])};
function wxSum(items,z){const R=items.filter(x=>x.r&&!x.r.none).map(x=>x.r);if(!R.length)return null;const mxk=k=>{const a=R.map(r=>r[k]).filter(v=>v!=null);return a.length?Math.max(...a):null},mn=k=>{const a=R.map(r=>r[k]).filter(v=>v!=null);return a.length?Math.min(...a):null},w=mxk('w'),g=mxk('g'),hs=mxk('hs'),vi=mn('v');
 return{w,g,hs,vi,lv:Math.max(...R.map(r=>r.lv)),why:[...new Set(R.filter(r=>r.lv>=1).flatMap(r=>r.why))]}}
function wxLine(m){return [m.w!=null?T2('Angin maks ','Max wind ')+Math.round(m.w)+' kn (Bft '+bft(m.w)+')':'',m.g!=null?T2('hembusan ','gusts ')+Math.round(m.g)+' kn':'',m.hs!=null?T2('gelombang maks ','max waves ')+wxN(m.hs)+' m':'',m.vi!=null?T2('jarak pandang min ','min visibility ')+wxN(m.vi/1000)+' km':''].filter(Boolean).join(' · ')}
function wxCard(E){
 if(!E||!E.legs||!E.legs.length)return'';
 const c=wxLoad(),res=wxEvalAll(E),z=E.z,age=c?Date.now()-c.t:0,flt=S.set.wxf||'all',auto=S.set.wxa=='1';
 const busy=WXB,stale=c&&res.some(o=>!o.p),old=c&&age>6*36e5;
 if(auto&&!busy&&navigator.onLine!==false&&(!c||age>3*36e5)&&Date.now()-WXAT>6e5){WXAT=Date.now();setTimeout(()=>wxFetch(etaCalc()),50)}
 let h=`<div class="cd mt-3" id="wxc"><div class="l">${T2('Cuaca rute & negara yang dilewati','Route weather & countries passed')}</div>
 <div class="grid grid-cols-2 gap-2 mt-2"><button class="bt" onclick="wxFetch(etaCalc());if(typeof ctLoad=='function')ctLoad()" ${busy?'disabled':''}>${busy?T2('Mengambil…','Fetching…'):T2('🌦️ Perbarui cuaca','🌦️ Update weather')}</button>
 <div><select onchange="WXS('wxf',this.value)" aria-label="${T2('Filter','Filter')}"><option value="all" ${flt=='all'?'selected':''}>${T2('Tampilkan semua negara','Show all countries')}</option><option value="risk" ${flt=='risk'?'selected':''}>${T2('Hanya yang berisiko','Only risky ones')}</option></select></div></div>
 <div class="grid grid-cols-1 gap-2 mt-2"><select onchange="WXS('wxa',this.value)" aria-label="${T2('Mode pembaruan','Update mode')}"><option value="0" ${!auto?'selected':''}>${T2('Perbarui manual (hemat data)','Manual update (saves data)')}</option><option value="1" ${auto?'selected':''}>${T2('Otomatis saat online (±3 jam)','Automatic when online (~3 h)')}</option></select></div>`;
 if(!c){h+=`<div class="s mt-2">${T2('Belum ada data cuaca. Ketuk “Perbarui cuaca” saat ada internet (±0,2–0,5 MB). Data disimpan dan tetap bisa dibaca offline.','No weather data yet. Tap “Update weather” while online (~0.2–0.5 MB). Data is saved and readable offline.')}</div>`}
 else{h+=`<div class="s mt-2">${T2('Diperbarui','Updated')}: ${fmtT(c.t,z)} (${T2('waktu kapal','ship time')}) · ${wxN(age/36e5,1)} ${T2('jam lalu','h ago')}${old?` · <b style="color:#f59e0b">${T2('data lama — perbarui bila ada internet','old data — update when online')}</b>`:''}</div>`;
  if(stale)h+=`<div class="s mt-1" style="color:#f59e0b">${T2('Rute berubah/ETA bergeser: sebagian titik belum punya data. Perbarui cuaca.','Route/ETA changed: some points have no data. Update the weather.')}</div>`;
  const cnt=[0,0,0,0];res.forEach(o=>{if(!o.r||o.r.none)cnt[3]++;else cnt[o.r.lv]++});
  h+=`<div class="s mt-1"><b style="color:#ff3b3b">${cnt[2]}</b> ${T2('titik bahaya','danger')} · <b style="color:#f59e0b">${cnt[1]}</b> ${T2('waspada','caution')} · <b style="color:#22c55e">${cnt[0]}</b> ${T2('aman','OK')}${cnt[3]?` · ${cnt[3]} ${T2('di luar jangkauan prakiraan','beyond forecast range')}`:''}</div>`;
  /* tujuan */
  const dst=res.filter(o=>o.s.kind=='dest').pop(),cd=typeof ctryDest=='function'?ctryDest():null;
  if(dst){const m=dst.p&&dst.p.f?wxSum([dst],z):null,t=dst.s.t,w48=dst.p?{w:Math.max(0,...wxRng(dst.p.f,'w',t,t+48*36e5)),g:Math.max(0,...wxRng(dst.p.f,'g',t,t+48*36e5)),hs:Math.max(0,...wxRng(dst.p.m,'h',t,t+48*36e5)),rain:wxRng(dst.p.f,'p',t,t+48*36e5).reduce((a,b)=>a+b,0)}:null;
   h+=`<div class="cd mt-2" style="border-left:5px solid ${wxCol(dst.r&&!dst.r.none?dst.r.lv:0)}"><div class="flex justify-between gap-2"><b>${T2('Tujuan','Destination')}: ${esc(cd?cd.nm:(E.pts[E.pts.length-1].n||''))}</b>${dst.r&&!dst.r.none?`<b style="color:${wxCol(dst.r.lv)}">${wxLb(dst.r.lv)}</b>`:''}</div>`;
   h+=`<div class="s">${cd&&cd.pt?esc(cd.pt)+' · ':''}ETA ${fmtT(t,z)}</div>`;
   if(dst.r&&!dst.r.none){h+=`<div class="s">${T2('Saat tiba','On arrival')}: ${wxCode(dst.r.cd)} · ${T2('angin','wind')} ${Math.round(dst.r.w||0)} kn${dst.r.hs!=null?' · '+T2('gelombang','waves')+' '+wxN(dst.r.hs)+' m':''}${dst.r.vi!=null?' · '+T2('jarak pandang','visibility')+' '+wxN(dst.r.vi/1000)+' km':''}</div>`;
    if(w48)h+=`<div class="s">${T2('48 jam setelah tiba','48 h after arrival')}: ${T2('angin maks','max wind')} ${Math.round(w48.w)} kn (${T2('hembusan','gusts')} ${Math.round(w48.g)} kn)${w48.hs?' · '+T2('gelombang maks','max waves')+' '+wxN(w48.hs)+' m':''} · ${T2('hujan','rain')} ${wxN(w48.rain)} mm</div>`;
    dst.r.why.forEach(x=>h+=`<div class="s" style="color:${wxCol(dst.r.lv)}">⚠ ${esc(x)}</div>`)}
   else h+=`<div class="s">${T2('Belum ada data / di luar jangkauan prakiraan.','No data / beyond forecast range.')}</div>`;h+='</div>'}
  /* per negara / perairan */
  const G=[];res.forEach(o=>{const n=o.s.nr,ct=n&&n.d<=250&&n.n,key=ct?'c:'+n.n:'s:'+seaName(o.s.la,o.s.lo);let g=G[G.length-1];if(!g||g.key!==key){g={key,ct:!!ct,name:ct?T2('Perairan ','Waters of ')+cname(n.n):seaName(o.s.la,o.s.lo),items:[],dmin:1e9};G.push(g)}g.items.push(o);if(ct&&n.d<g.dmin)g.dmin=n.d});
  G.forEach(g=>{g.m=wxSum(g.items,z);g.lv=g.m?g.m.lv:-1});
  const show=G.filter(g=>flt=='all'||g.lv>=1);
  h+=`<div class="l mt-3">${T2('Per negara / perairan yang dilewati (urut waktu)','By country / waters passed (in time order)')}</div>`;
  if(!show.length)h+=`<div class="s mt-1">${flt=='risk'?T2('Tidak ada titik berisiko pada prakiraan ini. ✓','No risky points in this forecast. ✓'):T2('Tidak ada data.','No data.')}</div>`;
  show.forEach(g=>{const t0=g.items[0].s.t,t1=g.items[g.items.length-1].s.t,sts=g.items.filter(o=>o.s.kind=='strait');
   h+=`<div class="cd mt-2" style="border-left:5px solid ${g.lv<0?'#64748b':wxCol(g.lv)}"><div class="flex justify-between gap-2"><b>${esc(g.name)}</b><b style="color:${g.lv<0?'#94a3b8':wxCol(g.lv)}">${g.lv<0?T2('TANPA DATA','NO DATA'):wxLb(g.lv)}</b></div>
   <div class="s">${fmtT(t0,z)}${t1-t0>36e5?' – '+fmtT(t1,z):''}${g.ct?` · ${T2('terdekat','nearest')} ±${Math.round(g.dmin)} nm ${T2('dari pantai','from coast')}`:''}</div>`;
   if(g.m){h+=`<div class="s">${wxLine(g.m)}</div>`;g.m.why.forEach(x=>h+=`<div class="s" style="color:${wxCol(g.lv)}">⚠ ${esc(x)}</div>`)}
   sts.forEach(o=>{if(o.r&&!o.r.none)h+=`<div class="s" style="color:var(--t)">🧭 ${esc(o.s.name)} · ${fmtT(o.s.t,z)}: ${Math.round(o.r.w||0)} kn${o.r.hs!=null?' · '+wxN(o.r.hs)+' m':''} · ${wxLb(o.r.lv)}</div>`});
   h+='</div>'})}
 h+=`<div class="s mt-3">${T2('Sumber: Open-Meteo.com (model global, resolusi kasar). Ambang: waspada = angin ≥22 kn / hembusan ≥34 kn / gelombang ≥2,5 m / jarak pandang <2 km / badai petir; bahaya = angin ≥34 kn / hembusan ≥48 kn / gelombang ≥4 m. Badai tropis (topan/siklon) sering kurang akurat di model ini.','Source: Open-Meteo.com (global model, coarse resolution). Thresholds: caution = wind ≥22 kn / gusts ≥34 kn / waves ≥2.5 m / visibility <2 km / thunderstorm; danger = wind ≥34 kn / gusts ≥48 kn / waves ≥4 m. Tropical cyclones are often poorly resolved by this model.')}</div>
 <div class="s mt-2">${T2('Peringatan resmi untuk pelaut (NAVTEX/SafetyNet/GMDSS):','Official warnings for mariners (NAVTEX/SafetyNet/GMDSS):')} <a href="https://wwmiws.wmo.int" target="_blank" rel="noopener" style="color:var(--a)">WMO WWMIWS</a> · <a href="https://www.nhc.noaa.gov" target="_blank" rel="noopener" style="color:var(--a)">NHC (Atlantic/E. Pacific)</a></div>
 <div class="s mt-2" style="color:#f59e0b">${T2('Hanya perkiraan model. Selalu utamakan berita cuaca resmi yang diterima kapal (NAVTEX/SafetyNet/fax), keputusan Nakhoda, dan weather routing perusahaan.','Model estimate only. Always prioritise the official weather messages received on board (NAVTEX/SafetyNet/fax), the Master’s decision and company weather routing.')}</div></div>`;
 return h}
