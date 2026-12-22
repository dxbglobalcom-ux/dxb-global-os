// What every part of the office shares: the moment, what is in his hand, and the small arithmetic of movement.
export const now = {
  T: 0, // seconds since he came in
  chosen: null, hovered: null, grip: null, // the card that came to him, the one under the mouse, what he holds
  seated: false, seat: 0, started: false,
  front: 'bugun', // what stands before him in the middle: this day's jobs, or the finished ones
};

export const $ = (s) => document.querySelector(s), rad = Math.PI / 180;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
export const ease = (x) => 1 - (1 - x) ** 4, soft = (x) => x * x * x * (x * (x * 6 - 15) + 10);
export const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

let moves = [];
/** Something that changes over `length` seconds: `step` is told how far it is, from 0 to 1, and `end` when it is there. */
export function move(length, step, end, delay = 0) { moves.push({ from: now.T + delay, length, step, end }); }
export function runMoves() {
  const current = moves; moves = [];
  for (const m of current) { const x = clamp((now.T - m.from) / m.length); if (now.T >= m.from) m.step(x); if (x < 1) moves.push(m); else m.end?.(); }
}
export const isMoving = () => moves.length > 0;

let awake = performance.now();
export const stir = () => { awake = performance.now(); }, restsFor = (t) => t - awake;

// He opens the office again while it stands open: the older window goes, so that the graphics card draws one, not two.
const door = new BroadcastChannel('dxb-ofis');
export const left = new Promise((go) => { door.onmessage = () => { window.close(); go(); }; });
door.postMessage('open');
