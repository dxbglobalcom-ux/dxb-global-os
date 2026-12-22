// The room: shapes and light computed in Blender (src/room.py, src/bake.py), its materials, its mirror of a floor, the pool outside.
import * as THREE from './lib/three.module.js';
import { CITY, NOISE, SEEN } from './glsl.js';
import { TREES } from './him.js';

const loader = new THREE.TextureLoader();
export const picture = (name, colour = true) => loader.loadAsync(`tex/${name}`).then((x) => {
  x.colorSpace = colour ? THREE.SRGBColorSpace : THREE.NoColorSpace; x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = 16; return x;
});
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
const LOOK = {
  marble: { map: 'marble.jpg', size: 2.6, tint: [1.7, 1.6, 1.5], rough: .07 }, travertine: { map: 'travertine.jpg', bump: 'travertine-n.jpg', size: 2.2, tint: [1, .96, .9], rough: .42, spec: .5 },
  walnut: { map: 'walnut.jpg', size: 1.1, tint: [1.15, .92, .72], rough: .34 }, bronze: { color: [.40, .25, .135], rough: .46, metal: .85, spec: 1.2 }, brass: { color: [.88, .62, .33], rough: .20, metal: .92, spec: 1.15 },
  dark: { color: [.012, .011, .011], rough: .6 }, plaster: { color: [.6, .52, .44], rough: .95, spec: 0 }, ceiling: { color: [.05, .038, .03], rough: .85, spec: .2 }, soil: { color: [.03, .022, .016], rough: 1, spec: 0 },
  boucle: { map: 'boucle.jpg', bump: 'boucle-n.jpg', size: .55, tint: [1, .97, .92], rough: 1, spec: 0 }, linen: { map: 'linen.jpg', bump: 'linen-n.jpg', size: .5, tint: [.5, .33, .2], rough: 1, spec: 0 },
  rug: { map: 'rug.jpg', bump: 'rug-n.jpg', size: 1.2, tint: [.80, .77, .75], rough: 1, spec: 0 }, leather: { map: 'leather.jpg', bump: 'leather-n.jpg', size: .8, tint: [.55, .42, .34], rough: .42 }, chair: { map: 'chair.jpg', size: 1, rough: .62, spec: .8 },
};
const GLOW = { led: 3.6, slot: 3.2, cove: 4, ring: 3.6, halo: 3.6, wash: 4, globe: 1.45 };

