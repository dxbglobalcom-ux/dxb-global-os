// The office he stands in: he turns, walks to the glass, and calls a job to himself.
import * as THREE from 'three';
import { makeRoom, picture } from './room.js';
import { makeSky } from './sky.js';
import { makePost, pass, target } from './post.js';
import { Card, KIND } from './glass.js';

const $ = (s) => document.querySelector(s), rad = Math.PI / 180, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const ease = (x) => 1 - (1 - x) ** 4, soft = (x) => x * x * x * (x * (x * 6 - 15) + 10), turn = (a) => Math.atan2(Math.sin(a), Math.cos(a)), QUICK = new URLSearchParams(location.search).has('quick');
const canvas = $('#gl'), gl = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false });
gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.autoClear = false; gl.info.autoReset = false;
const cam = new THREE.PerspectiveCamera(50, 1, .04, 1500), twin = new THREE.PerspectiveCamera(), world = new THREE.Scene(), glass = new THREE.Scene();
const shared = { t: { value: 0 }, pano: { value: null }, mist: { value: null }, env: { value: null }, back: { value: null }, depthMap: { value: null }, res: { value: new THREE.Vector2() }, mirrorPass: { value: 0 }, trees: [[-49, 7.5, 20, .63], [97.5, 7.45, 140, .7], [-81.5, 7.45, 255, .7]] };

/* ---------- time ---------- */
let T = 0, moves = [];
const move = (length, step, end, delay = 0) => { const m = { from: T + delay, length, step, end }; moves.push(m); return m; };

/* ---------- what is in the office ---------- */
const [data] = await Promise.all([fetch('data/jobs.json').then((r) => r.json()), ...['N 300', 'N 400', 'S 400', 'S 500', 'S 600'].map((f) => document.fonts.load(`${f.slice(2)} 40px ${f[0]}`, 'Işğü')), picture('pano.jpg').then((x) => { shared.pano.value = x; }), picture('mist.jpg').then((x) => { x.wrapS = x.wrapT = THREE.MirroredRepeatWrapping; shared.mist.value = x; })]);
const place = await makeRoom(shared), sky = makeSky(shared), post = makePost(shared);
world.add(sky.group, place.room, place.floor, place.pool, place.panes);

const DESK = ['Tam Liste', 'Telefon standı videosu', 'Burger reklamı', 'Klinik listesi', 'Teklif örneği', 'Ekran görüntüsü 21 Aralık', 'Motion Graphics', 'Notlar'];
const cards = [...data.jobs.map((j) => ({ ...j })), ...DESK.map((n, i) => ({ id: `masa-${i}`, a: 'masa', n, left: 'Bilgisayarınızın masaüstünde duruyor.' }))].map((j, i) => new Card(j, i, shared));
cards.forEach((c) => { c.at = null; c.to = null; c.alive = 0; glass.add(c.group); });
const byId = (id) => cards.find((c) => c.job.id === id), today = data.today.map(byId), done = [];
const STATIONS = { bugun: { az: 0 }, bitti: { az: 0 }, gelir: { az: 66, kinds: ['gelir'] }, studyo: { az: 122, kinds: ['studyo'] }, linkler: { az: -66, kinds: ['linkler'] }, temel: { az: -122, kinds: ['temel', 'duzen', 'bilgisayar'] }, masa: { az: 180 } };
Object.values(STATIONS).forEach((s) => { s.page = 0; });
let front = 'bugun', chosen = null, hovered = null, grip = null, seated = false, started = false, seat = 0;
const open = (c) => !c.gone, listOf = (k) => cards.filter((c) => c.job.a === k && open(c) && !today.includes(c)).sort((a, b) => 'soz bak biz sira'.indexOf(a.job.g) - 'soz bak biz sira'.indexOf(b.job.g) || a.job.d - b.job.d);
const pagesOf = (name) => { const s = STATIONS[name], cut = (l) => Array.from({ length: Math.ceil(l.length / 3) }, (_, i) => l.slice(i * 3, i * 3 + 3)); return name === 'bitti' ? cut([...done].reverse()) : s.kinds ? s.kinds.flatMap((k) => cut(listOf(k))) : [[]]; };
const SPREAD = [[0], [-10.2, 10.2], [-19.4, 0, 19.4]];

