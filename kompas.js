/* © 2026 Alkarim Aprillyanto. Seluruh hak dilindungi. */
/* AI NOTES: satu kompas gabungan (menimpa cmp() di index.html). Sensor HP = utara MAGNET; kiblat & haluan = arah sejati. */
(()=>{let live=null,rot=0,asked=0;const t=(i,e)=>LG=='en'?e:i,norm=a=>((a%360)+360)%360;
const turn=()=>{const r=document.getElementById('kpr');if(!r)return;const hd=sv('hd'),bow=hd!==undefined&&hd!==''&&(sv('cmpm')||'bow')=='bow';
const to=live!==null?-live:bow?-hd:0;rot+=((to-rot+540)%360)-180;r.style.transform=`rotate(${rot}deg)`;
const s=document.getElementById('kps');if(s)s.textContent=live===null?t('Kompas diam. Tekan tombol untuk ikut arah HP.','Compass is still. Tap the button to follow your phone.'):t('HP menghadap ','Phone facing ')+Math.round(live)%360+'° '+t('(magnet)','(magnetic)')};
const ev=e=>{let h=e.webkitCompassHeading;if(h==null){if(!e.absolute||e.alpha==null)return;h=360-e.alpha}live=norm(h+(screen.orientation?.angle||0));turn()};
window.kompasHidup=async()=>{try{const D=window.DeviceOrientationEvent;if(D?.requestPermission&&await D.requestPermission()!=='granted')throw 0;
if(!asked){asked=1;addEventListener('deviceorientationabsolute',ev);addEventListener('deviceorientation',ev)}
setTimeout(()=>{const s=document.getElementById('kps');if(s&&live===null)s.textContent=t('HP ini tidak memberi data kompas.','This phone gives no compass data.')},2000)}catch{const s=document.getElementById('kps');if(s)s.textContent=t('Izin sensor ditolak.','Sensor permission denied.')}};
window.cmp=(q,hd)=>{const ok=hd!==undefined&&hd!=='';let k='';for(let a=0;a<360;a+=10)k+=`<line y1="-62" y2="${a%30?-58:-53}" stroke="#cfe9ff" stroke-width="${a%90?1:2}" transform="rotate(${a})"/>`;
['U','T','S','B'].forEach((n,i)=>k+=`<text y="-41" text-anchor="middle" font-size="11" fill="${i?'#a9c1d8':'#ff7180'}" transform="rotate(${i*90})">${LG=='en'?'NESW'[i]:n}</text>`);
setTimeout(turn);return `<svg viewBox="-80 -80 160 160" width="270" style="max-width:100%;margin:auto;display:block" role="img" aria-label="${t('Kompas kiblat dan haluan','Qibla and heading compass')}"><circle r="66" fill="#06111eee" stroke="#ffffff40" stroke-width="2"/><g id="kpr" style="transform:rotate(${rot}deg);transition:transform .25s linear">${k}
<g transform="rotate(${q.th})"><line y2="-46" stroke="#ffb454" stroke-width="4" stroke-linecap="round"/><text y="-68" text-anchor="middle" font-size="12">🕋</text></g>
${ok?`<g transform="rotate(${+hd})"><path d="M0-34L7-10H-7Z" fill="#5fe0b0"/><text y="-68" text-anchor="middle" font-size="9" fill="#5fe0b0">${t('HALUAN','HEADING')}</text></g>`:''}</g><path d="M-5-78H5L0-68Z" fill="#fff"/><circle r="4" fill="#fff"/></svg>
<button class="bt mt-2" onclick="kompasHidup()">🧭 ${t('Aktifkan kompas HP','Turn on phone compass')}</button><div id="kps" class="s mt-2"></div><div class="s">${t('Sensor HP menunjuk utara magnet dan bisa meleset dekat besi kapal. Bukan untuk navigasi.','The phone sensor shows magnetic north and can be wrong near ship steel. Not for navigation.')}</div>`}})();
