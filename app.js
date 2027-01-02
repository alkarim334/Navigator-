/* © 2026 Alkarim Aprillyanto. Navigator v2.1: login, 2 HP, kunci fitur, PRO manual, admin. */
(()=>{const C=window.NV_CFG,D=document,LS=localStorage,$i=i=>D.getElementById(i),h=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let OFF=0,sb,U,P,OWN=0,SET={},SUB,IN=0,FEAT=[],PAY={},tabA='pend',found,pick;window.myAccess=null;
window.nvOut=()=>out();
const tgl=d=>d?new Date(d).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'}):'-',rp=n=>'Rp '+Number(n||0).toLocaleString('id-ID');
const DEV=LS.navigator_device_id||(LS.navigator_device_id=LS.nv_dev||'DEV-'+(crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16))));
const INFO=navigator.userAgent;
const toast=m=>{$i('nvt')?.remove();const e=D.createElement('div');e.id='nvt';e.textContent=m;D.body.append(e);setTimeout(()=>e.remove(),5000)};
const q=async p=>{const{data,error}=await p;if(error)throw Error(/policy|permission|ditolak/i.test(error.message)?'Akses ditolak server: '+error.message:error.message);return data};
const wa=t=>`<a class="b" target="_blank" href="https://wa.me/${h(SET.whatsapp_number||C.wa)}?text=${encodeURIComponent('Halo Kapten, saya '+(U?.email||'')+' '+t)}">💬 Hubungi Admin via WhatsApp</a>`;
const page=x=>{let e=$i('nvx');if(!e){e=D.createElement('div');e.id='nvx';D.body.append(e)}e.innerHTML=x},close=()=>$i('nvx')?.remove();
const hello=n=>{const e=D.createElement('div');e.className='nvhi';e.textContent='Selamat Datang, '+n;D.body.append(e);setTimeout(()=>e.remove(),1000)};
const card=x=>`<div class="nvc">${x}</div>`,btn=(a,t,v='',c='')=>`<button class="${c}" data-a="${a}" data-v="${h(v)}">${t}</button>`,inp=(id,ph,v='',t='text')=>`<input id="${id}" type="${t}" placeholder="${ph}" value="${h(v)}">`,val=i=>$i(i).value.trim();
const can=id=>OWN||window.myAccess?.[id]!==false;let PR={};window.NVF=o=>{for(const k in o)if(!can(k)||PR.block?.(k))o[k]=0;return o};
function guest(m){IN=1;U=P=SUB=null;OWN=0;window.myAccess=null;close();badge();if(typeof go==='function')go();if(m)toast(m)}

function login(reg,msg=''){IN=0;$i('nvme')?.remove();page(card(`<h2>⚓ NAVIGATOR</h2><p class="sus">${h(msg)}</p>${reg?inp('nm','Nama lengkap'):''}${inp('em','Email','','email')}${inp('pw','Password (min. 6)','','password')}${agreeHtml()}${btn(reg?'reg':'in',reg?'Daftar':'Login')}${btn('sw',reg?'Sudah punya akun':'Daftar baru',reg?'':1)}${btn('guest','← Kembali ke peta')}`));PR.ads?.()}
const out=async m=>{IN=0;window.nvSync?.(null);window.myAccess=null;LS.removeItem('nv_c');LS.removeItem('nv_login');await sb.auth.signOut({scope:'local'});guest(m)};
const gate=(t,x)=>{IN=0;page(card(`<h2>${t}</h2>${x}${wa('butuh bantuan akun')}${btn('retry','Cek lagi')}${btn('out','Logout')}`))};
const form2=()=>`<p>Tulis alasan memakai HP ini.</p><textarea id="why" placeholder="Alasan (wajib)"></textarea>${btn('dev','Ajukan HP Ke-2')}`;