// Every open job has its place; when one leaves, the others close the gap by themselves.
function arrange() {
  cards.forEach((c) => { c.station = null; });
  const put = (c, station, az, w, h, r, y, i, k = 1, order = 0) => { if (c.w !== w || c.order !== order || c.fresh) { c.size(w, h, k); c.order = order; if (c !== chosen) c.draw(false, w > 2 ? 760 : k < 1 ? 1300 : 640, order); c.fresh = false; } Object.assign(c, { station, turnOf: i, to: c.kept?.station === station ? { ...c.kept } : { az: az * rad, y, r } }); c.at ??= { ...c.to }; };
  const row = today.filter(open); [[0], [0, 28.3], [0, -28.3, 28.3]][Math.max(0, row.length - 1)].slice(0, row.length).forEach((az, i) => put(row[i], 'bugun', az, i ? 1.66 : 2.36, i ? 1.10 : 1.32, i ? 5.25 : 5.1, i ? 1.72 : 1.78, i ? i : 0, 1, i + 1));
  for (const name of ['bitti', 'gelir', 'studyo', 'linkler', 'temel']) { const s = STATIONS[name], pages = pagesOf(name); s.page = clamp(s.page, 0, Math.max(0, pages.length - 1)); pages.forEach((page, n) => page.forEach((c, i) => { put(c, name, s.az + SPREAD[page.length - 1][i], 1.66, 1.10, 5.75, 1.74, i); if (n !== s.page) c.station = null; })); }
  const things = cards.filter((c) => c.job.a === 'masa' && open(c)); things.forEach((c, i) => { put(c, 'masa', 0, .235, .155, 0, 0, i, .16); if (cam.aspect > 2.05) { c.lay = (i - (things.length - 1) / 2) * 13.8 * rad; c.row = 0; } else { const n = Math.ceil(things.length / 2); c.lay = (i % n - (n - 1) / 2) * 16.5 * rad; c.row = i < n ? 1 : 2; } });
  names();
}

/* ---------- him: where he stands, where he looks ---------- */
const me = { x: 0, z: 0, y: 1.65, toX: 0, toZ: 0, toY: 1.65, yaw: 0, toYaw: 0, pitch: .035, toPitch: .035, spin: 0, view: 0, scripted: null };
const ahead = new THREE.Vector3(), near = () => clamp((Math.hypot(me.x, me.z) - 4) / 3.2);
const BLOCKS = [[0, 6.6, 2.15], [5.0, 2.9, 2.75], ...shared.trees.map(([az, r]) => [Math.sin(az * rad) * r, -Math.cos(az * rad) * r, 1.15]), [-5.9, 3.3, 1.75]];
function step(dx, dz) {
  if (seated) rise(); let x = me.toX + dx, z = me.toZ + dz; for (const [bx, bz, br] of BLOCKS) { const d = Math.hypot(x - bx, z - bz); if (d < br) { x = bx + (x - bx) / d * br; z = bz + (z - bz) / d * br; } }
  const r = Math.hypot(x, z), most = 7.45; if (r > most) { x *= most / r; z *= most / r; } me.toX = x; me.toZ = z; walkName();
}
const walk = (m) => step(Math.sin(me.toYaw) * m, -Math.cos(me.toYaw) * m), rise = () => { seated = false; me.toY = 1.65; }, home = () => { rise(); me.toX = me.toZ = 0; walkName(); };
const face = (az, pitch = .035) => { me.spin = 0; me.toYaw += turn(az * rad - me.toYaw); me.toPitch = pitch; };
function toGlass() { let az = (Math.round((me.toYaw / rad - 20) / 20) * 20 + 20) * rad; if (Math.abs(turn(az - Math.PI)) < 30 * rad) az = me.toYaw = 128 * rad * Math.sign(turn(az)); home(); me.toX = Math.sin(az) * 7.3; me.toZ = -Math.cos(az) * 7.3; me.toPitch = -.02; step(0, 0); }
function sit() { seated = true; me.toX = 0; me.toZ = 6.62; me.toY = 1.22; face(0, -.27); }
function go(name) {
  sendBack(); if (name === 'masa') { sit(); return names('masa'); }
  const kind = STATIONS[name] ? null : name, st = kind ? Object.keys(STATIONS).find((s) => STATIONS[s].kinds?.includes(kind)) : name, s = STATIONS[st];
  if (s.kinds) { const n = pagesOf(st).findIndex((p) => p[0]?.job.a === (kind ?? s.kinds[0])); if (n >= 0 && n !== s.page) { s.page = n; } }
  if (st === 'bugun' || st === 'bitti') front = st; home(); face(s.az); arrange(); names(name);
}

