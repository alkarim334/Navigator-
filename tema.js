/* © 2026 Alkarim Aprillyanto. Seluruh hak dilindungi. */
/* AI NOTES: laut bergerak (WebGL). Pilihan hidup/mati di localStorage 'nv_laut', tidak menyentuh S. */
(()=>{const c=document.createElement('canvas');c.id='laut';document.body.prepend(c);const g=c.getContext('webgl');if(!g)return;
const fs=`precision highp float;uniform vec2 R;uniform float T;
float h(vec2 p){float a=.55,s=0.;for(int i=0;i<5;i++){vec2 d=vec2(cos(float(i)*2.1),sin(float(i)*2.1));float w=1.-abs(sin(dot(p,d)+T*(.8+float(i)*.17)+sin(dot(p,d.yx)*.7)));s+=a*w*w;p*=1.85;a*=.48;}return s;}
float n(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
vec3 sky(vec3 r){vec3 m=normalize(vec3(.18,.2,1.));float d=max(dot(r,m),0.);vec3 c=mix(vec3(.07,.15,.25),vec3(.005,.012,.035),clamp(r.y*2.5,0.,1.));c+=vec3(.8,.87,1.)*(smoothstep(.9994,.9997,d)+pow(d,300.)*.35+pow(d,12.)*.12);vec2 q=floor(r.xy/r.z*260.);c+=step(.997,n(q))*step(.05,r.y)*.6*n(q+1.);return c;}
void main(){vec2 u=(gl_FragCoord.xy-.5*R)/R.y;vec3 r=normalize(vec3(u.x,u.y-.04,1.));vec3 c=sky(r);
if(r.y<0.){float t=-1.4/r.y;vec2 p=r.xz*t*.55+vec2(0.,T*.5);float e=.04+t*.004,f=exp(-t*.025);
vec3 N=normalize(vec3((h(p)-h(p+vec2(e,0.)))/e*.45*f,1.,(h(p)-h(p+vec2(0.,e)))/e*.45*f));
vec3 q=reflect(r,N);q.y=abs(q.y);float F=.04+.96*pow(1.-max(dot(N,-r),0.),5.);
vec3 w=mix(vec3(.002,.018,.03),sky(q),F)+vec3(.7,.8,1.)*pow(max(dot(q,normalize(vec3(.18,.2,1.))),0.),60.)*.5;
c=mix(sky(vec3(r.x,0.,r.z)),w,exp(-t*.012));}
gl_FragColor=vec4(pow(c,vec3(.8)),1.);}`;
let R,T,on=!matchMedia('(prefers-reduced-motion:reduce)').matches,last=0,run=0;
try{const v=localStorage.getItem('nv_laut');if(v)on=v=='1'}catch{}
const init=()=>{const p=g.createProgram();[[g.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}'],[g.FRAGMENT_SHADER,fs]].forEach(([t,s])=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);g.attachShader(p,o)});g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))return;g.useProgram(p);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);R=g.getUniformLocation(p,'R');T=g.getUniformLocation(p,'T')};
const paint=ms=>{const w=innerWidth*.6|0,h=innerHeight*.6|0;if(c.width!=w||c.height!=h){c.width=w;c.height=h;g.viewport(0,0,w,h)}g.uniform2f(R,w,h);g.uniform1f(T,ms/1000);g.drawArrays(g.TRIANGLES,0,3)};
const loop=ms=>{if(!on){run=0;return}if(ms-last>41&&!document.getElementById('mp')){last=ms;paint(ms)}run=requestAnimationFrame(loop)};
const start=()=>{paint(3000);if(on&&!run)run=requestAnimationFrame(loop)};
init();start();addEventListener('resize',()=>paint(last||3000));
c.addEventListener('webglcontextlost',e=>e.preventDefault());c.addEventListener('webglcontextrestored',()=>{init();start()});
const b=document.createElement('button');b.className='bt d sm';b.setAttribute('aria-label','Animasi laut / Sea animation');
const lbl=()=>b.textContent=on?'🌊':'⏸';lbl();b.onclick=()=>{on=!on;try{localStorage.setItem('nv_laut',on?'1':'0')}catch{}lbl();start()};
document.getElementById('lgb')?.before(b)})();