async function check(reason=null,F=0){const r=await q(sb.rpc('check_device',{p_device:DEV,p_info:INFO,p_reason:reason}));
 if(r==='ok'){await load();LS.nv_login=P.last_login_at||new Date().toISOString();IN=1;if(!F){close();hello(P.full_name||U.email)}await poll();if(!F)go();if(OWN&&location.pathname==='/admin'){await feats();await admin()}}
 else if(r==='pending')gate('⏳ Akun Menunggu Persetujuan Admin','');
 else if(r==='rejected'||r==='blocked'){const t=r==='blocked'?'Akun Diblokir - Terdeteksi 3 Device / Aktivitas Mencurigakan':'Akun Ditolak';const w=wa('akun saya '+r);await out(t);page(card(`<h2 class="sus">${t}</h2>${w}${btn('sw','Kembali ke Login')}`))}
 else if(r==='maintenance')gate('🛠️ Sedang Maintenance','');
 else if(r==='device_rejected')gate('Pengajuan HP Ke-2 Ditolak',btn('again','Ajukan Ulang'));
 else if(reason)gate('✅ Pengajuan Terkirim, Menunggu Admin','');
 else gate('📱 HP Baru Terdeteksi',form2())}
async function load(){P=await q(sb.from('profiles').select('*').eq('id',U.id).single());SET=await q(sb.from('app_settings').select('*').eq('id',1).single())}

window.nvNet=()=>{if(!navigator.onLine)return Promise.resolve(false);const a=new AbortController(),t=setTimeout(()=>a.abort(),8000);return fetch(window.NV_CFG.url+'/auth/v1/health',{headers:{apikey:window.NV_CFG.key},signal:a.signal,cache:'no-store'}).then(()=>true,()=>false).finally(()=>clearTimeout(t))};
/* tulisan di bawah judul: Mode online / Mode offline */
let online=null;const cekNet=async()=>{online=await window.nvNet();tulis()},tulis=()=>{const e=document.getElementById('st');if(!e||online==null)return;const t=LG=='en'?(online?'Online mode':'Offline mode'):(online?'Mode online':'Mode offline');if(e.textContent!==t)e.textContent=t};
setTimeout(cekNet,500);setInterval(cekNet,15000);setInterval(tulis,700);addEventListener('online',cekNet);addEventListener('offline',cekNet);
async function boot(){
 if(!sb){if(!window.supabase)return page(card('<h2>Tidak ada internet</h2><p>Buka sekali saat online.</p>'));
  if(C.key.startsWith('TEMPEL'))return page(card('<h2>config.js belum diisi</h2><p>Tempel anon key Supabase, lalu upload ulang.</p>'));sb=window.supabase.createClient(C.url,C.key);PR.load?.().catch(()=>{})}
 /* tanpa jaringan: pakai data tersimpan, lalu sambungkan lagi otomatis. Ada jaringan: alur login seperti biasa */
 if(!await window.nvNet()){let c;try{c=JSON.parse(LS.nv_c)}catch{}if(c&&Date.now()<c.until){U={id:c.id,email:''};window.myAccess=c.a;P=c.p;OWN=c.o;SUB=c.s;SET=c.t;IN=1;close();badge();go()}else close();
  const ulang=()=>setTimeout(async()=>{(await window.nvNet())?boot():ulang()},15000);ulang();return}
 const{data:{session}}=await sb.auth.getSession();if(!session){let c;try{c=JSON.parse(LS.nv_c)}catch{}if(c&&!navigator.onLine){U={id:c.id,email:''};return offline(Error('network'))}return location.pathname==='/register'?login(1):location.pathname==='/login'?login():guest()}U=session.user;
 let F=0;try{const c=JSON.parse(LS.nv_c);if(c.id===U.id&&Date.now()<c.until){window.myAccess=c.a;P=c.p;OWN=c.o;SUB=c.s;SET=c.t;IN=1;F=1;close();badge();go()}}catch{}
 try{OWN=await q(sb.rpc('is_owner'));await load();
  if(!OWN&&LS.nv_login&&SET.force_logout_at&&Date.parse(SET.force_logout_at)>Date.parse(LS.nv_login))return out('Sesi berakhir, silakan login ulang');
  await check(null,F)}
 catch(e){offline(e)}}
