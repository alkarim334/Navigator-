/* L3.9.2: garis pantai detail bawaan (Natural Earth, lapis-data.js) untuk area yang BELUM diunduh. */
(function(G){let P=null;
const init=()=>P||(P=LXD.land.map(e=>{const d=e[e.length-1],s=LXD.ls;let x=d[0],y=d[1];const X=[x/s],Y=[y/s];for(let i=2;i<d.length;i+=2){x+=d[i];y+=d[i+1];X.push(x/s);Y.push(y/s)}return{X,Y,a:Math.min(...X),b:Math.max(...X),c:Math.min(...Y),d:Math.max(...Y)}}));
/* raster daratan untuk satu kotak: kembalikan water(lon,lat) */
G.daratMask=function(lo0,lo1,la0,la1,W,H){const m=new Uint8Array(W*H);for(const r of init()){if(r.b<lo0||r.a>lo1||r.d<la0||r.c>la1)continue;const n=r.X.length;
 const rows=new Map(),dy=(la1-la0)/H;for(let i=0,k=n-1;i<n;k=i++){const y1=r.Y[i],y2=r.Y[k];if(y1==y2)continue;const lo=Math.min(y1,y2),hi=Math.max(y1,y2);if(hi<la0||lo>la1)continue;
  for(let j=Math.max(0,Math.ceil((lo-la0)/dy-.5));j<H;j++){const la=la0+(j+.5)*dy;if(la>=hi)break;if(la<lo)continue;let x=rows.get(j);if(!x)rows.set(j,x=[]);x.push(r.X[i]+(la-y1)*(r.X[k]-r.X[i])/(y2-y1))}}
 for(const[j,x]of rows){x.sort((a,b)=>a-b);for(let i=0;i+1<x.length;i+=2){const a=Math.max(0,Math.ceil((x[i]-lo0)/(lo1-lo0)*W-.5)),b=Math.min(W,Math.ceil((x[i+1]-lo0)/(lo1-lo0)*W-.5));m.fill(1,j*W+a,j*W+Math.max(a,b))}}}
 return(lo,la)=>{const i=Math.floor((lo-lo0)/(lo1-lo0)*W),j=Math.floor((la-la0)/(la1-la0)*H);return i<0||j<0||i>=W||j>=H||!m[j*W+i]}};
})(typeof window=='undefined'?globalThis:window);
