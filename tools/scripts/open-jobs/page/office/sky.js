// Everything beyond the glass that moves: the city's shimmer and mist, tower beacons, a plane, the drones that write.
import * as THREE from './lib/three.module.js';
import { CITY } from './glsl.js';
import { TEXT } from './strings.mjs';

const FAR = 400, rad = Math.PI / 180;
const at = (az, el, r = FAR) => new THREE.Vector3(Math.sin(az * rad) * Math.cos(el * rad), Math.sin(el * rad), -Math.cos(az * rad) * Math.cos(el * rad)).multiplyScalar(r);
const dots = (n, colours) => {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('c', new THREE.BufferAttribute(new Float32Array(n * 4), 4));
  const p = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: colours,
    vertexShader: 'attribute vec4 c;varying vec3 k;uniform float px;void main(){k=c.rgb;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=c.a*px;}',
    fragmentShader: 'varying vec3 k;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(k*(smoothstep(.42,.12,d)+.22*pow(max(0.,1.-d),2.)),1.);}' }));
  p.frustumCulled = false; return p;
};
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const ease = (x) => x * x * x * (x * (x * 6 - 15) + 10);

// Words turned into evenly spread points, in degrees from their middle; a line break makes a second line.
function written(text, n, high) {
  const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); x.font = '500 120px S'; const lines = text.split('\n'); c.width = Math.ceil(Math.max(...lines.map((l) => x.measureText(l).width))) + 40; c.height = 40 + 150 * lines.length; x.font = '500 120px S'; x.textAlign = 'center'; lines.forEach((l, i) => x.fillText(l, c.width / 2, 130 + 150 * i));
  const d = x.getImageData(0, 0, c.width, c.height).data, inside = (u, v) => d[(Math.round(v) * c.width + Math.round(u)) * 4 + 3] > 128;
  let step = 11, pts = [];
  for (; step > 2.5; step -= .2) { pts = []; for (let r = 0, v = 4; v < c.height - 4; v += step * .866, r++) for (let u = (r % 2) * step / 2 + 4; u < c.width - 4; u += step) if (inside(u, v)) pts.push([u, v]); if (pts.length >= n * .92) break; }
  return Array.from({ length: n }, (_, i) => { const p = pts[i % pts.length], far = i >= pts.length; return far ? null : [(p[0] - c.width / 2) * high / 120, (c.height / 2 - p[1]) * high / 120]; });
}
function sphere(n, size, lift) { return Array.from({ length: n }, (_, i) => { const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996; return { ball: [r * Math.cos(a), y, r * Math.sin(a)], size, lift }; }); }