/* offline: pakai hasil server terakhir, maksimal 72 jam dan tidak melewati masa PRO */
function offline(e){let c;try{c=JSON.parse(LS.nv_c)}catch{}
 if(c&&c.id===U?.id&&Date.now()<c.until&&/fetch|network|load/i.test(e.message)){window.myAccess=c.a;P=c.p;OWN=c.o;IN=1;OFF=1;close();badge();go();toast('Mode offline')}
 else gate('Gagal terhubung',`<p class="sus">${h(e.message)}</p>`)}

async function poll(){if(!IN||!U)return;try{
 await load();OWN=await q(sb.rpc('is_owner'));
 if(!OWN){if(SET.force_logout_at&&Date.parse(SET.force_logout_at)>Date.parse(LS.nv_login))return out('Sesi berakhir, silakan login ulang');
  if(SET.maintenance_mode)return gate('🛠️ Sedang Maintenance','');
  if(P.status!=='approved'||(DEV!==P.device_id&&!(P.device_2_approved&&DEV===P.device_id_2)))return check()}
 const rows=await q(sb.rpc('my_access')),a={};rows.forEach(r=>a[r.feature_id]=r.allowed);
 const changed=JSON.stringify(a)!==JSON.stringify(window.myAccess);window.myAccess=a;
 SUB=(await q(sb.from('user_subscriptions').select('*').eq('user_id',U.id).eq('status','active').gt('expires_at',new Date().toISOString())))[0];
 for(const m of await q(sb.from('manual_payments').select('id,status').eq('user_id',U.id))){if(PAY[m.id]==='pending'&&m.status==='approved')toast('Pembayaran Disetujui, PRO Aktif Sampai '+tgl(SUB?.expires_at));if(PAY[m.id]==='pending'&&m.status==='rejected')toast('Pembayaran ditolak. Lihat Riwayat.');PAY[m.id]=m.status}
 LS.nv_c=JSON.stringify({id:U.id,a,o:OWN,p:{full_name:P.full_name},s:SUB,t:SET,until:Math.min(Date.now()+2592e5,!OWN&&SUB?Date.parse(SUB.expires_at):1/0)});
 window.nvSync?.(sb,U.id,U.email);badge();if(changed&&typeof go==='function')go();
}catch(e){if(!/fetch|network/i.test(e.message))toast(e.message)}}
const plan=()=>OWN?'OWNER':SUB?SUB.plan.toUpperCase():'FREE';
function badge(){let b=$i('nvme');if(!b){b=D.createElement('button');b.id='nvme';D.body.append(b);b.onclick=()=>U?profile().catch(e=>toast(e.message)):login()}b.textContent=PR.badge?.()||`Login sebagai: ${P?.full_name||U.email} · ${plan()}${plan()==='PRO'?' 👑':''}`}

async function profile(){const d=await q(sb.from('device_requests').select('status').eq('user_id',U.id).order('created_at',{ascending:false}).limit(1));
 const left=SUB?Date.parse(SUB.expires_at)-Date.now():0,cut=s=>s?h(s.slice(0,8))+'…':'-';
 const hp2=P.device_2_approved?'Aktif':{pending:'Menunggu Persetujuan',rejected:'Ditolak'}[d[0]?.status]||'Belum Diajukan';
 page(card(`${btn('x','← Kembali')}<h2>${h(P.full_name||U.email)}</h2><h3 class="${plan()}">${plan()}${plan()==='PRO'?' 👑':''}</h3>${SUB&&!OWN?`<p>Sisa ${Math.floor(left/864e5)} hari ${Math.floor(left/36e5%24)} jam<br>Berakhir ${tgl(SUB.expires_at)}<br>${h(SUB.granted_by)} ${h(SUB.note)}</p>`:''}<p>HP 1: ${cut(P.device_id)} - Aktif<br>HP 2: ${hp2}<br>${h(P.device_2_request_reason)}</p>${OWN?btn('adm','🛡️ Admin Panel'):btn('up','Upgrade PRO')+btn('hist','Riwayat Pembayaran')}${btn('out','Logout')}`))}
