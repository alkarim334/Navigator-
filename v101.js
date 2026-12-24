/* © 2026 Alkarim Aprillyanto. Seluruh hak dilindungi. Dilarang menyalin atau menjual ulang tanpa izin tertulis. */
/* AI NOTES: baca komentar "AI MAINTAINER NOTES" di bagian atas index.html (aturan versi berurutan 10.1->10.2, bahasa ID/EN, jangan terjemahkan data pengguna). */
/* ===== v10.1: selat di rute + kontak ITF + catatan darurat + multi mata uang ===== */

/* ---------- 1. DATA SELAT / TERUSAN ----------
   p  = titik tengah alur (lintang, bujur); r = jari-jari deteksi (nm)
   wm = lebar alur tersempit (meter, perkiraan umum); len = panjang (nm)
   sp = batas kecepatan (knot) atau null; bm = batas lebar kapal (meter)
   Semua angka adalah PERKIRAAN dari informasi umum: cek Sailing Directions / Notice to Mariners. */
const STR=[
{id:'bos',n:'Selat Bosphorus (Istanbul)',e:'Bosphorus Strait',p:[[41.02,28.99],[41.09,29.06],[41.19,29.10]],r:6,wm:698,len:17,sp:10,
 nt:'Arus kuat, belokan tajam, feri melintang. Pandu sangat dianjurkan; dilarang menyalip. Berlaku Konvensi Montreux.',
 ne:'Strong current, sharp bends, crossing ferries. Pilot strongly advised; no overtaking. Montreux Convention applies.'},
{id:'dar',n:'Selat Dardanelles (Çanakkale)',e:'Dardanelles Strait',p:[[40.05,26.20],[40.15,26.40],[40.35,26.70]],r:6,wm:1200,len:36,sp:10,
 nt:'Alur tersempit di Çanakkale; arus kuat dari Marmara ke Aegea. Ikuti VTS Turkish Straits.',
 ne:'Narrowest at Çanakkale; strong current from Marmara to the Aegean. Follow Turkish Straits VTS.'},
{id:'gib',n:'Selat Gibraltar',e:'Strait of Gibraltar',p:[[35.96,-5.60]],r:10,wm:14300,len:32,sp:null,
 nt:'TSS, lalu lintas padat dan feri Tarifa–Tangier.',ne:'TSS, dense traffic and Tarifa–Tangier ferries.'},
{id:'sue',n:'Terusan Suez',e:'Suez Canal',p:[[31.26,32.31],[30.86,32.33],[30.60,32.30],[30.35,32.37],[30.10,32.45],[29.95,32.55]],r:4,wm:205,len:87,sp:8,
 nt:'Transit konvoi dengan pandu SCA; kecepatan konvoi sekitar 7–9 kn. Booking dan biaya lewat agen.',
 ne:'Convoy transit with SCA pilot; convoy speed about 7–9 kn. Booking and fees via agent.'},
{id:'bab',n:'Bab el-Mandeb',e:'Bab el-Mandeb',p:[[12.65,43.35]],r:14,wm:25000,len:20,sp:null,
 nt:'TSS. Cek advisory keamanan terbaru (JMIC / UKMTO) sebelum lewat.',ne:'TSS. Check the latest security advisories (JMIC / UKMTO) before transit.'},
{id:'hor',n:'Selat Hormuz',e:'Strait of Hormuz',p:[[26.55,56.45]],r:20,wm:39000,len:60,sp:null,
 nt:'TSS: jalur masuk dan keluar masing-masing sekitar 2 nm. Cek advisory keamanan terbaru (UKMTO).',
 ne:'TSS: inbound and outbound lanes about 2 nm each. Check the latest security advisories (UKMTO).'},
{id:'sgp',n:'Selat Singapura / Phillip Channel',e:'Singapore Strait / Phillip Channel',p:[[1.17,103.60],[1.18,103.80],[1.20,104.10]],r:6,wm:2800,len:40,sp:null,
 nt:'Bagian tersempit jalur Malaka–Singapura. TSS dan pelaporan ke VTS Singapura. Perhatikan draft dan UKC.',
 ne:'Narrowest part of the Malacca–Singapore route. TSS and reporting to Singapore VTS. Watch draft and UKC.'},
{id:'sun',n:'Selat Sunda',e:'Sunda Strait',p:[[-5.95,105.85]],r:12,wm:24000,len:60,sp:null,
 nt:'Arus pasang kuat, Anak Krakatau aktif, feri Merak–Bakauheni melintang.',ne:'Strong tidal streams, active Anak Krakatau, Merak–Bakauheni ferries crossing.'},
{id:'lom',n:'Selat Lombok',e:'Lombok Strait',p:[[-8.75,115.75]],r:12,wm:18000,len:60,sp:null,
 nt:'Jalur alternatif kapal bersarat dalam; arus kuat.',ne:'Alternative route for deep-draft ships; strong currents.'},
{id:'dov',n:'Selat Dover',e:'Dover Strait',p:[[51.00,1.50]],r:12,wm:33000,len:20,sp:null,
 nt:'TSS; lalu lintas tersibuk dunia dengan feri melintang. Lapor ke Dover Coastguard.',ne:'TSS; one of the busiest lanes with crossing ferries. Report to Dover Coastguard.'},
{id:'gbt',n:'Great Belt (Storebælt)',e:'Great Belt',p:[[55.34,11.03]],r:6,wm:1624,len:40,sp:null,
 nt:'Tinggi bebas jembatan sekitar 65 m (air draft). Kapal bersarat dalam lewat Great Belt, bukan Øresund.',ne:'Bridge clearance about 65 m (air draft). Deep-draft ships use the Great Belt, not the Øresund.'},
{id:'pan',n:'Terusan Panama',e:'Panama Canal',p:[[9.38,-79.92],[9.27,-79.92],[9.15,-79.78],[9.05,-79.66],[8.95,-79.57]],r:4,wm:192,len:43,sp:null,bm:[32.3,51.25],
 nt:'Transit dengan pandu ACP sekitar 8–10 jam; booking wajib. Lebar maksimum: lock lama 32,3 m, lock baru (Neopanamax) 51,25 m.',
 ne:'Transit with ACP pilot about 8–10 hours; booking required. Max beam: old locks 32.3 m, new locks (Neopanamax) 51.25 m.'},
{id:'jdf',n:'Selat Juan de Fuca',e:'Strait of Juan de Fuca',p:[[48.30,-124.0]],r:15,wm:19000,len:80,sp:null,
 nt:'TSS; dipantau VTS Seattle / Tofino.',ne:'TSS; monitored by Seattle / Tofino VTS.'}];

/* ---------- 2. HITUNG SELAT DI RUTE ---------- */
let SCC=null;
/* jarak (nm) titik ke garis alur (rangkaian titik tengah) */
function sDist(la,lo,P){const c=Math.cos(la*D2R),X=p=>((((p[1]-lo+540)%360)+360)%360-180)*c*60,Y=p=>(p[0]-la)*60;if(P.length==1)return Math.hypot(X(P[0]),Y(P[0]));let d=1e9;
 for(let i=1;i<P.length;i++){const ax=X(P[i-1]),ay=Y(P[i-1]),bx=X(P[i]),by=Y(P[i]),dx=bx-ax,dy=by-ay,L2=dx*dx+dy*dy;let u=L2?-(ax*dx+ay*dy)/L2:0;u=Math.max(0,Math.min(1,u));const q=Math.hypot(ax+u*dx,ay+u*dy);if(q<d)d=q}return d}
