/* © 2026 Alkarim Aprillyanto. L2.4: tutorial install + praktek isi rute + tur fitur (hanya tampilan; tidak mengubah data). */
(()=>{
const T=(a,b)=>{let l;try{l=localStorage.getItem('nav_tour_lang')}catch(e){}return(l?l=='en':typeof p8en=='function'&&p8en())?b:a},$=s=>document.querySelector(s);
const get=k=>{try{return localStorage.getItem(k)}catch(e){return 1}},set=k=>{try{localStorage.setItem(k,'true')}catch(e){}};
const css=document.createElement('style');css.textContent=`#tg{position:fixed;inset:0;z-index:2147483000;color:#0b1830}
#tg.do{pointer-events:none}#tg.do .x{pointer-events:auto;max-height:34vh}#tg.do .s0{box-shadow:0 0 0 999px #02081455}
#tg button:disabled{opacity:.45}
#tg .s0{position:fixed;border:3px solid #f2ce4a;border-radius:14px;box-shadow:0 0 0 999px #020814cc;transition:.5s}
#tg .f{position:fixed;left:0;top:0;font-size:58px;line-height:1;z-index:3;pointer-events:none;transition:transform .8s ease-in-out}
#tg .f i{display:block;font-style:normal;animation:tgt 1.1s infinite}@keyframes tgt{50%{transform:translateY(10px) scale(.9)}}
#tg .x{position:fixed;left:12px;right:12px;max-width:480px;margin:auto;z-index:2;background:#fff;border-radius:18px;padding:14px;font-size:16px;line-height:1.4;max-height:44vh;overflow:auto}
#tg h3{font-size:20px;margin:0 0 6px}#tg .b{display:flex;gap:8px;margin-top:10px}
#tg button{flex:1;border:0;border-radius:12px;padding:13px 6px;font-weight:700;font-size:16px;background:#dde5f3;color:#0b1830}
#tg .b .p{background:#2f6fe0;color:#fff}
#tg .m{margin:8px 0 0;background:#363a3e;color:#fff;border-radius:12px;padding:8px 14px}#tg .m b{display:block;background:#2f6fe0;border-radius:8px;padding:6px 8px}`;
document.head.appendChild(css);
let S=[],n=0,key='',el,timer;
const q=s=>()=>$(s),nav=i=>()=>document.querySelectorAll('#nv button')[i];
const straitCard=()=>[...document.querySelectorAll('#v .cd')].find(c=>/^(Selat|Straits)/.test((c.querySelector('.l')||{}).textContent||''));
function straits(){const c=straitCard(),r=c?[...c.querySelectorAll('.cd')].map(x=>[...x.querySelectorAll('b')].slice(0,2).map(b=>b.textContent).join(': ')):[];
 return (r.length?T('Di rute Anda: ','On your route: ')+r.join(', ')+'. ':T('Belum ada selat atau terusan yang terbaca di rute. ','No straits or canals found on this route yet. '))+T('Merah berarti sempit untuk lebar kapal Anda. Cek jam tiba, batas kecepatan, dan catatannya.','Red means narrow for your beam. Check arrival time, speed limit and notes.')}
function weather(){const c=$('#wxc'),m=c&&[...c.querySelectorAll('div')].map(d=>d.textContent).find(t=>/^\s*\d+ (titik bahaya|danger)/.test(t));
 return T('Cuaca dihitung mengikuti rute yang dipilih, urut per perairan. Tekan Perbarui cuaca saat ada internet.','Weather follows your chosen route, listed by waters in order. Tap Update weather while online.')+(m?' '+T('Ringkasan sekarang: ','Current summary: ')+m.trim()+'.':'')}
const tour=()=>[
[null,'Selamat datang','Welcome',()=>T('Kita lihat cara pakai peta dan fitur utamanya.','A quick look at the map and main features.')],
[q('[onclick="gpsFetch()"]'),'Langkah 1: isi posisi kapal','Step 1: set ship position',()=>T('Ketuk 📍 GPS dan izinkan lokasi. Atau ketuk Isi manual, simpan, lalu kembali ke Peta & ETA.','Tap 📍 GPS and allow location. Or tap Enter manually, save, then return to Map & ETA.'),'do',()=>{const b=$('[onclick="gpsFetch()"]');return !!b&&!/belum diisi|not set/i.test(b.closest('.cd').textContent)}],
[q('#tjs'),'Langkah 2: pilih tujuan','Step 2: choose destination',()=>T('Di bagian Tujuan: pilih folder, cari nama negara atau pelabuhan, lalu pilih di daftar ini. Asal boleh dibiarkan (mulai dari posisi kapal).','Under Destination: pick a folder, search, then choose from this list. Leave origin as is to start from your ship.'),'do',()=>!!$('[onclick="p8ShareAsk()"]')],
[q('#mp'),'Peta','Map',()=>T('Geser untuk pindah, cubit untuk zoom. Peta ini bukan untuk bernavigasi.','Drag to move, pinch to zoom. Not for navigation.')],
[q('#mbt [onclick="mvZ(0.6)"]'),'Perbesar / perkecil','Zoom',()=>T('Tombol ＋ memperbesar, tombol － di dekatnya memperkecil.','＋ zooms in, the － button nearby zooms out.')],
[q('#mbt [onclick="mvShip()"]'),'Posisi kapal','Ship position',()=>T('Pusatkan peta ke kapal Anda.','Centre the map on your ship.')],
[q('#mbt [onclick="mvFit()"]'),'Lihat seluruh rute','Fit view',()=>T('Atur peta agar rute terlihat.','Fit the map to your route.')],
[q('#mbt [onclick="p8Fs()"]'),'Layar penuh','Full screen',()=>T('Perbesar peta selayar, mode mendatar.','Full-screen landscape map.')],
[q('#mbt [onclick="p8Rat()"]'),'Rasio peta','Map ratio',()=>T('Ganti bentuk tampilan peta.','Change the map shape.')],
[q('#mbt [onclick="p8LyToggle()"]'),'Lapisan peta','Map layers',()=>T('Nyalakan atau matikan info yang tampil di peta.','Turn map information on or off.')],
[q('#rub'),'Penggaris','Ruler',()=>T('Ketuk titik di peta untuk mengukur jarak dan arah.','Tap points to measure distance and bearing.')],
[q('#znb'),'Area penanda','Marked areas',()=>T('Tandai area: persegi, lingkaran, atau garis.','Mark a rectangle, circle or line.')],
[straitCard,'Selat dan terusan','Straits and canals',straits],
[q('#wxc'),'Cuaca rute','Route weather',weather],
[q('[onclick="p8ShareAsk()"]'),'Bagikan pelayaran','Share voyage',()=>T('Kirim ringkasan rute. Berikutnya kita lihat pilihannya.','Send your route. Next, the options.')],
[q('#shm .cd'),'Pilihan kiriman','Share options',()=>T('Isi nama penerima, pilih lokasi saja atau lokasi + jejak, lalu WhatsApp, SMS, atau Salin.','Enter a recipient, choose location or location + track, then WhatsApp, SMS or Copy.'),'share'],
[null,'Setelah dibagikan','After sharing',()=>T('Penerima mendapat pesan berisi tautan. Saat dibuka, ia bisa melihat kiriman Anda. Jika app ini ada di browsernya, kiriman langsung tergambar di peta.','The recipient gets a message with a link showing your update. If they use this app in that browser, it is plotted on their map.')],
[nav(1),'Berita','News',()=>T('Buka untuk membaca berita.','Read the news here.')],
[nav(2),'Sholat dan kiblat','Prayer and Qibla',()=>T('Waktu sholat dan arah kiblat.','Prayer times and Qibla direction.')],
[nav(3),'Lainnya','More',()=>T('Catatan Darurat & ITF, panduan, dan pengaturan.','Emergency Note & ITF, manual and settings.')]];
const install=()=>[
[null,'Pasang aplikasinya','Install the app',()=>T('Ikuti jari: pasang Navigator Seaman di layar utama.','Follow the finger to add Navigator Seaman to your home screen.')],
['top','Tekan titik 3 di sini','Tap the 3 dots here',()=>T('Ada di pojok kanan atas Chrome.','Top right corner of Chrome.')],
[()=>$('#tg .m b'),'Scroll, lalu pilih ini','Scroll, then choose this',()=>T('Gambar menu (contoh):','Menu illustration:')+`<div class="m">Share…<br>Find in page<br>Translate…<b>Install and create shortcut<br>/ Tambahkan ke Layar Utama</b>Desktop site</div>`],
[null,'Terakhir, tekan Install','Finally, tap Install',()=>T('Setelah itu Navigator Seaman terpasang. Selesai!','Then Navigator Seaman is installed. Done!')]];
let wasDone,adv=0;
function tick(){
 const g=$('#tg');if(!g||!g.querySelector('.f'))return;
 g.style.display=$('#nvx,#nvpw')?'none':'';
 const s=S[n];
 if(s[4]=='do'){el=s[0]();const d=s[5]();$('#tg [data-a=next]').disabled=!d;
  if(d&&!wasDone&&++adv>3){n++;return show(1)}}
 place();
}
setInterval(tick,400);
function place(){
 const s=S[n],box=$('#tg .x'),sp=$('#tg .s0'),f=$('#tg .f'),W=innerWidth,H=innerHeight;
 sp.style.display=s[4]=='do'&&!el?'none':'';
 let r={left:W/2,top:H/2,width:0,height:0},low=false,big=false;
 if(s[0]=='top')r={left:W-62,top:4,width:56,height:44};
 else if(el){const a=el.getBoundingClientRect(),h=Math.min(a.height,H*.46);r={left:a.left,top:a.top,width:a.width,height:h};low=a.top+h/2>H/2;big=a.height>H*.3}
 Object.assign(sp.style,{left:r.left-3+'px',top:r.top-3+'px',width:r.width+'px',height:r.height+'px',borderWidth:r.width?'3px':0});
 const inBox=el&&box.contains(el);
 const away=s[4]=='do'&&!el;
 box.style.top=inBox?'20vh':low||away?'50px':'';box.style.bottom=inBox||low||away?'':'16px';
 if(inBox){const a=el.getBoundingClientRect();r={left:a.left,top:a.top,width:a.width,height:a.height};sp.style.width=sp.style.height=sp.style.borderWidth=0;sp.style.left=W/2+'px'}
 f.style.display=r.width?'block':'none';
 f.style.transform=`translate(${Math.max(0,Math.min(r.left+r.width/2-29,W-62))}px,${r.top+(big?70:r.height*.6)}px)`;
}
function show(d){
 clearTimeout(timer);const s=S[n],share=s[4]=='share';
 if(share&&!$('#shm')&&$('[onclick="p8ShareAsk()"]'))p8ShareAsk();if(!share&&$('#shm'))$('#shm').remove();
 el=typeof s[0]=='function'?s[0]():null;
 if(typeof s[0]=='function'&&!el&&s[4]!='do'&&!(key=='nefli_tutorial_seen')){n+=d;if(n<0){n=0;d=1}return n<S.length?show(d):end()}
 $('#tg .x').innerHTML=`<small>${n+1} / ${S.length}</small><h3>${T(s[1],s[2])}</h3>${s[3]()}<div class="b"><button data-a="skip">${T('Lewati Tutorial','Skip')}</button>${n?`<button data-a="back">${T('Kembali','Back')}</button>`:''}<button class="p" data-a="next">${n==S.length-1?T('Mengerti','Got it'):T('Lanjut','Next')}</button></div>`;
 if(!el&&typeof s[0]=='function')el=s[0]();
 const todo=s[4]=='do';$('#tg').className=todo?'do':'';wasDone=todo&&s[5]();adv=0;
 if(todo&&!wasDone)$('#tg [data-a=next]').disabled=true;
 if(el&&!el.closest('#tg,#shm,#nv'))el.scrollIntoView({block:el.offsetHeight>innerHeight*.3?'start':'center'}),el.getBoundingClientRect().top<70&&scrollBy(0,-70);
 place();timer=setTimeout(place,350);
}
function end(){set(key);if($('#shm'))$('#shm').remove();$('#tg').remove();scrollTo(0,0);if(key=='nefli_tutorial_seen')wait()}
function run(k,steps){
 let l;try{l=localStorage.getItem('nav_tour_lang')}catch(e){l=1}
 if(!l){const c=document.createElement('div');c.id='tg';c.innerHTML='<div class="x" style="top:30vh"><h3>Bahasa tutorial / Tutorial language</h3><div class="b"><button data-l="id">Bahasa Indonesia</button><button data-l="en">English</button></div></div>';document.body.appendChild(c);
  c.onclick=e=>{const v=e.target.dataset.l;if(!v)return;try{localStorage.setItem('nav_tour_lang',v)}catch(x){return}c.remove();run(k,steps)};return}key=k;S=steps;n=0;const d=document.createElement('div');d.id='tg';d.innerHTML='<div class="s0"></div><div class="x" aria-live="polite"></div><div class="f"><i>👆</i></div>';document.body.appendChild(d);
 d.onclick=e=>{const a=e.target.dataset.a;if(a=='skip')end();else if(a=='next'){if(n==S.length-1)end();else{n++;show(1)}}else if(a=='back'){n--;show(-1)}};show(1)}
let ok=0;
function wait(){
 const k='nav_tour_v2';if(get(k)||$('#tg'))return;
 const b=$('#nv button'),a=b&&b.getBoundingClientRect(),free=!$('#nvx')&&a&&a.width&&b.contains(document.elementFromPoint(a.left+a.width/2,a.top+a.height/2));
 ok=free?ok+1:0;
 if(ok<3)return setTimeout(wait,800);
 ok=0;go('pk');setTimeout(()=>run(k,tour()),600);
}
addEventListener('load',()=>setTimeout(()=>{
 const ua=navigator.userAgent,chrome=/Android/.test(ua)&&/Chrome\//.test(ua)&&!/; wv|SamsungBrowser|EdgA|OPR|FBAN|Instagram/.test(ua),app=matchMedia('(display-mode: standalone)').matches;
 if(chrome&&!app&&!get('nefli_tutorial_seen'))run('nefli_tutorial_seen',install());else wait();
},1200));
addEventListener('resize',()=>$('#tg .f')&&place());
})();
