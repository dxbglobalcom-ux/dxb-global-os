import * as THREE from 'three';
import { CSS3DRenderer, CSS3DObject } from 'three/examples/jsm/renderers/CSS3DRenderer.js';
import { JOBS, IC, AREAS } from './data.js';
import room from './room.jpg'; import city from './city.jpg'; import mask from './mask.png';
const $=(s,r=document)=>r.querySelector(s), esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mix=(a,b,t)=>a+(b-a)*t;
const E={out:x=>1-Math.pow(1-x,4), io:x=>x<.5?8*x**4:1-8*(1-x)**4, back:x=>1+2.0*Math.pow(x-1,3)+1.0*Math.pow(x-1,2), lin:x=>x};
let T=0, anims=[]; const anim=(dur,delay,ease,fn,end)=>{const a={t0:T+delay,dur,ease,fn,end};anims.push(a);return a};
const fract=x=>x-Math.floor(x), hash=n=>fract(Math.sin(n*127.1+311.7)*43758.5453);

/* ---------- renderers ---------- */
const gl=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'}); gl.outputColorSpace=THREE.LinearSRGBColorSpace; gl.autoClear=false; $('#gl').append(gl.domElement);
const css=new CSS3DRenderer(); $('#css').append(css.domElement);
const cam=new THREE.PerspectiveCamera(28,1,10,20000), scene=new THREE.Scene(), root=new THREE.Group(); scene.add(root);
const ortho=new THREE.OrthographicCamera(-1,1,1,-1,0,1), quad=new THREE.PlaneGeometry(2,2);
const load=u=>new Promise(r=>new THREE.TextureLoader().load(u,t=>{t.colorSpace=THREE.NoColorSpace;t.generateMipmaps=false;t.minFilter=t.magFilter=THREE.LinearFilter;r(t)}));
const [tRoom,tCity,tMask]=await Promise.all([room,city,mask].map(load));
const V='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const U={room:{value:tRoom},city:{value:tCity},mask:{value:tMask},t:{value:0},par:{value:new THREE.Vector2()},cov:{value:new THREE.Vector2(1,1)},zoom:{value:1},lights:{value:0},fade:{value:0},px:{value:1},flash:{value:new THREE.Vector4()}};
const COMMON=`precision highp float;varying vec2 v;uniform sampler2D room,city,mask;uniform float t,zoom,lights,fade;uniform vec4 flash;uniform vec2 par,cov;
float sq(float x){return x*x;}
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
vec2 base(vec2 q,float z){return (q-.5)*cov/z+.5;}`;
const cityM=new THREE.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,vertexShader:V,fragmentShader:COMMON+`
void main(){vec2 u=base(v,mix(1.,zoom,.35))+par*.004;vec3 c=texture2D(city,u).rgb;float y=1.-u.y;vec3 k=(c*2.+texture2D(city,u+vec2(.0011,0.)).rgb+texture2D(city,u-vec2(.0011,0.)).rgb+texture2D(city,u+vec2(0.,.0033)).rgb+texture2D(city,u-vec2(0.,.0033)).rgb)/6.;
 float warm=smoothstep(.42,.85,k.r)*smoothstep(.05,.32,k.r-k.b)*smoothstep(.52,.56,y)*(1.-smoothstep(.70,.74,y));
 float tower=smoothstep(.10,.20,y)*smoothstep(.36,.29,u.x)+smoothstep(.88,.90,u.x)*smoothstep(.30,.34,y);warm=max(warm,smoothstep(.45,.85,k.r)*clamp(tower,0.,1.)*smoothstep(.04,.26,k.r-k.b));
 vec2 cell=u*vec2(420.,140.);float r=clamp(n(cell*.22)*.75+n(cell)*.35,0.,1.),r2=n(cell*1.9+9.7);
 float on=smoothstep(r*2.4,r*2.4+.25,lights);
 float tw=1.+.28*sin(t*1.9+u.x*760.+3.*sin(u.y*410.+t*.3))*sin(t*1.1+u.y*530.);
 vec3 dark=c*vec3(.34,.44,.62);c=mix(dark,c,max(on,1.-warm*1.4)*mix(.45,1.,smoothstep(0.,2.,lights)));
 c+=c*warm*on*(tw-.72)*.8;
 float hz=exp(-sq((y-.505)/.055));c+=vec3(.30,.12,.03)*hz*(.22+.16*sin(t*.23))*smoothstep(.4,2.6,lights);
 float band=smoothstep(.545,.66,y);float a=0.,b=0.;if(band>.001){vec2 f=u*vec2(7.,15.);a=fbm(f+vec2(t*.07,sin(t*.05)*.2));b=fbm(f*1.7+vec2(-t*.10,3.));}
 float fog=smoothstep(.40,.86,a*.62+b*.5)*band;c=mix(c,mix(vec3(.23,.32,.41),vec3(.50,.47,.48),b),fog*.62);
 vec3 fc=vec3(.27,.34,.42)*mix(.5,1.,smoothstep(0.,2.,lights));c=mix(c,fc,max(smoothstep(.695,.726,y),max((1.-smoothstep(.128,.146,u.x))*smoothstep(.50,.62,y)*.9,(1.-smoothstep(.143,.168,u.x))*smoothstep(.650,.668,y))));vec2 sp=u*vec2(520.,174.);vec2 ic=floor(sp);float s=step(.988,h(ic+3.1))*smoothstep(.34,.0,length(fract(sp)-.5))*smoothstep(.40,.05,y);
 c+=vec3(.75,.85,1.)*s*(.35+.35*sin(t*(1.+h(ic)*2.)+h(ic+1.)*30.));
 c+=flash.rgb*exp(-sq((u.x-flash.w)*3.2))*(.10+.30*band);gl_FragColor=vec4(c*fade,1.);}`});
