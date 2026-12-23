// What is written on a card. The words come from the record and may be short or long: they are made smaller until all of
// them stand on the glass, and are never cut.
import { TEXT } from './strings.mjs';

const TITLE = (px) => `400 ${px}px N`, WORDS = (px, weight = 400) => `${weight} ${px}px S`;
const SMALLER = .94;

/** The text in lines no wider than `width`, broken at a space, or after a dash or an underscore of a file's name; a number stays with its word, and no line begins with a dash. */
function wrap(x, text, width) {
  const out = []; let line = '';
  const whole = String(text).replace(/(\d) (?=\p{L})/gu, '$1\u00a0').replace(/ ([-–—·]) /g, '\u00a0$1 ').split(/(?<=[ \n\t\-_])/), pieces = whole.flatMap((p) => (p.length > 24 && x.measureText(p).width > width ? p.match(/.{1,12}/gsu) : [p])); // an endless word is broken too
  for (const piece of pieces) { if (line && x.measureText((line + piece).trimEnd()).width > width) { out.push(line.trimEnd()); line = piece; } else line += piece; }
  return [...out, line.trimEnd()].filter(Boolean);
}
/** Two or three lines are made of nearly the same length, so that no single word is left alone below; a name is broken late, so that its first words stay together. */
function even(x, text, width, isName) {
  const lines = wrap(x, text, width), long = (l) => x.measureText(l).width; if (lines.length < 2 || lines.length > 3 || (isName && long(lines.at(-1)) > .3 * Math.max(...lines.map(long)))) return lines; let best = lines;
  for (let w = width * .96; w > width * .5; w *= .96) { const l = wrap(x, text, w); if (l.length > lines.length || !fits(x, l, w)) break; best = l; } return best;
}
const fits = (x, lines, width) => lines.every((l) => x.measureText(l).width <= width);

/** The words set in a font, in lines; `space` is the room between letters, in parts of the size. */
function set(x, words, font, colour, step, width, space = 0) {
  x.font = font; x.letterSpacing = `${space}px`; const lines = words ? even(x, words, width, font.endsWith('N')) : [];
  return { lines, step, fit: fits(x, lines, width), high: lines.length * step, write(left, y) { x.font = font; x.letterSpacing = `${space}px`; x.fillStyle = colour; for (const l of lines) { x.fillText(l, left, y); y += step; } x.letterSpacing = '0px'; return y; } };
}
function sign(x, kind, left, top, size, colour = '#ffffffe6', icon = kind.icon) {
  x.save(); x.translate(left, top); x.scale(size / 24, size / 24); x.strokeStyle = colour; x.lineWidth = 1.7; x.lineCap = x.lineJoin = 'round'; x.stroke(new Path2D(icon)); x.restore();
}
function shadow(x, u) { x.textBaseline = 'alphabetic'; x.shadowColor = '#000a'; x.shadowBlur = 16 * u; x.shadowOffsetY = u; }
/** One line above, as large as it may be and no wider than its room. */
function head(x, words, left, y, size, width) { let px = size; do { x.font = WORDS(px, 500); px *= SMALLER; } while (x.measureText(words).width > width && px > size * .5); x.fillStyle = '#ffffffde'; x.fillText(words, left, y); }

/** A job in its place: its kind, its name, and what is next in one line. */
export function writeResting(x, { job, kind, order, big }) {
  const { width: W, height: H } = x.canvas, u = W / (big ? 900 : 620), m = 56 * u, room = W - 2 * m, s = (big ? 28 : 25) * u; shadow(x, u);
  sign(x, kind, m, m - 2 * u, s * 1.35);
  head(x, job.live === 'working' ? TEXT.office.working : order ? TEXT.office.nth(order) : kind.name, m + s * 1.95, m + s, s, room - s * 1.95);
  let name, under; const lift = (big ? 34 : 27) * u;
  for (let k = 1; ; k *= SMALLER) {
    const px = (big ? 84 : 66) * u * k, small = (big ? 35 : 31) * u * Math.max(k, .74);
    name = set(x, job.n, TITLE(px), '#fff', px * 1.08, room, -.02 * px); under = set(x, job.x, WORDS(small), '#fffffff2', small * 1.3, room - 20 * u); name.size = px;
    const top = H - m - under.high - lift - (name.lines.length - 1) * name.step - px * .8;
    if ((name.fit && under.fit && name.lines.length <= (k < .88 ? 3 : 2) && under.lines.length <= 3 && top > m + s + 16 * u) || k < .4) break;
  }
  name.write(m - 3 * u, H - m - under.high - lift - (name.lines.length - 1) * name.step + 8 * u);
  under.write(m, H - m - (under.lines.length - 1) * under.step);
  return [];
}

