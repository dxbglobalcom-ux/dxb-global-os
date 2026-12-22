// The camera's own work: soft light round bright things, the film curve, a breath of grain.
import * as THREE from './lib/three.module.js';
const quadGeo = new THREE.PlaneGeometry(2, 2), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), VS = 'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}';
export const pass = (fragmentShader, uniforms, more = {}) => { const m = new THREE.Mesh(quadGeo, new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: `precision highp float;varying vec2 q;${fragmentShader}`, uniforms, depthTest: false, depthWrite: false, ...more })), s = new THREE.Scene(); m.frustumCulled = false; s.add(m); return { u: uniforms, draw: (gl, to) => { gl.setRenderTarget(to); gl.render(s, flat); } }; };
export const target = (w, h, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: THREE.HalfFloatType, depthBuffer: false, ...o });
export function makePost(shared) {
  const src = { value: null }, px = { value: new THREE.Vector2() }, LEVELS = 6; let down = [], up = [];
  const first = pass(`uniform sampler2D src;uniform vec2 px;vec3 s(vec2 o){vec3 c=min(texture2D(src,q+o*px).rgb,vec3(9.));float l=max(c.r,max(c.g,c.b));c*=smoothstep(.55,1.6,l);return c/(1.+max(c.r,max(c.g,c.b))*.25);}
   void main(){gl_FragColor=vec4((s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.25,1.);}`, { src, px });
  const D = pass(`uniform sampler2D src;uniform vec2 px;void main(){vec3 c=texture2D(src,q).rgb*4.;c+=texture2D(src,q-px).rgb+texture2D(src,q+px).rgb+texture2D(src,q+vec2(px.x,-px.y)).rgb+texture2D(src,q-vec2(px.x,-px.y)).rgb;gl_FragColor=vec4(c/8.,1.);}`, { src, px });
  const add = { value: null }, U = pass(`uniform sampler2D src,add;uniform vec2 px;void main(){vec2 h=px*.5;vec3 c=texture2D(src,q+vec2(-h.x*2.,0.)).rgb+texture2D(src,q+vec2(0.,h.y*2.)).rgb+texture2D(src,q+vec2(h.x*2.,0.)).rgb+texture2D(src,q+vec2(0.,-h.y*2.)).rgb+2.*(texture2D(src,q+vec2(-h.x,h.y)).rgb+texture2D(src,q+h).rgb+texture2D(src,q+vec2(h.x,-h.y)).rgb+texture2D(src,q-h).rgb);gl_FragColor=vec4(c/12.*.82+texture2D(add,q).rgb,1.);}`, { src, px, add });
  const last = pass(`uniform sampler2D src,glow;uniform float t;vec3 film(vec3 c){float x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o*.35;vec3 c0=c;float p=max(c.r,max(c.g,c.b)),s=.72;if(p<s)return c;float d=1.-s,n=1.-d*d/(p+d-s);c*=n/p;float g=1.-1./(.16*(p-n)+1.);vec3 k=mix(c0,s+d*(1.-exp(-(c0-s)/d)),step(s,c0));return mix(mix(c,vec3(n),g),k,.6);}
   void main(){vec3 c=texture2D(src,q).rgb+texture2D(glow,q).rgb*.17;vec2 v=(q-.5)*vec2(1.,.8);c*=1.-dot(v,v)*.42;c=film(max(c,0.));c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
   float g=fract(sin(dot(gl_FragCoord.xy+fract(t)*97.,vec2(12.9898,78.233)))*43758.5453);gl_FragColor=vec4(c+(g-.5)*.011,1.);}`, { src, glow: { value: null }, t: shared.t });
  return {
    size(w, h) { [...down, ...up].forEach((r) => r.dispose()); down = Array.from({ length: LEVELS }, (_, i) => target(w >> (i + 1), h >> (i + 1))); up = down.slice(0, -1).map((r) => target(r.width, r.height)); },
    draw(gl, from) {
      src.value = from.texture; px.value.set(1 / from.width, 1 / from.height); first.draw(gl, down[0]);
      for (let i = 1; i < LEVELS; i++) { src.value = down[i - 1].texture; px.value.set(1 / down[i - 1].width, 1 / down[i - 1].height); D.draw(gl, down[i]); }
      let low = down[LEVELS - 1]; for (let i = LEVELS - 2; i >= 0; i--) { src.value = low.texture; add.value = down[i].texture; px.value.set(1 / low.width, 1 / low.height); U.draw(gl, up[i]); low = up[i]; }
      src.value = from.texture; last.u.glow.value = low.texture; last.draw(gl, null);
    },
  };
}