const roomM=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthTest:false,depthWrite:false,vertexShader:V,fragmentShader:COMMON+`
void main(){vec2 b=base(v,zoom);float d=texture2D(mask,b).g;d=texture2D(mask,b+par*(.004+.026*d)).g;vec2 u=b+par*(.004+.026*d);float y=1.-u.y;
 float leaf=smoothstep(.176,.13,u.x)*smoothstep(.46,.36,y);u+=leaf*vec2(sin(t*.9+u.y*26.+n(u*22.)*4.),cos(t*.7+u.x*31.))*vec2(.0009,.0011)*(1.-y);
 float fl=smoothstep(.745,.80,y);u.x+=fl*(n(vec2(u.x*60.,y*120.-t*.5))-.5)*.0022;
 float m=texture2D(mask,u).r;vec3 c=texture2D(room,u).rgb;
 float g=smoothstep(.35,.85,c.r)*smoothstep(.08,.3,c.r-c.b);float line=pow(.5+.5*sin(u.x*9.-t*.9),6.);
 c*=mix(.30,1.,smoothstep(.2,2.2,lights));c+=c*g*(line*.75+.12*sin(t*.5))*smoothstep(1.,3.,lights);
 c+=flash.rgb*(c*1.6+.02)*exp(-sq((u.x-flash.w)*3.))*(.35+fl*1.3);c*=1.-.35*pow(length((v-.5)*vec2(1.,.9))*1.25,3.);c+=(h(v*913.+fract(t))-.5)*.012;
 gl_FragColor=vec4(c*fade,m);}`});
const bg=new THREE.Scene(); const add=(m,o)=>{const q=new THREE.Mesh(quad,m);q.renderOrder=o;q.frustumCulled=false;bg.add(q);return q}; add(cityM,0); add(roomM,9);

/* ---------- lights that travel: cars, beacons, the drone show ---------- */
const PM=(()=>new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{fade:U.fade,px:U.px},
 vertexShader:'attribute vec4 c;attribute float s;varying vec4 k;uniform float px;void main(){k=c;gl_Position=vec4(position.xy,0.,1.);gl_PointSize=s*px;}',
 fragmentShader:'varying vec4 k;uniform float fade;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,0.,d);a=a*a*a*.55+smoothstep(.34,.12,d);gl_FragColor=vec4(k.rgb*k.a*a*fade,1.);}'}))();
function cloud(N,order){const g=new THREE.BufferGeometry(),p=new Float32Array(N*3),c=new Float32Array(N*4),s=new Float32Array(N);g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('c',new THREE.BufferAttribute(c,4));g.setAttribute('s',new THREE.BufferAttribute(s,1));const m=new THREE.Points(g,PM);m.frustumCulled=false;m.renderOrder=order;bg.add(m);return{N,p,c,s,up(){for(const k in g.attributes)g.attributes[k].needsUpdate=true}}}
const IW=2172,IH=724;
const toClip=(x,y,k=.004,z=.35)=>{const zz=mix(1,U.zoom.value,z);const ux=x/IW-U.par.value.x*k, uy=1-y/IH-U.par.value.y*k;return[((ux-.5)*zz/U.cov.value.x)*2,((uy-.5)*zz/U.cov.value.y)*2]};
const ROADS=[[[300,476],[318,487],[352,497],[400,509],[452,523]],[[640,470],[690,455],[730,438],[752,424]],[[752,440],[820,430],[890,426],[930,421]],[[1050,405],[1120,412],[1180,424],[1250,428],[1320,410]],[[1440,405],[1500,418],[1570,421]]].map(p=>{const L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return{p,L}});
const cars=cloud(170,2);
function drawCars(){for(let i=0;i<cars.N;i++){const R=ROADS[i%ROADS.length],dir=hash(i)>.5?1:-1,len=R.L.at(-1),sp=(7+hash(i+3)*9)/len;let q=fract(hash(i+7)+T*sp*dir);const w=q*len;let j=1;while(j<R.L.length-1&&R.L[j]<w)j++;const f=(w-R.L[j-1])/(R.L[j]-R.L[j-1]),a=R.p[j-1],b=R.p[j];
  const [x,y]=toClip(mix(a[0],b[0],f),mix(a[1],b[1],f)+(dir>0?1.3:-1.3));cars.p.set([x,y,0],i*3);const e=Math.min(1,q*9,(1-q)*9)*clamp(U.lights.value-1.4);cars.c.set(dir>0?[1,.86,.62,e*.95]:[1,.26,.12,e*.9],i*4);cars.s[i]=6.5}cars.up()}
const bea=cloud(9,3), BE=[[513,66,1],[588,300,0],[695,308,0],[437,306,0],[1953,246,1],[342,332,0],[728,344,0]];
function drawBeacons(){BE.forEach(([x,y,k],i)=>{const [a,b]=toClip(x,y);bea.p.set([a,b,0],i*3);const p=fract(T*(k?.45:.36)+i*.37);bea.c.set([1,.18,.12,(p<.5?Math.sin(p*2*Math.PI)**2:0)*clamp(U.lights.value-1)],i*4);bea.s[i]=k?17:9});
 [[.021,1.2,130,.6],[-.015,.3,205,.1]].forEach(([v,o,y,ph],i)=>{const q=fract(o+T*v);const [a,b]=toClip(300+q*1750,y+Math.sin(q*5+o)*14);const j=7+i;bea.p.set([a,b,0],j*3);const bl=fract(T*.9+ph)<.12?1:.28;bea.c.set(bl>.5?[1,1,1,1]:[1,.7,.5,.4],j*4);bea.s[j]=bl>.5?13:6});bea.up()}
