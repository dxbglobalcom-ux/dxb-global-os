// One job as a thick pane of living glass. Its KIND gives the colour, the sign and the slow light inside; nothing is drawn for one job.
import * as THREE from 'three';
import { BOX, NOISE, SEEN } from './glsl.js';

export const KIND = {
  gelir: { name: 'Gelir', deep: [.175, .062, .005], light: [1, .56, .14], icon: 'M4 17l5-5 4 3 7-8M15 7h5v5' },
  studyo: { name: 'Stüdyo', deep: [.004, .036, .135], light: [.16, .52, 1], icon: 'M3 7h12v10H3zM15 11l6-3v8l-6-3' },
  linkler: { name: 'Linkler', deep: [.062, .012, .120], light: [.74, .32, 1], icon: 'M9 15l6-6M8 12l-2.5 2.5a3.5 3.5 0 005 5L13 17M16 12l2.5-2.5a3.5 3.5 0 00-5-5L11 7' },
  temel: { name: 'Temel', deep: [.002, .070, .056], light: [.12, .92, .58], icon: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5' },
  duzen: { name: 'Düzen', deep: [.110, .020, .030], light: [1, .36, .36], icon: 'M12 9a3 3 0 100 6 3 3 0 000-6M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.100 2.100M16.300 16.300l2.100 2.100M18.400 5.600l-2.100 2.100M7.700 16.300l-2.100 2.100' },
  bilgisayar: { name: 'Bilgisayar', deep: [.030, .050, .078], light: [.62, .84, 1], icon: 'M4 5h16v11H4zM9 20h6M12 16v4' },
  masa: { name: 'Masaüstü', deep: [.030, .034, .040], light: [1, .80, .55], icon: 'M6 3h8l4 4v14H6zM14 3v4h4' },
};
export const TURN = { soz: 'Sözünüzü bekliyor', bak: 'Gözünüzü bekliyor', biz: 'Sıra bizde', sira: 'Sırasını bekliyor' };
const R = .115, H0 = [1, .6];

const pane = (() => {
  const s = new THREE.Shape(), [w, h] = H0; s.moveTo(-w + R, -h); s.lineTo(w - R, -h); s.absarc(w - R, -h + R, R, -Math.PI / 2, 0); s.lineTo(w, h - R); s.absarc(w - R, h - R, R, 0, Math.PI / 2); s.lineTo(-w + R, h); s.absarc(-w + R, h - R, R, Math.PI / 2, Math.PI); s.lineTo(-w, -h + R); s.absarc(-w + R, -h + R, R, Math.PI, Math.PI * 1.5);
  const g = new THREE.ExtrudeGeometry(s, { depth: .034, bevelEnabled: true, bevelThickness: .020, bevelSize: .024, bevelOffset: -.024, bevelSegments: 6, curveSegments: 14 }); g.translate(0, 0, -.017); g.computeBoundingSphere(); g.boundingSphere.radius = 3; return g;
})();
const VERT = `varying vec3 lp,wp,ln;uniform vec2 half_;uniform float k_;void main(){vec3 p=position;p.xy=sign(p.xy)*(max(abs(p.xy)-vec2(1.,.6),-vec2(9.))+half_/k_);p*=k_;lp=p;ln=normal;vec4 w=modelMatrix*vec4(p,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FRAG = `precision highp float;varying vec3 lp,wp,ln;${NOISE}${BOX}${SEEN}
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
 vec3 V=normalize(cameraPosition-wp),N=normalize(mat3(modelMatrix)*ln);if(dot(N,V)<0.)N=-N;
 vec2 p=lp.xy;float r=${R}*k_,d=box(p,half_,r);bool face=ln.z>.5;
 float bevel=smoothstep(-.030*k_,-.004*k_,d),lip=smoothstep(-.10*k_,-.02*k_,d);
 vec2 e=vec2(.004,0.);vec2 nn=normalize(vec2(box(p+e.xy,half_,r)-box(p-e.xy,half_,r),box(p+e.yx,half_,r)-box(p-e.yx,half_,r))+1e-6);
 vec3 T=normalize(mat3(modelMatrix)*vec3(nn,0.)),B=normalize(N+T*lip*lip*.55);
 vec3 c;float frost=mix(0.,1.,blur);
 if(mirrorPass<.5){vec3 vn_=(viewMatrix*vec4(B-V*dot(B,V)*.0,0.)).xyz;vec2 off=(viewMatrix*vec4(T,0.)).xy*lip*lip*.055+vn_.xy*.004;float lod=mix(mix(2.6,3.4,open_)*(1.-clear_),5.2,frost)*(1.-bevel*.8);
  c=vec3(textureLod(back,suv-off,lod).r,textureLod(back,suv-off*1.13,lod).g,textureLod(back,suv-off*1.26,lod).b);}
 else c=seenAt(inroom(wp,-V),3.)*.8;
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
 float up=.5+.5*dot(nn,normalize(vec2(-.35,1.))),l1=exp(-pow((d+.006*k_)/(.0042*k_),2.)),l2=exp(-pow((d+.040*k_)/(.0050*k_),2.));
 vec3 rl=inroom(wp,reflect(-V,B));vec3 E=min(seenAt(rl,mix(1.,3.,1.-lip)),vec3(6.));float F=.04+.96*pow(1.-clamp(dot(V,B),0.,1.),5.);
 c+=E*(F+lip*lip*.42);c+=(mix(light,vec3(1.,.97,.92),.45)*(l1*(.34+.95*up)+l2*(.05+.16*up)))*(1.+.8*hot+lamp*3.);c+=light*lip*lip*(.13+.3*hot);
 if(abs(ln.z)<.5){c+=light*.26+mix(light,vec3(1.),.4)*.18;}
 if(face&&ln.z>.5){vec4 tx=texture2D(ink,q0*.5+.5,blur*6.5);float a=tx.a*(1.-blur*.45);c=c*(1.-a)+pow(max(tx.rgb/max(tx.a,.004),0.),vec3(2.2))*a*.95;}
 float melt=1.;if(gone>0.){vec2 z=mat2(.8,.6,-.6,.8)*p/k_;float n=0.,g=.5;for(int i=0;i<5;i++){n+=g*vn(z*7.+float(i)*9.);z=mat2(1.62,1.18,-1.18,1.62)*z;g*=.5;}n=q0.x*.5+.5+(n-.5)*.75;float edge=gone*1.62-.32;if(n<edge)discard;c+=vec3(3.4,1.8,.62)*(pow(smoothstep(.10,0.,n-edge),2.)+.16*smoothstep(.34,0.,n-edge));}
 gl_FragColor=vec4(c*dim,show*wake);}`;
const haloGeo = new THREE.PlaneGeometry(1, 1);
const HALO = `precision highp float;varying vec2 q;${BOX}uniform vec2 half_;uniform vec3 light;uniform float show,wake,hot,dim,k_,gone,clear_;void main(){float d=box(q,half_,${R}*k_);float g=exp(-max(d,0.)*4.6/k_)*.095+exp(-max(d,0.)*17./k_)*.10;g*=smoothstep(.62*k_,.2*k_,d)*smoothstep(-.02,.0,d);gl_FragColor=vec4(light*g*(.55+.9*hot)*show*wake*dim*(1.-gone)*(1.-clear_*.6),1.);}`;

const wrap = (x, text, width) => { const out = []; let line = ''; for (const w of text.split(' ')) { const next = line ? `${line} ${w}` : w; if (line && x.measureText(next).width > width) { out.push(line); line = w; } else line = next; } return [...out, line]; };

export class Card {
  constructor(job, seed, shared) {
    this.job = job; this.canvas = document.createElement('canvas'); this.ink = new THREE.CanvasTexture(this.canvas); Object.assign(this.ink, { colorSpace: THREE.NoColorSpace, anisotropy: 16, premultiplyAlpha: true });
    const { deep, light } = KIND[job.a], v = (x) => ({ value: x }), clear = job.a === 'masa' ? .8 : 0;
    this.u = { ...shared, ink: v(this.ink), half_: v(new THREE.Vector2(1, .6)), mouse: v(new THREE.Vector2(9, 9)), deep: v(new THREE.Vector3(...deep)), light: v(new THREE.Vector3(...light)), seed: v(seed * 2.37), show: v(1), wake: v(0), hot: v(0), open_: v(0), dim: v(1), blur: v(1), clear_: v(clear), k_: v(1), gone: v(0) };
    this.body = new THREE.Mesh(pane, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: this.u, transparent: true, depthWrite: false }));
    this.halo = new THREE.Mesh(haloGeo, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fragmentShader: HALO, vertexShader: 'varying vec2 q;uniform vec2 half_;uniform float k_;void main(){q=position.xy*(half_*2.+1.3*k_);gl_Position=projectionMatrix*modelViewMatrix*vec4(q,-.03,1.);}' }));
    this.body.frustumCulled = this.halo.frustumCulled = false; this.body.card = this; this.group = new THREE.Group(); this.group.add(this.halo, this.body); this.buttons = []; this.size(2, 1.2);
    // what a finger can touch is a plain rectangle, so that the ray does not have to know the bent shape
    this.touch = new THREE.Mesh(new THREE.PlaneGeometry(1, 1)); this.touch.card = this; this.touch.visible = false; this.group.add(this.touch);
  }
  size(w, h, k = 1) { this.w = w; this.h = h; this.u.half_.value.set(w / 2, h / 2); this.u.k_.value = k; this.touch?.scale.set(w, h, 1); }
  draw(open, px, order = 0, extra = [], over = false) {
    const { job, canvas, w, h } = this, x = canvas.getContext('2d'), W = canvas.width = Math.round(w * px), HH = canvas.height = Math.round(h * px), k = KIND[job.a], u = W / (open ? 1330 : job.a === 'masa' ? 420 : w > 2.2 ? 900 : 620); // u: one design unit
    const m = (open ? 74 : job.a === 'masa' ? 34 : 56) * u; this.buttons = []; x.textBaseline = 'alphabetic';
    const line = (font, colour, words, y, step, width = W - 2 * m) => { x.font = font; x.fillStyle = colour; for (const l of wrap(x, words, width)) { x.fillText(l, m, y); y += step; } return y; };
    const sign = (sx, sy, s, colour) => { x.save(); x.translate(sx, sy); x.scale(s / 24, s / 24); x.strokeStyle = colour; x.lineWidth = 1.7; x.lineCap = x.lineJoin = 'round'; x.stroke(new Path2D(k.icon)); x.restore(); };
    x.shadowColor = '#000a'; x.shadowBlur = 16 * u; x.shadowOffsetY = 1 * u;
    if (job.a === 'masa' && !open) { sign(m, m * .9, 76 * u, '#ffe2bd'); x.letterSpacing = '0px'; const l = wrap((x.font = `500 ${40 * u}px S`, x), job.n, W - 2 * m); l.forEach((s, i) => { x.fillStyle = '#fff'; x.fillText(s, m, HH - m - (l.length - 1 - i) * 48 * u); }); }
    else if (!open) {
      const big = w > 2.2, head = order ? `Bugünün ${order}. işi` : k.name, s = (big ? 28 : 25) * u; sign(m, m - 2 * u, s * 1.35, '#ffffffe6');
      x.font = `500 ${s}px S`; x.fillStyle = '#ffffffde'; x.fillText(head, m + s * 1.95, m + s * 1.0);
      x.letterSpacing = `${-.02 * (big ? 84 : 66) * u}px`; x.font = `400 ${(big ? 84 : 66) * u}px N`; let fit = (big ? 84 : 66) * u, names = wrap(x, job.n, W - 2 * m); while ((names.length > 2 || names.some((n) => x.measureText(n).width > W - 2 * m)) && fit > 30 * u) { fit *= .94; x.font = `400 ${fit}px N`; names = wrap(x, job.n, W - 2 * m); } const step = fit * 1.08; x.letterSpacing = '0px'; x.font = `400 ${(big ? 35 : 31) * u}px S`; const under = wrap(x, job.x, W - 2 * m - 20 * u), us = (big ? 46 : 40) * u;
      let y = HH - m - (under.length - 1) * us - (big ? 26 : 18) * u - us - (names.length - 1) * step + 8 * u; x.letterSpacing = `${-.02 * (big ? 84 : 66) * u}px`; x.font = `400 ${fit}px N`; x.fillStyle = '#fff'; for (const l of names) { x.fillText(l, m - 3 * u, y); y += step; }
      x.letterSpacing = '0px'; y += (big ? -36 : -22) * u; line(`400 ${(big ? 35 : 31) * u}px S`, '#fffffff2', job.x, y, us, W - 2 * m - 20 * u);
    } else {
      sign(m, m - 6 * u, 34 * u, '#ffffffe6'); x.font = `500 ${25 * u}px S`; x.fillStyle = '#ffffffde'; x.fillText([order ? `Bugünün ${order}. işi` : k.name, over ? 'Bitti' : TURN[job.g], job.d && !over ? `${job.d} gündür` : ''].filter(Boolean).join('  ·  '), m + 50 * u, m + 20 * u);
      x.letterSpacing = `${-1.6 * u}px`; let y = line(`400 ${86 * u}px N`, '#fff', job.n, m + 124 * u, 88 * u); x.letterSpacing = '0px';
      y += -26 * u; if (job.left) y = line(`400 ${28.5 * u}px S`, '#ffffffeb', job.left, y, 41 * u, W * .74);
      if (job.next) { y = line(`500 ${23 * u}px S`, `rgb(${KIND[job.a].light.map((c) => Math.round(150 + 105 * c)).join()})`, 'Sırada ne var', y + 22 * u, 38 * u); line(`500 ${28.5 * u}px S`, '#fff', job.next, y, 41 * u, W * .74); }
      let left = m; const bh = 74 * u, top = HH - m * .86 - bh; x.shadowBlur = 0; x.shadowOffsetY = 0;
      for (const [act, words, full] of extra) {
        x.font = `600 ${27 * u}px S`; const bw = x.measureText(words).width + 70 * u; x.fillStyle = full ? '#fff' : '#ffffff24'; x.beginPath(); x.roundRect(left, top, bw, bh, bh / 2); x.fill();
        if (!full) { x.strokeStyle = '#ffffff8c'; x.lineWidth = 1.6 * u; x.stroke(); } x.fillStyle = full ? '#0b1620' : '#fff'; x.fillText(words, left + 35 * u, top + 46.500 * u);
        this.buttons.push({ act, x0: left / W, x1: (left + bw) / W, y0: 1 - (top + bh) / HH, y1: 1 - top / HH }); left += bw + 18 * u;
      }
    }
    this.ink.dispose(); this.ink.needsUpdate = true;
  }
  buttonAt(uv) { return this.buttons.find((b) => uv.x > b.x0 && uv.x < b.x1 && uv.y > b.y0 && uv.y < b.y1); }
}