const sBeam=()=>+S.set.beam||32,sK=()=>+S.set.bk||30;
const sNm=(a,b)=>{const dl=((((a[1]-b[1]+540)%360)+360)%360)-180,c=Math.cos(a[0]*D2R);return Math.hypot(dl*c*60,(a[0]-b[0])*60)};
function strCalc(E){
 if(!E||!E.legs||!E.legs.length)return[];
 const beam=sBeam(),K=sK(),key=[beam,K,E.spd,E.t0,E.R.mode,E.legs.map(l=>l.a.la.toFixed(2)+','+l.a.lo.toFixed(2)+','+(l.eta|0)).join(';')].join('|');
 if(SCC&&SCC.k===key)return SCC.v;
 const open=new Map(),res=[];let lon=E.legs[0].a.lo,gi=0,cum=0;
 const close=i=>{const o=open.get(i);if(o){res.push(o);open.delete(i)}};
 E.legs.forEach((l,li)=>{
  const lonA=lon,lonB=unw(l.b.lo,lonA);lon=lonB;
  const n=Math.max(1,Math.ceil(l.d/1.5)),ta=l.eta-l.h*36e5,tb=l.eta,step=l.d/n;
  const gcm=E.R.mode=='gc'&&!(l.a.auto||l.b.auto);let P=null;
  if(gcm){let q=lonA;P=gcPts(l.a,l.b,n).map(a=>{q=unw(a[1],q);return[a[0],q]})}
  const xa=mx(lonA),xb=mx(lonB),ya=my(l.a.la),yb=my(l.b.la);
  for(let i=li?1:0;i<=n;i++){
   const f=i/n;let la,lo,x,y;
   if(P&&P[i]){la=P[i][0];lo=P[i][1];x=mx(lo);y=my(la)}
   else{x=xa+(xb-xa)*f;y=ya+(yb-ya)*f;la=Math.atan(Math.sinh((500-y)*Math.PI/500))/D2R;lo=x/1000*360-180}
   if(i>0)cum+=step;gi++;
   const t=ta+(tb-ta)*f;
   STR.forEach((s,si)=>{
    const d=sDist(la,lo,s.p);
    if(d<=s.r){let o=open.get(si);if(o&&gi-o.gi>4){close(si);o=null}
     if(!o){o={s,t0:t,t1:t,seg:[],dmin:d,c0:cum,c1:cum,gi};open.set(si,o)}
     o.t1=t;o.c1=cum;o.gi=gi;o.seg.push([x,y]);if(d<o.dmin)o.dmin=d}
    else{const o=open.get(si);if(o&&gi-o.gi>4)close(si)}
   })}
 });
 [...open.keys()].forEach(close);
 res.forEach(o=>{o.ratio=o.s.wm/beam;o.bad=o.ratio<K;o.nm=Math.max(o.c1-o.c0,0)});
 res.sort((a,b)=>a.t0-b.t0);
 SCC={k:key,v:res};return res}
const dcm=x=>LG=='en'?x:x.replace('.',','),sWid=m=>m>=1000?dcm((m/1000).toFixed(m>=10000?0:1))+' km ('+dcm((m/1852).toFixed(1))+' nm)':Math.round(m)+' m';
const sNmz=s=>LG=='en'?s.e:s.n,sNote=s=>LG=='en'?s.ne:s.nt;
function selatLeg(E){const a=strCalc(E);if(!a.length)return'';return `<div class="s mt-1" style="display:grid;gap:4px"><div><b style="color:#facc15">━ ━</b> Selat/terusan: lebar cukup untuk kapal Anda</div><div><b style="color:#ff3b3b">━ ━</b> Selat/terusan: sempit untuk kapal Anda</div></div>`}
/* L3.5.3: warna selat ada di garis rute itu sendiri (tidak ada garis kedua). pts = garis yang sudah digambar. */
const SLC=new WeakMap();
function selatParts(a,pts){const c=SLC.get(pts);if(c&&c.a===a)return c.v;
 const kind=(x,y)=>{const la=Math.atan(Math.sinh((500-y)*Math.PI/500))/D2R,lo=x/1000*360-180;let k=0;
  for(const o of a)if(sDist(la,lo,o.s.p)<=o.s.r){if(o.bad)return 2;k=1}return k};
 const v=[];let cur=null;
 for(let i=1;i<pts.length;i++){const p=pts[i-1],q=pts[i],n=Math.max(1,Math.min(2000,Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/.07)));let from=p;
  for(let j=0;j<n;j++){const at=f=>[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f],m=at((j+.5)/n),k=kind(m[0],m[1]);
   if(!cur||cur.k!==k){const s=at(j/n);if(cur&&j)cur.p.push(s);cur={k,p:[j?s:from]};v.push(cur)}}
  cur.p.push(q)}
 SLC.set(pts,{a,v});return v}
function selatLine(E,pts,ln){const a=p8Ly().st?strCalc(E):[];if(!a.length||pts.length<2)return ln(pts,'#378ADD','6 4',2);
 return selatParts(a,pts).map(s=>ln(s.p,['#378ADD','#facc15','#ff3b3b'][s.k],'6 4',s.k?3.5:2)).join('')}
/* nama selat saja */
function selatOvl(E,px,tx){let h='';const r=px*5;if(px<1.6)strCalc(E).forEach(o=>{if(!o.seg.length)return;const m=o.seg[Math.floor(o.seg.length/2)];h+=`<text x="${m[0]+r}" y="${m[1]+r*2.2}" ${tx} fill="${o.bad?'#ff9a9a':'#fde68a'}">${esc(sNmz(o.s).replace(/ \(.*\)/,''))}</text>`});return h}
function SB(k,v){S.set[k]=v;SCC=null;persist();go('pk')}
function selatCard(E){
 if(!E.legs.length||!(E.spd>0))return'';
 const A=strCalc(E),beam=sBeam(),K=sK(),z=E.z,en=LG=='en';
 const inputs=`<div class="grid grid-cols-2 gap-2 mt-2"><div><label>Lebar kapal (m)</label><input type="number" step="any" inputmode="decimal" value="${esc(S.set.beam??'')}" placeholder="32" onchange="SB('beam',this.value===''?'':+this.value)"></div><div><label>Faktor aman (× lebar kapal)</label><input type="number" step="any" inputmode="decimal" value="${esc(S.set.bk??'')}" placeholder="30" onchange="SB('bk',this.value===''?'':+this.value)"></div></div><div class="s mt-1">Dipakai: lebar kapal ${beam} m, faktor ${K}×. Selat dengan lebar alur di bawah ${Math.round(beam*K).toLocaleString('id-ID')} m dianggap sempit (merah di peta); sisanya kuning.</div>`;
 const rows=A.map(o=>{const s=o.s,lim=s.sp,sp=E.spd,thr=lim?Math.min(sp,lim):sp,hrs=s.len?s.len/thr:0,warn=[];
  if(lim&&sp>lim)warn.push(`Kecepatan rencana ${sp.toFixed(1)} kn melebihi batas ${lim} kn — kurangi saat masuk.`);
  if(s.bm){if(beam>s.bm[1])warn.push(`Lebar kapal ${beam} m melebihi batas lock terbesar (${dcm(String(s.bm[1]))} m) — tidak bisa transit.`);else if(beam>s.bm[0])warn.push(`Lebar kapal ${beam} m melebihi lock lama ${dcm(String(s.bm[0]))} m — harus lewat lock baru (Neopanamax).`)}
  return `<div class="cd mt-2" style="border-left:5px solid ${o.bad?'#ff3b3b':'#facc15'}"><div class="flex justify-between gap-2"><b>${esc(sNmz(s))}</b><b class="${o.bad?'r':'y'}">${o.bad?'SEMPIT':'Cukup lebar'}</b></div>
<div class="s mt-1">Tiba ±${fmtT(o.t0,z)} · keluar ±${fmtT(o.t1,z)}</div>
<div class="s">Lebar alur ±${sWid(s.wm)} · ${o.ratio.toFixed(0)}× lebar kapal</div>
<div class="s">Batas kecepatan: ${lim?'<b>'+lim+' kn</b>':'tidak ada batas tetap umum (ikuti VTS / pandu)'}${s.len?` · panjang ±${s.len} nm · lewat ±${fmtH(hrs)}`:''}</div>
<div class="s mt-1">${esc(sNote(s))}</div>${warn.map(w=>`<div class="r mt-1" style="font-size:13px">⚠ ${w}</div>`).join('')}</div>`}).join('');
 return `<div class="cd mt-3"><div class="l">Selat &amp; terusan di rute</div>${inputs}${rows||'<div class="s mt-2">Tidak ada selat/terusan penting yang tercatat di rute ini.</div>'}<div class="s mt-2">Daftar mencakup ${STR.length} selat/terusan utama, bukan semua selat. Lebar, panjang, dan batas kecepatan adalah perkiraan dari informasi umum, bisa berubah. Waktu tiba memakai kecepatan rencana (belum memperlambat di selat). Selalu cek Sailing Directions, Notice to Mariners, dan perintah Nakhoda.</div></div>`}