const PK=[[1,'pro_price_1_month'],[3,'pro_price_3_month'],[12,'pro_price_12_month']];
function paywall(id){const f=FEAT.find(x=>x.id===id)||{},m=(f.category||'maps')==='maps';
 page(card(`${btn('x','← Kembali')}<h2>🔒 Fitur Terkunci</h2><p><b>${h(f.name||id)}</b>: ${h(f.description||'Buka fitur lengkap Navigator.')}</p><p>Jika ini fitur PRO, pilih paket. Pembayaran manual via transfer.</p>${PK.map(([n,k])=>btn('buy',`${n} Bulan — ${rp(SET[k])}`,n)).join('')}<p></p>${wa('mau beli PRO Navigator '+(f.name||id))}${m?'<p class="pending">⚠️ TIDAK UNTUK BERNAVIGASI. Hanya untuk perencanaan dan perkiraan ETA. Gunakan ENC/peta kertas, ECDIS, dan alat navigasi resmi kapal.</p>':''}`))}
function buy(n){const price=SET[PK.find(p=>p[0]==n)[1]];pick=n;
 page(card(`${btn('x','← Kembali')}<h2>Transfer ${n} Bulan: ${rp(price)}</h2><p class="sus">${LG=='en'?'PRO purchases are final: no cancellation or refund, except where required by law.':'Pembelian PRO bersifat final: tidak bisa dibatalkan atau dikembalikan, kecuali diwajibkan hukum.'}</p><p>Minta nomor rekening resmi ke Admin lewat WhatsApp, lalu transfer dan isi form.</p>${wa(`mau transfer PRO ${n} bulan ${rp(price)}, mohon nomor rekening`)}${inp('amt','Nominal',price,'number')}<select id="mon">${PK.map(p=>`<option ${p[0]==n?'selected':''}>${p[0]}</option>`).join('')}</select>${inp('met','Metode (BCA/BRI/Mandiri/DANA)')}<textarea id="prf" placeholder="Keterangan / bukti transfer"></textarea>${btn('paid','Saya Sudah Transfer')}`))}
async function hist(){const r=await q(sb.from('manual_payments').select('*').eq('user_id',U.id).order('created_at',{ascending:false}));
 page(card(btn('x','← Kembali')+'<h2>Riwayat Pembayaran</h2>')+r.map(m=>card(`${rp(m.amount)} · ${m.months} bln · ${h(m.payment_method)}<br><b class="${m.status}">${m.status}</b> · ${tgl(m.created_at)}${m.status==='rejected'?'<br>Tanyakan alasan ke Admin.<br>'+btn('up','Ajukan Ulang')+wa('pembayaran saya ditolak'):''}`)).join(''))}