const DN=1100, dr=cloud(DN,4);
function textPts(txt,size,cy,font='N'){const c=document.createElement('canvas');c.width=1100;c.height=220;const x=c.getContext('2d');x.font=`500 ${size}px ${font}`;x.textAlign='center';x.textBaseline='middle';x.letterSpacing='6px';x.fillStyle='#fff';x.fillText(txt,550,110);const d=x.getImageData(0,0,1100,220).data,P=[];const st=2;for(let yy=0;yy<220;yy+=st)for(let xx=0;xx<1100;xx+=st)if(d[(yy*1100+xx)*4+3]>120)P.push([xx,yy]);
  const o=[];for(let i=0;i<DN;i++){const q=P[Math.floor((i+hash(i)*.9)/DN*P.length)%P.length];o.push([1086+(q[0]-550)*.92,cy+(q[1]-110)*.92])}return o}
await document.fonts.load('400 40px N');await document.fonts.load('500 20px S');
const shapes=[textPts('DxB Global',118,80,'S'),(()=>{const o=[];for(let i=0;i<DN;i++){const r=i/DN,a=r*Math.PI*2*3,l=Math.floor(r*3);o.push([1086+Math.cos(a)*(150+l*150),78+Math.sin(a)*(14+l*15)])}return o})(),textPts('Günaydın',118,80,'S')];
const cloudAt=i=>[1086+(hash(i*1.7)-.5)*1500,30+hash(i*2.3)*190];const GRND=i=>[1000+hash(i*3.1)*420,430+hash(i)*20];
function drawDrones(){const t0=T-droneT;for(let i=0;i<DN;i++){let P,al=1;if(t0<0){dr.c[i*4+3]=0;dr.s[i]=0;continue}
  const cyc=11,k=Math.floor(t0/cyc),q=t0-k*cyc,d=hash(i*5.1)*1.5,e=E.io(clamp((q-d)/2.6));const A=k===0?GRND(i):shapes[(k-1)%3][i],B=shapes[k%3][i];const arc=Math.sin(e*Math.PI);const C=cloudAt(i);
  let x=mix(A[0],B[0],e)+(C[0]-1086)*.16*arc,y=mix(A[1],B[1],e)+(C[1]-110)*.35*arc;x+=Math.sin(T*.8+i)*.7;y+=Math.cos(T*.9+i*1.3)*.7+Math.sin(T*.35+x*.006)*3;al=clamp(t0*1.2-d*.4);
  const [a,b]=toClip(x,y,.010);dr.p.set([a,b,0],i*3);const w=.5+.5*Math.sin(T*1.1-x*.012),c=k%3===1?[mix(.35,1,w),mix(.85,.75,w),mix(1,.45,w)]:[1,mix(.72,.94,w),mix(.40,.80,w)];const sp=.8+.35*Math.sin(T*3+i*2.1);dr.c.set([...c,al*sp],i*4);dr.s[i]=mix(11,16,hash(i))}dr.up()}
let droneT=1e9;
const FN=2600,fw=cloud(FN,3.5),shells=[];let fwi=0;const PAL=[[1,.74,.32],[.45,.86,1],[1,.42,.36],[1,.92,.78],[.55,1,.78]];
function shell(x,y,delay,size=1){const k=fwi++;if(calm)return;shells.push({t0:T+delay,x,y,x0:x+(hash(k)-.5)*70,c:PAL[k%5],c2:PAL[(k+2)%5],size:size*(.8+hash(k+4)*.5),k})}
function show_(n=9,span=4.2,delay=0){const X=[330,470,250,1720,1850,1780,600,1660,420,1900,700,1540];for(let i=0;i<n;i++)shell(X[i%12]+(hash(i+fwi)-.5)*60,95+hash(i*3+fwi)*150,delay+i*span/n,1)}
function drawFire(){let j=0;const F=U.flash.value;F.x*=.93;F.y*=.93;F.z*=.93;for(let q=shells.length-1;q>=0;q--){const s=shells[q],t=T-s.t0;if(t>4.2){shells.splice(q,1);continue}if(t<0)continue;
  if(t<1.05){const e=1-(1-t/1.05)**2;for(let i=0;i<16&&j<FN;i++,j++){const f=Math.max(0,e-i*.013);const [a,b]=toClip(mix(s.x0,s.x,f)+Math.sin(f*20+s.k)*1.5,mix(455,s.y,f),.006);fw.p.set([a,b,0],j*3);fw.c.set([1,.8,.5,(1-i/16)*.8],j*4);fw.s[j]=8-i*.35}}
  else{const u=t-1.05;if(!s.on){s.on=1;F.set(s.c[0]*.9,s.c[1]*.9,s.c[2]*.9,s.x/IW)}const N=300,dr_=(1-Math.exp(-u*2.3))/2.3;for(let i=0;i<N&&j<FN;i++,j++){const z=1-2*(i+.5)/N,ph=i*2.39996,rr=Math.sqrt(1-z*z),v=(190+hash(i+s.k)*38)*s.size*(i%3?1:.55),x=s.x+Math.cos(ph)*rr*v*dr_,y=s.y+z*v*dr_+17*u*u;const [a,b]=toClip(x,y,.006);fw.p.set([a,b,0],j*3);const l=Math.pow(clamp(1-u/3),1.5),fl=u>1.1?.45+.85*hash(i+Math.floor(T*22)):1.1,c=i%3?s.c:s.c2,h=clamp(1-u*4);fw.c.set([mix(c[0],1,h),mix(c[1],1,h),mix(c[2],1,h),l*fl],j*4);fw.s[j]=mix(13,6,clamp(u/2.4))}}}
 const st=T%17,q=st-9;if(q>0&&q<.9)for(let i=0;i<46&&j<FN;i++,j++){const e=q/.9-i*.0075,n=Math.floor(T/17);const [a,b]=toClip(700+hash(n)*700+e*430,18+hash(n+5)*40+e*95);fw.p.set([a,b,0],j*3);fw.c.set([.85,.93,1,e<0?0:(1-i/46)**2*Math.sin(clamp(q/.9)*Math.PI)],j*4);fw.s[j]=i?7:15}
 for(let i=j;i<FN;i++){fw.c[i*4+3]=0;fw.s[i]=0}fw.up()}

