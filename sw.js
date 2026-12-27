/* © 2026 Alkarim Aprillyanto. Seluruh hak dilindungi. Dilarang menyalin atau menjual ulang tanpa izin tertulis. */
/* Service worker. Nama cache ikut version.js. Daftarkan file baru di A. */
importScripts('version.js');
const CACHE='nefli-v'+APP_VERSION,A=['version.js','update.js','https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js','config.js','app.js','pro.js','sync.js','style.css','./','index.html','lihat.html','manual.js','peta.js','jalur.js','jalur-data.js','cuaca.js','tujuan.js','tujuan-data.js','lapis.js','lapis-data.js','berita.js','lapis2.js','kedalaman.js','kiriman.js','tour.js','area.js','batas-data.js','perairan.js','tw.css','tema.css','tema.js','kompas.js','v101.js','scan.js','v36.js','darat.js','rute.js','alur.js','pin.js','apk.js','reset.html','jaga.js','logbook.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 await c.addAll(A.filter(u=>!u.startsWith('http')).map(u=>new Request(u,{cache:'reload'})));
 await Promise.all(A.filter(u=>u.startsWith('http')).map(u=>c.add(u).catch(()=>{})));
 if((await caches.keys()).some(k=>k.startsWith('nav-')))self.skipWaiting();
})()));
self.addEventListener('message',e=>{if(e.data==='UPDATE')self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(/^(nav|nefli)-/.test(k)&&k!==CACHE)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||(u.origin!==location.origin&&!r.url.includes('/@supabase/')))return;
 if(u.pathname.endsWith('/version.js')&&u.search)return;
 e.respondWith(caches.open(CACHE).then(c=>c.match(r,{ignoreSearch:true}).then(h=>h||fetch(r).then(n=>{if(n.ok)c.put(r,n.clone());return n}).catch(()=>c.match('index.html')))));
});
