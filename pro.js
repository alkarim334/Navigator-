/* © 2026 Alkarim Aprillyanto. L2.2: mode tamu, limit & cooldown dari tabel pro_features. */
window.NVPRO=a=>{const D=document,h=a.h,LS=localStorage,J=(k,d)=>{try{return JSON.parse(LS[k])}catch{return d}};
let F=J('nv_pf',[]),CF=J('nv_cf',{}),pass={},left=null,until=0,skip=0,tm,rt;
const KEY={rute_eta:'route_plan',wx:'weather_pro',ct:'weather_pro',bt:'depth_pro'},key=id=>KEY[id]||id;
const isPro=()=>{const p=a.P();return a.own()||!!a.SUB()||!!(p&&(p.is_pro||p.is_free_granted||Date.parse(p.pro_until)>Date.now()))};
const locked=k=>CF.is_pro_system_active!==false&&F.some(f=>f.feature_key===k&&f.is_locked);
a.block=id=>!isPro()&&locked(key(id))&&(!pass[key(id)]||until>Date.now());
a.badge=()=>{const p=a.P();if(a.own())return 'OWNER';const n=p?'Login sebagai: '+(p.full_name||p.email):'Mode Tamu';return n+' · '+(p?.is_free_granted?'GRATIS':isPro()?'PRO':left===null?'Coba fitur Pro':'Sisa Gratis: '+left+'x lagi')};
async function load(){const sb=a.sb();if(!sb)return;const[x,y]=await Promise.all([sb.from('pro_features').select('*').order('created_at'),sb.from('app_config').select('*').eq('id',1).single()]);
 const old=JSON.stringify([F,CF]);if(x.data){F=x.data;LS.nv_pf=JSON.stringify(F)}if(y.data){CF=y.data;LS.nv_cf=JSON.stringify(CF)}
 if(old!==JSON.stringify([F,CF])){pass={};if(typeof go==='function')go()}
 await status()}
async function status(){const{data}=await a.sb().rpc('use_feature',{p_key:null,p_device:a.dev});if(data&&data.sisa!==undefined){left=data.sisa;until=data.until?Date.parse(data.until):0;a.redraw()}
 if(!rt&&a.sb().channel){rt=a.sb().channel('nv').on('postgres_changes',{event:'*',schema:'public'},()=>{clearTimeout(rt.t);rt.t=setTimeout(()=>{load().catch(()=>{});a.poll();if(a.own()&&document.querySelector('#nvx .adm')&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))a.admin()},800)}).subscribe()}}
a.load=load;window.NVAI=async()=>{const sb=a.sb();if(!sb)return null;const{data}=await sb.auth.getSession();return{token:data.session?.access_token,dev:a.dev,refresh:()=>load().catch(()=>{})}};setInterval(()=>load().catch(()=>{}),3e4);
const close=()=>{clearInterval(tm);D.getElementById('nvpw')?.remove()};
function wall(f,r){close();const e=D.createElement('div');e.id='nvpw';e.innerHTML=`<div class="nvc"><h1>🔥</h1><h2>FITUR PRO TERKUNCI</h2><p><b>${h(f.feature_name)}</b></p><p>${h(CF.pro_promo_text)}</p><p><b>${h(CF.pro_price_text)}</b></p><p>Kamu sudah pakai ${CF.free_trial_limit}x gratis.<br>Bisa dipakai lagi dalam <b id="nvcd"></b></p><button id="nvup">LOGIN / UPGRADE KE PRO</button><button id="nvlt">Nanti Dulu</button></div>`;D.body.append(e);
 const t=()=>{const s=Math.max(0,(Date.parse(r.until)-Date.now())/1e3|0);D.getElementById('nvcd').textContent=[s/3600,s/60%60,s%60].map(n=>String(n|0).padStart(2,'0')).join(':')};t();tm=setInterval(t,1000);
 D.getElementById('nvlt').onclick=close;D.getElementById('nvup').onclick=()=>{close();a.U()?a.upgrade():a.login()}}
async function use(k){const{data,error}=await a.sb().rpc('use_feature',{p_key:k,p_device:a.dev});
 if(error){a.toast('Fitur Pro perlu internet');return false}
 if(data.sisa!==undefined)left=data.sisa;
 if(data.ok){pass[k]=1;until=0;a.redraw();return true}
 pass={};until=Date.parse(data.until);a.redraw();wall(F.find(f=>f.feature_key===k),data);return false}
for(const ev of['click','change'])D.addEventListener(ev,async e=>{if(skip||e.target.closest('#nvx,#nvme,#nvpw'))return;
 const el=e.target.closest(a.SEL),id=el&&a.fid(el);if(!id||isPro()||!locked(key(id)))return;
 const box=el.querySelector('input[type=checkbox]');
 if(ev==='click'&&(el.tagName==='SELECT'||(box&&(e.target===box?!box.checked:box.checked))))return;
 if(ev==='change'&&el.tagName!=='SELECT')return;
 e.preventDefault();e.stopImmediatePropagation();
 if(await use(key(id))){skip=1;try{el.tagName==='SELECT'?el.dispatchEvent(new Event('change',{bubbles:true})):el.click()}finally{skip=0}}else go()},true);
