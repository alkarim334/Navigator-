/* L3.9.1: alur mengikuti air hasil unduhan. Laut terbuka = lurus; selat = ikut tengah alur. Koordinat peta (mx,my). */
(function(G){
function astar(W,H,d,s,t){const g=new Float32Array(W*H).fill(1e9),from=new Int32Array(W*H).fill(-1),done=new Uint8Array(W*H),F=[0],N=[s];g[s]=0;
 const push=(f,n)=>{let i=F.length;while(i){const p=(i-1)>>1;if(F[p]<=f)break;F[i]=F[p];N[i]=N[p];i=p}F[i]=f;N[i]=n};
 const pop=()=>{const top=N[0],f=F.pop(),n=N.pop(),L=F.length;if(L){let i=0;for(;;){let c=2*i+1;if(c>=L)break;if(c+1<L&&F[c+1]<F[c])c++;if(F[c]>=f)break;F[i]=F[c];N[i]=N[c];i=c}F[i]=f;N[i]=n}return top};
 while(F.length){const u=pop();if(u==t){const p=[];for(let k=t;k>=0;k=from[k])p.push([k%W,k/W|0]);return p.reverse()}if(done[u])continue;done[u]=1;const x=u%W,y=u/W|0;
  for(let v=-1;v<=1;v++)for(let w=-1;w<=1;w++){const X=x+w,Y=y+v,n=Y*W+X;if(X<0||Y<0||X>=W||Y>=H||!d[n]||done[n]||(v&&w&&!(d[y*W+X]&&d[Y*W+x])))continue;
   const c=g[u]+(v&&w?1.414:1)*(1+(8-d[n])*.6);if(c<g[n]){g[n]=c;from[n]=u;push(c+Math.hypot(X-t%W,Y-(t/W|0)),n)}}}
 return null}
/* box{x,y,w,h}, cell=ukuran sel, water(x,y), base=titik garis asal di dalam kotak */
G.fitAir=function(box,cell,water,base,simpan={}){
 const W=Math.max(8,Math.ceil(box.w/cell)),H=Math.max(8,Math.ceil(box.h/cell)),d=simpan.d||new Uint8Array(W*H),q=[];
 if(!simpan.d){
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(water(box.x+(x+.5)*cell,box.y+(y+.5)*cell))d[i]=8;else q.push(i)}
 for(let h=0;h<q.length;h++){const i=q[h],x=i%W,v=d[i]+1;if(v>=8)continue;for(const n of[x?i-1:-1,x<W-1?i+1:-1,i-W,i+W])if(n>=0&&n<d.length&&d[n]>v){d[n]=v;q.push(n)}}simpan.d=d}
 const at=(x,y)=>x<0||y<0||x>=W||y>=H?0:d[(y|0)*W+(x|0)],g=p=>[(p[0]-box.x)/cell,(p[1]-box.y)/cell];
 const open=base.every((p,i)=>{if(!i)return true;const a=g(base[i-1]),b=g(p),n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*2)||1;for(let k=0;k<=n;k++)if(at(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n)<6)return false;return true});
 if(open)return null;
 const near=p=>{const[x,y]=g(p).map(Math.floor);for(let r=0;r<80;r++){let best=-1,bd=1e9;for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u+=Math.abs(v)==r?1:2*r||1){if(at(x+u,y+v)&&u*u+v*v<bd){bd=u*u+v*v;best=(y+v)*W+x+u}}if(best>=0)return best}return -1};
 const s=near(base[0]),t=near(base[base.length-1]),P=s>=0&&t>=0&&astar(W,H,d,s,t);if(!P)return false;
 /* tarik garis lurus selama jarak ke darat tidak lebih buruk daripada jalur tengah */
 const ok=(i,j)=>{const a=P[i],b=P[j],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*2)||1;for(let k=0;k<=n;k++){const f=k/n,c=P[Math.round(i+(j-i)*f)],need=Math.max(1,Math.min(6,d[c[1]*W+c[0]])-1);if(at(a[0]+.5+(b[0]-a[0])*f,a[1]+.5+(b[1]-a[1])*f)<need)return false}return true};
 const R=[P[0]];let i=0;while(i<P.length-1){let lo=i+1,step=1;while(lo+step<P.length&&ok(i,lo+step)){lo+=step;step*=2}while(step>1){step>>=1;if(lo+step<P.length&&ok(i,lo+step))lo+=step}R.push(P[lo]);i=lo}
 return R.map(c=>[box.x+(c[0]+.5)*cell,box.y+(c[1]+.5)*cell])};
})(typeof window=='undefined'?globalThis:window);
