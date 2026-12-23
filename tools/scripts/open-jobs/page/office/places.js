// Which cards there are and where each one stands. The record and his Desktop say what exists; nothing here is invented.
import { Card, KIND } from './glass.js';
import { me, near } from './him.js';
import { clamp, now, rad, turn } from './now.js';
import { TEXT, shortDate, size } from './strings.mjs';

export const cards = [];
/** The directions of the room, in degrees, each in the middle of its bay between two columns (`COLUMNS` in looks/ofis3d/src/room.py), and the kinds of job that hang there; `page`: which three are shown. */
export const STATIONS = {
  bugun: { az: 0 }, bitti: { az: 0 }, gelir: { az: 67.6, kinds: ['gelir'] }, studyo: { az: 122.6, kinds: ['studyo'] }, linkler: { az: -67.6, kinds: ['linkler'] },
  temel: { az: -122.6, kinds: ['temel', 'duzen', 'bilgisayar', 'diger'] }, masa: { az: 180 },
};
Object.values(STATIONS).forEach((s) => { s.page = 0; });
const SPREAD = [[0], [-9.5, 9.5], [-17.8, 0, 17.8]], FRONT = [[0], [0, 28.3], [0, -28.3, 28.3]], ON_DESK = 8;
const FILE_ICON = {
  program: 'M4 5h16v14H4zM4 9h16M10.5 11.5v5l4-2.5z', page: 'M4 5h16v14H4zM4 9h16M7 12.5h6M7 15.5h10', film: 'M3.5 6h17v12h-17zM10 9.2v5.6l4.8-2.8z',
  document: 'M6 3.5h8l4 4v13H6zM14 3.5v4h4M9 12h6M9 15.5h6', picture: 'M4 5h16v14H4zM4 16l4.5-4.5 4 4 2.5-2.5 5 5M15.5 9h.01',
  sound: 'M9 17.5V6l9-2v11.5M9 17.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM18 15.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z', folder: 'M3.5 6h6l2 2.5h9V19h-17z', other: 'M6 3.5h8l4 4v13H6zM14 3.5v4h4',
};
const OWN_ICON = 'DxB Ofisim.desktop'; // the door he came in by does not lie on the desk inside

/* ---------- from the record to a card ---------- */
const TURN = { his: 'soz', ours: 'biz', later: 'sira' }, LIVELY = ['working', 'waiting', 'open'];
const dayAt = (when) => new Date(new Date(/T/.test(when) ? when : `${when}T00:00`).toDateString()).getTime();
function jobOf(j, state, talks) {
  const own = j.talks.map((id) => talks.get(id)).filter(Boolean), over = j.state === 'done';
  const last = [j.last_talked, ...own.map((t) => t.last).filter(Boolean)].sort((a, b) => new Date(a) - new Date(b)).at(-1);
  return {
    id: j.id, a: KIND[j.area] ? j.area : 'diger', g: j.state === 'waits_for_his_eye' ? 'bak' : TURN[j.turn], n: j.title, x: j.brief || j.next || TEXT.job.noNext, left: j.left || j.what || TEXT.job.noLeft, next: j.next || TEXT.job.noNext,
    d: Math.max(0, Math.round((dayAt(`${state.today}`) - dayAt(last)) / 864e5)), live: over ? null : LIVELY.find((s) => own.some((t) => t.live === s)) ?? null, over,
    at: over ? j.log.findLast((e) => e.change === 'finished')?.at ?? j.last_talked : null, pick: j.today?.date === state.today ? j.today.order : 0, last,
  };
}
const fileOf = (i) => ({
  id: `masa:${i.name}`, a: 'masa', file: i.name, stamp: i.at, n: i.title, icon: FILE_ICON[i.kind], about: TEXT.desktop.kinds[i.kind], left: [i.note, [i.size !== null && size(i.size), shortDate(i.at)].filter(Boolean).join(' · ')].filter(Boolean).join('. '),
});