/* iklan fitur di halaman login */
a.ads=()=>{const c=D.querySelector('#nvx');if(!c||!F.length)return;const e=D.createElement('div');e.className='nvc';const L=['track','weather_pro','depth_pro','route_plan'].map(k=>F.find(f=>f.feature_key===k&&f.is_locked)).filter(Boolean),I=['🚢','🌦️','🌊','🧭'],G=['#0891b2,#1e3a8a','#7c3aed,#1e3a8a','#059669,#064e3b','#d97706,#7c2d12'];
 e.innerHTML=`<div id="nvsl">${L.map((f,i)=>`<div style="background:linear-gradient(135deg,${G[i]})"><h1>${I[i]}</h1><b>${h(f.feature_name)}</b><p>${h(f.description)}</p><small>Coba Gratis</small></div>`).join('')}</div><center id="nvdt">${L.map(()=>'•').join(' ')}<br><small>Geser untuk lihat fitur lain</small></center>${a.wa('mau tanya / upgrade ke PRO')}<center><small>NAVIGATOR AK-334</small></center>`;e.style.textAlign='center';c.append(e);
 const s=D.getElementById('nvsl'),t=setInterval(()=>{if(!s.isConnected)return clearInterval(t);const x=s.scrollLeft+s.clientWidth;s.scrollTo({left:x>=s.scrollWidth-5?0:x,behavior:'smooth'})},3000)};
/* tab admin */
const q=a.q,sb=()=>a.sb(),btn=a.btn,card=a.card,inp=a.inp,val=a.val;let flt='',cari='';
Object.assign(a.TABS,{users:'Daftar User',kpro:'Fitur Pro',frm:'Freemium'});
a.T.users=async()=>{let r=await q(sb().from('profiles').select('*').order('created_at',{ascending:false}).limit(300));
 r=r.filter(u=>(!flt||u.status===flt)&&(u.full_name+' '+u.email).toLowerCase().includes(cari));
 return card(inp('us','Cari nama / email',cari)+btn('cari','Cari')+['','pending','approved','blocked','rejected'].map(s=>btn('flt',s||'Semua',s,s===flt?'g':'')).join(''))+r.map(u=>card(`<b>${h(u.full_name)}</b><br>${h(u.email)}<br>HP: ${h((u.device_id||'-').slice(0,12))} · <span class="${h(u.status)}">${h(u.status)}</span> ${u.is_free_granted?'<b class="approved">GRATIS - KELUARGA</b>':''} ${u.is_pro?'<b class="PRO">PRO</b>':''}<br>`+(u.email===a.owner?'<b>OWNER - BEBAS</b>':btn('st','Setujui',u.id+'|approved','g')+btn('st','Tolak',u.id+'|rejected')+btn('st','Blokir',u.id+'|blocked','r')+btn('st','Buka Blokir',u.id+'|approved')+btn('fl','Gratiskan Akses',u.id+'|is_free_granted|1','g')+btn('fl','Cabut Gratis',u.id+'|is_free_granted|0')+btn('fl',u.is_pro?'Cabut PRO':'Jadikan PRO',u.id+'|is_pro|'+(u.is_pro?0:1))))).join('')};
a.T.kpro=async()=>(await q(sb().from('pro_features').select('*').order('created_at'))).map(f=>card(`<b>${h(f.feature_name)}</b><select id="k_${h(f.feature_key)}"><option value="1" ${f.is_locked?'selected':''}>🔒 Terkunci (Pro)</option><option value="0" ${f.is_locked?'':'selected'}>🔓 Gratis</option></select>${btn('ps','Save',f.feature_key)}`)).join('');
a.T.frm=async()=>{await load();return card('Limit gratis (total gabungan)'+inp('free_trial_limit','',CF.free_trial_limit,'number')+'Cooldown (jam)'+inp('cooldown_hours','',CF.cooldown_hours,'number')+'Teks harga'+inp('pro_price_text','',CF.pro_price_text)+'Teks promo'+inp('pro_promo_text','',CF.pro_promo_text)+btn('cs','Simpan')+btn('on','Sistem Pro: '+(CF.is_pro_system_active?'ON':'OFF'),'',CF.is_pro_system_active?'g':'r'))};
const save=(tb,o,c,v)=>q(sb().from(tb).update({...o,updated_at:new Date().toISOString()}).eq(c,v).select().single()).then(load);
Object.assign(a.ACT,{cari:async()=>{cari=val('us').toLowerCase();await a.admin()},flt:async s=>{flt=s||'';await a.admin()},
 fl:(id,col,v)=>q(sb().from('profiles').update({[col]:v==='1'}).eq('id',id).select().single()),
 ps:k=>save('pro_features',{is_locked:val('k_'+k)==='1'},'feature_key',k),
 cs:()=>save('app_config',{free_trial_limit:+val('free_trial_limit')|0,cooldown_hours:+val('cooldown_hours')|0,pro_price_text:val('pro_price_text'),pro_promo_text:val('pro_promo_text')},'id',1),
 on:()=>save('app_config',{is_pro_system_active:!CF.is_pro_system_active},'id',1)})};
