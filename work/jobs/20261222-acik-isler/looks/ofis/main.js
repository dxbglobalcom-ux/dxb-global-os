// A trial he can stand in: a round office over Dubai that turns under his hand, with the open jobs waiting in it as glass.
import * as THREE from './three.min.js';
import { JOBS } from './data.js';
import { Card, H, KIND, W } from './card.js';

const OFFICES = [['1', 'Mermer ve bronz'], ['2', 'Açık renk taş'], ['3', 'Cam kubbe']];
const RADIUS = 6.4, STEP = .345, ROW = 1.42;
const $ = (s) => document.querySelector(s);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const ease = (x) => 1 - (1 - x) ** 4;

const gl = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
gl.outputColorSpace = THREE.LinearSRGBColorSpace;
document.body.prepend(gl.domElement);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(52, 1, .05, 200);
const shared = { pano: { value: null }, t: { value: 0 } };

/* ---------- the room ---------- */
const fade = { value: 0 }, old = { value: null };
const room = new THREE.Mesh(new THREE.SphereGeometry(60, 96, 48), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, uniforms: { ...shared, old, fade },
  vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `precision highp float;varying vec3 d;uniform sampler2D pano,old;uniform float fade,t;
   float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
   void main(){vec3 k=normalize(d);vec2 u=vec2(atan(k.x,-k.z)/6.2831853+.5,asin(k.y)/3.1415927+.5);
   vec3 a=textureLod(old,u,0.).rgb,c=textureLod(pano,u,0.).rgb;vec3 o=mix(a,c,fade);
   float lum=dot(o,vec3(.3,.6,.1)),band=smoothstep(.36,.42,u.y)*smoothstep(.62,.54,u.y);
   o+=o*band*smoothstep(.45,.85,lum)*.22*sin(t*2.+h(floor(u*vec2(900.,450.)))*40.);
   gl_FragColor=vec4(o,1.);}`,
}));
room.renderOrder = -1;
scene.add(room);
const loaded = new Map();
const load = (n) => loaded.get(n) ?? loaded.set(n, new THREE.TextureLoader().loadAsync(`${n}.jpg`).then((x) => {
  x.colorSpace = THREE.NoColorSpace; x.generateMipmaps = true; x.minFilter = THREE.LinearMipmapLinearFilter; x.anisotropy = 8; return x;
})).get(n);
let office = null;
async function enter(n) {
  if (n === office) return;
  office = n;
  document.querySelectorAll('.ofis button').forEach((b) => b.classList.toggle('on', b.dataset.n === n));
  const map = await load(n);
  old.value = shared.pano.value ?? map; shared.pano.value = map; fade.value = 0;
  move(1.4, (x) => { fade.value = x; });
}

/* ---------- time ---------- */
let T = 0, moves = [];
const move = (length, step, end, delay = 0) => moves.push({ from: T + delay, length, step, end });

/* ---------- the jobs, each kind before its own view ---------- */
const kinds = Object.keys(KIND), rank = { soz: 0, bak: 1, biz: 2, sira: 3 };
const angleOf = (kind) => kinds.indexOf(kind) * Math.PI * 2 / kinds.length;
const cards = [];
function place(kind) {
  const list = cards.filter((c) => c.job.a === kind && !c.gone).sort((a, b) => rank[a.job.g] - rank[b.job.g] || a.job.d - b.job.d);
  const seen = list.slice(0, 5), top = seen.length > 3 ? 3 : seen.length, rows = [seen.slice(0, top), seen.slice(top)].filter((r) => r.length);
  list.forEach((c) => { c.out = !seen.includes(c); });
  rows.forEach((row, r) => row.forEach((c, i) => {
    c.to = { angle: angleOf(kind) + (i - (row.length - 1) / 2) * STEP, y: rows.length === 1 ? .1 : .82 - r * ROW, far: RADIUS + r * .1 };
    c.at ??= { ...c.to };
  }));
}
JOBS.forEach((job, i) => { const c = new Card(job, i, shared); cards.push(c); scene.add(c.group); });
kinds.forEach(place);

/* ---------- looking around ---------- */
const look = { yaw: 0, pitch: -.02, toYaw: 0, toPitch: -.02, spin: 0, near: 0, toNear: 0 };
let chosen = null, hovered = null, grip = null;
const pointer = new THREE.Vector2(9, 9), ray = new THREE.Raycaster();
const ahead = new THREE.Vector3();
function aim() {
  ahead.set(Math.sin(look.yaw) * Math.cos(look.pitch), Math.sin(look.pitch), -Math.cos(look.yaw) * Math.cos(look.pitch));
  cam.position.copy(ahead).multiplyScalar(look.near * 3.2); cam.position.y *= .35;
  cam.fov = mix(52, 30, look.near); cam.updateProjectionMatrix();
  cam.lookAt(cam.position.x + ahead.x, cam.position.y + ahead.y, cam.position.z + ahead.z);
}
const turnTo = (angle) => { look.spin = 0; look.toYaw += Math.atan2(Math.sin(angle - look.toYaw), Math.cos(angle - look.toYaw)); look.toPitch = -.02; look.toNear = 0; };
const hitAt = () => { ray.setFromCamera(pointer, cam); return ray.intersectObjects(cards.filter((c) => !c.gone && !c.out && (!chosen || c === chosen)).map((c) => c.face))[0]; };