/* ---------- picking, calling, sending back ---------- */
const pointer = new THREE.Vector2(9, 9), ray = new THREE.Raycaster();
const hitAt = () => { ray.setFromCamera(pointer, cam); return ray.intersectObjects(cards.filter((c) => (chosen ? c === chosen : c.u.wake.value > .5 && c.station)).map((c) => c.touch))[0]; };
function sharpen(c, isOpen) {
  c.u.blur.value = 1; if (isOpen) { c.keep = [c.w, c.h, c.u.k_.value]; c.job.a === 'masa' ? c.size(1.25, .74, .55) : c.size(2.42, 1.42); c.draw(true, c.job.a === 'masa' ? 1500 : 1080, c.order, deedsOf(c), done.includes(c)); } else { c.size(...c.keep); c.draw(false, c.w > 2 ? 760 : c.job.a === 'masa' ? 1300 : 640, c.order); }
  move(1, (x) => { c.u.blur.value = 1 - ease(x); }, null, .14);
}
const deedsOf = (c) => c.job.a === 'masa' ? [['ac', 'Aç', true], ['at', 'Çöpe at'], ['git', 'Yerine koy']] : done.includes(c) ? [['geri', 'Geri getir', true], ['git', 'Yerine dön']] : [['konus', 'Bu işi konuşalım', true], ['bitti', 'Bitti'], ['git', 'Yerine dön']];
function call(c) { if (chosen) sendBack(); chosen = c; me.spin = 0; c.holdYaw = me.toYaw; c.holdPitch = seated ? -.03 : me.toPitch; if (c.job.a === 'masa') me.toPitch = -.03; const from = c.u.open_.value; move(1.35, (x) => { c.u.open_.value = mix(from, 1, soft(x)); }); setTimeout(() => chosen === c && sharpen(c, true), 420); }
function sendBack() { const c = chosen; if (!c) return; chosen = null; if (seated) me.toPitch = -.27; if (c.keep) sharpen(c, false); c.keep = null; const from = c.u.open_.value; move(1.2, (x) => { c.u.open_.value = mix(from, 0, soft(x)); }); }
let quiet; const say = (words) => { const s = $('#say'); s.textContent = words; s.className = 'in'; clearTimeout(quiet); quiet = setTimeout(() => { s.className = ''; }, 4800); };
function act(what) {
  const c = chosen; if (what === 'git') return sendBack();
  if (what === 'konus') return say('Bu düğme, işin konuşmasını VS Code’da açacak.'); if (what === 'ac') return say(`${c.job.n} açılacak.`);
  if (what === 'geri') { sendBack(); done.splice(done.indexOf(c), 1); c.gone = false; if (c.was != null) today.splice(c.was, 0, c); go(c.was != null ? 'bugun' : c.job.a); return say(`${c.job.n} geri geldi.`); }
  chosen = null; c.gone = c.melting = true; dust(c); if (c.job.a !== 'masa') sky.celebrate(T + .7, me.yaw / rad, cards.filter((x) => x.job.a !== 'masa' && open(x)).length);
  say(c.job.a === 'masa' ? `${c.job.n} çöpe atıldı.` : `${c.job.n} bitti. Yanındakiler yerini dolduruyor.`);
  move(1.5, (x) => { c.u.gone.value = x; }, () => { c.melting = false; c.group.visible = false; c.u.open_.value = 0; if (c.keep) c.size(...c.keep); c.keep = null; c.fresh = true; c.u.gone.value = 0; c.at = null; c.alive = 0; if (c.job.a !== 'masa') { const i = today.indexOf(c); c.was = i < 0 ? null : i; if (i >= 0) today.splice(i, 1); done.push(c); } arrange(); });
}

