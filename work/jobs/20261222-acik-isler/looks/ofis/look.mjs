// node look.mjs <address> <out folder>: opens the trial, turns, calls a job, sends it back; photographs each step.
import { createRequire } from 'node:module';
const pw = createRequire('/home/dxb/.local/share/dxb/wa-export-20261221/bob-trial/three/')('playwright-core');
const [, , address, out, W = '3440', H = '1285'] = process.argv;
const b = await pw.chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--use-angle=vulkan', '--enable-features=Vulkan', '--ignore-gpu-blocklist', '--enable-gpu'] });
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 55000);
const p = await b.newPage({ viewport: { width: +W, height: +H } }), errors = [];
p.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 600))); p.on('pageerror', (e) => errors.push(e.message));
await p.goto(address); await p.waitForFunction('window.__o', null, { timeout: 25000 }).catch(() => console.log('never started'));
const shot = (n) => p.screenshot({ path: `${out}/${n}.png` });
if (await p.evaluate('!!window.__o')) {
  await p.waitForTimeout(4200); await shot('1-front'); console.log('fps', await p.evaluate(() => __o.fps()));
  await p.mouse.move(+W * .5, +H * .5); await p.mouse.click(+W * .5, +H * .36); await p.waitForTimeout(2300); await shot('2-called'); console.log('chosen', await p.evaluate(() => __o.chosen()));
  await p.keyboard.press('Escape'); await p.click('[data-k=studyo]'); await p.waitForTimeout(2200); await shot('3-turned');
  await p.mouse.move(+W * .5, +H * .8); await p.mouse.wheel(0, -900); await p.waitForTimeout(1800); await shot('4-near');
}
console.log('errors', errors.slice(0, 4)); await b.close(); process.exit(0);