const TABS={pend:'User Pending',hp:'HP Ke-2',pay:'Pembayaran',cari:'Cari User',glob:'Kunci Global',per:'Kunci Per-User',set:'Setting',log:'Log Login'};
const list=(t,f)=>q(f(sb.from(t).select('*')).limit(200));
async function admin(){if(!OWN)return;let x='';const t=tabA;if(PR.T?.[t])x=await PR.T[t]();
 if(t==='pend')x=(await list('profiles',s=>s.eq('status','pending'))).map(u=>card(`${h(u.full_name)}<br>${h(u.email)}<br>${btn('st','Setujui',u.id+'|approved','g')}${btn('st','Tolak',u.id+'|rejected','r')}`)).join('');
 if(t==='hp')x=(await list('device_requests',s=>s.eq('status','pending'))).map(r=>card(`${h(r.email)}<br>${h(r.device_info)}<br>ID ${h(r.device_id)}<br>Alasan: ${h(r.reason)}<br>${tgl(r.created_at)}<br>${btn('rev','Setujui',r.id+'|1','g')}${btn('rev','Tolak',r.id+'|0','r')}`)).join('')+(await list('device_requests',s=>s.eq('status','rejected'))).map(r=>card(`Ditolak: ${h(r.email)}<br>${btn('del','Izinkan ajukan ulang',r.id)}`)).join('');
 if(t==='pay')x=(await list('manual_payments',s=>s.eq('status','pending'))).map(m=>card(`${h(m.email)}<br>${rp(m.amount)} · ${m.months} bln · ${h(m.payment_method)}<br>${h(m.proof_text)}<br>${btn('ok',`✅ Sudah Bayar (${m.months*30} hari)`,m.user_id+'|'+m.months*30,'g')}${btn('no','Tolak',m.id,'r')}`)).join('');
 if(t==='cari'||t==='per'){x=card(inp('cm','Email user',found?.u.email)+btn('find','Cari'));
  if(found){const{u,s,locks}=found,id=u.id;x+=card(`${h(u.full_name)} · ${h(u.email)}<br>Status ${h(u.status)} · ${s?`${s.plan.toUpperCase()} s/d ${tgl(s.expires_at)}`:'FREE'}`);
   if(u.email!==C.owner)x+=t==='cari'?card(`${btn('tr','Beri Trial 3 Hari',id)}${[30,90,365].map(d=>btn('ok',`PRO ${d} hari`,id+'|'+d,'g')).join('')}${btn('free','Jadi Free',id,'r')}${btn('st','Blokir',id+'|blocked','r')}${btn('st','Buka Blokir / Setujui',id+'|approved')}`):card(inp('rs','Alasan kunci')+FEAT.map(f=>{const l=locks.includes(f.id);return btn('lk',(l?'🔒 ':'🔓 ')+h(f.name),f.id+'|'+(l?0:1),l?'r':'g')}).join(''))}}
 if(t==='glob')x=card(FEAT.map(f=>btn('gl',(f.is_global_locked?'🔒 ':'🔓 ')+h(f.name),f.id+'|'+(f.is_global_locked?0:1),f.is_global_locked?'r':'g')).join(''));
 if(t==='set')x=card(PK.map(([n,k])=>`Harga ${n} bulan`+inp(k,'',SET[k],'number')).join('')+'WhatsApp'+inp('whatsapp_number','',SET.whatsapp_number)+btn('save','Simpan')+btn('mt','Maintenance: '+(SET.maintenance_mode?'ON':'OFF'),'',SET.maintenance_mode?'r':'g')+btn('force','Force Logout Semua','','r'));
 if(t==='log')x='<button onclick="nvDelLog(null,this)">🗑 Hapus semua log</button>'+(await list('login_logs',s=>s.order('created_at',{ascending:false}))).map(l=>card(`<button style="float:right" onclick="nvDelLog('${h(l.id)}',this)">🗑</button><span class="${l.is_suspicious?'sus':''}">${l.is_suspicious?'⚠️ DIDUGA BAGI AKUN<br>':''}${h(l.email)}<br>${h(l.device_info)}<br>${h(l.ip_address)} · ${tgl(l.created_at)}</span>`)).join('');
 const N=async(tb,f)=>(await f(sb.from(tb).select('*',{count:'exact',head:true}))).count||0,day=new Date();day.setHours(0,0,0,0);
 const S=await Promise.all([N('profiles',s=>s.eq('status','approved')),N('profiles',s=>s.eq('status','pending')),N('login_logs',s=>s.gte('created_at',day.toISOString())),N('login_logs',s=>s.eq('is_suspicious',true))]);
 const L=['✅ Disetujui','⏳ Menunggu','📲 Login Hari Ini','🚨 Mencurigakan'],I={pend:'👤',hp:'📱',pay:'💳',cari:'🔍',glob:'🌐',per:'🔐',set:'⚙️',log:'📜'};
 page(`<div class="adm"><header>${btn('x','←')}<div><h2>Ruang Kapten</h2><small>Admin Navigator</small></div><i>⚓</i></header>
 <div class="st">${S.map((n,i)=>`<div class="s${i}${i===3&&n?' blink':''}"><b>${n}</b><span>${L[i]}</span></div>`).join('')}</div>
 <nav>${Object.entries(TABS).map(([k,v])=>`<button class="${k===t?'on':''}" data-a="tab" data-v="${k}"><i>${I[k]||'⭐'}</i>${v}</button>`).join('')}</nav>
 <h3>${I[t]||'⭐'} ${TABS[t]}</h3>${x||card('<center>🌊<br>Laut tenang, belum ada data.</center>')}</div>`)}