/* ---------- gold dust ---------- */
const N = 2600, dustGeo = new THREE.BufferGeometry(), dp = new THREE.BufferAttribute(new Float32Array(N * 3), 3), da = new THREE.BufferAttribute(new Float32Array(N), 1); dustGeo.setAttribute('position', dp); dustGeo.setAttribute('a', da); dustGeo.setAttribute('s', new THREE.BufferAttribute(Float32Array.from({ length: N }, (_, i) => Math.abs(Math.sin(i * 12.9898)) ** 2), 1));
const specks = new THREE.Points(dustGeo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: { px: { value: 1 } }, vertexShader: 'attribute float a,s;varying float k;uniform float px;void main(){k=a*(1.4-s*.6);vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=px*(3.5+8.*s*s)/-v.z;}', fragmentShader: 'varying float k;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.9,1.15,.5)*k*pow(max(0.,1.-d),2.),1.);}' }));
specks.frustumCulled = false; specks.visible = false; specks.renderOrder = 1e6; glass.add(specks);
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function dust(c) { const m = c.group.matrixWorld.clone(), v = new THREE.Vector3(), w = c.w, h = c.h; specks.visible = true;
  move(3.6, (x) => { const s = x * 3.6; for (let i = 0; i < N; i++) { const u = hash(i), q = Math.max(0, s - u * 1.15 - hash(i + 2) * .25), k = 1 - Math.exp(-q * 1.5); v.set((u - .5) * w + (hash(i + .3) - .4) * k * .9 * w, (hash(i + .6) - .5) * h + k * (.15 + hash(i + .8) * .9) * h + Math.sin(q * 2 + i) * .02, (hash(i + .9) - .35) * k * 1.1).applyMatrix4(m); dp.setXYZ(i, v.x, v.y, v.z); da.setX(i, q > 0 ? Math.max(0, 1 - q / 2.3) ** 1.5 * (.35 + .65 * hash(i + 5)) * (.6 + .4 * Math.sin(q * 9 + i)) : 0); } dp.needsUpdate = da.needsUpdate = true; }, () => { specks.visible = false; }); }

/* ---------- the bar below ---------- */
let current = 'bugun', all = false;
function names(now = current) {
  current = now; const b = (k, n, c) => `<button data-k="${k}" class="${k === current ? 'on' : ''}">${n}${c == null ? '' : `<b>${c}</b>`}</button>`;
  $('#nav').innerHTML = b('bugun', 'Bugün') + `<button data-k="hepsi" aria-expanded="${all}" class="${KIND[current] && current !== 'masa' ? 'on' : ''}">${KIND[current] && current !== 'masa' ? KIND[current].name : 'Bütün işler'}</button>` + b('bitti', 'Bitenler') + b('masa', 'Masaüstüm') + '<i></i>' + b('yuru', atGlass() ? 'Geri çekil' : 'Cama yürü');
  const box = $('#kinds'); box.hidden = !all; box.innerHTML = Object.keys(KIND).filter((k) => k !== 'masa').map((k) => b(k, KIND[k].name, listOf(k).length)).join(''); pager();
}
const atGlass = () => Math.hypot(me.toX, me.toZ) > 4.5 && !seated; let wasAt = false; const walkName = () => { if (atGlass() !== wasAt) { wasAt = atGlass(); names(); } };
const facing = () => { let best = null, least = 34 * rad; for (const n of ['gelir', 'studyo', 'linkler', 'temel', ...(front === 'bitti' ? ['bitti'] : [])]) { const d = Math.abs(turn(me.yaw - STATIONS[n].az * rad)); if (d < least) { least = d; best = n; } } return best; };
let shownPage = ''; function pager() { const f = near() > .4 || seated || chosen ? null : facing(), n = f ? pagesOf(f).length : 0, p = $('#pager'), key = `${f}${n}${all}${f && STATIONS[f].page}`; if (key === shownPage) return; shownPage = key; p.hidden = n < 2 || all; if (n > 1) p.querySelector('span').textContent = `${STATIONS[f].page + 1} / ${n}`; }
const pick = (e) => { const k = e.target.closest('button')?.dataset.k; if (!k) return; if (k === 'hepsi') { all = !all; names(); return; } all = false; if (k === 'yuru') { sendBack(); atGlass() ? home() : toGlass(); names(); } else go(k); }; $('#nav').addEventListener('click', pick); $('#kinds').addEventListener('click', pick);
$('#pager').addEventListener('click', (e) => { const d = e.target.closest('button')?.dataset.s, f = facing(); if (!d || !f) return; const s = STATIONS[f], n = pagesOf(f).length; s.page = (s.page + +d + n) % n; arrange(); if (s.kinds?.length > 1) names(pagesOf(f)[s.page][0].job.a); });