const canvas = gl.domElement;
canvas.addEventListener('pointerdown', (e) => { grip = { x: e.clientX, y: e.clientY, moved: false }; look.spin = 0; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => {
  pointer.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2);
  if (!grip) return;
  const dx = e.clientX - grip.x, dy = e.clientY - grip.y;
  if (!grip.moved && Math.hypot(dx, dy) < 6) return;
  grip.moved = true; canvas.classList.add('drag');
  const k = cam.fov * Math.PI / 180 / innerHeight;
  look.toYaw -= dx * k * 1.25; look.toPitch = clamp(look.toPitch + dy * k, -.75, .85); look.spin = -dx * k * 1.25;
  grip.x = e.clientX; grip.y = e.clientY;
});
canvas.addEventListener('pointerup', () => { const click = grip && !grip.moved; grip = null; canvas.classList.remove('drag'); if (click) press(); });
canvas.addEventListener('wheel', (e) => { e.preventDefault(); look.toNear = clamp(look.toNear - e.deltaY * .0012); }, { passive: false });
addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') look.toYaw += .5; else if (e.key === 'ArrowLeft') look.toYaw -= .5;
  else if (e.key === 'ArrowUp') look.toNear = clamp(look.toNear + .25); else if (e.key === 'ArrowDown') look.toNear = clamp(look.toNear - .25);
  else if (e.key === 'Escape') sendBack(); else if ('123'.includes(e.key)) enter(e.key);
});

/* ---------- "come here" ---------- */
function press() {
  const hit = hitAt();
  if (chosen) { const b = hit && chosen.buttonAt(hit.uv); if (b) return act(b.act); if (!hit) sendBack(); return; }
  if (hit) call(hit.object.card);
}
function sharpen(card, open) {
  card.blur.value = 1; card.size.set(open ? 2.9 : W, open ? 1.62 : H); card.draw(open);
  move(.9, (x) => { card.blur.value = 1 - ease(x); }, null, .12);
}
function call(card) {
  chosen = card; look.toNear = 0; look.spin = 0;
  move(1.25, (x) => { card.open.value = ease(x); });
  setTimeout(() => chosen === card && sharpen(card, true), 330);
}
function sendBack() {
  const card = chosen; if (!card) return;
  chosen = null; sharpen(card, false);
  move(1.1, (x) => { card.open.value = 1 - ease(x); });
}
let quiet;
function say(words) { const s = $('#say'); s.textContent = words; s.className = 'in'; clearTimeout(quiet); quiet = setTimeout(() => { s.className = ''; }, 4500); }
function act(what) {
  const card = chosen;
  if (what === 'git') return sendBack();
  if (what === 'konus') return say('Gerçek ekranda bu düğme konuşmayı VS Code’da açacak.');
  chosen = null; card.gone = true; burst(card); say(`${card.job.n} bitti. Yanındakiler yerini dolduruyor.`);
  move(.7, (x) => { card.show.value = 1 - x; }, () => { card.group.visible = false; });
  place(card.job.a); names();
}

/* ---------- gold dust ---------- */
const N = 900, dust = new THREE.BufferGeometry(), dp = new Float32Array(N * 3), da = new Float32Array(N);
dust.setAttribute('position', new THREE.BufferAttribute(dp, 3)); dust.setAttribute('a', new THREE.BufferAttribute(da, 1));
const specks = new THREE.Points(dust, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
  vertexShader: 'attribute float a;varying float k;void main(){k=a;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=26./-v.z;}',
  fragmentShader: 'varying float k;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.78,.4)*k*pow(max(0.,1.-d),2.)*2.,1.);}' }));
specks.frustumCulled = false; specks.visible = false; scene.add(specks);
const fract = (x) => x - Math.floor(x), hash = (n) => fract(Math.sin(n * 127.1 + 311.7) * 43758.5453);
function burst(card) {
  const m = card.group.matrixWorld.clone(), v = new THREE.Vector3(); specks.visible = true;
  move(2.6, (x) => { for (let i = 0; i < N; i++) { const s = x * 2.6, k = (1 - Math.exp(-s * 2)) / 2;
    v.set((hash(i) - .5) * 2.8 + (hash(i + .3) - .5) * k * 3, (hash(i + .6) - .5) * 1.5 + k * (.5 + hash(i + .8) * 2.2), (hash(i + .9) - .3) * k * 2).applyMatrix4(m);
    dp.set([v.x, v.y, v.z], i * 3); da[i] = (1 - x) ** 1.5 * (.4 + .6 * hash(i + 5)); }
  dust.attributes.position.needsUpdate = dust.attributes.a.needsUpdate = true; }, () => { specks.visible = false; });
}