/* ---------- frosted glass ---------- */
let rtA,rtB,rtC;const blurM=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{s:{value:null},d:{value:new THREE.Vector2()}},vertexShader:V,fragmentShader:'precision highp float;varying vec2 v;uniform sampler2D s;uniform vec2 d;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-9;i<=9;i++){float f=float(i),g=exp(-f*f/34.);c+=texture2D(s,v+d*f).rgb*g;w+=g;}gl_FragColor=vec4(c/w,1.);}'});
const copyM=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{s:{value:null}},vertexShader:V,fragmentShader:'varying vec2 v;uniform sampler2D s;void main(){gl_FragColor=vec4(texture2D(s,v).rgb,1.);}'});
const fsq=new THREE.Mesh(quad,copyM),fsS=new THREE.Scene();fsq.frustumCulled=false;fsS.add(fsq);const pass=(m,to)=>{fsq.material=m;gl.setRenderTarget(to);gl.render(fsS,ortho)};
const G={blur:{value:null},sharp:{value:null},res:{value:new THREE.Vector2()},t:U.t,mouse:{value:new THREE.Vector2(.5,.5)}};
function glass(w,h,rad,tint,a){const m=new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{...G,size:{value:new THREE.Vector2(w,h)},rad:{value:rad},tint:{value:new THREE.Vector3(...tint)},ta:{value:a},al:{value:0},hot:{value:0},sw:{value:-1},pad:{value:60}},
 vertexShader:'uniform vec2 size;uniform float pad;varying vec2 p;void main(){p=position.xy*(size+pad*2.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,0.,1.);}',
 fragmentShader:`precision highp float;varying vec2 p;uniform vec2 size,res,mouse;uniform sampler2D blur,sharp;uniform float rad,t,ta,al,hot,sw,pad;uniform vec3 tint;
 float box(vec2 q,vec2 b,float r){vec2 d=abs(q)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
 void main(){vec2 b=size*.5;float d=box(p,b,rad);float aa=fwidth(d);float ins=smoothstep(aa*.5,-aa*.5,d);
 vec2 e=vec2(1.5,0.);vec2 nn=normalize(vec2(box(p+e.xy,b,rad)-box(p-e.xy,b,rad),box(p+e.yx,b,rad)-box(p-e.yx,b,rad))+1e-5);
 float bw=min(size.y*.12,30.);float x=clamp(1.+d/bw,0.,1.);float ed=x*x*x;float asp=res.y/res.x;vec2 s=gl_FragCoord.xy/res;vec2 dir=nn*vec2(asp,1.);
 vec2 o=dir*ed*.062;float ca=.10*ed;
 vec3 bl=texture2D(blur,s-dir*ed*.03).rgb;vec3 sp=vec3(texture2D(sharp,s-o*(1.+ca*2.)).r,texture2D(sharp,s-o).g,texture2D(sharp,s-o*(1.-ca*2.)).b);
 vec3 c=mix(bl,sp,smoothstep(.0,.9,x)*.85);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.30);
 vec2 q=p/size+.5;float core=1.-smoothstep(.0,.8,x);c*=mix(.98,.86,core);c=mix(c,tint,mix(ta*.35,ta*mix(.80,1.,1.-q.y),core));
 c+=vec3(.92,.97,1.)*.11*(1.-smoothstep(.0,.75,distance(q*vec2(1.,.8),vec2(0.,.8))));
 float gl1=smoothstep(.0,.012,q.x*.8+q.y*.5-.62)*(1.-smoothstep(.13,.142,q.x*.8+q.y*.5-.62));float gl2=smoothstep(.0,.008,q.x*.8+q.y*.5-.80)*(1.-smoothstep(.030,.038,q.x*.8+q.y*.5-.80));c+=vec3(1.)*(gl1*.028+gl2*.035)*smoothstep(.1,1.,q.y);
 float sx=(q.x+q.y*.35);c+=vec3(1.,.93,.82)*.24*exp(-(sx-sw)*(sx-sw)/.0081);
 vec2 ms=normalize(mouse-s+1e-4);float up=max(dot(nn,normalize(vec2(-.45,1.))),0.),dn=max(dot(nn,normalize(vec2(.45,-1.))),0.),mo=max(dot(nn,ms),0.);
 float rim=smoothstep(-2.6,-.5,d),inr=smoothstep(-bw*.42-3.,-bw*.42,d)*(1.-smoothstep(-bw*.42,-bw*.42+9.,d));
 c+=vec3(1.,.98,.95)*rim*(.34+.75*up*up+.40*dn*dn+.8*mo*mo*mo*mo);c+=vec3(1.)*inr*(.02+.07*up*up*up+.04*dn*dn);
 c+=vec3(1.,.97,.92)*ed*(.13*up*up*up+.07*dn*dn*dn);c+=vec3(1.,.85,.6)*ed*mo*mo*.22;c+=vec3(1.,.9,.7)*hot*.06;
 float sh=smoothstep(pad,-20.,box(p+vec2(0.,18.),b,rad))*.42*(1.-ins);
 gl_FragColor=vec4(mix(vec3(0.),c,ins),mix(sh*sh*1.6,1.,ins)*al);}`});const g=new THREE.Mesh(new THREE.PlaneGeometry(1,1),m);g.frustumCulled=false;return g}