/* ---------- hand ---------- */
let awake = performance.now(); const stir = () => { awake = performance.now(); };
canvas.addEventListener('pointerdown', (e) => { stir(); pointer.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); const h = hitAt(); grip = { x: e.clientX, y: e.clientY, y0: e.clientY, moved: false, card: !chosen && h ? h.object.card : null }; me.spin = 0; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => {
  stir(); pointer.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); if (!grip) return; const dx = e.clientX - grip.x, dy = e.clientY - grip.y; if (!grip.moved && Math.hypot(dx, dy) < 7) return;
  grip.moved = true; canvas.classList.add('drag'); const k = cam.fov * rad / innerHeight; grip.x = e.clientX; grip.y = e.clientY;
  if (grip.card && grip.card.job.a !== 'masa') { const c = grip.card; c.to.az += dx * k; c.to.y = clamp(c.to.y - dy * k * c.to.r, .8, 3.6); c.at.az += dx * k; c.at.y = c.to.y; return; }
  me.toYaw -= dx * k * 1.15; me.toPitch = clamp(me.toPitch + dy * k * 1.05, -.8, .95); me.spin = mix(me.spin, -dx * k * 1.15, .5);
});
const drop = () => { if (!grip) return; const g = grip; grip = null; canvas.classList.remove('drag'); if (g.card && g.moved) { if (g.y - g.y0 > innerHeight * .13) { arrange(); call(g.card); } else g.card.kept = { ...g.card.to, station: g.card.station }; return; } if (!g.moved) press(); };
canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', () => { grip = null; });
function press() { if (all) { all = false; names(); } const h = hitAt(); if (chosen) { const b = h && chosen.buttonAt(h.uv); if (b) return act(b.act); if (!h) sendBack(); return; } if (h) call(h.object.card); }
canvas.addEventListener('wheel', (e) => { e.preventDefault(); stir(); if (chosen) sendBack(); walk(-e.deltaY * .0052); }, { passive: false });
addEventListener('keydown', (e) => { stir(); const k = e.key; if (k === 'ArrowRight') me.toYaw += .5; else if (k === 'ArrowLeft') me.toYaw -= .5; else if (k === 'ArrowUp') walk(1.4); else if (k === 'ArrowDown') walk(-1.4); else if (k === 'Escape') chosen ? sendBack() : home(); });