let written = () => {}, shared, glass;
/** `rewrite(card)` is called when the words of the card that stands before him changed. */
export function begin(uniforms, scene, rewrite) { shared = uniforms; glass = scene; written = rewrite; }
export const byId = (id) => cards.find((c) => c.job.id === id);

/** Takes a card out of the room, and out of his hand. */
export function remove(c) {
  const i = cards.indexOf(c); if (i < 0) return; cards.splice(i, 1); if (now.chosen === c) now.chosen = null; if (now.grip?.card === c) now.grip = null; if (now.hovered === c) now.hovered = null; c.dispose();
}

/** Brings the cards to what the server says is true now. */
export function take(state) {
  const talks = new Map(state.talks.map((t) => [t.id, t]));
  const wanted = [...state.jobs.map((j) => jobOf(j, state, talks)), ...(state.desktop?.items ?? []).filter((i) => i.name !== OWN_ICON).map(fileOf)]; let changed = false;
  wanted.forEach((job, rank) => {
    const c = byId(job.id), { last, ...drawn } = job, mark = JSON.stringify(drawn);
    if (!c) { const made = new Card(job, shared); Object.assign(made, { mark, rank }); cards.push(made); glass.add(made.group); changed = true; return; }
    if (c.rank !== rank && job.a === 'masa') changed = true; c.rank = rank; c.job.last = last; if (c.mark === mark) return;
    changed = true; Object.assign(c.job, job); c.mark = mark; c.colour(); c.fresh = true; if (c === now.chosen) written(c);
  });
  const ids = new Set(wanted.map((j) => j.id));
  for (const c of cards.filter((c) => !ids.has(c.job.id) && !c.melting)) { remove(c); changed = true; }
  if (changed) arrange(); return changed;
}

/* ---------- where each one stands ---------- */
const stands = (c) => !c.melting && c.job.a !== 'masa' && !c.job.over;
export const openJobs = () => cards.filter(stands), finished = () => cards.filter((c) => !c.melting && c.job.over).sort((a, b) => b.job.at.localeCompare(a.job.at));
let row = []; // before him, three at a time: all he picked for today, then, up to three, those that wait for his word or his eye, the last talked of first
function fillRow() {
  row = row.filter((c) => cards.includes(c) && stands(c)); const picked = openJobs().filter((c) => c.job.pick).sort((a, b) => a.job.pick - b.job.pick);
  const waiting = openJobs().filter((c) => 'soz bak'.includes(c.job.g)).sort((a, b) => dayAt(b.job.last) - dayAt(a.job.last) || a.rank - b.rank);
  const kinds = new Set([...picked, ...row].map((c) => c.job.a)), others = waiting.filter((c) => !kinds.has(c.job.a) && kinds.add(c.job.a)); // one of each kind before a second of any
  row = [...new Set([...picked, ...row, ...others, ...waiting])].slice(0, Math.max(3, picked.length));
}
export const inRow = (c) => row.includes(c);
export const listOf = (kind) => openJobs().filter((c) => c.job.a === kind && !row.includes(c)).sort((a, b) => 'soz bak biz sira'.indexOf(a.job.g) - 'soz bak biz sira'.indexOf(b.job.g) || a.job.d - b.job.d || a.rank - b.rank);
const things = () => cards.filter((c) => c.job.a === 'masa' && !c.melting).sort((a, b) => a.rank - b.rank);
const cut = (list, n = 3) => Array.from({ length: Math.ceil(list.length / n) }, (_, i) => list.slice(i * n, i * n + n));
export const pagesOf = (name) => (name === 'bitti' ? cut(finished()) : name === 'masa' ? cut(things(), ON_DESK) : STATIONS[name].kinds ? STATIONS[name].kinds.flatMap((k) => cut(listOf(k))) : cut(row));