const all=[];let tops=0;const rect=P=>{const w=P.w*P.sc/2,h=P.h*P.sc/2,c=P.x+P.dx+P.g.position.x*P.sc,y=P.y+P.dy;return[c-w,c+w,y-h,y+h]};function over(P){if(P===pD||mode!=='gun'||!P.top)return false;const a=rect(P);return[pL,pM,pA,pB].some(Q=>{if(Q===P||(Q.top||0)>P.top)return false;const b=rect(Q);return Math.min(a[1],b[1])-Math.max(a[0],b[0])>14&&Math.min(a[3],b[3])-Math.max(a[2],b[2])>14})}
function panel(cls,html,w,h,rad,hinge,ry,pos,tint,a){const grp=new THREE.Group(),el=document.createElement('div');el.className='pn '+cls;el.style.width=w+'px';el.style.height=h+'px';el.innerHTML=html;const o=new CSS3DObject(el),g=glass(w,h,rad,tint,a);g.position.x=o.position.x=hinge*w/2;grp.add(g,o);root.add(grp);
 const P={grp,el,g,o,w,h,home:{x:pos[0],y:pos[1],z:0,ry},x:pos[0],y:pos[1],z:0,ry,rx:0,dx:0,dy:0,sc:1,al:0,lift:0};all.push(P);return P}

/* ---------- content ---------- */
const NOW=new Date(2026,11,22),age=n=>n===0?'bugün':n===1?'dün':n+' gün önce',ic=a=>`<svg viewBox="0 0 24 24">${IC[a]}</svg>`;
let done=[],area=null,sel='omer-sastim-income',mode='gun';const TODAY=['omer-sastim-income','sellbird-finding-clients','links-december-7'];
const open=()=>JOBS.filter(j=>!done.includes(j.id)),by=id=>JOBS.find(j=>j.id===id);
const pL=panel('L',`<h2>Günaydın</h2><p class=dt>Muhittin Bey, 22 Aralık Salı</p><nav></nav><div class=tot><b class=num data-n=tot>0</b><span>yarım kalan iş</span></div>`,350,770,34,-1,.47,[-796,0],[.03,.08,.125],.40);
const pM=panel('M','<div class=l></div><div class=r></div>',1236,770,34,0,0,[-164,0],[.03,.08,.125],.40);
const pA=panel('A',`<h2>Bu sabah</h2><div class=q><button data-g=soz><b class=num data-n=soz>0</b><span>sözünüzü<br>bekliyor</span></button><button data-g=bak><b class=num data-n=bak>0</b><span>bakmanız<br>için hazır</span></button><button data-g=biz><b class=num data-n=biz>0</b><span>bizim<br>elimizde</span></button></div>`,600,352,34,1,-.436,[500,209],[.03,.38,.52],.40);
const pB=panel('B','<h2>Unutulmasın</h2><div class=bars></div><p class=cap></p>',600,396,34,1,-.436,[500,-187],[.03,.07,.11],.38);
const pD=panel('D','<button data-m=gun class=on>Bugün</button><button data-m=hepsi>Bütün işler</button><button data-m=manzara>Manzara</button><button data-m=acilis>Açılışı yeniden izle</button>',690,62,31,0,0,[0,-438],[.03,.07,.11],.36);
const groups={soz:j=>j.g==='soz',bak:j=>j.g==='bak',biz:j=>j.g==='biz'};const gName={soz:'Sözünüzü bekliyor',bak:'Bakmanız için hazır',biz:'Bizim elimizde'};
function listFor(){if(groups[area])return open().filter(groups[area]);if(area)return open().filter(j=>j.a===area);const f=TODAY.map(by).filter(j=>!done.includes(j.id));return [...f,...open().filter(j=>j.g==='soz'&&!TODAY.includes(j.id)).sort((a,b)=>a.d-b.d)]}
function nav(){$('nav',pL.el).innerHTML=`<button data-a="" class="${area?'':'on'}"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600l1.400 1.400M17 17l1.400 1.400M18.400 5.600L17 7M7 17l-1.400 1.400"/></svg><span>Bugün</span><b>${TODAY.filter(i=>!done.includes(i)).length}</b></button>`+AREAS.map(([a,n])=>`<button data-a=${a} class="${area===a?'on':''}">${ic(a)}<span>${n}</span><b>${open().filter(j=>j.a===a).length}</b></button>`).join('')}
function side(){const L=listFor().filter(j=>j.id!==sel);$('.r',pM.el).innerHTML=`<h2>${area?(gName[area]||AREAS.find(x=>x[0]===area)[1]):'Sonra'}</h2><div class=ls>${L.map((j,i)=>`<button class=jb data-j=${j.id} style="--i:${i}"><i>${ic(j.a)}</i><span><b>${esc(j.n)}</b><em>${esc(j.x)}</em></span><u>${age(j.d)}</u></button>`).join('')||'<p class=no>Burada başka iş kalmadı.</p>'}</div>`}
function main(){const j=by(sel),k=TODAY.indexOf(sel),l=$('.l',pM.el);l.innerHTML=`<small class=o>${k>=0?`Bugünün ${['birinci','ikinci','üçüncü'][k]} işi`:`${AREAS.find(x=>x[0]===j.a)[1]}, son konuşma ${age(j.d)}`}</small><h1>${esc(j.n)}</h1><div class=tx><p class=ld>${esc(j.left)}</p><div class=nx><small>Ne yapılacak</small><p>${esc(j.next)}</p></div></div><div class=bt><button class=go data-act=konus>Bu işi konuşalım</button><button data-act=bitti>Bitti</button></div>`;
 l.style.setProperty('--k',1);let k2=1;while(l.scrollHeight>l.clientHeight+1&&k2>.66){k2-=.04;l.style.setProperty('--k',k2)}}
