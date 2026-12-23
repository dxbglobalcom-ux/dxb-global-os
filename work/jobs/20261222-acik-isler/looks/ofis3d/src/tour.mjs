// The whole office while it moves, drawn the way his own window draws it: a full turn from the middle, the walk to the glass, a called job, the desk.
// Counts black runs in every frame and keeps a sheet of pictures to look at. node tour.mjs <part: turn|walk|call|desk> <sheet.jpg>   (ROOT, ANGLE as in flicker.mjs; URL=http://127.0.0.1:8197 looks at his own office, clicking nothing that writes; TRIAL=1 beside it says that it is a trial record, and the called job may be finished)
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import { writeFileSync } from 'node:fs';
const [part, sheet] = process.argv.slice(2), parts = ['turn', 'walk', 'call', 'desk'];
const pw = createRequire('/home/dxb/.local/share/dxb/wa-export-20261221/bob-trial/three/')('playwright-core'), port = 8920 + parts.indexOf(part), srv = spawn('python3', ['-I', '-m', 'http.server', String(port), '--bind', '127.0.0.1', '--directory', process.env.ROOT ?? '/home/dxb/.local/share/dxb/ofis/web'], { stdio: 'ignore' }); setTimeout(() => { console.log('TIMEOUT'); srv.kill(); process.exit(2); }, 55000);
const b = await pw.chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: [`--use-angle=${process.env.ANGLE ?? 'gl-egl'}`, '--ignore-gpu-blocklist', '--enable-gpu'] }), p = await b.newPage({ viewport: { width: 1720, height: 671 } }), wrong = [];
p.on('console', (m) => m.type() === 'error' && wrong.push(m.text())); p.on('pageerror', (e) => wrong.push(String(e))); await new Promise((r) => setTimeout(r, 400));
if (process.env.URL && !process.env.TRIAL && part === 'call') { console.log('not on his own office: this part finishes a job'); process.exit(2); } await p.goto(`${process.env.URL ?? `http://127.0.0.1:${port}`}/?quick`); await p.waitForFunction(() => window.__o, null, { timeout: 15000 }); await p.waitForTimeout(2000);
const out = await p.evaluate(async (part) => {
  const o = __o, c = document.querySelector('canvas'), k = document.createElement('canvas'), s = document.createElement('canvas'), n = [], N = 72; k.width = c.width; k.height = c.height; s.width = 4 * 860; s.height = 3 * 336; const x = k.getContext('2d', { willReadFrequently: true }), y = s.getContext('2d');
  const first = o.cards.find((q) => q.job.a !== 'masa'), job = first.job.id, file = o.cards.find((q) => q.job.a === 'masa').job.id;
  if (part === 'desk') o.sit();
  for (let i = 0; i < N; i++) {
    if (part === 'turn') o.me.toYaw = o.me.yaw = i / N * Math.PI * 2;
    if (part === 'walk') { if (i % 24 === 0) { o.home(); o.me.toYaw += 2.1; } if (i % 24 === 8) o.toGlass(); }
    if (part === 'call') { if (i === 4) o.call(job); if (i > 30 && i < 50) o.me.toYaw += .03; if (i === 54) o.act('bitti'); }
    if (part === 'desk') { if (i === 20) o.call(file); if (i === 50) o.sendBack(); }
    for (let w = 0; w < (part === 'turn' ? 2 : 5); w++) await new Promise((r) => requestAnimationFrame(r));
    await new Promise((r) => requestAnimationFrame(() => { x.drawImage(c, 0, 0); r(); }));
    const d = x.getImageData(0, 0, k.width, k.height).data; let bad = 0, run = 0; for (let j = 0; j < d.length; j += 4) { if (d[j] + d[j + 1] + d[j + 2] === 0) { run++; if (run === 14) bad += 14; else if (run > 14) bad++; } else run = 0; } n.push(bad);
    if (i % 6 === 0) y.drawImage(k, (i / 6 % 4) * 860, Math.floor(i / 24) * 336, 860, 336);
  }
  return { n, pic: s.toDataURL('image/jpeg', .85), fps: o.fps() };
}, part);
writeFileSync(sheet, Buffer.from(out.pic.split(',')[1], 'base64')); console.log(part, 'black:', out.n.join(' '), '| fps', out.fps, '| errors', wrong.length, wrong.slice(0, 3)); srv.kill(); process.exit(wrong.length > 1 || out.n.some(Boolean) ? 1 : 0); // the one is the missing favicon
