/* Cek versi baru + popup. Tidak menyentuh data pengguna. */
(()=>{
if(!('serviceWorker' in navigator))return;
const sw=navigator.serviceWorker,had=!!sw.controller;let reloading=0,later=0;
sw.addEventListener('controllerchange',()=>{if(had&&!reloading){reloading=1;location.reload()}});
async function popup(reg){
 if(later||!reg.waiting||!sw.controller||document.getElementById('upd'))return;
 let v='';try{v=(await (await fetch('version.js?c='+Date.now(),{cache:'no-store'})).text()).match(/APP_VERSION='([^']+)'/)[1]}catch(e){}
 if(document.getElementById('upd'))return;
 const en=typeof p8en=='function'&&p8en(),d=document.createElement('div');d.id='upd';
 d.style.cssText='position:fixed;inset:0;z-index:2147483600;background:#000a;display:flex;align-items:center;justify-content:center;padding:20px';
 d.innerHTML=`<div style="background:#fff;color:#0b1830;border-radius:18px;padding:22px;max-width:340px;width:100%;text-align:center"><b style="font-size:21px">${en?'New version available':'Versi Baru Tersedia'} ${v?'v'+v:''}</b><button id="upy" style="display:block;width:100%;margin-top:16px;padding:14px;border:0;border-radius:12px;background:#2f6fe0;color:#fff;font-weight:700;font-size:17px">${en?'UPDATE NOW':'UPDATE SEKARANG'}</button><button id="upn" style="margin-top:8px;padding:10px 24px;border:0;background:none;color:#56688c;font-size:16px">${en?'Later':'Nanti'}</button></div>`;
 document.body.appendChild(d);
 d.querySelector('#upn').onclick=()=>{later=1;d.remove()};
 d.querySelector('#upy').onclick=()=>reg.waiting&&reg.waiting.postMessage('UPDATE');
}
sw.register('sw.js',{updateViaCache:'none'}).then(reg=>{
 const check=()=>{reg.update().catch(()=>{});popup(reg)};
 reg.addEventListener('updatefound',()=>{const w=reg.installing;w&&w.addEventListener('statechange',()=>{if(w.state=='installed')popup(reg)})});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){later=0;check()}});
 check();
}).catch(()=>{});
})();