export async function makeRoom(shared) {
  const room = new THREE.Group(), stone = await picture('marble.jpg');
  const lit = async (name, map) => {
    const k = LOOK[name], m = new THREE.MeshStandardMaterial({ roughness: k.rough, metalness: k.metal ?? 0, lightMap: map, lightMapIntensity: Math.PI });
    if (name === 'ceiling' || name === 'plaster') m.side = THREE.DoubleSide; m.color.setRGB(...(k.tint ?? k.color ?? [1, 1, 1]));
    const sized = async (file, colour) => { const x = file === 'marble.jpg' ? stone.clone() : await picture(file, colour); x.repeat.setScalar(1 / k.size); x.needsUpdate = true; return x; };
    if (k.map) m.map = await sized(k.map, true); if (k.bump) m.normalMap = await sized(k.bump, false);
    m.onBeforeCompile = (s) => {
      s.uniforms.env = shared.env; s.uniforms.gleam = { value: k.spec ?? 1 };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wpos;').replace('#include <project_vertex>', '#include <project_vertex>\nwpos=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 wpos;uniform float gleam;${SEEN}`)
        .replace('#include <lights_fragment_maps>', `vec3 lmap=texture2D(lightMap,vLightMapUv).rgb;irradiance+=lmap*lightMapIntensity;
          vec3 rv=inverseTransformDirection(reflect(-geometryViewDir,geometryNormal),viewMatrix);vec3 f0=mix(vec3(.04),diffuseColor.rgb,metalnessFactor);f0+=(max(vec3(1.-roughnessFactor),f0)-f0)*pow(1.-saturate(dot(geometryNormal,geometryViewDir)),5.);reflectedLight.indirectSpecular+=f0*min(seenAt(inroom(wpos,rv),roughnessFactor*7.),vec3(9.))*gleam*mix(.25+.75*smoothstep(.0,.06,dot(lmap,vec3(.33))),1.,metalnessFactor*.6);`);
    };
    if (name === 'bronze') m.emissive.setRGB(.020, .0120, .0062); return m;
  };
  const glow = (name) => new THREE.MeshBasicMaterial({ color: new THREE.Color(1, name === 'ring' ? .78 : .71, name === 'ring' ? .50 : .38).multiplyScalar(GLOW[name]) });
  await Promise.all(['shell', 'ceiling', 'desk', 'soft'].map(async (n) => {
    const [{ g, names }, map] = await Promise.all([shape(n), light(n)]); g.computeBoundingSphere(); room.add(new THREE.Mesh(g, await Promise.all(names.map((x) => lit(x, map)))));
  }));
  { const { g, names } = await shape('light'); room.add(new THREE.Mesh(g, names.map(glow))); }
  { // three olive trees from one; its light was computed once, in its planter
    const { g } = await shape('tree'), [bark, twig, leaf] = await Promise.all([picture('trunk.jpg'), picture('branches.jpg'), picture('leaves.png')]);
    const wood = new THREE.MeshBasicMaterial({ map: bark, vertexColors: true }), twigs = new THREE.MeshBasicMaterial({ map: twig, vertexColors: true });
    const leaves = new THREE.MeshBasicMaterial({ map: leaf, vertexColors: true, alphaTest: .4, side: THREE.DoubleSide, alphaToCoverage: true, color: new THREE.Color(.98, 1.06, 1.75) });
    leaves.onBeforeCompile = (s) => {
      s.uniforms.t = shared.t; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float t;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed+=vec3(sin(t*.8+position.y*3.+position.x*5.),0.,cos(t*.7+position.x*4.))*.006*smoothstep(1.5,4.,position.y);');
      s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight+=diffuseColor.rgb/max(vColor.rgb,vec3(.02))*vec3(.022,.028,.034);\n#include <opaque_fragment>');
    };
    for (const [az, r, turn, k] of TREES) { const m = new THREE.Mesh(g, [wood, leaves, twigs]), a = az * Math.PI / 180; m.position.set(Math.sin(a) * r, .56, -Math.cos(a) * r); m.rotation.y = turn * Math.PI / 180; m.scale.setScalar(k); room.add(m); }
  }
  /* the floor: slabs cut from one great stone, polished until the whole room stands in it */
  const floor = new THREE.Mesh((await shape('floor')).g, new THREE.ShaderMaterial({
    uniforms: { ...shared, stone: { value: stone }, lm: { value: await light('floor') }, mirror: { value: null }, mirrorAt: { value: new THREE.Matrix4() }, spill: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) }, spillSide: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) }, spillTint: { value: Array.from({ length: 8 }, () => new THREE.Vector3()) } },
    vertexShader: 'varying vec3 w;varying vec4 m;varying vec2 l;uniform mat4 mirrorAt;attribute vec2 uv1;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;m=mirrorAt*q;l=uv1;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader: `precision highp float;varying vec3 w;varying vec4 m;varying vec2 l;uniform sampler2D stone,mirror,lm;uniform vec4 spill[8],spillSide[8];uniform vec3 spillTint[8];${NOISE}
     void main(){vec2 g=w.xz/vec2(2.4,1.2);g.x+=.5*mod(floor(g.y),2.);vec2 c=floor(g),f=fract(g);float a=h1(c),b=h1(c+17.);
      vec2 q=w.xz/4.4;vec2 dx=dFdx(q),dy=dFdy(q);vec2 s=vec2(a>.5?1.:-1.,b>.5?1.:-1.);q=q*s+vec2(a,b)*7.;vec3 st=textureGrad(stone,q,dx*s,dy*s).rgb*vec3(1.9,1.8,1.7)*(.85+.3*b);
      vec2 e=min(f,1.-f)*vec2(2.4,1.2);float px=max(fwidth(w.x),fwidth(w.z)),joint=1.-smoothstep(.0012,.0016+px,min(e.x,e.y));joint*=min(1.,.004/px+.25);
      vec3 V=cameraPosition-w;float far=length(V);V/=far;float F=.045+.955*pow(1.-clamp(V.y,0.,1.),5.);
      vec2 at=m.xy/m.w;at+=(vec2(vn(w.xz*2.3),vn(w.xz*2.3+40.))-.5)*vec2(.0012,.0022);float soft=.0016+.0010*min(far*.25,2.),jig=(h1(gl_FragCoord.xy)-.5);
      vec3 r=vec3(0.);float k=0.;for(int i=-6;i<=6;i++){float o=float(i)+jig,g2=exp(-o*o*.07);r+=min(textureLod(mirror,at+vec2(0.,o*soft*1.5),1.6).rgb,vec3(3.2))*g2;k+=g2;}r/=k;
      vec3 li=texture2D(lm,l).rgb;for(int i=0;i<8;i++){vec4 p=spill[i];if(p.w<=0.)continue;vec2 v=w.xz-p.xy;vec2 sd=spillSide[i].xy;float x=max(abs(dot(v,sd))-p.z,0.),y=dot(v,vec2(-sd.y,sd.x));li+=spillTint[i]*p.w*exp(-(x*x*1.6+y*y*1.1));}
      vec3 o=st*li*(1.-joint*.75)+r*F*(1.-joint*.6);gl_FragColor=vec4(o,1.);}`,
  }));
  /* outside the glass: a still pool that carries the city, then its stone edge */
  const pool = new THREE.Mesh(new THREE.RingGeometry(9.1, 11.6, 160, 1), new THREE.ShaderMaterial({ uniforms: shared,
    vertexShader: 'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader: `precision highp float;varying vec3 w;${CITY}
     float wave(vec2 p){return vn(p*2.6+t*.25)+.5*vn(p*6.1-t*.32)+.25*vn(p*13.+t*.4);}
     void main(){float r=length(w.xz);vec3 V=normalize(cameraPosition-w);float far=length(cameraPosition-w);vec2 e=vec2(.02,0.);float h=wave(w.xz);vec3 n=normalize(vec3((h-wave(w.xz+e.xy))*.55,1.,(h-wave(w.xz+e.yx))*.55));n=normalize(mix(n,vec3(0.,1.,0.),smoothstep(3.,11.,far)*.86));
      vec3 d=reflect(-V,n);d.y=abs(d.y)+.004;float F=.03+.97*pow(1.-clamp(dot(V,n),0.,1.),5.);vec3 c=mix(vec3(.004,.012,.020),city(normalize(d)),clamp(F*1.25,0.,1.));
      c+=vec3(1.,.62,.32)*(exp(-(r-9.1)*9.)*.55+exp(-(11.36-r)*16.)*.30);
      float edge=smoothstep(11.36,11.37,r);c=mix(c,vec3(.10,.075,.055)*(.5+.5*vn(w.xz*30.)),edge);gl_FragColor=vec4(c,1.);}`,
  }));
  pool.rotation.x = -Math.PI / 2; pool.position.y = -.05;
  /* the panes: what the room throws back on the glass at night */
  const panes = new THREE.Mesh(new THREE.CylinderGeometry(8.985, 8.985, 5.3, 144, 1, true), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...shared, env: shared.env },
    vertexShader: 'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader: `precision highp float;varying vec3 w;uniform float atPane;${SEEN}void main(){vec3 V=normalize(cameraPosition-w),n=normalize(vec3(-w.x,0.,-w.z));float F=.035+.965*pow(1.-clamp(dot(V,n),0.,1.),5.);vec3 c=seenAt(inroom(w,reflect(-V,n)),0.);gl_FragColor=vec4(min(c,vec3(2.5))*F*.34*(1.-atPane*.9),1.);}`,
  }));
  panes.position.y = 2.7;
  return { room, floor, pool, panes };
}
