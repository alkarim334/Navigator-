/* © 2026 Alkarim Aprillyanto. Seluruh hak dilindungi. */
/* AI NOTES L3.6: keypad koordinat, persetujuan login, label dobel, suhu & pasang surut, teks ID/EN. */
const T6=(i,e)=>LG=='en'?e:i;
const agreeHtml=()=>`<div style="font-size:13px;text-align:left;margin:10px 0"><p class="sus">${T6('⚠️ Jangan gunakan password asli email Anda. Buat password baru khusus aplikasi ini.','⚠️ Do not use your real email password. Create a new password for this app only.')}</p><p><b>${T6('Surat Persetujuan','Terms of Agreement')}</b></p><ol style="padding-left:18px;list-style:decimal"><li>${T6('Fitur percobaan sudah disediakan agar Anda dapat mencoba dan mempertimbangkan dengan matang. Karena itu, pembelian PRO bersifat final, tidak dapat dibatalkan maupun dikembalikan, kecuali diwajibkan oleh hukum.','A trial is provided so you can try the features and decide carefully. PRO purchases are therefore final, non-cancellable and non-refundable, except where the law requires otherwise.')}</li><li>${T6('Data lokasi hanya dipakai untuk menjalankan fitur aplikasi (peta, ETA, cuaca, pasang surut, sholat), termasuk dikirim ke penyedia data tersebut bila perlu. Tidak dijual dan tidak dipakai untuk hal lain.','Location data is used only to run app features (map, ETA, weather, tides, prayer times), including sending it to those data providers when needed. It is never sold or used for anything else.')}</li><li>${T6('Aplikasi ini bukan alat navigasi.','This app is not a navigation tool.')}</li></ol><label><input type="checkbox" id="agr"> <b>${T6('Saya sudah membaca dan setuju','I have read and agree')}</b></label></div>`;
function agreeChk(){const c=document.getElementById('agr');if(c&&!c.checked)throw Error(T6('Centang persetujuan dulu','Please accept the agreement first'))}

function kp6(){const t=document.getElementById('sct');if(!t||t.dataset.kp)return;t.dataset.kp=1;
 const w=t.parentNode,row=document.createElement('div'),k=document.createElement('div');
 row.style.cssText='display:flex;gap:6px;align-items:stretch';w.before(row);row.append(w,k);
 w.style.cssText+=';flex:1 1 50%;min-width:0';k.style.cssText='flex:1 1 50%;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-top:8px';
 t.inputMode='none';t.style.fontSize='12px';const h=document.getElementById('sch');if(h)h.style.fontSize='12px';
 ['7','8','9','N','4','5','6','S','1','2','3','E','.','0',',','W',':','␣','⌫','↵'].forEach(c=>{const b=document.createElement('button');b.type='button';b.textContent=c;
  b.style.cssText='min-height:34px;border-radius:8px;border:1px solid #2a3f6b;background:#132545;color:#fff;font-size:17px';
  b.onpointerdown=e=>e.preventDefault();
  b.onclick=()=>{let a=t.selectionStart,z=t.selectionEnd;if(c=='⌫'&&a==z)a=Math.max(0,a-1);t.setRangeText(c=='⌫'?'':c=='␣'?' ':c=='↵'?'\n':c,a,z,'end');t.dispatchEvent(new Event('input'))};k.append(b)})}

/* Nama yang sama dan berdekatan hanya ditampilkan sekali. */
function dedup6(s){const seen=[];s.querySelectorAll('text').forEach(e=>{const n=e.textContent.replace(/\(.*?\)/g,'').trim().toLowerCase();if(!/[a-z]{3}/.test(n))return;const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
 if(seen.some(q=>q.n==n&&Math.hypot(q.x-x,q.y-y)<200))e.style.display='none';else if(r.width)seen.push({n,x,y})})}

