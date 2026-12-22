// One job as a thick pane of living glass: its kind gives the colour and the slow light inside it, never a drawing made by hand.
import * as THREE from './three.min.js';

export const KIND = {
  gelir: { name: 'Gelir', deep: [.30, .13, .02], light: [1, .66, .22] },
  studyo: { name: 'Stüdyo', deep: [.01, .10, .34], light: [.25, .66, 1] },
  linkler: { name: 'Linkler', deep: [.17, .04, .30], light: [.86, .46, 1] },
  temel: { name: 'Temel', deep: [.00, .19, .16], light: [.24, .95, .70] },
  duzen: { name: 'Düzen', deep: [.24, .07, .10], light: [1, .52, .50] },
  bilgisayar: { name: 'Bilgisayar', deep: [.10, .15, .21], light: [.78, .92, 1] },
};
export const W = 2.0, H = 1.18;

const vertex = `varying vec2 q;varying vec3 wp;uniform vec2 size;uniform float bend;
void main(){q=uv;vec3 p=position;p.xy*=size;p.z+=bend*p.x*p.x;vec4 w=modelMatrix*vec4(p,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const fragment = `precision highp float;varying vec2 q;varying vec3 wp;
uniform sampler2D pano,ink;uniform vec2 size,mouse;uniform vec3 deep,light;uniform float t,seed,show,hot,open,dim,blur,layer;
float box(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
vec3 sky(vec3 d,float lod){d=normalize(d);vec2 u=vec2(atan(d.x,-d.z)/6.2831853+.5,asin(clamp(d.y,-1.,1.))/3.1415927+.5);return textureLod(pano,u,lod).rgb;}
void main(){
 vec2 p=(q-.5)*size*1.12,b=size*.5;float r=.13,d=box(p,b,r),aa=fwidth(d);float ins=smoothstep(aa,-aa,d);
 vec2 e=vec2(.004,0.);vec2 nn=normalize(vec2(box(p+e.xy,b,r)-box(p-e.xy,b,r),box(p+e.yx,b,r)-box(p-e.yx,b,r))+1e-6);
 float bw=.085,x=clamp(1.+d/bw,0.,1.),edge=x*x*x;
 vec3 dir=wp-cameraPosition;vec3 rx=normalize(cross(dir,vec3(0.,1.,0.)));vec3 bendv=rx*nn.x+vec3(0.,1.,0.)*nn.y;
 float len=length(dir);vec3 c;for(int i=0;i<3;i++){float k=.34+.05*float(i);c[i]=sky(dir-bendv*len*edge*k,mix(4.6,1.2,edge))[i];}
 vec2 s=p*1.25+seed;float w1=fbm(s*vec2(.9,1.5)+vec2(t*.045,-t*.03));float w2=fbm(s*vec2(1.1,2.1)+w1*2.3+vec2(-t*.05,t*.02));
 float silk=pow(smoothstep(.22,.86,w2),1.5);float fold=pow(1.-abs(2.*fract(w2*2.6+w1*.8)-1.),5.);
 vec3 mat=mix(deep*.55,deep*1.6+light*.10,w1)+light*silk*.42+light*fold*.16*silk;
 float read=smoothstep(.95,.05,q.x*.75+(1.-q.y)*.25);mat*=mix(1.,.62,read);
 c=mix(c,mat+c*.22,mix(.86,.25,edge));
 float lamp=exp(-dot(p-mouse,p-mouse)*2.6)*hot;c+=light*lamp*.34+vec3(1.,.96,.9)*lamp*.10;
 float up=max(dot(nn,normalize(vec2(-.45,1.))),0.),dn=max(dot(nn,normalize(vec2(.45,-1.))),0.);
 float rim=smoothstep(-.013,-.003,d);c+=vec3(1.,.98,.95)*rim*(.30+.85*up*up+.45*dn*dn+.5*hot);
 c+=light*edge*(.25+.35*hot)+vec3(1.)*edge*.16*up;
 c+=light*exp(-max(q.y,0.)*16.)*.55*(1.+.12*sin(t*1.3+seed));
 float sh=q.x+q.y*.4;c+=vec3(1.,.97,.9)*.20*exp(-pow((sh-mix(-.4,2.,fract(t*.06+seed*.13))),2.)*90.);
 float a=texture2D(ink,q,blur*6.).a;vec3 tx=texture2D(ink,q,blur*6.).rgb;if(layer<.5)c=mix(c,tx/max(a,.001),a*(1.-blur*.55));
 float glow=exp(-max(d,0.)*13.)*(1.-ins)*(.20+.35*hot);
 float al=max(ins*mix(.97,.35,layer),glow)*show;vec3 o=mix(light,c,ins);gl_FragColor=vec4(o*dim,al);}`;

const plane = new THREE.PlaneGeometry(1.12, 1.12, 24, 1);
const PX = 512; // canvas pixels in a metre of glass

function lines(x, text, width) {
  const out = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (x.measureText(next).width > width && line) { out.push(line); line = word; } else line = next;
  }
  return [...out, line];
}

export class Card {
  constructor(job, index, shared) {
    this.job = job;
    this.size = new THREE.Vector2(W, H);
    this.canvas = document.createElement('canvas');
    this.ink = new THREE.CanvasTexture(this.canvas);
    this.ink.colorSpace = THREE.NoColorSpace;
    this.ink.anisotropy = 8;
    const { deep, light } = KIND[job.a];
    const make = (layer) => new THREE.ShaderMaterial({
      vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false,
      uniforms: { ...shared, ink: { value: this.ink }, size: { value: this.size }, mouse: this.mouse ??= { value: new THREE.Vector2(9, 9) },
        deep: { value: new THREE.Vector3(...deep) }, light: { value: new THREE.Vector3(...light) }, seed: { value: index * 3.7 }, bend: this.bend ??= { value: .045 },
        show: this.show ??= { value: 0 }, hot: this.hot ??= { value: 0 }, open: this.open ??= { value: 0 }, dim: this.dim ??= { value: 1 }, blur: this.blur ??= { value: 1 }, layer: { value: layer } },
    });
    this.group = new THREE.Group();
    this.face = new THREE.Mesh(plane, make(0));
    this.back = new THREE.Mesh(plane, make(1));
    this.back.position.z = -.11; // the far side of the pane: seen beside the near one, it gives the glass its thickness
    this.group.add(this.back, this.face);
    this.face.card = this;
    this.buttons = [];
    this.draw();
  }

  draw(open = false) {
    const { job, canvas } = this;
    const w = this.size.x * 1.12 * PX, h = this.size.y * 1.12 * PX, m = .06 * PX * this.size.x + .15 * PX;
    canvas.width = Math.round(w); canvas.height = Math.round(h);
    const x = canvas.getContext('2d');
    this.buttons = [];
    const text = (font, color, words, top, height, width = w - 2 * m) => {
      x.font = font; x.fillStyle = color;
      for (const l of lines(x, words, width)) { x.fillText(l, m, top); top += height; }
      return top;
    };
    x.shadowColor = '#0009'; x.shadowBlur = 14; x.textBaseline = 'top';
    const small = open ? 34 : 38, name = open ? 92 : 98;
    let y = text(`500 ${small}px S`, '#ffffffd9', `${KIND[job.a].name}${job.live ? ' · şu an konuşuluyor' : ''}`, m, small * 1.3) + 14;
    x.letterSpacing = '-2px';
    y = text(`400 ${name}px N`, '#fff', job.n, y, name * 1.06) + 20;
    x.letterSpacing = '0px';
    if (!open) { text(`400 42px S`, '#ffffffeb', job.x, y, 54); }
    else {
      y = text('400 36px S', '#fffffff0', job.left, y, 50, w - 2 * m - 60) + 26;
      if (job.next) { y = text('500 30px S', '#ffffffb8', 'Sırada ne var', y, 42); text('500 36px S', '#fff', job.next, y, 50, w - 2 * m - 60); }
      let left = m; const top = h - m - 82;
      x.shadowBlur = 0;
      for (const [act, words, full] of [['konus', 'Bu işi konuşalım', true], ['bitti', 'Bitti'], ['git', 'Yerine dön']]) {
        x.font = '600 34px S'; const bw = x.measureText(words).width + 84;
        x.fillStyle = full ? '#fff' : '#ffffff2e'; x.beginPath(); x.roundRect(left, top, bw, 82, 41); x.fill();
        if (!full) { x.strokeStyle = '#ffffff80'; x.lineWidth = 2; x.stroke(); }
        x.fillStyle = full ? '#0b1620' : '#fff'; x.textBaseline = 'middle'; x.fillText(words, left + 42, top + 43); x.textBaseline = 'top';
        this.buttons.push({ act, x0: left / w, x1: (left + bw) / w, y0: 1 - (top + 82) / h, y1: 1 - top / h });
        left += bw + 22;
      }
    }
    this.ink.dispose();
    this.ink.needsUpdate = true;
  }

  buttonAt(uv) { return this.buttons.find((b) => uv.x > b.x0 && uv.x < b.x1 && uv.y > b.y0 && uv.y < b.y1); }
}
