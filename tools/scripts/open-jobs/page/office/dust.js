// A finished job, or a thing thrown away, leaves as gold dust.
import * as THREE from './lib/three.module.js';
import { hash, move } from './now.js';

const N = 2600, geo = new THREE.BufferGeometry(), place = new THREE.BufferAttribute(new Float32Array(N * 3), 3), lit = new THREE.BufferAttribute(new Float32Array(N), 1);
geo.setAttribute('position', place); geo.setAttribute('a', lit); geo.setAttribute('s', new THREE.BufferAttribute(Float32Array.from({ length: N }, (_, i) => Math.abs(Math.sin(i * 12.9898)) ** 2), 1));
export const specks = new THREE.Points(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: { px: { value: 1 } },
  vertexShader: 'attribute float a,s;varying float k;uniform float px;void main(){k=a*(1.4-s*.6);vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=px*(3.5+8.*s*s)/-v.z;}',
  fragmentShader: 'varying float k;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.9,1.15,.5)*k*pow(max(0.,1.-d),2.),1.);}' }));
specks.frustumCulled = false; specks.visible = false; specks.renderOrder = 1e6;

export function dust(c) {
  const m = c.group.matrixWorld.clone(), v = new THREE.Vector3(), { w, h } = c; specks.visible = true;
  move(3.6, (x) => {
    const s = x * 3.6;
    for (let i = 0; i < N; i++) {
      const u = hash(i), q = Math.max(0, s - u * 1.15 - hash(i + 2) * .25), k = 1 - Math.exp(-q * 1.5);
      v.set((u - .5) * w + (hash(i + .3) - .4) * k * .9 * w, (hash(i + .6) - .5) * h + k * (.15 + hash(i + .8) * .9) * h + Math.sin(q * 2 + i) * .02, (hash(i + .9) - .35) * k * 1.1).applyMatrix4(m); place.setXYZ(i, v.x, v.y, v.z);
      lit.setX(i, q > 0 ? Math.max(0, 1 - q / 2.3) ** 1.5 * (.35 + .65 * hash(i + 5)) * (.6 + .4 * Math.sin(q * 9 + i)) : 0);
    }
    place.needsUpdate = lit.needsUpdate = true;
  }, () => { specks.visible = false; });
}