/* ---------- each frame ---------- */
const spot = new THREE.Vector3(), before = new THREE.Vector3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), probe = new THREE.Object3D();
function aim(dt) {
  if (me.scripted) me.scripted(); else {
    if (!grip) { me.toYaw += me.spin; me.spin *= Math.exp(-dt * 3); } const k = 1 - Math.exp(-dt * 6.5), w = 1 - Math.exp(-dt * 2.3);
    me.yaw += (me.toYaw - me.yaw) * k; me.pitch += (me.toPitch - me.pitch) * k; me.x += (me.toX - me.x) * w; me.z += (me.toZ - me.z) * w; me.y += (me.toY - me.y) * w;
  }
  const yaw = me.yaw + Math.sin(T * .21) * .0032, pitch = me.pitch + Math.sin(T * .27 + 1) * .0024, n = near(), wide = 2 * Math.atan(Math.tan(41 * rad) / cam.aspect) / rad;
  cam.fov = mix(Math.max(50, wide), 38, seated ? 0 : soft(n)); cam.updateProjectionMatrix(); cam.position.set(me.x, me.y + Math.sin(T * .8) * .004, me.z);
  ahead.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)); cam.up.set(0, 1, 0); cam.lookAt(spot.copy(cam.position).add(ahead)); cam.updateMatrixWorld();
}
function set(c, dt) {
  const u = c.u, active = c.station && (c.station === 'masa' || (c.station !== 'bitti' && c.station !== 'bugun') || c.station === front), off = Math.abs(turn(me.yaw - (c.station ? STATIONS[c.station].az * rad : 0)));
  const want = c === chosen || (active && c.station === 'masa') || (active && started && near() < .45 && !seated && off < (c.station === 'bugun' ? 62 : 40) * rad), pace = want ? .95 : .55;
  c.alive = clamp(c.alive + (want ? dt / pace : -dt / pace), -(c.turnOf ?? 0) * .22 - .02, 1); const a = clamp(c.alive); u.wake.value = c.melting ? 1 : soft(clamp(a * 1.5)); if (c !== chosen && u.open_.value === 0 && !c.melting) u.blur.value = Math.max(1 - ease(clamp(a * 1.35 - .35)), c.station === 'masa' ? 1 - seat : 0);
  c.group.visible = u.wake.value > .003 && !!(c.at || c === chosen); if (!c.group.visible && !want) { if (c.to && c.station) c.at = { ...c.to }; return; }
  if (c.at && c.to && !(grip?.card === c)) { const k = 1 - Math.exp(-dt * 3.2); for (const key of ['az', 'y', 'r']) c.at[key] += (c.to[key] - c.at[key]) * k; }
  if (c.job.a === 'masa') { const r = [1.30, 1.60, 1.13][c.row ?? 0], x = Math.sin(c.lay ?? 0) * r, z = 6.45 - Math.cos(c.lay ?? 0) * r; spot.set(x, .858 + (c.row === 1 ? .118 : 0) + u.hot.value * .03, z); probe.position.copy(spot); probe.lookAt(0, 1.75, 6.62); }
  else { const lift = u.hot.value * .32 + (1 - soft(a)) * -.5; spot.set(Math.sin(c.at.az) * (c.at.r - lift), c.at.y + Math.sin(T * .55 + u.seed.value) * .014, -Math.cos(c.at.az) * (c.at.r - lift)); probe.position.copy(spot); probe.lookAt(me.x * .8, spot.y * .75 + me.y * .25, me.z * .8); }
  qa.copy(probe.quaternion); const o = u.open_.value;
  if (o > 0) { const d = (c.job.a === 'masa' ? 1.22 : 2.52) * Math.tan(25 * rad) / Math.tan(Math.min(cam.fov, 50) * rad / 2); const dy = turn(me.yaw - c.holdYaw), slack = .16, over = Math.abs(dy) > slack ? dy - Math.sign(dy) * slack : 0; if (c === chosen) { c.holdYaw += over * (1 - Math.exp(-dt * 3.2)); c.holdPitch += (clamp(me.pitch, -.22, .22) - c.holdPitch) * (1 - Math.exp(-dt * 1.1)); } before.set(Math.sin(c.holdYaw) * Math.cos(c.holdPitch), Math.sin(c.holdPitch), -Math.cos(c.holdYaw) * Math.cos(c.holdPitch)).multiplyScalar(d).add(cam.position); before.y -= seated ? 0 : .035; probe.position.copy(before); probe.lookAt(cam.position); qb.copy(probe.quaternion); const lean = Math.sin(o * Math.PI); spot.lerp(before, o); spot.y += lean * .16; qa.slerp(qb, o); }
  c.group.position.copy(spot); c.group.quaternion.copy(qa); c.group.scale.setScalar(c.job.a === 'masa' && c.row === 0 ? mix(mix(1, Math.cos(c.lay ?? 0), .85), 1, o) : 1); const m = u.mouse.value; if ((c === hovered || o > .5) && m.x < 5) { c.group.rotateY(clamp(m.x, -1.3, 1.3) * .045); c.group.rotateX(-clamp(m.y, -1, 1) * .05); }
  c.dist = spot.distanceTo(cam.position); c.halo.renderOrder = -c.dist * 100; c.body.renderOrder = c.halo.renderOrder + .5;
}
const spill = place.floor.material.uniforms; const side = new THREE.Vector3();
function shine() { const l = cards.filter((c) => c.group.visible && c.job.a !== 'masa').sort((a, b) => a.dist - b.dist); for (let i = 0; i < 8; i++) { const c = l[i], p = spill.spill.value[i]; if (!c) { p.w = 0; continue; } side.set(1, 0, 0).applyQuaternion(c.group.quaternion); const g = c.group.position, low = clamp(1.7 - (g.y - c.h / 2) * .6, .3, 1.4); p.set(g.x, g.z, c.w * .42, c.u.wake.value * (1 - c.u.gone.value) * low * (.9 + c.u.hot.value * .9)); spill.spillSide.value[i].set(side.x, side.z, 0, 0).normalize(); spill.spillTint.value[i].copy(c.u.light.value); } }