const oldest=()=>[...open()].sort((a,b)=>b.d-a.d).slice(0,7);
function bars(p=1){const o=oldest(),mx=o[0].d;$('.bars',pB.el).innerHTML=o.map((j,i)=>`<button data-j=${j.id} data-c="${esc(j.n)}: ${j.d} gündür bekliyor"><u style="height:${Math.max(16,186*j.d/mx)}px;--i:${i}"></u><span>${j.d} gün</span></button>`).join('');$('.cap',pB.el).textContent=`En eskisi: ${o[0].n}, ${o[0].d} gündür bekliyor`}
const shown={tot:0,soz:0,bak:0,biz:0};function counts(d=1.3,delay=0){const to={tot:open().length,...Object.fromEntries(Object.keys(groups).map(g=>[g,open().filter(groups[g]).length]))};for(const k in to){const a=shown[k];anim(d,delay,E.out,x=>{shown[k]=Math.round(mix(a,to[k],x));document.querySelectorAll(`[data-n=${k}]`).forEach(e=>e.textContent=shown[k])})}}
nav();main();side();bars();

/* ---------- the wall of all jobs ---------- */
const wall=JOBS.map((j,i)=>{const P=panel('W',`<div><i>${ic(j.a)}</i><u>${age(j.d)}</u></div><b>${esc(j.n)}</b><em>${esc(j.x)}</em>`,272,158,24,0,0,[0,0],j.g==='soz'?[.42,.26,.06]:j.g==='bak'?[.05,.32,.42]:[.03,.07,.11],.40);P.el.dataset.j=j.id;P.i=i;P.k=0;P.grp.visible=false;P.o.visible=false;return P});
function wallPos(n,N){const C=8,r=Math.floor(n/C),inRow=Math.min(C,N-r*C),c=n%C-(inRow-1)/2,R=1650,th=c*.176;return{x:Math.sin(th)*R,z:(1-Math.cos(th))*R-60,ry:-th,y:285-r*177}}
function setMode(m){if(m==='acilis')return intro();if(m===mode)return;const from=mode;mode=m;pD.el.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.m===m));
 [pL,pM,pA,pB].forEach((P,i)=>{const a=P.al,z=P.z,to=m==='gun'?1:0;P.el.style.pointerEvents=to?'':'none';anim(to?1.1:.7,to?.18+i*.07:i*.03,to?E.out:E.io,x=>{P.al=mix(a,to,x);P.z=mix(z,to?0:m==='manzara'?-900:-700,x)})});
 const L=open().slice().sort((a,b)=>({soz:0,bak:1,biz:2,sira:3}[a.g]-{soz:0,bak:1,biz:2,sira:3}[b.g])||a.d-b.d);
 wall.forEach(P=>{const n=L.findIndex(j=>j.id===JOBS[P.i].id),on=m==='hepsi'&&n>=0,k=P.k;if(on){P.grp.visible=P.o.visible=true;P.t=wallPos(n,L.length)}if(!on&&k===0)return;P.el.style.pointerEvents=on?'':'none';
  anim(on?1.15:.55,on?.12+n*.028:Math.max(0,n)*.008,on?E.back:E.io,x=>{P.k=mix(k,on?1:0,x);const t=P.t;P.x=mix(-164,t.x,P.k);P.y=mix(0,t.y,P.k)+Math.sin(clamp(P.k)*Math.PI)*60;P.z=mix(-900,t.z,P.k)+Math.sin(clamp(P.k)*Math.PI)*420;P.ry=mix(2.4,t.ry,P.k);P.al=clamp(P.k*1.6)},()=>{if(!on)P.grp.visible=P.o.visible=false})});
 if(m==='manzara'){const z=zoomK;anim(2.2,0,E.io,x=>zoomK=mix(z,1.045,x))}else if(from==='manzara'){const z=zoomK;anim(1.4,0,E.io,x=>zoomK=mix(z,1.07,x))}}