/* ---------- 3. KONTAK ITF ---------- */
const ITFG={em:'seafsupport@itf.org.uk',wa:'447523515097',wad:'+44 7523 515097',tel:'+442074032733',teld:'+44 (20) 7403 2733',url:'https://www.itfseafarers.org/en/contact-us'};
const ek=k=>encodeURIComponent(k).replace(/'/g,'%27'),dk=decodeURIComponent;
const itfAll=()=>S.set.itf||(S.set.itf={});
function ctryOf(la,lo){if(typeof near!='function')return null;const n=near(la,lo),k=n.ins||n.n;return k?{k,d:n.d,ins:!!n.ins}:null}
function ctryNow(){const p=shPos();return p.ok?ctryOf(p.lat,p.lon):null}
function ctryDest(){const w=S.wp.find(x=>x.tj&&!x.dn)||[...S.wp].reverse().find(x=>!x.dn);if(!w)return null;const c=ctryOf(w.la,w.lo),t=w.tj&&tjGet(w.tj);return c?{...c,nm:t?tjc(t.c):cname(c.k),pt:t?t.n:w.n}:null}
function itfList(k){return (k&&itfAll()[k])||[]}
function itfRow(k,nm){const l=itfList(k);return `<div class="mt-2"><b>${esc(nm)}</b>${l.map((c,i)=>`<div class="s" style="font-size:14px;color:var(--t)">${esc(c.nm||'Kontak ITF')}${c.ph?` · <a href="tel:${esc(c.ph.replace(/[^\d+]/g,''))}" style="color:var(--a)">${esc(c.ph)}</a>`:''}${c.em?` · <a href="mailto:${esc(c.em)}" style="color:var(--a)">${esc(c.em)}</a>`:''} <button class="bt d sm" onclick="itfEd(dk('${ek(k)}'),${i})">✎</button> <button class="bt x sm" onclick="itfDel(dk('${ek(k)}'),${i})">🗑</button></div>`).join('')||'<div class="s">Belum ada kontak lokal tersimpan.</div>'}<button class="bt d sm mt-1" onclick="itfEd(dk('${ek(k)}'),-1)">+ Simpan kontak ITF ${esc(nm)}</button></div>`}
function itfBlock(){const a=ctryNow(),d=ctryDest(),sp=shPos();
 return `${a?itfRow(a.k,cname(a.k)).replace('<b>','<div class="s">Posisi sekarang'+(a.ins?'':' (terdekat ±'+Math.round(a.d)+' nm)')+'</div><b>'):`<div class="s mt-2 y">Posisi kapal belum diisi — kontak negara posisi muncul otomatis setelah GPS / posisi diisi.</div>`}
${d?itfRow(d.k,d.nm).replace('<b>','<div class="s">Negara tujuan</div><b>'):'<div class="s mt-2">Pilih negara tujuan di atas untuk melihat kontak ITF negara tujuan.</div>'}
<div class="mt-3"><b>ITF Seafarer Support (semua negara, 24 jam)</b><div class="s" style="font-size:14px;color:var(--t)">Email: <a href="mailto:${ITFG.em}" style="color:var(--a)">${ITFG.em}</a></div><div class="s" style="font-size:14px;color:var(--t)">WhatsApp / Viber / SMS: <a href="https://wa.me/${ITFG.wa}" style="color:var(--a)">${ITFG.wad}</a></div><div class="s" style="font-size:14px;color:var(--t)">Kantor pusat London: <a href="tel:${ITFG.tel}" style="color:var(--a)">${ITFG.teld}</a></div><div class="s" style="font-size:14px;color:var(--t)"><a href="${ITFG.url}" target="_blank" rel="noopener" style="color:var(--a)">Cari inspektur ITF di negara ini (butuh internet)</a></div></div>`}
function itfCard(){return `<div class="cd mt-3"><div class="l">ITF · kontak yang bisa dihubungi</div>${itfBlock()}<div class="s mt-2">Kontak lokal diisi sendiri dan tersimpan di HP (ikut backup). Nama/nomor inspektur ITF per pelabuhan sering berganti, jadi ambil yang terbaru dari tautan resmi di atas lalu simpan di sini. Negara posisi dihitung dari peta offline (perkiraan).</div><button class="bt mt-3" onclick="go('sos')">🆘 Buka Catatan Darurat</button></div>`}
function v1Fld(k,l,t,v,o){let h=`<label>${l}</label>`;if(t=='ta')h+=`<textarea id="f_${k}" rows="3" style="width:100%">${esc(v)}</textarea>`;else if(t=='s')h+=`<select id="f_${k}">${o.map(x=>`<option value="${esc(x[0])}" ${x[0]==v?'selected':''}>${esc(x[1])}</option>`).join('')}</select>`;else h+=`<input id="f_${k}" type="${t||'text'}" value="${esc(v)}">`;return h}
let V1CB=null;
function v1Form(title,fl,vals,cb){V1CB=cb;$('#m').innerHTML=`<div><b class="text-lg">${title}</b>${fl.map(f=>v1Fld(f[0],f[1],f[2],vals[f[0]]??'',f[3])).join('')}<div class="grid grid-cols-2 gap-3 mt-4"><button class="bt d" onclick="closeM()">Batal</button><button class="bt" onclick="v1Save()">Simpan</button></div></div>`;$('#m').style.display='block'}
function v1Save(){const fl=V1CB&&V1CB.f,o={};fl.forEach(f=>o[f[0]]=$('#f_'+f[0]).value.trim());V1CB.fn(o)}
function itfEd(k,i){const l=itfList(k),c=i>=0?l[i]:{};v1Form('Kontak ITF · '+cname(k),[['nm','Nama / pelabuhan / catatan','text'],['ph','Nomor telepon / WhatsApp','text'],['em','Email','email']],c||{},{f:[['nm'],['ph'],['em']],fn:o=>{if(!o.ph&&!o.em)return toast('Isi nomor atau email');const A=itfAll();A[k]=A[k]||[];if(i>=0)A[k][i]=o;else A[k].push(o);persist();closeM();go(tab);toast('Tersimpan ✓')}})}
function itfDel(k,i){if(pend=='itf'+k+i){itfAll()[k].splice(i,1);pend='';persist();go(tab)}else{pend='itf'+k+i;toast('Tekan 🗑 sekali lagi untuk hapus')}}

/* ---------- 4. CATATAN DARURAT / SOS ---------- */
const SOSF=[['nm','Nama lengkap'],['rk','Jabatan'],['nat','Kewarganegaraan'],['sbn','No. Seaman Book'],['pp','No. Paspor'],['bl','Golongan darah / alergi / kondisi medis'],['ph','Nomor telepon / WhatsApp / satphone saya'],['vs','Nama kapal'],['imo','Nomor IMO'],['cs','Call sign'],['fl','Bendera'],['nc','Jumlah kru di kapal'],['co','Perusahaan / manning agent'],['dpa','DPA / kontak darurat perusahaan'],['pi','P&I Club / asuransi'],['fam','Kontak keluarga darurat'],['to','Email penerima tambahan (pisahkan dengan koma)'],['ex','Catatan lain (mis. sertifikat, alamat agen)']];
const SOST=[['sos','🆘 SOS / bahaya langsung','🆘 SOS / immediate danger'],['med','🩺 Darurat medis','🩺 Medical emergency'],['wage','💸 Gaji tidak dibayar','💸 Unpaid wages'],['aband','⚓ Ditelantarkan (abandonment)','⚓ Abandonment'],['sec','🏴 Keamanan / pembajakan','🏴 Security / piracy'],['mlc','📑 Pelanggaran kontrak / MLC','📑 Contract / MLC violation'],['oth','📝 Lainnya','📝 Other']];
const SOSL={en:{sos:'EMERGENCY / SOS',med:'MEDICAL EMERGENCY',wage:'UNPAID WAGES',aband:'ABANDONMENT OF SEAFARERS',sec:'SECURITY INCIDENT',mlc:'CONTRACT / MLC VIOLATION',oth:'SEAFARER REPORT'},id:{sos:'DARURAT / SOS',med:'DARURAT MEDIS',wage:'GAJI TIDAK DIBAYAR',aband:'PENELANTARAN PELAUT',sec:'INSIDEN KEAMANAN',mlc:'PELANGGARAN KONTRAK / MLC',oth:'LAPORAN PELAUT'}};
const SOSM={en:{sos:'I need urgent assistance. Nature of emergency: [describe]. Persons on board: [number]. Injured: [number]. Ship condition: [describe]. Please alert the nearest MRCC / authorities.',med:'A crew member needs urgent medical help. Patient: [name, age]. Symptoms: [describe]. Since: [time]. Please advise / arrange medical assistance at the next port.',wage:'Wages have not been paid since [date]. Amount owed: [amount]. Number of crew affected: [number]. Please assist us.',aband:'The crew feels abandoned by the owner / operator since [date]. Food, water, fuel, wages: [status]. Number of crew: [number]. Please assist with repatriation.',sec:'Security incident: [describe]. Time and place: [details]. Crew safe: [yes/no]. Please advise and inform the authorities.',mlc:'We report a violation of contract / MLC 2006: [describe]. Since: [date]. Please advise and assist.',oth:'[Describe the situation]'},
id:{sos:'Butuh bantuan segera. Jenis darurat: [jelaskan]. Jumlah orang di kapal: [jumlah]. Korban: [jumlah]. Kondisi kapal: [jelaskan]. Mohon hubungi MRCC / otoritas terdekat.',med:'Ada kru butuh bantuan medis segera. Pasien: [nama, umur]. Gejala: [jelaskan]. Sejak: [waktu]. Mohon arahan / bantuan medis di pelabuhan berikutnya.',wage:'Gaji belum dibayar sejak [tanggal]. Jumlah tertunggak: [jumlah]. Kru terdampak: [jumlah]. Mohon bantuan.',aband:'Kru merasa ditelantarkan pemilik / operator sejak [tanggal]. Makanan, air, BBM, gaji: [kondisi]. Jumlah kru: [jumlah]. Mohon bantuan pemulangan.',sec:'Insiden keamanan: [jelaskan]. Waktu dan tempat: [rincian]. Kru selamat: [ya/tidak]. Mohon arahan dan beri tahu otoritas.',mlc:'Kami melaporkan pelanggaran kontrak / MLC 2006: [jelaskan]. Sejak: [tanggal]. Mohon arahan dan bantuan.',oth:'[Jelaskan situasi]'}};
const sosS=()=>S.set.sos||(S.set.sos={});
const sosV=k=>{const s=sosS(),c=S.ct.find(x=>x.ac=='1')||{};if(s[k])return s[k];return({vs:S.akt,fl:c.fl,rk:c.rk,co:c.co})[k]||''};
const sosLg=()=>sosS().lg||'en',sosTy=()=>sosS().ty||'sos';
const dmx=(v,p,n,w,lg)=>{const a=Math.abs(v),d=Math.floor(a),m=(a-d)*60,h=lg=='en'?(v<0?n[0]:p[0]):(v<0?n[1]:p[1]);return String(d).padStart(w,'0')+'°'+m.toFixed(1).padStart(4,'0')+"′"+h};
function sosText(){const o=LG;LG=sosLg();try{return sosText0()}finally{LG=o}}
function sosText0(){
 const lg=sosLg(),en=lg=='en',ty=sosTy(),sp=shPos(),now=new Date(),z=zoneEff(sp),T=(a,b)=>en?a:b,L=[],P=n=>String(n).padStart(2,'0'),
 utc=now.getUTCFullYear()+'-'+P(now.getUTCMonth()+1)+'-'+P(now.getUTCDate())+' '+P(now.getUTCHours())+':'+P(now.getUTCMinutes())+' UTC',
 sh=new Date(now.getTime()+z*36e5),shs=P(sh.getUTCHours())+':'+P(sh.getUTCMinutes());
 L.push('*** '+SOSL[lg][ty]+' ***');
 L.push(T('Time: ','Waktu: ')+utc+' ('+T('ship time ','jam kapal ')+shs+', UTC'+(z>=0?'+':'')+z+')');
 if(sp.ok){let s=T('Position: ','Posisi: ')+dmx(sp.lat,'NU','SS',2,lg)+' '+dmx(sp.lon,en?'EE':'TT',en?'WW':'BB',3,lg)+' ('+sp.lat.toFixed(4)+', '+sp.lon.toFixed(4)+')';const g=S.set;if(g.gpsT){const ag=Math.round((Date.now()-g.gpsT)/6e4);s+=' · '+(g.gpsSrc=='gps'?'GPS':T('manual','manual'))+' '+(ag<90?ag+T(' min ago',' mnt lalu'):Math.round(ag/60)+T(' h ago',' jam lalu'))}L.push(s);
  try{const n=near(sp.lat,sp.lon);L.push(T('Area: ','Area: ')+seaName(sp.lat,sp.lon)+' — '+(n.ins?T('in/near ','di/dekat ')+cname(n.ins):'±'+Math.round(n.d)+' nm '+T('from the coast of ','dari pantai ')+cname(n.n)))}catch(e){}}
 else L.push(T('Position: not set','Posisi: belum diisi'));
 const hd=sv('hd');if(hd!==undefined&&hd!=='')L.push(T('Heading: ','Haluan: ')+hd+'°');
 const v=k=>sosV(k),ln=(lab,a)=>{a=a.filter(Boolean);if(a.length)L.push(lab+a.join(' · '))};
 ln(T('Vessel: ','Kapal: '),[v('vs'),v('imo')&&'IMO '+v('imo'),v('cs')&&T('Call sign ','Call sign ')+v('cs'),v('fl')&&T('Flag ','Bendera ')+v('fl'),v('nc')&&v('nc')+T(' crew',' kru')]);
 ln(T('Company / DPA: ','Perusahaan / DPA: '),[v('co'),v('dpa')]);ln('P&I: ',[v('pi')]);
 ln(T('Name: ','Nama: '),[v('nm'),v('rk'),v('nat'),v('sbn')&&T('Seaman book ','Seaman book ')+v('sbn'),v('pp')&&T('Passport ','Paspor ')+v('pp')]);
 ln(T('Medical: ','Medis: '),[v('bl')]);ln(T('Phone / WhatsApp: ','Telepon / WhatsApp: '),[v('ph')]);ln(T('Family contact: ','Kontak keluarga: '),[v('fam')]);
 try{const E=etaCalc(),d=ctryDest();if(d){let s=T('Destination: ','Tujuan: ')+d.nm+' — '+d.pt;if(E.legs.length&&E.spd>0)s+=' · '+Math.round(E.tot).toLocaleString('en-US')+' nm · ETA '+fmtT(E.eta,E.z)+' (UTC'+(E.z>=0?'+':'')+E.z+')';L.push(s);
  const nx=strCalc(E).find(o=>o.t1>Date.now());if(nx)L.push(T('Next strait: ','Selat berikutnya: ')+sNmz(nx.s)+' ETA '+fmtT(nx.t0,E.z))}}catch(e){}
 const a=ctryNow(),d=ctryDest(),itf=[],line=(k,nm)=>{const l=itfList(k);if(l.length)itf.push(nm+': '+l.map(c=>[c.nm,c.ph,c.em].filter(Boolean).join(' / ')).join('; '))};
 if(a)line(a.k,cname(a.k));if(d&&(!a||d.k!=a.k))line(d.k,d.nm);itf.push('ITF Seafarer Support: '+ITFG.em+' · WhatsApp/Viber/SMS '+ITFG.wad);
 L.push('--- ITF ---');itf.forEach(x=>L.push(x));
 L.push('--- '+T('Message','Pesan')+' ---');L.push(sosS().msg||SOSM[lg][ty]);const ex=v('ex');if(ex)L.push(ex);
 return L.join('\n')}
function sosTo(){const s=sosS(),a=[];if(s.itf!=='0')a.push(ITFG.em);[ctryNow(),ctryDest()].forEach(c=>{if(c)itfList(c.k).forEach(x=>x.em&&a.push(x.em))});(s.to||'').split(/[,;\s]+/).forEach(x=>x&&a.push(x));return[...new Set(a)]}
function sosPrev(){const e=$('#sosP');if(e)e.textContent=sosText()}
function sosSet(k,v){const s=sosS();s[k]=v;if(k=='ty'){s.msg='';persist();return go('sos')}persist();if(k=='lg'){s.msg='';persist();return go('sos')}sosPrev()}
function sosCopy(){const t=sosText();const done=()=>toast('Laporan disalin ✓');if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,()=>sosCopy2(t,done));else sosCopy2(t,done)}
function sosCopy2(t,done){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');done()}catch(e){toast('Gagal menyalin')}a.remove()}
function sosMail(){const to=sosTo(),t=sosText(),sub=SOSL[sosLg()][sosTy()]+' — '+(sosV('vs')||S.akt);if(!to.length)return toast('Belum ada email penerima');location.href='mailto:'+to.join(',')+'?subject='+encodeURIComponent(sub)+'&body='+encodeURIComponent(t)}
function sosWa(){window.open('https://wa.me/'+ITFG.wa+'?text='+encodeURIComponent(sosText()),'_blank')}
function sosShare(){const t=sosText();if(navigator.share)navigator.share({title:SOSL[sosLg()][sosTy()],text:t}).catch(()=>{});else sosCopy()}
function sosEdit(){const s=sosS(),vals={};SOSF.forEach(f=>vals[f[0]]=f[0]=='vs'||f[0]=='fl'||f[0]=='rk'||f[0]=='co'?sosV(f[0]):(s[f[0]]||''));v1Form('Data saya untuk laporan darurat',SOSF.map(f=>[f[0],f[1],f[0]=='ex'?'ta':'text']),vals,{f:SOSF,fn:o=>{Object.assign(sosS(),o);persist();closeM();go('sos');toast('Tersimpan ✓')}})}
function pSos(){const s=sosS(),ty=sosTy(),lg=sosLg(),filled=SOSF.filter(f=>sosV(f[0])).length,sl=(k,o,cur)=>`<select onchange="sosSet('${k}',this.value)">${o.map(x=>`<option value="${x[0]}" ${cur==x[0]?'selected':''}>${x[1]}</option>`).join('')}</select>`,to=sosTo();
 return `<div class="cd y" style="font-size:14px"><b>Bahaya langsung?</b> Utamakan GMDSS / DSC, Nakhoda, dan MRCC terdekat. Catatan ini membantu menyusun laporan cepat; aplikasi tidak mengirim peringatan otomatis sendiri.</div>
<div class="cd mt-3"><div class="l">Data saya (diisi sekali)</div><div class="s mt-1">${filled} dari ${SOSF.length} kolom terisi · nama, kapal, perusahaan, P&amp;I, kontak keluarga, dll.</div><button class="bt mt-2" onclick="sosEdit()">✎ Isi / ubah data saya</button></div>
<div class="cd mt-3"><div class="grid grid-cols-2 gap-2"><div><label>Jenis laporan</label>${sl('ty',SOST.map(x=>[x[0],LG=='en'?x[2]:x[1]]),ty)}</div><div><label>Bahasa laporan</label>${sl('lg',[['en',LG=='en'?'English (for ITF / authorities)':'English (untuk ITF / otoritas)'],['id','Indonesia']],lg)}</div></div>
<label>Isi pesan (ubah sesuai kejadian; kosongkan untuk template)</label><textarea rows="5" style="width:100%" oninput="sosS().msg=this.value;persist();sosPrev()">${esc(s.msg||SOSM[lg][ty])}</textarea>
<label>Email penerima</label><div class="s" style="color:var(--t);word-break:break-all">${to.map(esc).join(', ')||'—'}</div><div class="s">Otomatis: ITF Seafarer Support + email ITF lokal negara posisi &amp; tujuan yang Anda simpan + email tambahan di data saya.</div>
<label class="flex items-center gap-2" style="margin-top:10px"><input type="checkbox" class="!w-8 !min-h-0" ${s.itf!=='0'?'checked':''} onchange="sosSet('itf',this.checked?'1':'0');go('sos')"> Sertakan ITF Seafarer Support</label></div>
<div class="cd mt-3"><div class="flex justify-between items-center"><div class="l">Laporan otomatis (selalu ikut posisi &amp; tujuan terbaru)</div><button class="bt d sm" onclick="gpsFetch()">📍 Perbarui</button></div><pre id="sosP" style="white-space:pre-wrap;word-break:break-word;font-size:13px;margin-top:8px;font-family:ui-monospace,monospace">${esc(sosText())}</pre></div>
<div class="grid grid-cols-2 gap-2 mt-3"><button class="bt" onclick="sosMail()">✉️ Kirim email</button><button class="bt" onclick="sosWa()">💬 WhatsApp ITF</button><button class="bt d" onclick="sosCopy()">📋 Salin</button><button class="bt d" onclick="sosShare()">📤 Bagikan</button></div>
<div class="s mt-2">Tombol email membuka aplikasi email dengan isi sudah terisi; Anda tinggal menekan Kirim (butuh internet / satelit). Aplikasi web tidak bisa mengirim email sendiri tanpa server.</div>
<div class="cd mt-3"><div class="l">ITF di posisi &amp; tujuan</div>${itfBlock()}</div>`}

/* ---------- 5. MULTI MATA UANG ---------- */
const CUR={IDR:['Rp ','Rupiah','Indonesian Rupiah','id-ID'],PHP:['₱','Peso Filipina','Philippine Peso'],INR:['₹','Rupee India','Indian Rupee'],MYR:['RM ','Ringgit Malaysia','Malaysian Ringgit'],SGD:['S$','Dolar Singapura','Singapore Dollar'],EUR:['€','Euro','Euro'],GBP:['£','Pound Sterling','Pound Sterling'],JPY:['¥','Yen Jepang','Japanese Yen'],CNY:['CN¥','Yuan Tiongkok','Chinese Yuan'],KRW:['₩','Won Korea','Korean Won'],RUB:['₽','Rubel Rusia','Russian Ruble'],TRY:['₺','Lira Turki','Turkish Lira'],UAH:['₴','Hryvnia Ukraina','Ukrainian Hryvnia'],VND:['₫','Dong Vietnam','Vietnamese Dong','vi-VN'],THB:['฿','Baht Thailand','Thai Baht'],AUD:['A$','Dolar Australia','Australian Dollar'],CAD:['C$','Dolar Kanada','Canadian Dollar'],AED:['AED ','Dirham UEA','UAE Dirham'],SAR:['SAR ','Riyal Saudi','Saudi Riyal'],NOK:['kr ','Krone Norwegia','Norwegian Krone'],LKR:['Rs ','Rupee Sri Lanka','Sri Lankan Rupee'],BDT:['৳','Taka Bangladesh','Bangladeshi Taka'],MMK:['K ','Kyat Myanmar','Myanmar Kyat'],EGP:['E£','Pound Mesir','Egyptian Pound'],ZAR:['R ','Rand Afrika Selatan','South African Rand']};
const lcC=()=>S.set.lc||'IDR',lcI=()=>CUR[lcC()]||[lcC()+' ',lcC(),lcC()];
const LSYM=()=>lcI()[0],LLOC=()=>lcI()[3]||'en-US',LCN=()=>LG=='en'?(lcI()[2]||lcI()[1]):lcI()[1];
const xcs=()=>S.set.xc||[],isX=r=>!!r&&r!='USD'&&r!='IDR',curList=()=>['USD','IDR',...xcs().map(c=>c.c)];
function rateOf(r){if(r=='USD')return +L('kurs')||0;if(!isX(r))return 1;const c=xcs().find(x=>x.c==r);return c?+c.k||0:0}
const toL=(v,r)=>(+v||0)*rateOf(r);
const xf=(v,c)=>HID?c+' ••••':(v<0?'-':'')+(CUR[c]?CUR[c][0]:c+' ')+Math.abs(+v||0).toLocaleString('en-US',{maximumFractionDigits:2});
const xbal=(tt,ff)=>{const o={};xcs().forEach(c=>o[c.c]=(+c.o||0)+tt('Pemasukan',c.c)-tt('Pengeluaran',c.c)-ff(c.c));return o};
const xTot=B=>Object.entries(B.x||{}).reduce((s,[c,v])=>s+v*rateOf(c),0);
const xCards=B=>xcs().map(c=>card('Saldo '+c.c,xf((B.x||{})[c.c]||0,c.c),'≈ '+rp(((B.x||{})[c.c]||0)*rateOf(c.c))+(+c.k?'':' · isi kurs di Pengaturan'))).join('');
function XS(i,k,v){xcs()[i][k]=v;persist();go('set')}
function XA(){const c=$('#xa').value;if(!c)return;const a=S.set.xc||(S.set.xc=[]);if(a.some(x=>x.c==c)||c=='USD'||c=='IDR')return toast('Mata uang sudah ada');a.push({c,k:0,o:0});persist();go('set')}
function XD(i){if(pend=='xc'+i){xcs().splice(i,1);pend='';persist();go('set')}else{pend='xc'+i;toast('Tekan 🗑 sekali lagi untuk hapus')}}
function LCS(v){S.set.lc=v;persist();go('set')}
function curSet(){const used=new Set(['USD',lcC(),...xcs().map(c=>c.c)]),opts=Object.keys(CUR).filter(c=>!used.has(c));
 return `<div class="cd mt-3"><div class="l">Mata uang</div><div class="s mt-1">USD tetap sebagai mata uang internasional (selalu ada).</div>
<label>Mata uang lokal (menggantikan Rupiah di tampilan)</label><select onchange="LCS(this.value)">${Object.keys(CUR).map(c=>`<option value="${c}" ${lcC()==c?'selected':''}>${c} — ${LG=='en'?(CUR[c][2]||CUR[c][1]):CUR[c][1]}</option>`).join('')}</select>
<div class="s">Ini hanya mengganti simbol dan label; angka yang sudah tercatat tidak dikonversi. Kurs acuan di atas menjadi "mata uang lokal per 1 USD".</div>
<div class="l mt-4">Mata uang tambahan (dompet / rekening terpisah)</div>${xcs().map((c,i)=>`<div class="mt-2"><div class="flex justify-between items-center"><b>${c.c} — ${esc((CUR[c.c]||[0,c.c])[1])}</b><button class="bt x sm" onclick="XD(${i})">🗑</button></div><div class="grid grid-cols-2 gap-2"><div><label>1 ${c.c} = ... ${lcC()}</label><input type="number" step="any" inputmode="decimal" value="${esc(c.k)}" onchange="XS(${i},'k',+this.value)"></div><div><label>Saldo awal ${c.c}</label><input type="number" step="any" inputmode="decimal" value="${esc(c.o)}" onchange="XS(${i},'o',+this.value)"></div></div></div>`).join('')||'<div class="s mt-2">Belum ada. Tambahkan jika Anda menyimpan uang dalam mata uang lain.</div>'}
<div class="flex gap-2 mt-3"><select id="xa">${opts.map(c=>`<option value="${c}">${c} — ${LG=='en'?(CUR[c][2]||CUR[c][1]):CUR[c][1]}</option>`).join('')}</select><button class="bt sm" onclick="XA()">+</button></div>
<div class="s mt-1">Mata uang tambahan muncul di pilihan Rekening pada Transaksi dan Piutang, dikonversi ke ${lcC()} memakai kurs di atas untuk total dan rekap. Penukaran dan Tukar Cash tetap antara USD dan ${lcC()}.</div></div>`}
let fxB=0;
function lcFix(){const lc=lcC();if(lc==='IDR'||fxB)return;fxB=1;try{const nm=LCN(),sy=LSYM().trim(),w=document.createTreeWalker(document.body,4),ns=[];let n;while(n=w.nextNode())ns.push(n);
 for(const n of ns){const p=n.parentElement;if(!p||/^(SCRIPT|STYLE|TEXTAREA|PRE)$/.test(p.tagName)||p.closest('#mp'))continue;const t=n.textContent;if(!/[Rr]upiah|\bRp\b|\bIDR\b/.test(t))continue;n.textContent=t.replace(/Rupiah/g,nm).replace(/rupiah/g,nm.toLowerCase()).replace(/\bRp\b/g,sy).replace(/\bIDR\b/g,lc)}}finally{fxB=0}}
function v1init(){new MutationObserver(()=>{if(lcC()!=='IDR'&&!fxB)setTimeout(lcFix,0)}).observe(document.body,{childList:true,subtree:true,characterData:true});lcFix()}

/* ---------- 6. TERJEMAHAN EN ---------- */
const CEN={'Afrika Selatan':'South Africa','Aljazair':'Algeria','Amerika Serikat':'United States','Antigua dan Barbuda':'Antigua and Barbuda','Arab Saudi':'Saudi Arabia','Bahama':'Bahamas','Belanda':'Netherlands','Belgia':'Belgium','Brasil':'Brazil','Chili':'Chile','Ekuador':'Ecuador','Filipina':'Philippines','Finlandia':'Finland','Guinea Khatulistiwa':'Equatorial Guinea','Inggris':'United Kingdom','Irak':'Iraq','Irlandia':'Ireland','Islandia':'Iceland','Italia':'Italy','Jamaika':'Jamaica','Jepang':'Japan','Jerman':'Germany','Kamboja':'Cambodia','Kamerun':'Cameroon','Kanada':'Canada','Kepulauan Marshall':'Marshall Islands','Kepulauan Solomon':'Solomon Islands','Kolombia':'Colombia','Komoro':'Comoros','Kongo':'Congo','Kongo (RD)':'Congo (DR)','Korea Selatan':'South Korea','Korea Utara':'North Korea','Kosta Rika':'Costa Rica','Kroasia':'Croatia','Kuba':'Cuba','Lituania':'Lithuania','Madagaskar':'Madagascar','Maladewa':'Maldives','Maroko':'Morocco','Meksiko':'Mexico','Mesir':'Egypt','Mozambik':'Mozambique','Nikaragua':'Nicaragua','Norwegia':'Norway','Papua Nugini':'Papua New Guinea','Polandia':'Poland','Prancis':'France','Republik Dominika':'Dominican Republic','Rumania':'Romania','Rusia':'Russia','Santa Lucia':'Saint Lucia','Sao Tome dan Principe':'Sao Tome and Principe','Selandia Baru':'New Zealand','Singapura':'Singapore','Siprus':'Cyprus','Spanyol':'Spain','St. Kitts dan Nevis':'St. Kitts and Nevis','St. Vincent dan Grenadines':'St. Vincent and the Grenadines','Suriah':'Syria','Swedia':'Sweden','Tanjung Verde':'Cape Verde','Timor Leste':'Timor-Leste','Trinidad dan Tobago':'Trinidad and Tobago','Turki':'Turkey','Ukraina':'Ukraine','Uni Emirat Arab':'United Arab Emirates','Yaman':'Yemen','Yordania':'Jordan','Yunani':'Greece','Dominika':'Dominica'};
const ANE={'Seattle / Puget Sound (pendekatan Juan de Fuca)':'Seattle / Puget Sound (Juan de Fuca approach)','Seto Inland Sea (pendekatan Bungo)':'Seto Inland Sea (Bungo approach)','Vancouver (pendekatan Juan de Fuca)':'Vancouver (Juan de Fuca approach)','Riga (pendekatan Selat Irbe)':'Riga (Irbe Strait approach)'};
const KN={'Selat Çanakkale–Marmara–Bosphorus':'Dardanelles–Marmara–Bosphorus','Selat Gibraltar':'Strait of Gibraltar','Selat Dover':'Dover Strait','Selat Hormuz':'Strait of Hormuz','Selat Bab el-Mandeb':'Bab el-Mandeb Strait','Selat Malaka–Singapura':'Malacca–Singapore Strait','Selat Sunda':'Sunda Strait','Selat Lombok':'Lombok Strait','Selat Øresund':'Øresund Strait','Terusan Suez':'Suez Canal','Terusan Panama':'Panama Canal'};
const tjc=n=>LG=='en'?(CEN[n]||n):n,tjn=n=>LG=='en'?(ANE[n]||n):n,cx=a=>a.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function v1i18n(){
 Object.assign(I18N.en,{
 '🔍 Cari negara / anchorage…':'🔍 Search country / anchorage…',
 'Tujuan negara (area anchorage)':'Destination country (anchorage area)','— pilih negara / anchorage —':'— choose country / anchorage —','Tujuan':'Destination','Jalur pelayaran':'Shipping route','Otomatis lewat laut':'Automatic via sea','Posisi':'Position','Kontrak aktif':'Active contract',
 'Koordinat anchorage adalah perkiraan dari data umum dan bisa berubah. Cek chart, Notice to Mariners, dan agen pelabuhan sebelum berlabuh.':'Anchorage coordinates are estimates from general data and may change. Check the chart, Notice to Mariners and the port agent before anchoring.',
 'Selat & terusan di rute':'Straits & canals on route','Lebar kapal (m)':'Ship beam (m)','Faktor aman (× lebar kapal)':'Safety factor (× beam)','SEMPIT':'NARROW','Cukup lebar':'Wide enough','Batas kecepatan:':'Speed limit:','tidak ada batas tetap umum (ikuti VTS / pandu)':'no general fixed limit (follow VTS / pilot)','Tidak ada selat/terusan penting yang tercatat di rute ini.':'No major strait or canal is recorded on this route.',
 'Selat/terusan: lebar cukup untuk kapal Anda':'Strait/canal: wide enough for your ship','Selat/terusan: sempit untuk kapal Anda':'Strait/canal: narrow for your ship',
 'ITF · kontak yang bisa dihubungi':'ITF · who to contact','Belum ada kontak lokal tersimpan.':'No local contact saved yet.','Negara tujuan':'Destination country','ITF Seafarer Support (semua negara, 24 jam)':'ITF Seafarer Support (all countries, 24 h)','Kantor pusat London:':'London head office:','Email:':'Email:','WhatsApp / Viber / SMS:':'WhatsApp / Viber / SMS:','Cari inspektur ITF di negara ini (butuh internet)':'Find an ITF inspector in this country (needs internet)',
 'Posisi kapal belum diisi — kontak negara posisi muncul otomatis setelah GPS / posisi diisi.':'Ship position not set — contacts for the current country appear automatically once GPS / position is entered.','Pilih negara tujuan di atas untuk melihat kontak ITF negara tujuan.':'Choose a destination country above to see its ITF contacts.',
 'Kontak lokal diisi sendiri dan tersimpan di HP (ikut backup). Nama/nomor inspektur ITF per pelabuhan sering berganti, jadi ambil yang terbaru dari tautan resmi di atas lalu simpan di sini. Negara posisi dihitung dari peta offline (perkiraan).':'Local contacts are entered by you and stored on this phone (included in backup). ITF inspector names/numbers per port change often, so take the latest from the official link above and save it here. The position country is estimated from the offline map.',
 '🆘 Buka Catatan Darurat':'🆘 Open Emergency Note','🆘 Catatan Darurat':'🆘 Emergency Note','Bahaya langsung?':'Immediate danger?','Utamakan GMDSS / DSC, Nakhoda, dan MRCC terdekat. Catatan ini membantu menyusun laporan cepat; aplikasi tidak mengirim peringatan otomatis sendiri.':'Use GMDSS / DSC, the Master and the nearest MRCC first. This note helps you prepare a report quickly; the app does not send alerts by itself.',
 'Data saya (diisi sekali)':'My details (fill once)','✎ Isi / ubah data saya':'✎ Fill / edit my details','Jenis laporan':'Report type','Bahasa laporan':'Report language','Isi pesan (ubah sesuai kejadian; kosongkan untuk template)':'Message (edit to match the situation; leave empty for the template)','Email penerima':'Recipient emails','Otomatis: ITF Seafarer Support + email ITF lokal negara posisi & tujuan yang Anda simpan + email tambahan di data saya.':'Automatic: ITF Seafarer Support + the local ITF emails you saved for the position and destination countries + extra emails in my details.','Sertakan ITF Seafarer Support':'Include ITF Seafarer Support',
 'Laporan otomatis (selalu ikut posisi & tujuan terbaru)':'Automatic report (always follows the latest position & destination)','ITF di posisi & tujuan':'ITF at position & destination','✉️ Kirim email':'✉️ Send email','💬 WhatsApp ITF':'💬 WhatsApp ITF','📋 Salin':'📋 Copy','📤 Bagikan':'📤 Share','📍 Perbarui':'📍 Update',
 'Tombol email membuka aplikasi email dengan isi sudah terisi; Anda tinggal menekan Kirim (butuh internet / satelit). Aplikasi web tidak bisa mengirim email sendiri tanpa server.':'The email button opens your email app with everything filled in; you only press Send (needs internet / satellite). A web app cannot send email by itself without a server.',
 'Data saya untuk laporan darurat':'My details for emergency reports','Nama / pelabuhan / catatan':'Name / port / note','Nomor telepon / WhatsApp':'Phone / WhatsApp number','Email':'Email','Simpan':'Save','Batal':'Cancel','Isi nomor atau email':'Enter a phone number or email','Tersimpan ✓':'Saved ✓','Laporan disalin ✓':'Report copied ✓','Belum ada email penerima':'No recipient email yet',
 'Nama lengkap':'Full name','Jabatan':'Rank','Kewarganegaraan':'Nationality','No. Seaman Book':'Seaman book no.','No. Paspor':'Passport no.','Golongan darah / alergi / kondisi medis':'Blood type / allergies / medical conditions','Nomor telepon / WhatsApp / satphone saya':'My phone / WhatsApp / satphone number','Nama kapal':'Ship name','Nomor IMO':'IMO number','Bendera':'Flag','Jumlah kru di kapal':'Number of crew on board','Perusahaan / manning agent':'Company / manning agent','DPA / kontak darurat perusahaan':'DPA / company emergency contact','P&I Club / asuransi':'P&I Club / insurance','Kontak keluarga darurat':'Emergency family contact','Email penerima tambahan (pisahkan dengan koma)':'Extra recipient emails (comma separated)','Catatan lain (mis. sertifikat, alamat agen)':'Other notes (e.g. certificates, agent address)',
 'Mata uang':'Currency','USD tetap sebagai mata uang internasional (selalu ada).':'USD stays as the international currency (always available).','Mata uang lokal (menggantikan Rupiah di tampilan)':'Local currency (replaces Rupiah in the display)','Ini hanya mengganti simbol dan label; angka yang sudah tercatat tidak dikonversi. Kurs acuan di atas menjadi "mata uang lokal per 1 USD".':'This only changes the symbol and labels; recorded amounts are not converted. The reference rate above becomes "local currency per 1 USD".','Mata uang tambahan (dompet / rekening terpisah)':'Extra currencies (separate wallets / accounts)','Belum ada. Tambahkan jika Anda menyimpan uang dalam mata uang lain.':'None yet. Add one if you keep money in another currency.',
 'Selat/terusan':'Strait/canal','Jalur laut':'Sea route','Pilih satu: garis alur laut langsung dari kapal ke sana.':'Pick one: a direct sea-route line from the ship to it.',
 'Pemasukan':'Income','Pengeluaran':'Expense'});
 const E=I18N.en,rx=IRX.en,ck=Object.keys(CEN).map(cx).join('|'),kk=Object.keys(KN).map(cx).join('|');
 rx.unshift([/^Posisi sekarang \(terdekat ±(\d+) nm\)$/,'Current position (nearest ±$1 nm)'],[/^Posisi sekarang$/,'Current position']);
 rx.push([/^\+ Buat kontrak untuk (.+)$/,'+ Create contract for $1'],[/^Tiba ±(.+) · keluar ±(.+)$/,'Arrive ±$1 · exit ±$2'],[/^Lebar alur ±(.+) · (\d+)× lebar kapal$/,'Channel width ±$1 · $2× ship beam'],
 [/^· panjang ±(\d+) nm · lewat ±(.+)$/,'· length ±$1 nm · transit ±$2'],
 [/^Dipakai: lebar kapal (.+) m, faktor (.+)×\. Selat dengan lebar alur di bawah (.+) m dianggap sempit \(merah di peta\); sisanya kuning\.$/,'Using: ship beam $1 m, factor $2×. Straits with channel width under $3 m are considered narrow (red on the map); the rest are yellow.'],
 [/^⚠ Kecepatan rencana (.+) kn melebihi batas (.+) kn — kurangi saat masuk\.$/,'⚠ Planned speed $1 kn exceeds the $2 kn limit — slow down on entry.'],
 [/^⚠ Lebar kapal (.+) m melebihi batas lock terbesar \((.+) m\) — tidak bisa transit\.$/,'⚠ Ship beam $1 m exceeds the largest lock limit ($2 m) — cannot transit.'],
 [/^⚠ Lebar kapal (.+) m melebihi lock lama (.+) m — harus lewat lock baru \(Neopanamax\)\.$/,'⚠ Ship beam $1 m exceeds the old locks ($2 m) — must use the new (Neopanamax) locks.'],
 [/^Daftar mencakup (\d+) selat\/terusan utama.*$/,'The list covers $1 main straits/canals, not every strait. Width, length and speed limits are estimates from general information and may change. Arrival times use the planned speed (no slowing in straits yet). Always check Sailing Directions, Notice to Mariners and the Master\'s orders.'],
 [/^(\d+) negara berpantai · (\d+) area anchorage\. Pilih satu: .*$/,'$1 coastal countries · $2 anchorage areas. Pick one: a direct sea-route line from the ship to it.'],
 [/^Jalur laut (.+) nm(.*)$/,'Sea route $1 nm$2'],[/^Garis lurus (.+) nm, memotong daratan$/,'Straight line $1 nm, crossing land'],
 [/^Area anchorage: (.+)$/,'Anchorage area: $1'],[/^(.+) \(perkiraan\)$/,'$1 (approx.)'],
 [/^\+ Simpan kontak ITF (.+)$/,(m,c)=>'+ Save ITF contact '+(CEN[c]||c)],[/^Kontak ITF · (.+)$/,'ITF contact · $1'],
 [/^(\d+) dari (\d+) kolom terisi · nama, kapal, perusahaan, P&I, kontak keluarga, dll\.$/,'$1 of $2 fields filled · name, ship, company, P&I, family contact, etc.'],
 [/^Saldo awal ([A-Z]{3})$/,'Opening balance $1'],[/^Saldo ([A-Z]{3})$/,'Balance $1'],[/^(.+) · isi kurs di Pengaturan$/,'$1 · set the rate in Settings'],
 [/^Mata uang tambahan muncul di pilihan Rekening pada Transaksi dan Piutang, dikonversi ke (.+) memakai kurs di atas untuk total dan rekap\. Penukaran dan Tukar Cash tetap antara USD dan (.+)\.$/,'Extra currencies appear in the Account choice for Transactions and Receivables and are converted to $1 using the rates above for totals and recap. Exchanges and Cash Swaps remain between USD and $2.'],
 [new RegExp('^('+ck+') · (.+)$'),(m,a,b)=>CEN[a]+' · '+(ANE[b]||b)],
 [new RegExp('^('+kk+')( · titik (\\d+)| \\(masuk\\)| \\(keluar\\))?$'),(m,n,x,k)=>KN[n]+(k?' · point '+k:x==' (masuk)'?' (entry)':x==' (keluar)'?' (exit)':'')]);
}