/* ---------- the bars below ---------- */
function names() {
  $('.yon').innerHTML = kinds.map((k) => `<button data-k="${k}">${KIND[k].name}<b>${cards.filter((c) => c.job.a === k && !c.gone).length}</b></button>`).join('');
}
names();
$('.ofis').innerHTML = OFFICES.map(([n, name]) => `<button data-n="${n}">${n}. ${name}</button>`).join('');
$('.yon').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { sendBack(); turnTo(angleOf(b.dataset.k)); } });
$('.ofis').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) enter(b.dataset.n); });

/* ---------- each frame ---------- */
const spot = new THREE.Vector3(), face = new THREE.Vector3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), probe = new THREE.Group(), side = new THREE.Vector3();
function set(card, dt) {
  const a = card.at, to = card.to, k = 1 - Math.exp(-dt * 3.5);
  if (!to) { card.group.visible = false; return; }
  for (const key of ['angle', 'y', 'far']) a[key] += (to[key] - a[key]) * k;
  const lift = card.hot.value * .45 * (1 - card.open.value);
  spot.set(Math.sin(a.angle) * (a.far - lift), a.y + Math.sin(T * .6 + a.angle * 9) * .02, -Math.cos(a.angle) * (a.far - lift));
  probe.position.copy(spot); probe.lookAt(0, spot.y * .55, 0); qa.copy(probe.quaternion);
  const o = card.open.value;
  if (o > 0) {
    side.set(Math.cos(look.yaw), 0, Math.sin(look.yaw));
    face.copy(cam.position).addScaledVector(ahead, 3.05);
    probe.position.copy(face); probe.lookAt(cam.position); qb.copy(probe.quaternion);
    spot.lerp(face, o); spot.y += Math.sin(o * Math.PI) * .35; qa.slerp(qb, o);
  }
  card.group.position.copy(spot); card.group.quaternion.copy(qa);
  if (card === hovered || o > .5) { card.group.rotateY(card.mouse.value.x * .035); card.group.rotateX(-card.mouse.value.y * .035); }
  card.face.scale.set(card.size.x, card.size.y, 1).set(1, 1, 1);
  card.group.renderOrder = Math.round(-spot.distanceTo(cam.position) * 100);
  card.back.renderOrder = card.group.renderOrder * 2; card.face.renderOrder = card.back.renderOrder + 1;
  card.group.visible = !card.out && card.show.value > .01;
}
function size() { gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; }
addEventListener('resize', size); size();
let last = performance.now(), times = [];
function frame(now) {
  requestAnimationFrame(frame);
  times.push(now - last); if (times.length > 90) times.shift();
  const dt = Math.min(.05, (now - last) / 1000); last = now; T += dt; shared.t.value = T;
  const cur = moves; moves = [];
  for (const m of cur) { const x = clamp((T - m.from) / m.length); if (T >= m.from) m.step(x); if (x < 1) moves.push(m); else m.end?.(); }
  if (!grip) { look.toYaw += look.spin; look.spin *= Math.exp(-dt * 2.6); }
  const k = 1 - Math.exp(-dt * 6); look.yaw += (look.toYaw - look.yaw) * k; look.pitch += (look.toPitch - look.pitch) * k; look.near += (look.toNear - look.near) * (1 - Math.exp(-dt * 3));
  aim(); cam.updateMatrixWorld();
  const hit = grip?.moved ? null : hitAt(); hovered = hit?.object.card ?? null;
  if (hovered) hovered.mouse.value.set((hit.uv.x - .5) * hovered.size.x * 1.12, (hit.uv.y - .5) * hovered.size.y * 1.12);
  canvas.classList.toggle('hit', !!hovered && (!chosen || !!chosen.buttonAt(hit.uv)));
  for (const c of cards) {
    c.hot.value += ((c === hovered ? 1 : 0) - c.hot.value) * (1 - Math.exp(-dt * 8));
    c.dim.value += ((chosen && c !== chosen ? .42 : 1) - c.dim.value) * (1 - Math.exp(-dt * 5)); set(c, dt);
  }
  gl.render(scene, cam);
}
await document.fonts.load('400 40px N'); await Promise.all(['400', '500', '600'].map((w) => document.fonts.load(`${w} 20px S`)));
cards.forEach((c) => { c.draw(); });
await enter('1');
cards.filter((c) => !c.out).forEach((c, i) => { move(1, (x) => { c.show.value = ease(x); c.blur.value = 1 - ease(clamp(x * 1.2 - .2)); }, null, .6 + (Math.abs(Math.atan2(Math.sin(c.to.angle), Math.cos(c.to.angle))) * .55) + (i % 5) * .07); });
move(2.6, (x) => { look.near = look.toNear = .55 * (1 - ease(x)); });
requestAnimationFrame(frame);
window.__o = { look, cards, call, sendBack, enter, turnTo, fps: () => Math.round(1000 / [...times].sort((a, b) => a - b)[times.length >> 1]), office: () => office, chosen: () => chosen?.job.id };