async function find(email){const u=(await q(sb.from('profiles').select('*').ilike('email',email.replace(/[%_\\]/g,'\\$&'))))[0];if(!u){found=null;return toast('User tidak ditemukan')}
 const s=(await q(sb.from('user_subscriptions').select('*').eq('user_id',u.id).eq('status','active').gt('expires_at',new Date().toISOString())))[0];
 found={u,s,locks:(await q(sb.from('user_feature_locks').select('feature_id').eq('user_id',u.id).eq('is_locked',true))).map(l=>l.feature_id)}}
const feats=async()=>FEAT=await q(sb.from('app_features').select('*').order('category').order('name'));
const setS=o=>q(sb.from('app_settings').update({...o,updated_at:new Date().toISOString()}).eq('id',1).select().single()).then(d=>SET=d);

const ACT={guest:()=>guest(),sw:v=>login(+v),out:()=>out(),retry:()=>boot(),x:()=>close(),again:()=>page(card(form2()+btn('out','Logout'))),
 in:async()=>{agreeChk();await q(sb.auth.signInWithPassword({email:val('em'),password:$i('pw').value}));await boot()},
 reg:async()=>{agreeChk();if(!val('nm'))throw Error('Nama wajib diisi');const d=await q(sb.auth.signUp({email:val('em'),password:$i('pw').value,options:{data:{full_name:val('nm'),device_id:DEV},emailRedirectTo:location.origin}}));if(d.session)await boot();else login(0,'Terdaftar. Cek email untuk konfirmasi, lalu login.')},
 dev:async()=>{if(!val('why'))throw Error('Alasan wajib diisi');await check(val('why'))},
 up:()=>paywall('maps'),buy:v=>buy(+v),hist,
 paid:async()=>{if(!(+val('amt')>0)||!val('met')||!val('prf'))throw Error('Lengkapi semua isian');await q(sb.from('manual_payments').insert({user_id:U.id,email:U.email,amount:+val('amt'),months:+val('mon'),payment_method:val('met'),proof_text:val('prf'),status:'pending'}));await hist();toast('Terkirim, menunggu Admin')},
 adm:async()=>{await feats();await admin()},tab:async v=>{tabA=v;await admin()},
 st:async(a,b)=>{await q(sb.from('profiles').update({status:b}).eq('id',a).select().single());if(found?.u.id===a)found.u.status=b},
 del:a=>q(sb.from('device_requests').delete().eq('id',a)),
 rev:(a,b)=>q(sb.rpc('review_device',{p_id:a,p_ok:b==='1'})),
 ok:(a,b)=>q(sb.rpc('sudah_bayar',{p_user:a,p_days:+b})),no:a=>q(sb.from('manual_payments').update({status:'rejected'}).eq('id',a)),
 tr:a=>q(sb.rpc('beri_trial',{p_user:a,p_days:3})),free:a=>q(sb.rpc('jadi_free',{p_user:a})),find:()=>find(val('cm')),
 lk:(a,b)=>q(sb.from('user_feature_locks').upsert({user_id:found.u.id,feature_id:a,is_locked:b==='1',reason:val('rs')},{onConflict:'user_id,feature_id'})),
 gl:async(a,b)=>{await q(sb.from('app_features').update({is_global_locked:b==='1'}).eq('id',a));await feats()},
 save:()=>setS({...Object.fromEntries(PK.map(p=>[p[1],+val(p[1])])),whatsapp_number:val('whatsapp_number').replace(/\D/g,'')}),
 mt:()=>setS({maintenance_mode:!SET.maintenance_mode}),force:()=>setS({force_logout_at:new Date().toISOString()})};
D.addEventListener('click',async e=>{const b=e.target.closest('#nvx [data-a]');if(!b)return;const a=b.dataset.a;b.disabled=true;
 try{await ACT[a](...b.dataset.v.split('|'));
  if(['fl','pt','ps','cs','on','st','del','rev','ok','no','tr','free','lk','gl','save','mt','force','find'].includes(a)){if(found&&a!=='find')await find(found.u.email);await admin();if(a!=='find')toast('Tersimpan');poll()}}
 catch(x){toast(x.message);navigator.vibrate?.(200)}b.disabled=false});

