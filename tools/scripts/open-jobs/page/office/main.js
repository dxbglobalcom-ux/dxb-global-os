// The office he stands in: he turns, walks to the glass, calls a job to himself, and what he does to it is done in the record.
import * as THREE from './lib/three.module.js';
import { fold, isEmpty, listenBar, lookedAt, names, pager, say, unsay } from './bar.js';
import { dust, specks } from './dust.js';
import { DESK_LOOK, aim, comeIn, face, home, me, near, rise, sit, toGlass, walk, whenWalking, atGlass } from './him.js';
import { ask, change, listen } from './link.js';
import { $, clamp, ease, isMoving, left, mix, move, now, rad, restsFor, runMoves, soft, stir, turn } from './now.js';
import { cam, canvas, draw, furnish, gl, glass, shared, size, world } from './picture.js';
import { STATIONS, arrange, begin, byId, cards, facing, inRow, keepPlace, openJobs, pagesOf, recallPlaces, remove, take } from './places.js';
import { makeRoom, picture } from './room.js';
import { makeSky } from './sky.js';
import { TEXT } from './strings.mjs';

const QUICK = new URLSearchParams(location.search).has('quick'), { office } = TEXT;

/* ---------- the room is furnished while the server is asked ---------- */
let state = null, heard; const first = new Promise((r) => { heard = r; }); let tell = () => {};
let troubled = false; // what stands above says that something is wrong; it goes when that is over
const trouble = (words) => { troubled = true; say(words, { stay: true }); };
const hangUp = listen((s) => { state = s; heard(); tell(); }, (since) => trouble(since ? TEXT.lost(since) : office.notYet));
const fonts = ['N 300', 'N 400', 'S 400', 'S 500', 'S 600'].map((f) => document.fonts.load(`${f.slice(2)} 40px ${f[0]}`, 'Işğü'));
let place, sky;
try {
  [place] = await Promise.all([makeRoom(shared), first, ...fonts, picture('pano.jpg').then((x) => { x.wrapT = THREE.ClampToEdgeWrapping; shared.pano.value = x; }), picture('mist.jpg').then((x) => { x.wrapS = x.wrapT = THREE.MirroredRepeatWrapping; shared.mist.value = x; })]);
  sky = makeSky(shared, QUICK);
} catch (error) { $('#veil').className = 'off'; say(office.noRoom, { stay: true }); throw error; }
furnish(place, sky); glass.add(specks);

/* ---------- a card that comes and goes ---------- */
const deedsOf = ({ job }) => (job.a === 'masa' ? [['ac', office.open, true], ['at', TEXT.desktop.trash], ['git', office.putBack]]
  : job.over ? [['geri', TEXT.job.reopen, true], ['git', office.sendBack]]
    : [['konus', job.live ? TEXT.job.back : TEXT.job.talk, true], ['bitti', TEXT.job.done], job.pick ? ['birak', TEXT.job.unpickButton] : ['bugune', TEXT.job.pickButton], ['git', office.sendBack]]);
function sharpen(c, comes) {
  c.u.blur.value = 1; if (comes) { c.keep = [c.w, c.h, c.u.k_.value]; if (c.job.a === 'masa') c.size(1.25, .74, .55); else c.size(2.42, 1.42); c.draw(deedsOf(c)); } else { c.size(...c.keep); c.draw(); }
  move(1, (x) => { c.u.blur.value = 1 - ease(x); }, null, .14);
}
function call(c) {
  if (now.chosen) sendBack(); now.chosen = c; me.spin = 0; c.holdYaw = me.toYaw; c.holdPitch = now.seated ? -.03 : me.toPitch; if (c.job.a === 'masa') me.toPitch = -.03;
  const from = c.u.open_.value; move(1.35, (x) => { c.u.open_.value = mix(from, 1, soft(x)); }); setTimeout(() => now.chosen === c && sharpen(c, true), 420);
}
function sendBack() {
  const c = now.chosen; if (!c) return; now.chosen = null; if (now.seated) me.toPitch = DESK_LOOK; if (c.keep) sharpen(c, false); c.keep = null;
  const from = c.u.open_.value; move(1.2, (x) => { c.u.open_.value = mix(from, 0, soft(x)); });
}
/** It leaves for good as gold dust, and then its neighbours close the gap. */
function melt(c) {
  if (now.chosen === c) now.chosen = null; dust(c); if (now.seated) me.toPitch = DESK_LOOK;
  move(1.5, (x) => { c.u.gone.value = x; }, () => {
    c.melting = false; c.group.visible = false; c.u.open_.value = 0; if (c.keep) c.size(...c.keep); c.keep = null; c.fresh = true; c.u.gone.value = 0; c.at = null; c.alive = 0; if (c.job.a === 'masa') remove(c);
    if (!take(state)) arrange(); names();
  });
}