function put(c, station, to, w, h, k, order, turnOf) {
  const isNew = c.order !== order || c.fresh; c.order = order; Object.assign(c, { station, turnOf });
  if (c === now.chosen) c.keep = [w, h, k]; else if (isNew || c.w !== w) { c.size(w, h, k); c.draw(); }
  if (to) { const place = c.kept?.station === station ? c.kept : to; c.to = { az: place.az, y: place.y, r: place.r }; c.at ??= { ...c.to }; }
}
/** Every card has its place; when one leaves, the others close the gap by themselves. */
export function arrange() {
  cards.forEach((c) => { if (!c.melting) c.station = null; }); fillRow();
  const day = STATIONS.bugun, days = cut(row); day.page = clamp(day.page, 0, Math.max(0, days.length - 1));
  days.forEach((page, n) => page.forEach((c, i) => { put(c, 'bugun', { az: FRONT[page.length - 1][i] * rad, y: i ? 1.72 : 1.78, r: i ? 5.25 : 5.1 }, i ? 1.66 : 2.36, i ? 1.10 : 1.32, 1, c.job.pick, i); if (n !== day.page) c.station = null; }));
  for (const name of ['bitti', 'gelir', 'studyo', 'linkler', 'temel']) {
    const s = STATIONS[name], pages = pagesOf(name); s.page = clamp(s.page, 0, Math.max(0, pages.length - 1));
    pages.forEach((page, n) => page.forEach((c, i) => { put(c, name, { az: (s.az + SPREAD[page.length - 1][i]) * rad, y: 1.74, r: 5.75 }, 1.62, 1.08, 1, c.job.over ? 0 : c.job.pick, i); if (n !== s.page) c.station = null; }));
  }
  const pages = pagesOf('masa'), desk = STATIONS.masa; desk.page = clamp(desk.page, 0, Math.max(0, pages.length - 1));
  pages.forEach((page, p) => page.forEach((c, i) => {
    put(c, 'masa', { az: 0, y: 0, r: 0 }, .34, .215, .23, 0, i); if (p !== desk.page) c.station = null; const n = Math.ceil(page.length / 2);
    c.row = i < n ? 1 : 2; const many = i < n ? n : page.length - n; c.lay = (i % n - (many - 1) / 2) * (i < n ? 15.5 : 19.5) * rad; // two rows on the desk, the far one higher
  }));
}

/** What the page of a place holds: { kind, from, to, all }, counted within its kind. */
export function pageOf(name) {
  const pages = pagesOf(name), at = STATIONS[name].page, page = pages[at] ?? [], kind = STATIONS[name].kinds ? page[0]?.job.a : name, same = (p) => !STATIONS[name].kinds || p[0]?.job.a === kind;
  const from = pages.slice(0, at).filter(same).flat().length; return { kind, from: from + 1, to: from + page.length, all: pages.filter(same).flat().length };
}

/** The place whose pages he can turn from where he looks, or null. */
export function facing() {
  if (now.chosen) return null; if (now.seated) return 'masa'; if (near() > .4) return null; let best = null, least = 34 * rad;
  for (const n of ['gelir', 'studyo', 'linkler', 'temel', now.front]) { const d = Math.abs(turn(me.yaw - STATIONS[n].az * rad)); if (d < least) { least = d; best = n; } }
  return best;
}

/* ---------- a card he moved aside stays there, also tomorrow ---------- */
const MOVED = 'ofis-yerler', read = () => { try { return JSON.parse(localStorage.getItem(MOVED)) ?? {}; } catch { return {}; } };
export function keepPlace(c) { c.kept = { ...c.to, station: c.station }; localStorage.setItem(MOVED, JSON.stringify({ ...read(), [c.job.id]: c.kept })); }
export function recallPlaces() { const kept = read(); cards.forEach((c) => { if (kept[c.job.id]) { c.kept = kept[c.job.id]; c.at = null; } }); arrange(); }