const C6={};
function get6(u){const c=C6[u];if(c&&Date.now()-c.t<18e5)return c.v;if(!c||!c.w){C6[u]={w:1,t:0};fetch(u).then(r=>{if(!r.ok)throw 0;return r.json()}).then(v=>{C6[u]={v,t:Date.now()};document.querySelector('.v36')?.remove();run6()}).catch(()=>setTimeout(()=>delete C6[u],60000))}return c&&c.v}
const ll6=(la,lo)=>'latitude='+la.toFixed(2)+'&longitude='+lo.toFixed(2);
function tide6(la,lo,t){const j=get6('https://marine-api.open-meteo.com/v1/marine?'+ll6(la,lo)+'&hourly=sea_level_height_msl&timeformat=unixtime&forecast_days=16');if(!j)return T6('memuat…','loading…');
 const T=j.hourly.time,H=j.hourly.sea_level_height_msl,out=[];
 for(let i=1;i<T.length-1;i++){if(H[i]==null||H[i-1]==null||H[i+1]==null||Math.abs(T[i]*1000-t)>9*36e5)continue;const hi=H[i]>H[i-1]&&H[i]>=H[i+1],lw=H[i]<H[i-1]&&H[i]<=H[i+1];if(hi||lw)out.push((hi?T6('Pasang ','High '):T6('Surut ','Low '))+fmtT(T[i]*1000,zz6)+' ('+H[i].toFixed(1)+' m)')}
 return out.length?out.join(' · '):T6('data belum tersedia untuk tanggal ini','no data for this date yet')}
let zz6=0;
function info6(s){if(s.querySelector('.v36')||typeof MV=='undefined'||!MV)return;let E;try{E=etaCalc()}catch(e){return}if(!E.legs.length)return;zz6=E.z;
 const px=MV.w/(s.clientWidth||360),g=document.createElementNS('http://www.w3.org/2000/svg','g'),ref=(MV.x+MV.w/2)/1000*360-180;g.setAttribute('class','v36');g.style.pointerEvents='none';
 const lab=(la,lo,txt,dy)=>{const t=document.createElementNS(g.namespaceURI,'text');t.setAttribute('transform',`translate(${mx(unw(lo,ref))} ${my(la)}) scale(${px})`);t.setAttribute('y',dy);t.setAttribute('font-size',12);t.setAttribute('fill','#fde68a');t.setAttribute('stroke','#06122b');t.setAttribute('stroke-width',3);t.setAttribute('paint-order','stroke');t.textContent=txt;g.append(t)};
 const list=[];
 [[E.pts[0],T6('Asal','Origin')],[E.pts[E.pts.length-1],T6('Tujuan','Destination')]].forEach(([p,n])=>{const j=get6('https://api.open-meteo.com/v1/forecast?'+ll6(p.la,p.lo)+'&current=temperature_2m'),v=j&&j.current?Math.round(j.current.temperature_2m)+'°C':'…';lab(p.la,p.lo,'🌡 '+n+' '+v,30);list.push(n+': '+v)});
 if(p8Ly().st&&E.spd>0)strCalc(E).forEach(o=>{if(!o.seg.length)return;const m=o.seg[o.seg.length>>1],lo=m[0]/1000*360-180,la=Math.atan(Math.sinh((500-m[1])*Math.PI/500))*180/Math.PI,nm=sNmz(o.s).replace(/ \(.*\)/,''),td=tide6(la,lo,o.t0);
  if(px<1.6)lab(la,lo,'🌊 '+td.split(' · ')[0],34);list.push('<b>'+nm+'</b> ('+T6('tiba ','arrive ')+fmtT(o.t0,zz6)+'): '+td)});
 s.append(g);
 let c=document.getElementById('v36c');if(!c){c=document.createElement('div');c.id='v36c';c.className='cd mt-3';(s.closest('.cd')||s.parentNode).after(c)}
 const h='<div class="l">'+T6('Suhu & pasang surut','Temperature & tides')+'</div><div class="s">'+list.join('<br>')+'<br><i>'+T6('Perkiraan model Open-Meteo, bukan tabel pasang surut resmi. Bukan untuk navigasi.','Open-Meteo model estimate, not official tide tables. Not for navigation.')+'</i></div>';if(c.dataset.h!==h)c.innerHTML=c.dataset.h=h}

function run6(){kp6();const b=document.getElementById('nvdis'),m=T6('⚠️ TIDAK UNTUK BERNAVIGASI — hanya perencanaan & perkiraan ETA. Gunakan peta laut resmi & ECDIS.','⚠️ NOT FOR NAVIGATION — planning & ETA estimates only. Use official charts & ECDIS.');if(b&&b.textContent!==m)b.textContent=m;
 const s=document.getElementById('mp');if(s){info6(s);dedup6(s)}}
let q6;new MutationObserver(()=>{clearTimeout(q6);q6=setTimeout(run6,350)}).observe(document.documentElement,{childList:true,subtree:true});