/** A thing of his Desktop, lying on his desk. */
export function writeFile(x, { job, kind }) {
  const { width: W, height: H } = x.canvas, u = W / 420, m = 34 * u; let name; shadow(x, u);
  sign(x, kind, m, m * .8, 70 * u, '#ffe2bd', job.icon);
  for (let px = 40 * u; ; px *= SMALLER) { name = set(x, job.n, WORDS(px, 500), '#fff', px * 1.2, W - 2 * m); if ((name.fit && m * .8 + 78 * u + name.high < H - m * .7) || px < 17 * u) break; }
  name.write(m, H - m - (name.lines.length - 1) * name.step);
  return [];
}

/** The card that came to him: all of it, and what he can do with it. Gives the places of its buttons. */
export function writeOpen(x, { job, kind, order, deeds }) {
  const { width: W, height: H } = x.canvas, u = W / 1330, m = 74 * u, room = W - 2 * m, isFile = job.a === 'masa', bh = 74 * u, top = H - m * .86 - bh; shadow(x, u);
  sign(x, kind, m, m - 6 * u, 34 * u, '#ffffffe6', job.icon ?? kind.icon);
  const about = isFile ? [kind.name, job.about] : [order ? TEXT.office.nth(order) : kind.name, job.over ? TEXT.office.over(job.at) : TEXT.office.turn[job.g], !job.over && (job.live ? TEXT.office.live[job.live] : job.d > 0 && TEXT.office.since(job.d))];
  head(x, about.filter(Boolean).join('  ·  '), m + 50 * u, m + 20 * u, 25 * u, room - 50 * u);
  const tint = `rgb(${kind.light.map((c) => Math.round(150 + 105 * c)).join()})`; let parts;
  for (let k = 1; ; k *= SMALLER) {
    const px = 86 * u * Math.max(k, .55), small = 28.5 * u * k, wide = room * (k > .85 ? .76 : 1);
    parts = [[set(x, job.n, TITLE(px), '#fff', px * 1.03, room, -.018 * px), 0], [set(x, job.left, WORDS(small), '#ffffffeb', small * 1.44, wide), 0]];
    if (job.next) parts.push([set(x, TEXT.job.next, WORDS(small * .81, 500), tint, small * 1.33, wide), 22 * u * k], [set(x, job.next, WORDS(small, 500), '#fff', small * 1.44, wide), 0]);
    const high = m + 124 * u - 26 * u * k + parts.reduce((sum, [p, gap]) => sum + p.high + gap, 0);
    if ((parts.every(([p]) => p.fit) && (parts[0][0].lines.length <= 2 || k < .7) && high < top) || k < .3) break;
  }
  let y = m + 124 * u; parts.forEach(([p, gap], i) => { y = p.write(m, y + gap); if (!i) y -= 26 * u; });

  const buttons = []; let left = m; x.shadowBlur = 0; x.shadowOffsetY = 0;
  for (const [act, words, isFirst] of deeds) {
    x.font = WORDS(27 * u, 600); const bw = x.measureText(words).width + 70 * u; x.fillStyle = isFirst ? '#fff' : '#ffffff24'; x.beginPath(); x.roundRect(left, top, bw, bh, bh / 2); x.fill();
    if (!isFirst) { x.strokeStyle = '#ffffff8c'; x.lineWidth = 1.6 * u; x.stroke(); } x.fillStyle = isFirst ? '#0b1620' : '#fff'; x.fillText(words, left + 35 * u, top + 46.5 * u);
    buttons.push({ act, x0: left / W, x1: (left + bw) / W, y0: 1 - (top + bh) / H, y1: 1 - top / H }); left += bw + 18 * u;
  }
  return buttons;
}
