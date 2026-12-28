/* GPS: bacaan pertama sering kasar (ratusan meter). Kumpulkan beberapa detik, pakai yang paling akurat. */
(()=>{const g=navigator.geolocation;if(!g)return;const one=g.getCurrentPosition.bind(g),watch=g.watchPosition.bind(g),stop=g.clearWatch.bind(g);
 g.getCurrentPosition=(ok,err,o)=>{if(!o?.enableHighAccuracy)return one(ok,err,o);let best=null,gagal=null,selesai=0;
  const akhir=()=>{if(selesai)return;selesai=1;clearTimeout(t);stop(id);best?ok(best):err?.(gagal||{code:3,message:'timeout'})};
  const id=watch(p=>{if(!best||p.coords.accuracy<best.coords.accuracy)best=p;if(best.coords.accuracy<=20)akhir()},e=>{gagal=e;if(e.code==1)akhir()},{enableHighAccuracy:true,maximumAge:0,timeout:30000});
  const t=setTimeout(akhir,20000)}})();
/* L3.11.0: download APK, upload APK (owner), notif versi, lupa password, wajib GPS presisi, notice peta */
(()=>{
const C=window.NV_CFG,T=(i,e)=>LG=='en'?e:i,native=!!window.Capacitor?.isNativePlatform?.(),H={apikey:C.key,'Content-Type':'application/json'},$q=s=>document.querySelector(s);
let R=null,tutup=0;
const url=()=>C.url+'/storage/v1/object/public/apk/'+R.path+'?download=Seaman-Navigator.apk';
window.apkUnduh=()=>{if(!R)return toast(T('APK belum tersedia / tidak ada internet','APK not available / offline'));window.open(url(),'_blank')};
const kartu=()=>`<button class="bt apkc" style="display:block;width:calc(100% - 24px);max-width:520px;margin:12px auto;padding:16px" onclick="apkUnduh()">⬇ ${T('Download APK Di Sini For Android','Download APK Here For Android')}${R?' · v'+esc(R.version):''}</button>`;
const lama=(a,b)=>String(a).localeCompare(String(b),undefined,{numeric:true})<0;
function notif(){if(!R||tutup||$q('#apkn')||(native&&!lama(self.APP_VERSION,R.version)))return;
 document.body.insertAdjacentHTML('beforeend',`<div id="apkn" class="cd" style="position:fixed;left:8px;right:8px;top:64px;z-index:2147483100;padding:10px;color:#eef6ff">⬆ ${T('Disarankan download aplikasi terbaru','Please download the latest app')} v${esc(R.version)}<div style="display:flex;gap:8px;margin-top:8px"><button class="bt sm" style="flex:1" onclick="apkUnduh()">${T('Download Yang Terbaru','Download latest')}</button><button class="bt d sm" id="apkx">${T('Nanti','Later')}</button></div></div>`);
 $q('#apkx').onclick=()=>{tutup=1;$q('#apkn').remove()}}
fetch(C.url+'/rest/v1/app_release?select=version,path&id=eq.1',{headers:H}).then(r=>r.ok?r.json():[]).then(d=>{R=d[0]||null;document.querySelectorAll('.apkc').forEach(x=>x.remove());pasang();notif()}).catch(()=>{});
/* lupa password */
window.lupaPw=async()=>{const e=($q('#nvx input[type=email]')?.value||'').trim();if(!e)return alert(T('Isi email dulu, lalu tekan Lupa password.','Enter your email first, then tap Forgot password.'));
 try{const r=await fetch(C.url+'/auth/v1/recover?redirect_to='+encodeURIComponent((C.web||location.href.split(/[?#]/)[0].replace(/[^/]*$/,''))+'reset.html'),{method:'POST',headers:H,body:JSON.stringify({email:e})});if(!r.ok)throw 0;alert(T('Cek email Anda (juga folder spam), lalu buka link-nya.','Check your email (and spam), then open the link.'))}catch(x){alert(T('Gagal mengirim email. Coba lagi nanti.','Could not send the email. Try again later.'))}};
/* kartu di halaman login (paling bawah) dan di menu Lainnya */
function pasang(){const x=$q('#nvx'),pw=x?.querySelector('input[type=password]');
 if(pw&&!x.querySelector('#lpw'))pw.insertAdjacentHTML('afterend',`<button id="lpw" class="bt d sm" style="margin:6px 0" onclick="lupaPw()">${T('Lupa password?','Forgot password?')}</button>`);
 if(pw){const c=x.querySelector('.apkc');if(!c||x.lastElementChild!==c){c?.remove();x.insertAdjacentHTML('beforeend',kartu())}}
 const m=$q('[onclick*="go(\'ln\')"],[onclick*="go(\'lain\')"],[onclick*="go(\'more\')"]');
 if(m&&typeof tab!='undefined'&&m.getAttribute('onclick').includes("'"+tab+"'")){const v=$q('#v');if(v&&!v.querySelector('.apkc'))v.insertAdjacentHTML('beforeend',kartu())}}
let tm;new MutationObserver(()=>{clearTimeout(tm);tm=setTimeout(pasang,200)}).observe(document.documentElement,{childList:true,subtree:true});
/* Ruang Kapten: Upload APK */
const oP=window.NVPRO;window.NVPRO=P=>{oP?.(P);P.T=P.T||{};P.TABS.apk='Upload APK';
 P.T.apk=async()=>{const d=await P.q(P.sb().from('app_release').select('*').eq('id',1));return P.card(`<h3>📦 Upload APK</h3><p>${T('Versi terpasang','Installed version')}: <b>${d[0]?esc(d[0].version):T('belum ada','none')}</b></p><input type="file" id="apkf" accept=".apk"><input id="apkv" placeholder="${T('Nomor versi, mis. 3.11.0','Version, e.g. 3.11.0')}" value="${esc(self.APP_VERSION)}">`+P.btn('apkup','Upload'))};
 P.ACT.apkup=async()=>{const f=$q('#apkf').files[0],v=$q('#apkv').value.trim();if(!f||!/\.apk$/i.test(f.name)||!/^\d+(\.\d+)*$/.test(v))return alert(T('Pilih file .apk dan isi nomor versi.','Pick an .apk and enter a version.'));
  const s=P.sb(),old=(await P.q(s.from('app_release').select('path').eq('id',1)))[0]?.path,path='sn-'+v+'-'+Date.now()+'.apk';alert(T('Upload dimulai. Tunggu sampai ada pesan selesai.','Upload starting. Wait for the done message.'));
  try{await P.q(s.storage.from('apk').upload(path,f,{contentType:'application/vnd.android.package-archive'}));await P.q(s.from('app_release').upsert({id:1,version:v,path,updated_at:new Date().toISOString()}))}catch(e){return alert(T('Gagal, APK lama tetap terpasang: ','Failed, the old APK is kept: ')+e.message)}
  if(old)await s.storage.from('apk').remove([old]);alert(T('Selesai. APK v'+v+' terpasang.','Done. APK v'+v+' is live.'));await P.admin()}};
/* wajib GPS presisi */
function cekGps(){if(!navigator.geolocation)return;const gagal=pesan=>{let g=$q('#gpsw');if(!g){g=document.createElement('div');g.id='gpsw';g.style.cssText='position:fixed;inset:0;z-index:2147483600;background:#06101d;color:#eef6ff;padding:24px;overflow:auto';document.body.append(g)}
  g.innerHTML=`<h2>📍 ${T('Wajib GPS presisi','Precise GPS required')}</h2><p>${pesan}</p><ol style="margin:12px 0 12px 20px;list-style:decimal"><li>${T('Buka Pengaturan HP → Aplikasi → Seaman Navigator (atau browser) → Izin → Lokasi.','Phone Settings → Apps → Seaman Navigator (or browser) → Permissions → Location.')}</li><li>${T('Pilih Izinkan, lalu nyalakan "Gunakan lokasi akurat / Precise".','Allow, then turn on "Use precise location".')}</li><li>${T('JANGAN pilih Perkiraan / Approximate: posisi bisa meleset berkilo-kilometer.','Do NOT choose Approximate: the position can be off by kilometres.')}</li></ol><button class="bt" id="gpsr" style="width:100%">${T('Coba lagi','Try again')}</button>`;$q('#gpsr').onclick=cekGps};
 navigator.geolocation.getCurrentPosition(p=>{if(p.coords.accuracy>1000)gagal(T('Lokasi yang terbaca masih perkiraan (±','Location is still approximate (±')+Math.round(p.coords.accuracy)+' m).');else $q('#gpsw')?.remove()},
  e=>{if(e.code==1)gagal(T('Izin lokasi belum diberikan.','Location permission not granted.'));else{$q('#gpsw')?.remove();toast(T('GPS belum dapat sinyal. Pastikan GPS presisi aktif.','No GPS signal yet. Keep precise location on.'))}},{enableHighAccuracy:true,timeout:20000,maximumAge:0})}
addEventListener('load',()=>setTimeout(cekGps,1500));
/* notice peta unduhan di HTML */
const oK=window.kdGet;if(oK)window.kdGet=(...a)=>{navigator.storage?.persist?.();if(!native)alert(T('💾 Peta unduhan tersimpan di browser ini. Jangan hapus data browser karena peta akan ikut terhapus. Cadangkan dulu dengan tombol "Simpan ke file".','💾 Downloaded maps are kept in this browser. Do not clear browser data or they will be deleted. Back them up first with "Save to file".'));return oK(...a)};
})();
(()=>{
const T=(i,e)=>LG=='en'?e:i,P=window.Capacitor?.Plugins||{},nat=!!window.Capacitor?.isNativePlatform?.(),LS=localStorage,$q=s=>document.querySelector(s);
/* 5: auto ambil lokasi; peta (S.set.p*) dan salat (S.set.qp*) terpisah, isian manual tidak ditimpa */
const sig=q=>['pLd','pLm','pLh','pGd','pGm','pGh'].map(k=>S.set[q+k]??'').join('|');
const auto=(q,idx,nama)=>{const isi=(S.set[q+'pLd']??'')!=='';if(isi&&S.set['auto'+q]!==sig(q))return toast(T('Posisi '+nama+' manual dipertahankan. Tekan tombol GPS untuk memperbarui.','Manual '+nama+' position kept. Tap the GPS button to update.'));
 navigator.geolocation.getCurrentPosition(p=>{if(p.coords.accuracy>1000)return;posPut(idx,p.coords.latitude,p.coords.longitude);S.set['auto'+q]=sig(q);if(!idx){S.set.gpsSrc='gps';S.set.gpsT=Date.now();S.set.gpsAc=Math.round(p.coords.accuracy)}persist();go()},()=>toast(T('Auto lokasi '+nama+' gagal. Tekan tombol GPS atau isi manual.','Auto '+nama+' location failed. Tap GPS or enter manually.')),{enableHighAccuracy:true,timeout:20000,maximumAge:0})};
addEventListener('load',()=>setTimeout(()=>{if(!navigator.geolocation)return;auto('',0,T('peta','map'));auto('q',1,T('salat','prayer'))},3000));
/* 6: lokasi tambahan: ketuk = jadi tujuan, tekan lama = edit */
function edit(id){const x=(S.set.fd||[]).find(a=>a.id==id);if(!x)return;const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:2147483200;background:#000b;display:flex;align-items:center;justify-content:center;padding:16px';
 d.innerHTML=`<div class="cd" style="padding:16px;width:100%;max-width:340px;color:#eef6ff">${T('Negara / folder','Country / folder')}<input id="ef">${T('Nama','Name')}<input id="en">${T('Jenis','Type')}<select id="et">${Object.entries(FDT).map(([k,v])=>`<option value="${k}">${v.join(' ')}</option>`).join('')}</select>${T('Koordinat','Coordinates')}<input id="ec"><button class="bt" id="es">${T('Simpan','Save')}</button> <button class="bt d" id="eb">${T('Batal','Cancel')}</button></div>`;document.body.append(d);
 const f=i=>d.querySelector('#'+i),dm=(v,a,b,w)=>String(Math.floor(Math.abs(v))).padStart(w,'0')+' '+((Math.abs(v)%1)*60).toFixed(3)+' '+(v<0?b:a);
 f('ef').value=x.f;f('en').value=x.n;f('et').value=x.t;const awal=f('ec').value=dm(x.la,'N','S',2)+', '+dm(x.lo,'E','W',3);f('eb').onclick=()=>d.remove();
 f('es').onclick=()=>{const p=f('ec').value==awal?x:scParse(f('ec').value);if(!p||!f('ef').value.trim()||!f('en').value.trim())return toast(T('Isi dengan benar','Check the fields'));Object.assign(x,{f:f('ef').value.trim(),n:f('en').value.trim(),t:f('et').value,la:p.la,lo:p.lo});persist();d.remove();go()}}
function chips(){const s=$q('#tjs'),a=S.set.fd||[];if(!s||!a.length||$q('#myl'))return;s.insertAdjacentHTML('afterend',`<div id="myl" class="s mt-2">★ ${T('Lokasi tambahan (tekan lama untuk edit)','Added places (hold to edit)')}<br>${a.map(x=>`<button class="bt d sm" data-i="${x.id}" style="margin:3px;user-select:none">${esc(x.f)} · ${esc(x.n)}</button>`).join('')}</div>`);
 $q('#myl').querySelectorAll('button').forEach(b=>{let t,lama;const stop=()=>clearTimeout(t);b.onpointerdown=()=>{lama=0;t=setTimeout(()=>{lama=1;edit(b.dataset.i)},600)};b.onpointerup=b.onpointerleave=b.onpointercancel=stop;b.oncontextmenu=e=>e.preventDefault();b.onclick=()=>{if(!lama)pilihTj('my:'+b.dataset.i)}})}
new MutationObserver(()=>setTimeout(chips,100)).observe(document.body,{childList:true,subtree:true});
/* 7: LIVE: penjelasan izin sekali, layar hidup, jalan di latar belakang (APK) */
if(typeof alur!='undefined'){const o=alur.live;alur.live=()=>{if(!LS.nv_liveok){if(!confirm(T('Mode LIVE perlu: (1) Lokasi akurat, (2) berjalan di latar belakang agar tetap aktif saat app ditutup, (3) layar selalu hidup. Agar tidak dimatikan HP: Pengaturan → Aplikasi → Seaman Navigator → Baterai → Tidak dibatasi. Izinkan?','LIVE needs: (1) precise location, (2) running in the background, (3) screen always on. So the phone does not stop it: Settings → Apps → Seaman Navigator → Battery → Unrestricted. Allow?')))return alert(T('LIVE butuh izin latar belakang dan layar hidup. Tekan LIVE lagi untuk memberi izin.','LIVE needs background and screen-on permission. Tap LIVE again to allow.'));LS.nv_liveok=1}o()}}
const BG=P.BackgroundGeolocation;if(nat&&BG){const g=navigator.geolocation,ids={};let n=0;
 g.watchPosition=(ok,err)=>{const k=++n;P.KeepAwake?.keepAwake();ids[k]=BG.addWatcher({backgroundTitle:'Seaman Navigator',backgroundMessage:T('LIVE aktif','LIVE is on'),requestPermissions:true,stale:false,distanceFilter:10},(l,e)=>{if(e)return err?.({code:e.code=='NOT_AUTHORIZED'?1:2,message:e.message});ok({timestamp:l.time,coords:{latitude:l.latitude,longitude:l.longitude,accuracy:l.accuracy,speed:l.speed,heading:l.bearing}})});return k};
 g.clearWatch=k=>{P.KeepAwake?.allowSleep();Promise.resolve(ids[k]).then(id=>id&&BG.removeWatcher({id}));delete ids[k]}}
/* 9: APK: tiap area peta juga disimpan sebagai file di folder pribadi app, dipulihkan otomatis */
const F=P.Filesystem;if(nat&&F){const dir={directory:'DATA'},nm=id=>'area_'+encodeURIComponent(id)+'.json',done=new WeakSet();let siap=0,busy=0;
 const enc=(k,v)=>ArrayBuffer.isView(v)?{__t:v.constructor.name,a:Array.from(v)}:v,dec=(k,v)=>v&&v.__t?window[v.__t].from(v.a):v;
 const sync=async()=>{if(busy||!KDREADY)return;busy=1;try{const files=(await F.readdir({path:'peta',...dir}).catch(()=>({files:[]}))).files.map(f=>f.name||f);
  if(!siap){for(const f of files){if(KDA.some(a=>nm(a.id)==f))continue;const a=JSON.parse((await F.readFile({path:'peta/'+f,encoding:'utf8',...dir})).data,dec);await kdDb('readwrite',s=>s.put(a));KDA.push(a)}siap=1;kdRedraw()}
  else for(const f of files)if(!KDA.some(a=>nm(a.id)==f))await F.deleteFile({path:'peta/'+f,...dir});
  for(const a of KDA){if(done.has(a))continue;await F.writeFile({path:'peta/'+nm(a.id),data:JSON.stringify(a,enc),encoding:'utf8',recursive:true,...dir});done.add(a)}}catch(e){console.warn('peta file',e.message)}busy=0};
 setInterval(sync,8000)}
/* tutorial singkat, sekali */
addEventListener('load',()=>setTimeout(()=>{if(LS.nv_t312)return;LS.nv_t312=1;alert(T('Baru:\n1. Wajib GPS "Akurat", jangan "Perkiraan".\n2. Kartu "Download APK" ada di bawah iklan halaman login dan di Lainnya. Ketuk, lalu buka file-nya dan izinkan pemasangan.\n3. LIVE meminta izin latar belakang dan layar hidup.\n4. Peta unduhan tersimpan di HP.','New:\n1. Use "Precise" GPS, not "Approximate".\n2. The "Download APK" card is below the ads on the login page and in More. Tap it, open the file and allow installing.\n3. LIVE asks for background and screen-on permission.\n4. Downloaded maps are stored on the phone.'))},4000))})();
