// The room: shapes and light computed in Blender (looks/ofis3d/src), its materials, its mirror of a floor, the pool outside.
import * as THREE from './lib/three.module.js';
import { CITY, LAMPS, NOISE, PRESS, SEEN } from './glsl.js';
import { TREES } from './him.js';

/** How light is laid over a folded picture: it is added, and never passes 1. */
export const SOFTLY = { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcColorFactor };
const seen = new Map();
/** A picture of the room, fetched and unpacked once however many things wear it, and unpacked beside the page's own work, so that his arrival does not wait for it. */
export const picture = (name, colour = true) => { if (!seen.has(name)) seen.set(name, fetch(`tex/${name}`).then((r) => r.blob()).then((b) => createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' })).then((image) => {
  const x = new THREE.Texture(image); x.flipY = false; x.colorSpace = colour ? THREE.SRGBColorSpace : THREE.NoColorSpace; x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = 16; x.needsUpdate = true; return x;
})); return seen.get(name); };
async function shape(name) {
  const b = await (await fetch(`data/${name}.bin`)).arrayBuffer(), n = new Uint32Array(b, 0, 1)[0];
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), g = new THREE.BufferGeometry();
  let at = 4 + n;
  for (const [key, w] of head.attributes) { g.setAttribute(key === 'light' ? 'color' : key, new THREE.BufferAttribute(new Float32Array(b, at, head.vertices * w), w)); at += head.vertices * w * 4; }
  g.setIndex(new THREE.BufferAttribute(new Uint32Array(b, at, head.indices), 1));
  head.groups.forEach(([, start, count], i) => g.addGroup(start, count, i));
  return { g, names: head.groups.map((x) => x[0]) };
}
async function light(name) {
  const b = await (await fetch(`data/${name}.light`)).arrayBuffer(), side = Math.sqrt(b.byteLength / 4);
  const x = new THREE.DataTexture(new Uint32Array(b), side, side, THREE.RGBFormat, THREE.UnsignedInt5999Type);
  x.minFilter = x.magFilter = THREE.LinearFilter; x.channel = 1; x.needsUpdate = true; return x;
}
/* What each thing is made of. `soft`: how much a cloth catches the light at its edges; `fine`: a line of shader that works on `diffuseColor` (and `shade`,
   the light that reaches it), where a picture alone would look like a model. */