/* ---------- opening a job, finishing a job ---------- */
let busy=false;function flip(fn,dir=1){if(busy)return;busy=true;anim(.36,0,x=>x*x*x,x=>{pM.ry=-dir*x*Math.PI/2;pM.z=x*230},()=>{fn();sweep(pM);anim(.85,0,E.out,x=>{pM.ry=dir*(1-x)*Math.PI/2;pM.z=(1-x)*230},()=>{busy=false;pM.ry=pM.z=0})})}
function show(id){if(mode!=='gun')setMode('gun');if(id===sel)return;flip(()=>{sel=id;main();side()})}
function sweep(P,d=0){anim(1.3,d,E.io,x=>P.g.material.uniforms.sw.value=mix(-.3,1.75,x),()=>P.g.material.uniforms.sw.value=-1)}
let tt;function toast(h,ms=5200){const e=$('#toast');e.innerHTML=h;e.className='in';clearTimeout(tt);tt=setTimeout(()=>e.className='',ms)}
const PX={value:1};const spN=520,sG=new THREE.BufferGeometry(),sP=new Float32Array(spN*3),sC=new Float32Array(spN*4),sS=new Float32Array(spN);sG.setAttribute('position',new THREE.BufferAttribute(sP,3));sG.setAttribute('c',new THREE.BufferAttribute(sC,4));sG.setAttribute('s',new THREE.BufferAttribute(sS,1));
const spark=new THREE.Points(sG,new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{fade:{value:1},px:PX},vertexShader:'attribute vec4 c;attribute float s;varying vec4 k;uniform float px;void main(){k=c;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=s*px;}',fragmentShader:PM.fragmentShader}));spark.frustumCulled=false;spark.renderOrder=99;spark.visible=false;root.add(spark);
function burst(){spark.visible=true;anim(2.2,0,E.lin,x=>{const t=x*2.2;for(let i=0;i<spN;i++){const a=hash(i)*6.283,u=hash(i+.5)*2-1,v=(260+hash(i+9)*900),k=(1-Math.exp(-t*2.2))/2.2,ox=(hash(i+4)-.5)*1150-164,oy=(hash(i+6)-.5)*700;sP.set([ox+Math.cos(a)*v*k*.9,oy+Math.sin(a)*v*k*.6-170*t*t*.5+60*t,u*v*k+60],i*3);const w=hash(i+2);sC.set([1,mix(.62,.95,w),mix(.22,.72,w),Math.pow(1-x,1.6)*clamp(t*8)],i*4);sS[i]=mix(4,15,Math.pow(hash(i+8),3))}for(const k in sG.attributes)sG.attributes[k].needsUpdate=true},()=>spark.visible=false)}
function finish(){if(busy)return;const id=sel;done.push(id);burst();show_(10,3.6,.15);const n=listFor().find(j=>j.id!==id)||open()[0];flip(()=>{sel=n.id;main();side();nav();bars()},-1);counts(.9,.3);toast(`<b>${esc(by(id).n)}</b> bitti, tik kondu. <button data-act=geri>Geri al</button>`,8000)}
function undo(){const id=done.pop();if(!id)return;flip(()=>{sel=id;main();side();nav();bars()});counts(.9,.2);$('#toast').className=''}

/* ---------- opening ---------- */
let zoomK=1.07;const START=calm?0:1;
function intro(){anims=[];busy=false;done=[];sel='omer-sastim-income';area=null;mode='gun';nav();main();side();bars();spark.visible=false;pD.el.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.m==='gun'));wall.forEach(P=>{P.k=P.al=0;P.grp.visible=P.o.visible=false});for(const k in shown)shown[k]=0;document.querySelectorAll('[data-n]').forEach(e=>e.textContent='0');[pL,pM,pA,pB,pD].forEach(P=>{P.el.style.pointerEvents='';Object.assign(P,{top:0,dx:0,dy:0,sc:1,al:0,x:P.home.x,y:P.home.y,z:0,ry:P.home.ry})});
 droneT=T+(calm?0:5.2);if(calm){U.fade.value=1;U.lights.value=4;[pL,pM,pA,pB,pD].forEach(P=>P.al=1);counts(.01);return}
 shells.length=0;show_(12,4.6,3.4);U.fade.value=0;U.lights.value=0;pB.el.classList.remove('up');anim(1.6,.05,E.out,x=>U.fade.value=x);anim(4.2,.5,E.lin,x=>U.lights.value=x*4);anim(4.6,0,E.out,x=>zoomK=mix(1.42,1.07,x));
 [[pM,2.0,0,-.5],[pL,2.3,-1500,1.9],[pA,2.45,1500,-1.9],[pB,2.6,1500,-1.9],[pD,2.95,0,0]].forEach(([P,d,fx,r])=>{const h=P.home;anim(1.7,d,E.out,x=>{P.al=clamp(x*1.5);P.z=(1-x)*(P===pM?-2600:P===pD?0:900);P.x=h.x+(1-x)*fx;P.y=h.y+(P===pD?(1-x)*-160:0);P.ry=h.ry+(1-x)*r});sweep(P,d+1.1)});counts(1.6,3.1);anim(.01,3.2,E.lin,()=>{},()=>pB.el.classList.add('up'))}

/* ---------- hand and mouse ---------- */
let Q=1;let mx=0,my=0,sx=0,sy=0,drag=null,S=1;addEventListener('pointermove',e=>{mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1;G.mouse.value.set(e.clientX/innerWidth,1-e.clientY/innerHeight);if(drag){drag.m=drag.m||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5;if(drag.m){drag.P.dx=drag.ox+(e.clientX-drag.x)/S;drag.P.dy=drag.oy-(e.clientY-drag.y)/S}}});
for(const P of [pL,pM,pA,pB]){P.el.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;drag={P,x:e.clientX,y:e.clientY,ox:P.dx,oy:P.dy};P.up=1;P.top=++tops;P.el.classList.add('dr');e.preventDefault()});P.el.addEventListener('dblclick',e=>{if(e.target.closest('button'))return;const a=[P.dx,P.dy,P.sc];anim(.7,0,E.out,x=>{P.dx=mix(a[0],0,x);P.dy=mix(a[1],0,x);P.sc=mix(a[2],1,x)})});
 P.el.addEventListener('wheel',e=>{const ls=e.target.closest('.ls');if(ls&&ls.scrollHeight>ls.clientHeight+2)return;e.preventDefault();P.sc=clamp(P.sc*Math.exp(-e.deltaY*.0009),.55,1.6)},{passive:false})}