let main, comp, mirror, back, copy, half; const black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); black.needsUpdate = true; spill.mirror.value = black;
function size() {
  const dpr = Math.min(devicePixelRatio, 2), w = innerWidth, h = innerHeight; gl.setPixelRatio(dpr); gl.setSize(w, h); cam.aspect = w / h; const W = Math.round(w * dpr), HH = Math.round(h * dpr); [main, comp, mirror, back].forEach((r) => { r?.depthTexture?.dispose(); r?.dispose(); });
  main = target(W, HH, { samples: 4, depthBuffer: true }); main.depthTexture = new THREE.DepthTexture(W, HH, THREE.UnsignedIntType); comp = target(W, HH, { samples: 4, depthBuffer: false }); mirror = target(W >> 1, HH >> 1, { depthBuffer: true, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); back = target(W >> 1, HH >> 1, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  shared.back.value = back.texture; shared.depthMap.value = main.depthTexture; shared.res.value.set(W, HH); post.size(W, HH); if (started) arrange(); stir();
}
addEventListener('resize', size); size();
// a point that is not a number is dropped here: in the small blurred copy the cards look through, one such point grows into a black block
copy = pass('uniform sampler2D s;void main(){vec3 c=texture2D(s,q).rgb;gl_FragColor=vec4(any(isnan(c))||any(isinf(c))?vec3(0.):c,1.);}', { s: { value: null } });
const flipM = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1), look = new THREE.Vector3();
function draw() {
  // the room upside down, for the floor
  twin.fov = cam.fov; twin.aspect = cam.aspect; twin.near = cam.near; twin.far = cam.far; twin.position.set(cam.position.x, -cam.position.y, cam.position.z); twin.up.set(0, -1, 0); twin.lookAt(look.set(twin.position.x + ahead.x, twin.position.y - ahead.y, twin.position.z + ahead.z)); twin.updateProjectionMatrix(); twin.updateMatrixWorld();
  spill.mirrorAt.value.copy(flipM).multiply(twin.projectionMatrix).multiply(twin.matrixWorldInverse); place.floor.visible = place.pool.visible = sky.drones.visible = false; shared.mirrorPass.value = 1; gl.setRenderTarget(mirror); gl.clear(); gl.render(world, twin); gl.render(glass, twin); shared.mirrorPass.value = 0; place.floor.visible = place.pool.visible = sky.drones.visible = true; spill.mirror.value = mirror.texture;
  gl.setRenderTarget(main); gl.clear(); gl.render(world, cam); copy.u.s.value = main.texture; copy.draw(gl, back); half = true;
  gl.setRenderTarget(comp); sheet.material.uniforms.s.value = main.texture; gl.render(glass, cam); post.draw(gl, comp);
}
const sheet = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { s: { value: null }, mirrorPass: shared.mirrorPass }, vertexShader: 'varying vec2 q;uniform float mirrorPass;void main(){q=uv;gl_Position=mirrorPass>.5?vec4(9.,9.,9.,1.):vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 q;uniform sampler2D s;void main(){gl_FragColor=vec4(texture2D(s,q).rgb,1.);}' })); sheet.frustumCulled = false; sheet.renderOrder = -1e6; glass.add(sheet);