/* ---------- what he does is done in the record, on his Desktop, in VS Code ---------- */
let asking = false;
/** The card stays in his hand while its leaving is asked for: the server tells the new state before it answers. */
async function leave(c, wish) { c.melting = true; const r = await wish; if (!r.ok) { c.melting = false; if (!take(state)) arrange(); say(r.why); } return r.ok; }
const deeds = {
  async konus(c) { say(office.asking(c.job.n), { stay: true }); const r = await ask('open', { job: c.job.id }); unsay(); say(r.ok ? TEXT.say[r.result]?.(c.job.n) ?? TEXT.say.opened(c.job.n) : r.why); if (r.ok) sendBack(); },
  async bitti(c) {
    if (!await leave(c, change({ kind: 'finish', job: c.job.id }))) return; Object.assign(c.job, { over: true, at: new Date().toISOString() });
    melt(c); sky.celebrate(now.T + .7, me.yaw / rad, openJobs().length); say(TEXT.say.finished(c.job.n), { undo: () => deeds.geri(c) });
  },
  async geri(c) { const r = await change({ kind: 'reopen', job: c.job.id }); if (!r.ok) return say(r.why); if (now.chosen === c) sendBack(); c.job.over = false; c.fresh = true; go(null, c); say(TEXT.say.reopened(c.job.n)); },
  async bugune(c) { const r = await change({ kind: 'pick', job: c.job.id, date: state.today }); if (!r.ok) return say(r.why); sendBack(); say(office.picked(c.job.n)); },
  async birak(c) { const r = await change({ kind: 'unpick', job: c.job.id }); if (!r.ok) return say(r.why); sendBack(); say(office.unpicked(c.job.n)); },
  async ac(c) { const r = await ask('desktop', { act: 'open', name: c.job.file }); say(r.ok ? TEXT.say.thingOpened(c.job.n) : r.why); },
  async at(c) {
    const { n, file, stamp } = c.job; if (!await leave(c, ask('desktop', { act: 'trash', name: file, at: stamp }))) return; melt(c);
    say(TEXT.say.thingTrashed(n), { undo: async () => { const b = await ask('desktop', { act: 'restore', name: file }); say(b.ok ? TEXT.say.reopened(n) : b.why); } });
  },
};
async function act(what) { const c = now.chosen; if (!c || asking) return; if (what === 'git') return sendBack(); asking = true; try { await deeds[what](c); } finally { asking = false; } }
let adding = false;
async function add(text) {
  if (adding) return false; adding = true; const r = await change({ kind: 'line', text }); adding = false; if (!r.ok) { say(r.why); return false; } say(TEXT.say.added(r.job.title)); const there = byId(r.job.id); if (there) go(null, there); else born = r.job.id; return true;
}
let born = null; // the job he has just spoken of: he is shown where it hangs as soon as it does

/* ---------- where he goes ---------- */
/** To a place by its name, or to where a card hangs. */
function go(name, card) {
  sendBack(); if (card) { arrange(); name = inRow(card) ? 'bugun' : card.job.a; } if (name === 'masa') { sit(); names('masa'); if (!state.desktop) say(office.noDesktop); else if (isEmpty('masa')) say(TEXT.emptyTab.desktop); return; }
  const st = STATIONS[name] && name !== 'temel' ? name : Object.keys(STATIONS).find((s) => STATIONS[s].kinds?.includes(name)), s = STATIONS[st];
  if (s.kinds || card) { const n = pagesOf(st).findIndex((p) => (card ? p.includes(card) : p[0]?.job.a === name)); if (n >= 0) s.page = n; }
  if (st === 'bugun' || st === 'bitti') now.front = st; home(); face(s.az); arrange(); names(name); if (isEmpty(name)) say(TEXT.emptyTab.done);
}
listenBar({
  go, add, walk() { sendBack(); if (atGlass()) home(); else toGlass(); names(); },
  turnPage(f, step) { const s = STATIONS[f], n = pagesOf(f).length; s.page = (s.page + step + n) % n; arrange(); if (s.kinds?.length > 1) names(pagesOf(f)[s.page][0].job.a); else pager(); },
});
let was = false; whenWalking(() => { if (atGlass() !== was) { was = atGlass(); names(); } });

