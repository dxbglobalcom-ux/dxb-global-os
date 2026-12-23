// One job as a thick pane of living glass. Its KIND gives the colour, the sign and the slow light inside; nothing is drawn for one job.
import * as THREE from './lib/three.module.js';
import { BOX, NOISE, SEEN } from './glsl.js';
import { writeFile, writeOpen, writeResting } from './ink.js';

export const KIND = {
  gelir: { name: 'Gelir', deep: [.175, .062, .005], light: [1, .56, .14], icon: 'M4 17l5-5 4 3 7-8M15 7h5v5' },
  studyo: { name: 'Stüdyo', deep: [.004, .036, .135], light: [.16, .52, 1], icon: 'M3 7h12v10H3zM15 11l6-3v8l-6-3' },
  linkler: { name: 'Linkler', deep: [.062, .012, .120], light: [.74, .32, 1], icon: 'M9 15l6-6M8 12l-2.5 2.5a3.5 3.5 0 005 5L13 17M16 12l2.5-2.5a3.5 3.5 0 00-5-5L11 7' },
  temel: { name: 'Temel', deep: [.002, .070, .056], light: [.12, .92, .58], icon: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5' },
  duzen: { name: 'Düzen', deep: [.110, .020, .030], light: [1, .36, .36], icon: 'M12 9a3 3 0 100 6 3 3 0 000-6M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.100 2.100M16.300 16.300l2.100 2.100M18.400 5.600l-2.100 2.100M7.700 16.300l-2.100 2.100' },
  bilgisayar: { name: 'Bilgisayar', deep: [.030, .050, .078], light: [.62, .84, 1], icon: 'M4 5h16v11H4zM9 20h6M12 16v4' },
  diger: { name: 'Diğer işler', deep: [.060, .050, .034], light: [.96, .84, .62], icon: 'M5 12h.01M12 12h.01M19 12h.01' },
  masa: { name: 'Masaüstü', deep: [.030, .034, .040], light: [1, .80, .55], icon: 'M6 3h8l4 4v14H6zM14 3v4h4' },
};
const R = .115, H0 = [1, .6];

const pane = (() => {
  const s = new THREE.Shape(), [w, h] = H0; s.moveTo(-w + R, -h); s.lineTo(w - R, -h); s.absarc(w - R, -h + R, R, -Math.PI / 2, 0); s.lineTo(w, h - R); s.absarc(w - R, h - R, R, 0, Math.PI / 2); s.lineTo(-w + R, h); s.absarc(-w + R, h - R, R, Math.PI / 2, Math.PI); s.lineTo(-w, -h + R); s.absarc(-w + R, -h + R, R, Math.PI, Math.PI * 1.5);
  const g = new THREE.ExtrudeGeometry(s, { depth: .034, bevelEnabled: true, bevelThickness: .020, bevelSize: .024, bevelOffset: -.024, bevelSegments: 6, curveSegments: 14 }); g.translate(0, 0, -.017); g.computeBoundingSphere(); g.boundingSphere.radius = 3; return g;
})();
const VERT = `varying vec3 lp,wp;uniform vec2 half_;uniform float k_;void main(){vec3 p=position;p.xy=sign(p.xy)*(max(abs(p.xy)-vec2(1.,.6),-vec2(9.))+half_/k_);p*=k_;lp=p;vec4 w=modelMatrix*vec4(p,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FRAG = `precision highp float;varying vec3 lp,wp;${NOISE}${BOX}${SEEN}
uniform sampler2D ink,back,depthMap;uniform mat4 modelMatrix;uniform vec2 half_,mouse,res;uniform vec3 deep,light;uniform float t,seed,show,wake,hot,open_,dim,blur,mirrorPass,clear_,k_,gone;
float zOf(float d){float n=.04,f=1500.;return n*f/(f-d*(f-n));}
float veil(vec2 q,float ph){ // folds of lit silk: a bright crest, light falling away above it, fine threads along it
 float s=0.;for(int i=0;i<5;i++){float f=float(i)/4.;float y=-1.02+.42*f+(.60+.20*f)*pow(max(q.x*.5+.5,0.),2.1)+(.13+.10*f)*sin(q.x*1.55+t*.17+f*3.7+ph)+.05*sin(q.x*3.3-t*.13+f*6.1+ph*2.),d=q.y-y,w=.30+.70*pow(max(.5+.5*sin(q.x*1.5-t*.10+f*5.3+ph*1.3),0.),1.5);
  s+=w*(.55*.010/(abs(d)+.010)+(d>0.?.34*exp(-d*(3.4+2.2*f)):.34*exp(d*22.)));}
 for(int i=0;i<12;i++){float f=float(i)/11.;
  float y=-.98+.55*f+.62*pow(max(q.x*.5+.5,0.),2.2)*(1.+.35*f)+(.16+.16*f)*sin(q.x*1.7+t*.16+f*2.1+ph)+.07*sin(q.x*3.7-t*.12+f*4.3+ph*2.);
  float w=.0055+.004*sin(f*9.+q.x*2.+ph);s+=.13*(.35+.65*sin(f*3.14))*w/(abs(q.y-y)+w);}
 return s*.5;}
void main(){
 float sc=gl_FragCoord.z;vec2 suv=gl_FragCoord.xy/res;float mine=zOf(sc);
 if(mirrorPass<.5){float wall=zOf(texture2D(depthMap,suv).r);if(wall<mine-.01&&open_<.35)discard;}
 vec2 p=lp.xy;float r=${R}*k_,d=box(p,half_,r);vec2 e=vec2(.004,0.),nn=normalize(vec2(box(p+e.xy,half_,r)-box(p-e.xy,half_,r),box(p+e.yx,half_,r)-box(p-e.yx,half_,r))+1e-6);
 float o=clamp(d/(.024*k_)+1.,0.,1.),nz=sqrt(max(1.-o*o,0.)),side_=lp.z<0.?-1.:1.;bool face=side_*nz>.5; // the edge is a quarter of a circle, read from how near the rim is
 vec3 V=normalize(cameraPosition-wp),N=normalize(mat3(modelMatrix)*vec3(nn*o,side_*nz));if(dot(N,V)<0.)N=-N;
 float bevel=smoothstep(-.030*k_,-.004*k_,d),lip=smoothstep(-.10*k_,-.02*k_,d);
 vec3 T=normalize(mat3(modelMatrix)*vec3(nn,0.)),B=normalize(N+T*lip*lip*.55);
 vec3 c;float frost=mix(0.,1.,blur);
 if(mirrorPass<.5){vec3 vn_=(viewMatrix*vec4(B-V*dot(B,V)*.0,0.)).xyz;vec2 off=(viewMatrix*vec4(T,0.)).xy*lip*lip*.055+vn_.xy*.004;float lod=mix(mix(2.6,3.4,open_)*(1.-clear_),5.2,frost)*(1.-bevel*.8);
  c=vec3(textureLod(back,suv-off,lod).r,textureLod(back,suv-off*1.07,lod).g,textureLod(back,suv-off*1.14,lod).b);}
 else c=seenAt(wp,-V,3.)*.8;
 vec3 lv=vec3(dot(V,normalize(modelMatrix[0].xyz)),dot(V,normalize(modelMatrix[1].xyz)),max(dot(V,normalize(modelMatrix[2].xyz)),.25));
 vec2 q0=p/half_,q1=(p-lv.xy/lv.z*.05)/half_,q2=(p-lv.xy/lv.z*.16)/half_;
 float read=smoothstep(1.25,-.35,q0.x*.75-q0.y*.55+.1),a1=veil(q1,seed),a2=veil(q2*vec2(.9,.86)+vec2(.1,.06),seed*1.7+2.);
 float side=smoothstep(-1.,1.15,q0.x-q0.y*.55),silk=(a1*.95+a2*.6)*mix(.04,1.,side)*mix(.30,1.,smoothstep(-.35,.75,q0.x+.25*q0.y))*mix(1.,.44,open_)*(1.-clear_*.75);
 float deepK=mix(.965,.42,clear_);float low=smoothstep(.2,-1.1,q0.y);vec3 body=deep*(.42+.62*side+.40*low)+light*.055*side*side*(.4+low)*(1.-.5*open_);
 c=mix(c,c*(light*.42+.10)*mix(.34,.20,open_)+body,deepK*(1.-lip*.35));
 c+=light*silk*(.80+.5*hot)+vec3(1.,.95,.88)*pow(silk,2.6)*.42;
 vec2 md=p-mouse;float lamp=exp(-dot(md,md)*3.2/(k_*k_))*hot;c+=(light*.42+vec3(1.,.95,.88)*.10)*lamp*(.4+silk*2.2);
 c+=light*exp(-(half_.y+p.y)*7./k_)*.13*(1.+.15*sin(t*1.1+seed));
 // the rim: two bright lines with colour between them, brighter above, and the room itself in the bevel
 float up=.5+.5*dot(nn,normalize(vec2(-.35,1.))),fw=fwidth(d)*.8,w1=max(.0042*k_,fw),w2=max(.0050*k_,fw),l1=exp(-pow((d+.006*k_)/w1,2.))*.0042*k_/w1,l2=exp(-pow((d+.040*k_)/w2,2.))*.0050*k_/w2; // a line thinner than a point of the screen is spread, or it breaks into dashes

 vec3 rv=reflect(-V,B);vec3 E=min(seenAt(wp,rv,max(mix(6.5,1.6,smoothstep(0.,.5,lip)),log2(length(fwidth(rv))*326.+1.))),vec3(6.));float F=.04+.96*pow(1.-clamp(dot(V,B),0.,1.),5.);
 c+=E*(F+lip*lip*.42);c+=(mix(light,vec3(1.,.97,.92),.45)*(l1*(.34+.95*up)+l2*(.05+.16*up)))*(1.+.8*hot+lamp*3.);c+=light*lip*lip*(.13+.3*hot);
 c+=(light*.26+mix(light,vec3(1.),.4)*.18)*smoothstep(.62,.30,nz);
 if(face){vec4 tx=texture2D(ink,q0*.5+.5,blur*6.5);float a=tx.a*(1.-blur*.45);c=c*(1.-a)+pow(max(tx.rgb/max(tx.a,.004),0.),vec3(2.2))*a*.95;}
 float melt=1.;if(gone>0.){vec2 z=mat2(.8,.6,-.6,.8)*p/k_;float n=0.,g=.5;for(int i=0;i<5;i++){n+=g*vn(z*7.+float(i)*9.);z=mat2(1.62,1.18,-1.18,1.62)*z;g*=.5;}n=q0.x*.5+.5+(n-.5)*.75;float edge=gone*1.62-.32;if(n<edge)discard;c+=vec3(3.4,1.8,.62)*(pow(smoothstep(.10,0.,n-edge),2.)+.16*smoothstep(.34,0.,n-edge));}
 gl_FragColor=vec4(c*dim,show*wake);}`;
const haloGeo = new THREE.PlaneGeometry(1, 1), touchGeo = new THREE.PlaneGeometry(1, 1);
const HALO = `precision highp float;varying vec2 q;${BOX}uniform vec2 half_;uniform vec3 light;uniform float show,wake,hot,dim,k_,gone,clear_;void main(){float d=box(q,half_,${R}*k_);float g=exp(-max(d,0.)*4.6/k_)*.095+exp(-max(d,0.)*17./k_)*.10;g*=smoothstep(.62*k_,.2*k_,d)*smoothstep(-.02,.0,d);gl_FragColor=vec4(light*g*(.55+.9*hot)*show*wake*dim*(1.-gone)*(1.-clear_*.6),1.);}`;

const seedOf = (id) => [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7) * .137;

export class Card {
  /** `job`: what is written on it, and `a`, its kind; see places.js. */
  constructor(job, shared) {
    this.job = job; this.canvas = document.createElement('canvas'); this.ink = new THREE.CanvasTexture(this.canvas); Object.assign(this.ink, { colorSpace: THREE.NoColorSpace, anisotropy: 16, premultiplyAlpha: true });
    const v = (x) => ({ value: x });
    this.u = { ...shared, ink: v(this.ink), half_: v(new THREE.Vector2(1, .6)), mouse: v(new THREE.Vector2(9, 9)), deep: v(new THREE.Vector3()), light: v(new THREE.Vector3()), seed: v(seedOf(job.id)), show: v(1), wake: v(0), hot: v(0), open_: v(0), dim: v(1), blur: v(1), clear_: v(job.a === 'masa' ? .8 : 0), k_: v(1), gone: v(0) };
    this.body = new THREE.Mesh(pane, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: this.u, transparent: true, depthWrite: false }));
    this.halo = new THREE.Mesh(haloGeo, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fragmentShader: HALO, vertexShader: 'varying vec2 q;uniform vec2 half_;uniform float k_;void main(){q=position.xy*(half_*2.+1.3*k_);gl_Position=projectionMatrix*modelViewMatrix*vec4(q,-.03,1.);}' }));
    this.body.frustumCulled = this.halo.frustumCulled = false; this.body.card = this; this.group = new THREE.Group(); this.group.add(this.halo, this.body); this.buttons = []; this.size(2, 1.2); this.colour();
    // what a finger can touch is a plain rectangle, so that the ray does not have to know the bent shape
    this.touch = new THREE.Mesh(touchGeo); this.touch.card = this; this.touch.visible = false; this.group.add(this.touch);
    Object.assign(this, { at: null, to: null, alive: 0, station: null, order: 0, fresh: true, melting: false, kept: null, keep: null, hover: 0 });
  }
  colour() { const { deep, light } = KIND[this.job.a]; this.u.deep.value.set(...deep); this.u.light.value.set(...light); }
  size(w, h, k = 1) { this.w = w; this.h = h; this.u.half_.value.set(w / 2, h / 2); this.u.k_.value = k; this.touch?.scale.set(w, h, 1); }
  get big() { return this.w > 2.2; }

  /** Writes it anew, as it stands in its place or, with `deeds` (its buttons: [act, words, isFirst]), as it came to him. */
  draw(deeds = null) {
    const { job, canvas, w, h } = this, kind = KIND[job.a], isFile = job.a === 'masa', x = canvas.getContext('2d');
    const px = deeds ? (isFile ? 1500 : 1080) : isFile ? 2200 : this.big ? 760 : 640; canvas.width = Math.round(w * px); canvas.height = Math.round(h * px);
    this.buttons = deeds ? writeOpen(x, { job, kind, order: this.order, deeds }) : isFile ? writeFile(x, { job, kind }) : writeResting(x, { job, kind, order: this.order, big: this.big });
    this.ink.dispose(); this.ink.needsUpdate = true; this.fresh = false;
  }
  buttonAt(uv) { return this.buttons.find((b) => uv.x > b.x0 && uv.x < b.x1 && uv.y > b.y0 && uv.y < b.y1); }
  dispose() { this.group.removeFromParent(); this.body.material.dispose(); this.halo.material.dispose(); this.ink.dispose(); }
}