/* kunci tombol fitur lama */
const TAB={pk:'maps',nw:'berita',sh:'waktu_shalat'};
function fid(el){const s=['onclick','onchange','oninput'].map(k=>el.getAttribute(k)||el.querySelector?.(`[${k}]`)?.getAttribute(k)&&el.tagName==='LABEL'&&el.querySelector(`[${k}]`).getAttribute(k)||'').join(' ');let m;
 if(m=s.match(/go\('(pk|nw|sh)'\)/))return TAB[m[1]];if(m=s.match(/p8LySet\('(\w+)'/))return m[1];
 return[[/gpsFetch/,'posisi_gps'],[/p8Share/,'bagikan'],[/p8RuOn/,'ru'],[/znToggle/,'zn'],[/openForm\('wp'\)|wpPort\(/,'track'],[/wxFetch/,'wx'],[/pilih(Asal|Tj)|tjFolder/,'rute_eta']].find(r=>r[0].test(s))?.[1]}
const SEL='button[onclick],a[onclick],label,select[onchange]';
const paint=()=>{D.querySelectorAll(SEL).forEach(el=>{const f=fid(el);if(f)el.classList.toggle('nv-lock',!can(f))});
 const d=$i('nvdis'),on=IN&&typeof tab!=='undefined'&&tab==='pk';if(on&&!d){const e=D.createElement('div');e.id='nvdis';e.textContent='⚠️ TIDAK UNTUK BERNAVIGASI — hanya perencanaan & perkiraan ETA. Gunakan peta laut resmi & ECDIS.';D.body.prepend(e)}else if(!on&&d)d.remove()};
let tm;new MutationObserver(()=>{clearTimeout(tm);tm=setTimeout(paint,80)}).observe(D.body,{childList:true,subtree:true});
for(const ev of['click','change'])D.addEventListener(ev,e=>{if(e.target.closest('#nvx,#nvme'))return;const el=e.target.closest(SEL);const f=el&&fid(el);if(!f)return;
 if(!can(f)){e.preventDefault();e.stopImmediatePropagation();if(ev==='click')feats().catch(()=>{}).then(()=>paywall(f))}
 else if(ev==='change'&&f==='rute_eta'&&/pilih/.test(el.getAttribute('onchange')))setTimeout(()=>alert('Rute ini dibuat otomatis untuk menghitung ETA. Bukan untuk bernavigasi. Cek kembali dengan peta resmi kapal kamu.'),50)},true);
const oldGo=window.go;
window.go=(o=>{let busy=0;return t=>{if(busy)return oldGo(t);busy=1;const f=TAB[t||tab];if(IN&&f&&!can(f)){if(t)paywall(f);t='more'}oldGo(t);busy=0;if(t&&IN)poll()}})();
PR={poll,h,sb:()=>sb,own:()=>OWN,P:()=>P,U:()=>U,SUB:()=>SUB,dev:DEV,toast,redraw:()=>badge(),login:()=>login(),upgrade:()=>paywall('maps'),SEL,fid,q,btn,card,inp,val,wa,admin,TABS,ACT,T:{},owner:C.owner};window.NVERR={own:()=>OWN,sb:()=>sb};window.NVPRO?.(PR);
const sp=D.createElement('div');sp.id='nvsp';sp.innerHTML='<i>⚓</i><b>NAVIGATOR</b>';D.body.append(sp);setTimeout(()=>sp.remove(),800);
page('');boot().catch(e=>gate('Gagal memuat',h(e.message)));setInterval(poll,3e4);addEventListener('online',()=>{if(OFF){OFF=0;boot()}});
})();

window.nvDelLog=async(id,el)=>{const c=window.NVERR?.sb();if(!c||!confirm(id?'Hapus log ini?':'Hapus SEMUA log login?'))return;const q=c.from('login_logs').delete({count:'exact'});const{error,count}=await(id?q.eq('id',id):q.not('id','is',null));if(error||!count)return alert('Gagal: '+(error?.message||'jalankan notifikasi.sql dulu'));if(id)el.closest('.nvc').remove();else document.querySelectorAll('.nvc').forEach(n=>n.remove())};