export function makeSky(shared) {
  const group = new THREE.Group(), colours = { px: { value: 1 } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(900, 64, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: shared,
    vertexShader: 'varying vec3 d;void main(){vec4 w=modelMatrix*vec4(position,1.);d=w.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: `precision highp float;varying vec3 d;${CITY}void main(){gl_FragColor=vec4(city(normalize(d)),1.);}` }));
  dome.renderOrder = -10; group.add(dome);

  const N = 1300, drones = dots(N, colours), pos = drones.geometry.attributes.position, col = drones.geometry.attributes.c;
  const A = 0; let E = 15.4; // where they fly: in the middle pane, right of the Burj; the bars of the glass stand 10 degrees to each side
  const v = new THREE.Vector3();
  // What they draw: a word, a turning globe, a tick. `tell` puts something new in the air at once; the round goes on after it.
  const words = (x, high) => written(x, N, high), tick = () => { const p = []; for (let i = 0; i < N; i++) { const f = i / N, w = (hash(i) - .5) * .62; p.push(f < .32 ? [-2.6 + f / .32 * 1.7 + w * .7, .1 - f / .32 * 1.7 + w * .7] : [-.9 + (f - .32) / .68 * 3.9 + w * .7, -1.6 + (f - .32) / .68 * 4.1 - w * .7]); } return p; };
  let count = 0, round = [], turn_ = 0, from = null, now = null, since = 0, until = 0; const move = 4.0;
  const spotOf = (shape, i, t) => {
    const p = shape[i]; if (!p) return [(hash(i) - .5) * 26, (hash(i + 9) - .5) * 5 + .6, .35];
    if (p.ball) { const a = t * .35, [x, y, z] = p.ball; return [(x * Math.cos(a) + z * Math.sin(a)) * p.size, y * p.size * .92, .45 + .55 * (z * Math.cos(a) - x * Math.sin(a))]; }
    return [p[0], p[1], 1];
  };
  const refill = () => { round = [[words(`${TEXT.greeting(new Date().getHours())}\n${TEXT.ceo}`, 2.6), 12], [words(TEXT.office.count(count), 2.8), 14], [sphere(N, 3.4, 0), 6], [words('DxB Global', 3.2), 22], [sphere(N, 3.0, 0), 6]]; };
  const change = (shape, stay, t) => { from = now ?? shape; now = shape; since = t; until = t + stay + move; };
  let done = -99;
  function fly(t, dim) {
    if (!now) { refill(); change(...round[0], t - move); }
    if (t > until) { turn_ = (turn_ + 1) % round.length; change(...round[turn_], t); }
    for (let i = 0; i < N; i++) {
      const x = ease(Math.min(1, Math.max(0, (t - since - hash(i + 3) * 1.4) / (move - 1.4)))), a = spotOf(from, i, t), b = x > 0 ? spotOf(now, i, t) : a, bow = Math.sin(x * Math.PI);
      const az = A + a[0] + (b[0] - a[0]) * x + bow * (hash(i) - .5) * 7 + .05 * Math.sin(t * 1.3 + i), el = E + a[1] + (b[1] - a[1]) * x + bow * (hash(i + 5) - .3) * 3.2 + .05 * Math.cos(t * 1.1 + i * 2);
      pos.setXYZ(i, FAR * Math.tan(az * rad), FAR * Math.tan(el * rad), -FAR);
      const lit = (a[2] + (b[2] - a[2]) * x) * (.72 + .28 * Math.sin(t * 3 + i * 7)) * (1 - .35 * bow), gold = hash(i + 11) > .82 ? .55 : 1, e = Math.min(1, t / 3) * dim;
      col.setXYZW(i, 2.6 * lit * e, 2.5 * lit * e * (gold < 1 ? .74 : 1), 2.5 * lit * e * (gold < 1 ? .38 : .96), 5.2);
    }
    pos.needsUpdate = col.needsUpdate = true;
  }
  group.add(drones);

  // red lights on the tall towers, each with its own breath; one plane crossing slowly; the finishing burst
  const PX = 2607.59, tower = (x, y) => [((x / 3600 - .5) * 360) - 16.5, Math.atan((864 - y * 16384 / 3600) / PX) / rad];
  const tops = [[1353, 117], [1321, 147], [1189, 179], [1642, 168], [1755, 153], [1795, 3], [1858, 155], [1930, 169], [2504, 147], [2827, 151], [2902, 141], [2951, 127], [3029, 156]].map(([x, y]) => tower(x, y));
  const lights = dots(tops.length + 3, colours), lp = lights.geometry.attributes.position, lc = lights.geometry.attributes.c;
  tops.forEach(([az, el], i) => { v.copy(at(az, el)); lp.setXYZ(i, v.x, v.y, v.z); });
  const blink = (t) => {
    tops.forEach((_, i) => { const b = Math.pow(Math.max(0, Math.sin(t * 1.5 + i * 1.7)), 6); lc.setXYZW(i, 3.2 * b + .12, .16 * b, .10 * b, 7); });
    const x = (t * .55) % 150 - 60, y = 9.5 + 3.5 * Math.sin((x + 60) * .012);
    [[0, 0, 1, 1, 1, .8], [-.10, -.02, 1, .1, .1, 1], [.10, -.02, .1, 1, .3, 1]].forEach(([dx, dy, r, g, b, w], j) => { v.copy(at(x + dx, y + dy)); lp.setXYZ(tops.length + j, v.x, v.y, v.z); const f = j ? .8 : (t % 1.3 < .09 ? 6 : .5); lc.setXYZW(tops.length + j, r * f, g * f, b * f, 4 * w); });
    lp.needsUpdate = lc.needsUpdate = true;
  };
  group.add(lights);

  const M = 420, fire = dots(M * 3, colours), fp = fire.geometry.attributes.position, fc = fire.geometry.attributes.c; fire.visible = false; group.add(fire);
  const burst = (t) => {
    const s = t - done; fire.visible = s < 5.5; if (!fire.visible) return;
    for (let j = 0; j < 3; j++) for (let i = 0; i < M; i++) {
      const n = j * M + i, q = s - j * .55, k = 1 - Math.exp(-Math.max(q, 0) * 1.9), y = 1 - 2 * (i + .5) / M, r = Math.sqrt(1 - y * y), a = i * 2.39996, size = [6.2, 4.2, 5][j];
      v.copy(at(burst.az + [-9, 8, 0][j] + r * Math.cos(a) * k * size, 11 + [1, 0, 4][j] + y * k * size - q * q * .28)); fp.setXYZ(n, v.x, v.y, v.z);
      const f = q > 0 ? Math.pow(Math.max(0, 1 - q / 4.2), 1.6) * (q > 1.6 ? .5 + .8 * hash(i + Math.floor(t * 14)) : 1) : 0, c = [[3.4, 1.9, .7], [2.9, 2.6, 2.2], [3.2, 1.5, .5]][j]; fc.setXYZW(n, c[0] * f, c[1] * f, c[2] * f, 4.6);
    }
    fp.needsUpdate = fc.needsUpdate = true;
  };
  return { group, drones, counts(n) { count = n; refill(); }, celebrate(t, az, left) { done = t; burst.az = az; count = left; refill(); round.splice(1, 1); turn_ = 0; change(tick(), 5.5, t); round.unshift([words(TEXT.office.leftOver(left), 3.2), 11]); turn_ = -1; setTimeout(() => { refill(); }, 24000); }, step(t, px, dim = 1, high = 15.4) { E = high; colours.px.value = px; fly(t, dim); blink(t); burst(t); } };
}