/* ---------- hand ---------- */
const pointer = new THREE.Vector2(9, 9), ray = new THREE.Raycaster();
const point = (e) => pointer.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2);
const hitAt = () => { ray.setFromCamera(pointer, cam); return ray.intersectObjects(cards.filter((c) => (now.chosen ? c === now.chosen : c.u.wake.value > .5 && c.station && !c.melting)).map((c) => c.touch))[0]; };
canvas.addEventListener('pointerdown', (e) => { stir(); point(e); const h = hitAt(); now.grip = { x: e.clientX, y: e.clientY, y0: e.clientY, moved: false, card: !now.chosen && h ? h.object.card : null }; me.spin = 0; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => {
  stir(); point(e); const { grip } = now; if (!grip) return; const dx = e.clientX - grip.x, dy = e.clientY - grip.y; if (!grip.moved && Math.hypot(dx, dy) < 7) return;
  grip.moved = true; canvas.classList.add('drag'); const k = cam.fov * rad / innerHeight; grip.x = e.clientX; grip.y = e.clientY;
  if (grip.card && grip.card.job.a !== 'masa') { const c = grip.card; c.to.az += dx * k; c.to.y = clamp(c.to.y - dy * k * c.to.r, .8, 3.6); c.at.az += dx * k; c.at.y = c.to.y; return; }
  me.toYaw -= dx * k * 1.15; me.toPitch = clamp(me.toPitch + dy * k * 1.05, -.8, .95); me.spin = mix(me.spin, -dx * k * 1.15, .5);
});
canvas.addEventListener('pointerup', () => {
  const g = now.grip; if (!g) return; now.grip = null; canvas.classList.remove('drag'); if (!g.moved) return press(); if (!g.card || g.card.job.a === 'masa' || !cards.includes(g.card)) return;
  if (g.y - g.y0 > innerHeight * .13) { arrange(); call(g.card); } else keepPlace(g.card);
});
canvas.addEventListener('pointercancel', () => { now.grip = null; canvas.classList.remove('drag'); });
function press() { fold(); const h = hitAt(); if (!now.chosen) { if (h) call(h.object.card); return; } const b = h && now.chosen.buttonAt(h.uv); if (b) act(b.act); else if (!h) sendBack(); }
canvas.addEventListener('wheel', (e) => { e.preventDefault(); stir(); if (now.chosen) sendBack(); walk(-e.deltaY * .0052); }, { passive: false });
addEventListener('keydown', (e) => { stir(); const k = e.key; if (k === 'ArrowRight') me.toYaw += .5; else if (k === 'ArrowLeft') me.toYaw -= .5; else if (k === 'ArrowUp') walk(1.4); else if (k === 'ArrowDown') walk(-1.4); else if (k === 'Escape') { if (now.chosen) sendBack(); else home(); } });

/* ---------- each frame ---------- */
const spot = new THREE.Vector3(), before = new THREE.Vector3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), probe = new THREE.Object3D(), mouse = new THREE.Vector2();
function set(c, dt) {
  const { u } = c, { T, chosen, seated } = now, isFile = c.job.a === 'masa', side = c.station === 'bugun' || c.station === 'bitti', active = c.station && (!side || c.station === now.front), off = Math.abs(turn(me.yaw - (c.station ? STATIONS[c.station].az * rad : 0)));
  const want = c === chosen || (active && isFile) || (active && now.started && near() < .45 && !seated && off < (c.station === 'bugun' ? 62 : 40) * rad), pace = want ? .95 : .55;
  c.alive = clamp(c.alive + (want ? dt / pace : -dt / pace), -(c.turnOf ?? 0) * .22 - .02, 1); const a = clamp(c.alive); u.wake.value = c.melting ? 1 : soft(clamp(a * 1.5)); if (c !== chosen && u.open_.value === 0 && !c.melting) u.blur.value = Math.max(1 - ease(clamp(a * 1.35 - .35)), isFile ? 1 - now.seat : 0);
  c.group.visible = u.wake.value > .003 && !!(c.at || c === chosen); if (!c.group.visible && !want) { if (c.to && c.station) c.at = { ...c.to }; return; } if (!c.at) return;
  if (c.to && now.grip?.card !== c) { const k = 1 - Math.exp(-dt * 3.2); for (const key of ['az', 'y', 'r']) c.at[key] += (c.to[key] - c.at[key]) * k; }
  if (isFile) { const far = c.row === 1, lean = (far ? 12 : 22) * rad, r = (far ? 1.578 : 1.173) + .1075 * Math.sin(lean), y = (far ? .932 : .781) + .1075 * Math.cos(lean) + u.hot.value * .024; spot.set(Math.sin(c.lay ?? 0) * r, y, 6.45 - Math.cos(c.lay ?? 0) * r); probe.position.copy(spot); probe.lookAt(0, y + r * Math.tan(lean), 6.45); } // it stands in the brass rail of the desk
  else { const lift = c.hover * .32 + (1 - soft(a)) * -.5; spot.set(Math.sin(c.at.az) * (c.at.r - lift), c.at.y + Math.sin(T * .55 + u.seed.value) * .014, -Math.cos(c.at.az) * (c.at.r - lift)); probe.position.copy(spot); probe.lookAt(me.x * .8, spot.y * .75 + me.y * .25, me.z * .8); }
  qa.copy(probe.quaternion); const o = u.open_.value; if (isFile) u.clear_.value = mix(.8, .42, o); // clear in its rail, frosted behind its words when it comes
  if (o > 0) {
    const d = (isFile ? 1.22 : 2.52) * Math.tan(25 * rad) / Math.tan(Math.min(cam.fov, 50) * rad / 2), dy = turn(me.yaw - c.holdYaw), slack = .16, over = Math.abs(dy) > slack ? dy - Math.sign(dy) * slack : 0; if (c === chosen) { c.holdYaw += over * (1 - Math.exp(-dt * 3.2)); c.holdPitch += (clamp(me.pitch, -.22, .22) - c.holdPitch) * (1 - Math.exp(-dt * 1.1)); }
    before.set(Math.sin(c.holdYaw) * Math.cos(c.holdPitch), Math.sin(c.holdPitch), -Math.cos(c.holdYaw) * Math.cos(c.holdPitch)).multiplyScalar(d).add(cam.position); before.y -= seated ? 0 : .035; probe.position.copy(before); probe.lookAt(cam.position); qb.copy(probe.quaternion); spot.lerp(before, o); spot.y += Math.sin(o * Math.PI) * .16; qa.slerp(qb, o);
  }
  c.group.position.copy(spot); c.group.quaternion.copy(qa); c.group.scale.setScalar(1); const m = u.mouse.value; if ((c === now.hovered || o > .5) && m.x < 5) { c.group.rotateY(clamp(m.x, -1.3, 1.3) * .045); c.group.rotateX(-clamp(m.y, -1, 1) * .05); }
  c.dist = spot.distanceTo(cam.position); c.halo.renderOrder = -c.dist * 100; c.body.renderOrder = c.halo.renderOrder + .5;
}
const spill = place.floor.material.uniforms, along = new THREE.Vector3();
/** The light of the nearest cards on the floor. */
function shine() {
  const l = cards.filter((c) => c.group.visible && c.job.a !== 'masa').sort((a, b) => a.dist - b.dist);
  for (let i = 0; i < 8; i++) { const c = l[i], p = spill.spill.value[i]; if (!c) { p.w = 0; continue; } along.set(1, 0, 0).applyQuaternion(c.group.quaternion); const g = c.group.position, low = clamp(1.7 - (g.y - c.h / 2) * .6, .3, 1.4); p.set(g.x, g.z, c.w * .42, c.u.wake.value * (1 - c.u.gone.value) * low * (.9 + c.u.hot.value * .9)); spill.spillSide.value[i].set(along.x, along.z, 0, 0).normalize(); spill.spillTint.value[i].copy(c.u.light.value); }
}
/** Whether the card that came to him stands before this one: half a word beside its edge is worse than none. */
const bearing = (c) => Math.atan2(c.group.position.x - cam.position.x, cam.position.z - c.group.position.z);
const behind = (c) => now.chosen && c !== now.chosen && !c.melting && Math.abs(turn(bearing(c) - now.chosen.holdYaw)) < 37 * rad;
let last = performance.now(), times = [], beat = 0, isOver = false, calm = 1, drawn = 0; left.then(() => { isOver = true; hangUp(); say(office.elsewhere, { stay: true }); gl.dispose(); gl.forceContextLoss(); });
function frame(t) {
  if (isOver) return; requestAnimationFrame(frame); beat++; const rests = restsFor(t) > 25000 && !isMoving(); if (rests && beat % 2) return; // at rest it breathes at half pace, and the machine rests with it
  times.push(t - last); if (times.length > 120) times.shift(); const dt = Math.min(.05, (t - last) / 1000); last = t; now.T += dt; shared.t.value = now.T; shared.lamps.value = QUICK ? 1 : clamp((now.T - .35) / 2.3); runMoves(); aim(cam, dt); shared.atPane.value = now.seated ? 0 : soft(near()); now.seat += ((now.seated ? 1 : 0) - now.seat) * (1 - Math.exp(-dt * 3));
  const { grip, chosen } = now, h = grip?.card || grip?.moved ? null : hitAt(); now.hovered = grip?.card ?? h?.object.card ?? null;
  if (h) { const m = now.hovered.u.mouse.value; m.lerp(mouse.set((h.uv.x - .5) * now.hovered.w, (h.uv.y - .5) * now.hovered.h), m.x > 5 ? 1 : 1 - Math.exp(-dt * 14)); } canvas.classList.toggle('hit', !!h && (!chosen || !!chosen.buttonAt(h.uv)));
  for (const c of cards) {
    const { u } = c, k = 1 - Math.exp(-dt * 7), breath = c.job.live === 'working' && c !== chosen ? .5 + .4 * Math.sin(now.T * 1.7) : 0; // a job someone works on now breathes with light
    c.hover += ((c === now.hovered ? 1 : 0) - c.hover) * k; u.hot.value += (Math.max(c === now.hovered ? 1 : 0, breath) - u.hot.value) * k; u.dim.value += ((chosen && c !== chosen ? .16 : 1) - u.dim.value) * (1 - Math.exp(-dt * 4)); u.show.value += ((behind(c) ? 0 : c.job.a === 'masa' && c !== chosen ? mix(.34, 1, now.seat) : 1) - u.show.value) * (1 - Math.exp(-dt * 5)); set(c, dt);
  }
  shine(); const px = innerHeight / 1285 * gl.getPixelRatio(); specks.material.uniforms.px.value = px * 9; calm += ((chosen || now.seated || cards.some((c) => c.melting) ? 0 : 1) - calm) * (1 - Math.exp(-dt * 3.5)); // no half word looks out from behind the card that came to him
  sky.sparks.position.copy(cam.position); sky.step(now.T, Math.max(.82, px) * 50 / cam.fov, calm * (1 - soft(clamp((Math.abs(turn(me.yaw)) - .52) / .3))), Math.min(mix(15.4, 12.6, shared.atPane.value), Math.atan((5.2 - cam.position.y) / (8.9 + cam.position.z)) / rad - 3.6)); // never higher than the edge of the ceiling lets him see
  if (drawn < 3 && ++drawn === 3) $('#veil').className = 'off'; if (beat % 12 === 0) pager(); draw(rests && beat % 4 === 0);
}

/* ---------- what is true now ---------- */
let counted = -1;
tell = () => {
  if (state.record.ok ? troubled : !isOver) { troubled = false; unsay(); if (!state.record.ok) trouble(TEXT.brokenRecord); } lookedAt(state.lookedAt);
  if (take(state)) names(); const n = openJobs().length; if (n !== counted) { counted = n; sky.counts(n); } if (born && byId(born)) { const c = byId(born); born = null; go(null, c); }
};
const fit = () => { size(); arrange(); stir(); }; addEventListener('resize', fit);
begin(shared, glass, (c) => { if (c.keep) c.draw(deedsOf(c)); }); size(); tell(); recallPlaces(); names();
if (QUICK) now.started = true; else comeIn();
gl.compile(world, cam); requestAnimationFrame(frame);
window.__o = { me, cam, now, cards, act, go, sit, rise, home, toGlass, facing, call: (id) => call(byId(id)), sendBack, turnTo: (a) => { me.toYaw = a; }, walk: (x) => { if (x > .5) toGlass(); else home(); }, fps: () => Math.round(1000 / [...times].sort((a, b) => a - b)[times.length >> 1]), chosen: () => now.chosen?.job.id, state: () => state };