addEventListener('pointerup',()=>{if(drag){drag.P.up=0;drag.P.el.classList.remove('dr');drag=null}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-j],[data-a],[data-g],[data-m],[data-act]');if(!b)return;const d=b.dataset;if(d.j)show(d.j);else if(d.m)setMode(d.m);else if('a' in d){area=d.a||null;nav();side()}else if(d.g){area=area===d.g?null:d.g;nav();side()}else if(d.act==='bitti')finish();else if(d.act==='geri')undo();else if(d.act==='konus')toast('Gerçeğinde bu düğme <b>'+esc(by(sel).n)+'</b> konuşmasını VS Code’da açacak. Bu bir tasarım denemesi.')});
document.addEventListener('pointerover',e=>{const b=e.target.closest('[data-c]');if(b)$('.cap',pB.el).textContent=b.dataset.c;const w=e.target.closest('.W');wall.forEach(P=>P.lift=P.el===w?1:0)});
addEventListener('keydown',e=>{if(e.key==='Escape')setMode('gun')});

/* ---------- size and frame ---------- */
function size(){const w=innerWidth,h=innerHeight,r=Math.min(devicePixelRatio||1,2);gl.setPixelRatio(r);gl.setSize(w,h);css.setSize(w,h);cam.aspect=w/h;cam.userData.z=h/2/Math.tan(cam.fov*Math.PI/360);cam.updateProjectionMatrix();S=Math.min(.92,w*.94/2420,h*.94/960);root.scale.setScalar(S);const A=IW/IH,s=w/h;U.cov.value.set(s>A?1:s/A,s>A?A/s:1);const W=w*r,H=h*r;[rtA,rtB,rtC].forEach(x=>x&&x.dispose());const o={depthBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter};rtA=new THREE.WebGLRenderTarget(Math.round(W*Q),Math.round(H*Q),o);rtB=new THREE.WebGLRenderTarget(W>>3,H>>3,o);rtC=new THREE.WebGLRenderTarget(W>>3,H>>3,o);G.res.value.set(W,H);PX.value=r*Math.max(.7,h/1285);U.px.value=PX.value*Q}
addEventListener('resize',size);size();
let last=performance.now(),fps=[];function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);fps.push(now-last);if(fps.length>120)fps.shift();last=now;step(dt);if(fps.length===120&&!document.hidden){const f=[...fps].sort((a,b)=>a-b)[60];if(f>21&&Q>.5){Q=Q>.8?.72:.5;size()}fps=[]}}
function step(dt){T+=dt;U.t.value=T;const cur=anims;anims=[];for(const a of cur){const x=clamp((T-a.t0)/a.dur);if(T<a.t0){anims.push(a);continue}a.fn(a.ease(x));if(x<1)anims.push(a);else a.end&&a.end()}
 const k=1-Math.exp(-dt*3.2);sx+=(mx-sx)*k;sy+=(my-sy)*k;const ix=calm?0:Math.sin(T*.21)*.22,iy=calm?0:Math.cos(T*.17)*.14,px=sx+ix,py=sy+iy;U.par.value.set(px,-py*.55);U.zoom.value=zoomK;
 cam.position.set(px*130*S,-py*60*S,cam.userData.z);cam.lookAt(px*18*S,-py*8*S,0);root.rotation.set(sy*.018,sx*.03,0);
 for(const P of all){if(!P.grp.visible)continue;P.l=(P.l||0)+((P.up?1:0)+(P.lift?.55:0)-(P.l||0))*(1-Math.exp(-dt*9));const f=calm?0:Math.sin(T*.7+P.home.x*.01+(P.i||0)*.7)*(P.i===undefined?3:2);P.grp.position.set(P.x+P.dx,P.y+P.dy+f,P.z+P.l*110+(P.top||0)*1.5);P.grp.rotation.y=P.ry*(P.i===undefined?1-Math.max(P.l*.55,P.ov||0):1);P.grp.scale.setScalar(P.sc);P.g.material.uniforms.al.value=P.al;P.g.material.uniforms.hot.value=P.l;P.g.renderOrder=P.l>.02?50:P.i===undefined?10+(P.top||0)*.01:20;P.el.style.opacity=P.al;if(P.i===undefined){const o=over(P);P.ov=(P.ov||0)+((o?1:0)-(P.ov||0))*(1-Math.exp(-dt*7));P.el.classList.toggle('ov',o)}P.o.visible=P.al>.01}
 drawCars();drawBeacons();drawDrones();drawFire();
 gl.setRenderTarget(rtA);gl.clear();gl.render(bg,ortho);const w=1/rtB.width,h=1/rtB.height;copyM.uniforms.s.value=rtA.texture;pass(copyM,rtB);for(let i=0;i<1;i++){const m=blurM.uniforms;m.s.value=rtB.texture;m.d.value.set(w*(1+i*.6),0);pass(blurM,rtC);m.s.value=rtC.texture;m.d.value.set(0,h*(1+i*.6));pass(blurM,rtB)}G.blur.value=rtB.texture;G.sharp.value=rtA.texture;
 copyM.uniforms.s.value=rtA.texture;pass(copyM,null);gl.render(scene,cam);css.render(scene,cam)}
intro();window.__d={step:n=>{for(let i=0;i<n;i++)step(1/60)},fps:()=>[Math.round(1000/(fps.reduce((a,b)=>a+b,0)/Math.max(1,fps.length))),Q],setMode,show,finish};document.body.classList.add('ok');requestAnimationFrame(frame);