// What shiny things see: the room, looked at once from its middle; again if the graphics card ever drops the page's memory.
let seen = false; canvas.addEventListener('webglcontextrestored', () => { seen = false; });
function capture() {
  shared.env.value?.dispose?.();
  const eye = new THREE.PerspectiveCamera(90, 1, .1, 1200), one = target(768, 768, { depthBuffer: true, samples: 4 }), all_ = target(2048, 1024, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.RepeatWrapping });
  const lay = pass('uniform sampler2D s;uniform mat3 m;void main(){float a=(q.x-.5)*6.2831853,e=(q.y-.5)*3.1415927;vec3 c=m*vec3(sin(a)*cos(e),sin(e),-cos(a)*cos(e));float z=-c.z;if(z<=0.||abs(c.x)>z*1.001||abs(c.y)>z*1.001)discard;gl_FragColor=vec4(texture2D(s,c.xy/z*.5+.5).rgb,1.);}', { s: { value: null }, m: { value: new THREE.Matrix3() } });
  eye.position.set(0, 1.7, 0); place.panes.visible = false;
  for (const [x, y, z, up] of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0, 1], [0, -1, 0, -1]]) { eye.up.set(0, up ? 0 : 1, up ?? 0); eye.lookAt(x, 1.7 + y, z); eye.updateMatrixWorld(); gl.setRenderTarget(one); gl.clear(); gl.render(world, eye); lay.u.s.value = one.texture; lay.u.m.value.setFromMatrix4(eye.matrixWorldInverse); lay.draw(gl, all_); }
  shared.env.value = all_.texture; place.panes.visible = true; gl.setRenderTarget(null); one.dispose(); seen = true;
}
let last = performance.now(), times = [], beat = 0;
function frame(now) {
  requestAnimationFrame(frame); beat++; if (now - awake > 25000 && !moves.length && beat % 2) return; // at rest it breathes at half pace, and the machine rests with it
  times.push(now - last); if (times.length > 120) times.shift(); const dt = Math.min(.05, (now - last) / 1000); last = now; T += dt; shared.t.value = T;
  const cur = moves; moves = []; for (const m of cur) { const x = clamp((T - m.from) / m.length); if (T >= m.from) m.step(x); if (x < 1) moves.push(m); else m.end?.(); }
  aim(dt); seat += ((seated ? 1 : 0) - seat) * (1 - Math.exp(-dt * 3)); const h = grip?.moved && !grip.card ? null : grip?.card ? null : hitAt(); hovered = grip?.card ?? h?.object.card ?? null;
  if (h) hovered.u.mouse.value.lerp(new THREE.Vector2((h.uv.x - .5) * hovered.w, (h.uv.y - .5) * hovered.h), hovered.u.mouse.value.x > 5 ? 1 : 1 - Math.exp(-dt * 14)); canvas.classList.toggle('hit', !!h && (!chosen || !!chosen.buttonAt(h.uv)));
  for (const c of cards) { const u = c.u; u.hot.value += ((c === hovered ? 1 : 0) - u.hot.value) * (1 - Math.exp(-dt * 7)); u.dim.value += ((chosen && c !== chosen ? .16 : 1) - u.dim.value) * (1 - Math.exp(-dt * 4)); set(c, dt); }
  shine(); const px = innerHeight / 1285 * gl.getPixelRatio(); specks.material.uniforms.px.value = px * 9; sky.step(T, Math.max(.82, px) * (cam.fov > 0 ? 50 / cam.fov : 1), 1 - soft(clamp((Math.abs(turn(me.yaw - .13)) - .52) / .3))); if (beat % 12 === 0) pager(); if (!seen && !gl.getContext().isContextLost()) capture(); draw();
}
sky.counts(data.jobs.length); arrange();
if (QUICK) { started = true; $('#veil').className = 'off'; } else { // he gets up from his desk and walks into the middle of his office
  const from = { x: 0, z: 6.55, y: 1.2 }; let s0 = null; me.scripted = () => { s0 ??= T; const x = clamp((T - s0 - .9) / 5.2), e = soft(x); me.x = 0; me.z = from.z * (1 - e); me.y = mix(from.y, 1.65, soft(clamp(x * 1.9))); me.yaw = me.toYaw = Math.sin(e * Math.PI) * -.05; me.pitch = me.toPitch = mix(-.06, .035, e); if (x > .55) started = true; if (x >= 1) me.scripted = null; }; for (const n of ['pointerdown', 'wheel', 'keydown']) addEventListener(n, () => { started = true; me.scripted = null; }, { once: true }); setTimeout(() => { $('#veil').className = 'off'; }, 250); }
gl.compile(world, cam); requestAnimationFrame(frame);
window.__o = { me, cam, place, cards, act, go, sit, home, toGlass, call: (id) => call(byId(id)), sendBack, turnTo: (a) => { me.toYaw = a; }, walk: (x) => { x > .5 ? toGlass() : home(); }, fps: () => Math.round(1000 / [...times].sort((a, b) => a - b)[times.length >> 1]), chosen: () => chosen?.job.id, info: () => gl.info.render, T: () => T };
