// Him: where he stands and looks, how he walks, sits down and turns.
import * as THREE from './lib/three.module.js';
import { clamp, mix, now, rad, soft, turn } from './now.js';

export const TREES = [[-50.5, 7.4, 20, .63], [97.5, 7.45, 140, .7], [-81.5, 7.45, 255, .7]]; // where it is, how far, its turn, its size
export const me = { x: 0, z: 0, y: 1.65, toX: 0, toZ: 0, toY: 1.65, yaw: 0, toYaw: 0, pitch: .035, toPitch: .035, spin: 0, scripted: null };
export const ahead = new THREE.Vector3(), near = () => clamp((Math.hypot(me.x, me.z) - 4) / 3.2);
export const atGlass = () => Math.hypot(me.toX, me.toZ) > 4.5 && !now.seated;
// What he cannot walk through: the desk, the sofa, the trees, the two chairs.
const BLOCKS = [[0, 6.6, 2.15], [4.84, 3.1, 2.75], ...TREES.map(([az, r]) => [Math.sin(az * rad) * r, -Math.cos(az * rad) * r, 1.15]), [-5.9, 3.3, 1.75]];

let onWalk = () => {}; export const whenWalking = (f) => { onWalk = f; };
function step(dx, dz) {
  if (now.seated) rise(); let x = me.toX + dx, z = me.toZ + dz;
  for (const [bx, bz, br] of BLOCKS) { const d = Math.hypot(x - bx, z - bz); if (d < br) { x = bx + (x - bx) / d * br; z = bz + (z - bz) / d * br; } }
  const r = Math.hypot(x, z), most = 7.45; if (r > most) { x *= most / r; z *= most / r; } me.toX = x; me.toZ = z; onWalk();
}
export const walk = (m) => step(Math.sin(me.toYaw) * m, -Math.cos(me.toYaw) * m);
export const rise = () => { now.seated = false; me.toY = 1.65; }, home = () => { rise(); me.toX = me.toZ = 0; onWalk(); };
export const face = (az, pitch = .035) => { me.spin = 0; me.toYaw += turn(az * rad - me.toYaw); me.toPitch = pitch; };
const PANES = [0, 26.8, 49.6, 67.6, 85.6, 104.6, 122.6, 140.6].flatMap((a) => [a, -a]); // the middle of every pane: at the glass no bar and no column stands before him
export function toGlass() {
  const [az] = PANES.map((a) => a * rad).sort((a, b) => Math.abs(turn(me.toYaw - a)) - Math.abs(turn(me.toYaw - b))); me.toYaw += turn(az - me.toYaw);
  home(); me.toX = Math.sin(az) * 7.3; me.toZ = -Math.cos(az) * 7.3; me.toPitch = -.02; step(0, 0);
}
export const DESK_LOOK = -.205;
export function sit() { now.seated = true; me.toX = 0; me.toZ = 6.62; me.toY = 1.22; face(0, DESK_LOOK); }

/** The camera of this moment: his eyes, with a breath in them. */
export function aim(cam, dt) {
  if (me.scripted) me.scripted(); else {
    if (!now.grip) { me.toYaw += me.spin; me.spin *= Math.exp(-dt * 3); } const k = 1 - Math.exp(-dt * 6.5), w = 1 - Math.exp(-dt * 2.3);
    me.yaw += (me.toYaw - me.yaw) * k; me.pitch += (me.toPitch - me.pitch) * k; me.x += (me.toX - me.x) * w; me.z += (me.toZ - me.z) * w; me.y += (me.toY - me.y) * w;
  }
  const { T } = now, yaw = me.yaw + Math.sin(T * .21) * .0032, pitch = me.pitch + Math.sin(T * .27 + 1) * .0024, wide = 2 * Math.atan(Math.tan(41 * rad) / cam.aspect) / rad;
  cam.fov = mix(Math.max(50, wide), 38, now.seated ? 0 : soft(near())); cam.updateProjectionMatrix(); cam.position.set(me.x, me.y + Math.sin(T * .8) * .004, me.z);
  ahead.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)); cam.up.set(0, 1, 0); cam.lookAt(cam.position.clone().add(ahead)); cam.updateMatrixWorld();
}

/** He comes in: already walking when the picture opens, slower and slower until he stands in the middle; any touch of his hand ends it. */
export function comeIn() {
  const from = 3.9; let s0 = null; me.z = me.toZ = from;
  me.scripted = () => {
    s0 ??= now.T; const x = clamp((now.T - s0) / 5.4), e = 1 - (1 - x) ** 2.7; me.x = me.toX = Math.sin(e * Math.PI) * -.16; me.z = me.toZ = from * (1 - e); me.y = 1.65;
    me.yaw = me.toYaw = (1 - e) * -.085; me.pitch = me.toPitch = mix(.052, .035, e); if (now.T - s0 > 1.9) now.started = true; if (x >= 1) me.scripted = null;
  };
  for (const n of ['pointerdown', 'wheel', 'keydown']) addEventListener(n, () => { now.started = true; if (me.scripted) { me.scripted = null; me.toX = me.toZ = 0; } }, { once: true });
}