const RUG = '4.844,3.098';
const LOOK = {
  marble: { map: 'marble.jpg', size: 2.6, tint: [1.7, 1.6, 1.5], rough: .15 }, travertine: { map: 'travertine.jpg', bump: 'travertine-n.jpg', size: 2.2, tint: [1.12, 1.10, 1.06], rough: .42, spec: .5, fine: 'float pit=smoothstep(.66,.82,vn(wpos.xz*47.+wpos.y*vec2(9.,190.)))*smoothstep(.5,.8,vn(wpos.xz*2.3+wpos.yy*7.));diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1)))*vec3(1.09,1.,.84),diffuseColor.rgb,.70)*1.30*(1.-.13*pit)*(.94+.12*vn(wpos.xz*3.+wpos.yy*21.));' },
  walnut: { map: 'walnut.jpg', size: 1.1, tint: [1.15, .92, .72], rough: .46 },
  reed: { map: 'walnut.jpg', size: 1.1, tint: [1.15, .92, .72], rough: .42, spec: .8, fine: 'float reed=vMapUv.y*1.1/.05,edge=abs(fract(reed)-.5)*2.,far=smoothstep(.9,.25,fwidth(reed)),deep=1.-.86*smoothstep(.58,1.,edge);shade=mix(.74,deep*(1.+.10*(1.-edge)),far);' },
  bronze: { color: [.40, .25, .135], rough: .86, metal: .85, spec: 1.1 }, brass: { color: [.90, .65, .36], rough: .30, metal: .80, spec: 1.15 },
  dark: { color: [.012, .011, .011], rough: .6 }, plaster: { color: [.6, .52, .44], rough: .95, spec: 0 }, ceiling: { color: [.05, .038, .03], rough: .85, spec: .2 },
  boucle: { map: 'boucle.jpg', bump: 'boucle-n.jpg', size: .30, tint: [.87, .955, 1.07], rough: 1, spec: 0, soft: .55, dent: .75 }, linen: { map: 'linen.jpg', bump: 'linen-n.jpg', size: .5, tint: [1.5, .9, .42], rough: 1, spec: 0 },
  velvet: { color: [.020, .070, .120], bump: 'linen-n.jpg', size: .42, rough: 1, spec: 0, soft: 2.6, dent: .35 }, silk: { color: [.25, .105, .038], bump: 'linen-n.jpg', size: .36, rough: 1, spec: 0, soft: 1.1, dent: .5 },
  rug: { map: 'rug.jpg', bump: 'rug-n.jpg', size: .9, tint: [.84, .80, .80], rough: 1, spec: 0, soft: .35, fine: `vec2 rq=wpos.xz-vec2(${RUG});float rr=length(rq),px_=fwidth(rr),pile=vn(rq*7.+vn(rq*2.1)*3.)*.6+vn(rq*41.)*.4;
    float cut=0.;for(int i=0;i<2;i++){float at_=i==0?2.10:2.02;cut=max(cut,(1.-smoothstep(.004,.010+px_*1.2,abs(rr-at_)))*min(1.,.010/(px_+.004)));}
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1)))*vec3(1.10,1.,.88),.65)*(.80+.42*pile);diffuseColor.rgb*=mix(1.,.86,smoothstep(2.017,2.023,rr)*smoothstep(2.103,2.097,rr));shade=1.-.42*cut;` },
  leather: { map: 'leather.jpg', bump: 'leather-n.jpg', size: .55, tint: [.75, .52, .40], rough: .5, spec: .7 }, chair: { map: 'chair.jpg', bump: 'chair-n.jpg', made: 'chair-arm.jpg', size: 1, rough: 1.45, spec: .8, tint: [1.05, .98, .95], dent: .35 },
  moss: { color: [.055, .085, .020], rough: 1, spec: 0, soft: .6, fine: 'float m1=vn(wpos.xz*23.),m2=vn(wpos.xz*88.+3.),m3=vn(wpos.xz*260.);diffuseColor.rgb*=(.45+1.1*m1)*(.55+.9*m2)*(.6+.8*m3);diffuseColor.r*=.8+.7*m1*m2;shade=.55+.45*smoothstep(.2,.8,m2);' },
};
const GLOW = { led: 1.75, slot: 1.65, cove: 2.1, ring: 1.85, halo: 1.0, wash: 2.2 }; // for his eye; twice as strong for the mirrors. A lamp many times brighter than white has stairs along its edge
const PLACE = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wpos;').replace('#include <project_vertex>', '#include <project_vertex>\nwpos=(modelMatrix*vec4(transformed,1.)).xyz;'); };
/** The last step of a material of the room, see `PRESS`. */
const fold = (s, shared) => { s.uniforms.press = shared.press; s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${PRESS}`).replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb=pressed(gl_FragColor.rgb);'); };
// The computed light is a little too orange for stone and cloth to show what they are; `EVEN` brings it to the white of a good warm lamp.
const EVEN = 'vec3(1.02,1.035,1.06)', DARK = 'vec3(.010,.015,.024)';

export async function makeRoom(shared) {
  const room = new THREE.Group(), stone = await picture('marble.jpg');
  const lit = async (name, map) => {
    const k = LOOK[name], m = new THREE.MeshStandardMaterial({ roughness: k.rough, metalness: k.made ? 1 : k.metal ?? 0, lightMap: map, lightMapIntensity: Math.PI });
    if (name === 'ceiling' || name === 'plaster') m.side = THREE.DoubleSide; m.color.setRGB(...(k.tint ?? k.color ?? [1, 1, 1]));
    const sized = async (file, colour) => { const x = (await picture(file, colour)).clone(); x.repeat.setScalar(1 / k.size); x.needsUpdate = true; return x; };
    if (k.map) m.map = await sized(k.map, true); if (k.bump) { m.normalMap = await sized(k.bump, false); m.normalScale.setScalar(k.dent ?? 1); } if (k.made) m.roughnessMap = m.metalnessMap = await sized(k.made, false);
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { env: shared.env, pano: shared.pano, lamps: shared.lamps, gleam: { value: k.spec ?? 1 } }); PLACE(s); fold(s, shared);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 wpos;uniform float gleam;${NOISE}${SEEN}`)
        .replace('#include <map_fragment>', `#include <map_fragment>\nfloat shade=1.;${k.fine ?? ''}`)
        .replace('#include <lights_fragment_maps>', `vec3 lmap=texture2D(lightMap,vLightMapUv).rgb*${EVEN}*mix(.035,1.,lampAt(wpos))*shade;lmap/=1.+.07*max(lmap.r,max(lmap.g,lmap.b));lmap+=${DARK}*(1.-lamps)*shade;irradiance+=lmap*lightMapIntensity;float nv=saturate(dot(geometryNormal,geometryViewDir));
          vec3 rv=inverseTransformDirection(reflect(-geometryViewDir,geometryNormal),viewMatrix);vec3 f0=mix(vec3(.04),diffuseColor.rgb,metalnessFactor);f0+=(max(vec3(1.-roughnessFactor),f0)-f0)*pow(1.-nv,5.);reflectedLight.indirectSpecular+=f0*min(seenAt(wpos,rv,max(roughnessFactor*7.,log2(length(fwidth(rv))*326.+1.))),vec3(9.))*gleam*shade*mix(.25+.75*smoothstep(.0,.06,dot(lmap,vec3(.33))),1.,metalnessFactor*.6);
          ${k.soft ? `reflectedLight.indirectSpecular+=(diffuseColor.rgb*.7+.03)*lmap*${k.soft.toFixed(2)}*pow(1.-nv,2.4);` : ''}`);
    };
    m.customProgramCacheKey = () => name; if (name === 'bronze') m.emissive.setRGB(.012, .0072, .0037); return m;
  };
  const glow = (name) => {
    if (name === 'globe') return globe(shared); const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, name === 'ring' ? .79 : .73, name === 'ring' ? .52 : .42).multiplyScalar(GLOW[name]) });
    m.onBeforeCompile = (s) => { s.uniforms.lamps = shared.lamps; s.uniforms.mirrorPass = shared.mirrorPass; PLACE(s); fold(s, shared); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 wpos;uniform float mirrorPass;${LAMPS}`).replace('#include <opaque_fragment>', 'outgoingLight*=(lampAt(wpos)+.004)*(1.+mirrorPass);\n#include <opaque_fragment>'); }; return m;
  };
  await Promise.all(['shell-2', 'ceiling-2', 'desk-2', 'soft-2'].map(async (n) => {
    const [{ g, names }, map] = await Promise.all([shape(n), light(n)]); g.computeBoundingSphere(); room.add(new THREE.Mesh(g, await Promise.all(names.map((x) => lit(x, map)))));
  }));
  { const { g, names } = await shape('light-2'); room.add(new THREE.Mesh(g, names.map(glow))); }
  { // three olive trees from one; its light was computed once, in its planter
    const { g } = await shape('tree'), [bark, twig, leaf] = await Promise.all([picture('trunk.jpg'), picture('branches.jpg'), picture('leaves.png')]);
    const wood = new THREE.MeshBasicMaterial({ map: bark, vertexColors: true }), twigs = new THREE.MeshBasicMaterial({ map: twig, vertexColors: true });
    const leaves = new THREE.MeshBasicMaterial({ map: leaf, vertexColors: true, alphaTest: .4, side: THREE.DoubleSide, alphaToCoverage: true, color: new THREE.Color(.98, 1.06, 1.75) });
    const lamps = (s) => { s.uniforms.lamps = shared.lamps; PLACE(s); fold(s, shared); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 wpos;${LAMPS}`).replace('#include <opaque_fragment>', 'outgoingLight*=mix(.05,1.,lampAt(wpos));\n#include <opaque_fragment>'); };
    wood.onBeforeCompile = twigs.onBeforeCompile = lamps; leaves.onBeforeCompile = (s) => {
      lamps(s); s.uniforms.t = shared.t; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float t;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed+=vec3(sin(t*.8+position.y*3.+position.x*5.),0.,cos(t*.7+position.x*4.))*.006*smoothstep(1.5,4.,position.y);');
      s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight+=diffuseColor.rgb/max(vColor.rgb,vec3(.02))*vec3(.022,.028,.034);\n#include <opaque_fragment>');
    };
    for (const [az, r, turn, k] of TREES) { const m = new THREE.Mesh(g, [wood, leaves, twigs]), a = az * Math.PI / 180; m.position.set(Math.sin(a) * r, .56, -Math.cos(a) * r); m.rotation.y = turn * Math.PI / 180; m.scale.setScalar(k); room.add(m); }
  }
  /* the floor: slabs cut from one great stone, polished until the whole room stands in it; each slab lies a hair differently, so a reflection breaks at its edge */
  const floor = new THREE.Mesh((await shape('floor-2')).g, new THREE.ShaderMaterial({
    uniforms: { ...shared, stone: { value: stone }, lm: { value: await light('floor-2') }, mirror: { value: null }, mirrorAt: { value: new THREE.Matrix4() }, spill: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) }, spillSide: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) }, spillTint: { value: Array.from({ length: 8 }, () => new THREE.Vector3()) } },
    vertexShader: 'varying vec3 w;varying vec4 m;varying vec2 l;uniform mat4 mirrorAt;attribute vec2 uv1;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;m=mirrorAt*q;l=uv1;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader: `precision highp float;varying vec3 w;varying vec4 m;varying vec2 l;uniform sampler2D stone,mirror,lm;uniform vec4 spill[8],spillSide[8];uniform vec3 spillTint[8];${NOISE}${LAMPS}${PRESS}
     void main(){vec2 g=w.xz/vec2(2.4,1.2);g.x+=.5*mod(floor(g.y),2.);vec2 c=floor(g),f=fract(g);float a=h1(c),b=h1(c+17.);
      vec2 q=w.xz/4.4;vec2 dx=dFdx(q),dy=dFdy(q);vec2 s=vec2(a>.5?1.:-1.,b>.5?1.:-1.);q=q*s+vec2(a,b)*7.;vec3 st=textureGrad(stone,q,dx*s,dy*s).rgb*vec3(1.9,1.8,1.7)*(.85+.3*b);
      vec2 e=min(f,1.-f)*vec2(2.4,1.2);float px=max(fwidth(w.x),fwidth(w.z)),joint=1.-smoothstep(.0012,.0016+px,min(e.x,e.y));joint*=min(1.,.004/px+.25);
      vec3 V=cameraPosition-w;float far=length(V);V/=far;float F=.045+.955*pow(1.-clamp(V.y,0.,1.),5.);
      vec2 at=m.xy/m.w+(vec2(a,b)-.5)*vec2(.0022,.0030);float soft=(.0010+.0007*min(far*.25,2.)),jig=(h1(gl_FragCoord.xy)-.5)*.5;
      vec3 r=vec3(0.);float k=0.;for(int i=-5;i<=5;i++){float o=float(i)+jig,g2=exp(-o*o*.085);r+=min(textureLod(mirror,at+vec2(mod(float(i)*2.,5.)-2.,o*2.1)*soft*vec2(.32,1.),2.1).rgb,vec3(3.2))*g2;k+=g2;}r/=k;
      vec3 li=texture2D(lm,l).rgb*${EVEN}*mix(.035,1.,lampAt(w));li/=1.+.16*max(li.r,max(li.g,li.b));for(int i=0;i<8;i++){vec4 p=spill[i];if(p.w<=0.)continue;vec2 v=w.xz-p.xy;vec2 sd=spillSide[i].xy;float x=max(abs(dot(v,sd))-p.z,0.),y=dot(v,vec2(-sd.y,sd.x));li+=spillTint[i]*p.w*exp(-(x*x*1.6+y*y*1.1));}
      vec3 o=st*li*(1.-joint*.75)+r*F*(1.-joint*.6);gl_FragColor=vec4(pressed(o),1.);}`,
  }));
  /* outside the glass: a still pool that carries the city, then its stone edge */
  const pool = new THREE.Mesh(new THREE.RingGeometry(9.1, 11.6, 160, 1), new THREE.ShaderMaterial({ uniforms: shared,
    vertexShader: 'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader: `precision highp float;varying vec3 w;${CITY}${LAMPS}${PRESS}
     float wave(vec2 p){return vn(p*vec2(.9,3.4)+vec2(t*.10,-t*.34))+.5*vn(p*vec2(2.3,8.1)+vec2(-t*.16,-t*.5))+.22*vn(p*vec2(6.,19.)+vec2(t*.2,-t*.8));}
     void main(){float r=length(w.xz);vec3 V=normalize(cameraPosition-w);float far=length(cameraPosition-w);vec2 e=vec2(.02,0.),wp=vec2(atan(w.x,w.z)*9.,r);float h=wave(wp);vec2 tilt=vec2(h-wave(wp+e.xy),h-wave(wp+e.yx));vec3 out_=vec3(w.x,0.,w.z)/r,n=normalize(vec3(0.,1.,0.)+out_*tilt.y*.62+vec3(-out_.z,0.,out_.x)*tilt.x*.5);n=normalize(mix(n,vec3(0.,1.,0.),smoothstep(3.,11.,far)*.80));
      vec3 d=reflect(-V,n);d.y=abs(d.y)+.004;float F=.03+.97*pow(1.-clamp(dot(V,n),0.,1.),5.);vec3 c=mix(vec3(.003,.009,.016),city(normalize(d)),clamp(F*1.05,0.,1.));float on=lampAt(w);
      c*=.70+.34*smoothstep(-.10,.10,tilt.y); // the far side of every small wave is darker: a plain sheet of blue becomes water
      c+=vec3(1.,.66,.36)*(exp(-(r-9.1)*7.)*(.36+2.6*max(tilt.y,0.))+exp(-(11.36-r)*16.)*.26)*on;
      float edge=smoothstep(11.36,11.37,r);c=mix(c,vec3(.10,.075,.055)*(.5+.5*vn(w.xz*30.))*(.2+.8*on),edge);gl_FragColor=vec4(pressed(c),1.);}`,
  }));
  pool.rotation.x = -Math.PI / 2; pool.position.y = -.05;
  /* the panes: a soft breath of the room's own light on the glass at night, never its lines, which read as wires in the sky */
  const panes = new THREE.Mesh(new THREE.CylinderGeometry(8.985, 8.985, 5.3, 144, 1, true), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, ...SOFTLY, uniforms: shared,
    vertexShader: 'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader: `precision highp float;varying vec3 w;uniform float atPane;${SEEN}void main(){vec3 V=normalize(cameraPosition-w),n=normalize(vec3(-w.x,0.,-w.z));float F=.035+.965*pow(1.-clamp(dot(V,n),0.,1.),5.);vec3 c=roomAt(w,reflect(-V,n),6.4).rgb;gl_FragColor=vec4(min(c,vec3(.8))*F*.15*(1.-atPane*.9),1.);}`,
  }));
  panes.position.y = 2.7;
  return { room, floor, pool, panes };
}

/** The lamp on his desk: opal glass with its bulb inside, brighter towards the middle, darker and warmer at the rim, the room in its skin. */
const globe = (shared) => new THREE.ShaderMaterial({ uniforms: shared, vertexShader: 'varying vec3 w,n;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;n=normal;gl_Position=projectionMatrix*viewMatrix*q;}',
  fragmentShader: `precision highp float;varying vec3 w,n;${SEEN}${PRESS}void main(){vec3 V=normalize(cameraPosition-w),N=normalize(n);float nv=clamp(dot(N,V),0.,1.),up=.5+.5*N.y,core=pow(nv,1.7);
   vec3 c=mix(vec3(.62,.30,.115),vec3(1.30,.90,.56),smoothstep(.0,.75,nv))*(.62+.55*up)+vec3(1.9,1.42,.95)*pow(core,3.2)*.62;c*=lampAt(w);c+=seenAt(w,reflect(-V,N),1.2)*(.035+.5*pow(1.-nv,4.));gl_FragColor=vec4(pressed(c),1.);}` });
