// Checks ekran.html in a headless browser (no window, no sound).
// Usage: node kontrol.mjs            -> runs every check, exits 1 on the first failed set
//        node kontrol.mjs --shots    -> also writes screenshots beside this file
// Every expected value below is written by hand from the brief and veri.json,
// never computed with the page's own method.

import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { homedir } from 'node:os';

const HERE = dirname(fileURLToPath(import.meta.url));
const PAGE = join(HERE, 'ekran.html');
const VARIANT = join(HERE, 'kontrol-degisik.html');
const PROFILE = join(HERE, '.kontrol-profil');
const BROWSER = join(homedir(), '.cache/ms-playwright/chromium_headless_shell-1237',
  'chrome-headless-shell-linux64/chrome-headless-shell');
const SHOTS = process.argv.includes('--shots');
const SETTLE_MS = 3600; // entrance + count-up must be over before anything is read

const failures = [];
let passed = 0;
function check(name, ok, seen) {
  if (ok) { passed += 1; console.log('  ok   ' + name); return; }
  failures.push(name);
  console.log('  FAIL ' + name + (seen === undefined ? '' : '\n         seen: ' + JSON.stringify(seen)));
}

// ---------- the variant: what the chief engineer's later data could look like ----------
function variantData() {
  const data = JSON.parse(readFileSync(join(HERE, 'veri.json'), 'utf8'));
  const [r1, r2, r3] = data.turlar;
  r1.durum = 'bitti';
  r1.sonuc['Opus 5.5'] = { sure_dk: 42, harcama: 'Haftalık kotanın yüzde üçü', hata: 2, muhendis_notu: 'Temiz ama ağır açılıyor.' };
  r1.sonuc['Astra 6.3'] = { sure_dk: 57, harcama: null, hata: 0, muhendis_notu: 'Kusur bulunmadı <b>.' };
  r1.ceo_karari = 'İkincisi daha güzel.';
  r1.kazanan = 'Astra 6.3';
  r2.durum = 'gozunuzu_bekliyor';
  r3.durum = 'bitti';
  r3.tarih = '2026-12-20';
  r3.kazanan = 'berabere';
  r3.ceo_karari = 'İkisi de aynı.';
  for (let no = 6; no <= 9; no += 1) {
    data.turlar.push({
      no, alan: 'Ekran ve arayüz', is: 'Ek tur ' + no, durum: 'planlandi', tarih: null,
      sonuc: {
        'Opus 5.5': { sure_dk: null, harcama: null, hata: null, muhendis_notu: null },
        'Astra 6.3': { sure_dk: null, harcama: null, hata: null, muhendis_notu: null },
      },
      ceo_karari: null, kazanan: null,
    });
  }
  return data;
}

// ---------- static checks on the source ----------
function staticChecks() {
  console.log('source');
  if (!existsSync(PAGE)) { check('ekran.html exists', false); return false; }
  const html = readFileSync(PAGE, 'utf8');
  const block = html.match(/<script id="veri" type="application\/json">([\s\S]*?)<\/script>/);
  check('data block is present', Boolean(block));
  check('data block is veri.json verbatim',
    Boolean(block) && block[1].trim() === readFileSync(join(HERE, 'veri.json'), 'utf8').trim());

  const markup = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '');
  const text = markup.replace(/<[^>]*>/g, ' ');
  check('no figure is typed into the HTML', !/[0-9]/.test(text), text.match(/\S*[0-9]\S*/g));
  const typed = ['Opus', 'Astra', 'Fable', 'Sol', 'Anthropic', 'OpenAI', 'Sınama', 'Aralık', 'Ocak',
    'Planlandı', 'Sürüyor', 'Bitti', 'bekliyor'].filter((word) => text.includes(word));
  check('no name, date or status is typed into the HTML', typed.length === 0, typed);

  // the SVG namespace is an identifier inside an inline image, never fetched
  const ownCode = html.replace(block ? block[0] : '', '').replaceAll("xmlns='http://www.w3.org/2000/svg'", '');
  const remote = ownCode.match(/[a-z]+:\/\/|@import|<link\b|<iframe\b|<img\b|\bfetch\(|XMLHttpRequest|<audio\b|<video\b|window\.open|\bsrc=/gi);
  check('no network reference, no media, no window', remote === null, remote);
  return true;
}

// ---------- a minimal DevTools client (no dependency) ----------
async function launch() {
  const child = spawn(BROWSER, ['--remote-debugging-port=0', '--user-data-dir=' + PROFILE, '--mute-audio',
    '--hide-scrollbars', '--no-first-run', '--disable-background-networking', 'about:blank'],
  { stdio: ['ignore', 'ignore', 'pipe'] });
  const endpoint = await new Promise((resolve, reject) => {
    let log = '';
    child.stderr.on('data', (chunk) => {
      log += chunk;
      const found = log.match(/DevTools listening on (ws:\/\/\S+)/);
      if (found) resolve(found[1]);
    });
    child.on('exit', () => reject(new Error('browser exited: ' + log)));
  });
  const socket = new WebSocket(endpoint);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let nextId = 0;
  const waiting = new Map();
  const listeners = [];
  socket.onmessage = (event) => {
    const message = JSON.parse(event.data);
    if (message.id && waiting.has(message.id)) {
      const { resolve, reject } = waiting.get(message.id);
      waiting.delete(message.id);
      if (message.error) reject(new Error(message.error.message)); else resolve(message.result);
    } else {
      listeners.forEach((listener) => listener(message));
    }
  };
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    nextId += 1;
    waiting.set(nextId, { resolve, reject });
    socket.send(JSON.stringify({ id: nextId, method, params, sessionId }));
  });
  return { send, listeners, close: () => { socket.close(); child.kill(); } };
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function openPage(browser, url, width, height, mobile = false, settle = SETTLE_MS, before = null) {
  const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
  const requests = [];
  const errors = [];
  browser.listeners.push((message) => {
    if (message.sessionId !== sessionId) return;
    if (message.method === 'Network.requestWillBeSent') requests.push(message.params.request.url);
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') errors.push(JSON.stringify(message.params.args));
  });
  const send = (method, params) => browser.send(method, params, sessionId);
  await send('Network.enable');
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
  if (before) await send('Page.addScriptToEvaluateOnNewDocument', { source: before });
  await send('Page.navigate', { url });
  await sleep(settle);
  const evaluate = async (expression) => {
    const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description || exceptionDetails.text);
    return result.value;
  };
  const shot = async (name, fullPage = false) => {
    if (!SHOTS) return;
    const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: fullPage });
    writeFileSync(join(HERE, name), Buffer.from(data, 'base64'));
  };
  const key = (name) => send('Input.dispatchKeyEvent', { type: 'keyDown', key: name, code: name, windowsVirtualKeyCode: { Escape: 27, ArrowRight: 39, ArrowLeft: 37 }[name] })
    .then(() => send('Input.dispatchKeyEvent', { type: 'keyUp', key: name, code: name }));
  const close = () => browser.send('Target.closeTarget', { targetId });
  return { evaluate, shot, key, close, requests, errors, send };
}

const text = (selector) => `(document.querySelector(${JSON.stringify(selector)})?.innerText ?? null)`;
const fits = 'document.documentElement.scrollWidth <= window.innerWidth';

// ---------- the page as it ships, on his monitor ----------
async function shippedOnMonitor(browser) {
  console.log('shipped data, 3440x1440, today 2026-12-14');
  const page = await openPage(browser, pathToFileURL(PAGE).href + '?bugun=2026-12-14', 3440, 1440);
  check('no script error', page.errors.length === 0, page.errors);
  // a data: address is an image written inside the file, not a request to anywhere
  const outside = page.requests.filter((url) => !url.startsWith('data:') && !(url.startsWith('file://') && url.includes('/ekran.html')));
  check('only the file itself is requested', page.requests.length > 0 && outside.length === 0, outside);
  check('no sideways scroll', await page.evaluate(fits));
  check('fits his monitor without scrolling down', await page.evaluate('document.documentElement.scrollHeight <= window.innerHeight'),
    await page.evaluate('document.documentElement.scrollHeight'));
  check('title comes from the data', (await page.evaluate(text('h1'))) === 'Astra 6.3 Sınaması', await page.evaluate(text('h1')));
  check('30 days left', (await page.evaluate(text('#days-left'))) === '30', await page.evaluate(text('#days-left')));
  check('0 days passed', (await page.evaluate(text('#days-passed'))) === '0', await page.evaluate(text('#days-passed')));
  check('0 of 5 rounds done', (await page.evaluate(text('#rounds-done'))) === '0' && (await page.evaluate(text('#rounds-total'))) === '5');
  const scores = await page.evaluate('[...document.querySelectorAll(".score-figure")].map((el) => el.dataset.contestant + "=" + el.innerText.trim())');
  check('score is 0 to 0', JSON.stringify(scores) === '["Opus 5.5=0","Astra 6.3=0"]', scores);
  const waiting = await page.evaluate(text('#waiting'));
  check('round 1 waits for his eye', /1\. tur/i.test(waiting) && waiting.includes('Ekran ve arayüz'), waiting);
  check('five doors', (await page.evaluate('document.querySelectorAll(".door").length')) === 5);
  const team = await page.evaluate(text('#team'));
  check('team and the rule are shown', ['Fable 5.2', 'Astra 6.3', 'Opus 5.5', 'Sol 6.2', 'Anthropic', 'OpenAI', 'Yazan ile denetleyen ayrı üreticiden olur.'].every((word) => team.includes(word)), team);
  check('update moment is shown', (await page.evaluate('document.body.innerText')).includes('14 Aralık 2026'));
  const whole = await page.evaluate('document.body.innerText');
  const banned = ['token', 'commit', 'benchmark', 'deploy', 'api', 'json', 'null', 'undefined', 'nan'].filter((word) => new RegExp('\\b' + word + '\\b', 'i').test(whole));
  check('no engineer word, no raw empty value', banned.length === 0, banned);
  await page.shot('goruntu-genis.png');

  check('detail is closed at first', !(await page.evaluate('document.body.classList.contains("detail-open")')));
  await page.evaluate('document.querySelector(".door[data-round=\\"2\\"]").click()');
  await sleep(1400);
  check('a click opens the round', await page.evaluate('document.body.classList.contains("detail-open")'));
  const detail = await page.evaluate(text('#detail'));
  check('detail shows round 2 for both, side by side',
    detail.includes('Video ve ses analizi') && detail.includes('Opus 5.5') && detail.includes('Astra 6.3'), detail);
  const tops = await page.evaluate('[...document.querySelectorAll("#detail .side")].map((el) => Math.round(el.getBoundingClientRect().top))');
  check('the two sides stand on one line', tops.length === 2 && tops[0] === tops[1], tops);
  check('empty results read "henüz ölçülmedi"', detail.includes('henüz ölçülmedi'), detail);
  check('empty verdict reads "karar bekliyor"', detail.includes('karar bekliyor'), detail);
  check('empty winner reads "henüz seçilmedi"', detail.includes('henüz seçilmedi'), detail);
  check('no invented figure in an unmeasured round', !/\d+\s*(dakika|hata)/.test(detail), detail);
  await page.shot('goruntu-genis-tur.png');
  await page.key('ArrowRight');
  await sleep(900);
  check('arrow moves to the next round', (await page.evaluate(text('#detail'))).includes('Temel ve kod kalitesi'));
  await page.key('Escape');
  await sleep(1100);
  check('Escape closes it again', !(await page.evaluate('document.body.classList.contains("detail-open")')));
  await page.close();
}

// ---------- the page as it ships, on a phone ----------
async function shippedOnPhone(browser) {
  console.log('shipped data, 390x844');
  const page = await openPage(browser, pathToFileURL(PAGE).href + '?bugun=2026-12-14', 390, 844, true);
  check('no script error', page.errors.length === 0, page.errors);
  check('no sideways scroll', await page.evaluate(fits), await page.evaluate('document.documentElement.scrollWidth'));
  const small = await page.evaluate(`[...document.querySelectorAll('body *')].filter((el) => el.children.length === 0 && el.innerText && el.innerText.trim() && el.getClientRects().length && parseFloat(getComputedStyle(el).fontSize) < 11).map((el) => el.innerText.trim().slice(0, 30))`);
  check('no text under 11 px', small.length === 0, small);
  await page.shot('goruntu-telefon.png', true);
  await page.evaluate('document.querySelector(".door[data-round=\\"1\\"]").click()');
  await sleep(1400);
  check('detail opens', await page.evaluate('document.body.classList.contains("detail-open")'));
  check('no sideways scroll in the detail', await page.evaluate(fits));
  const tops = await page.evaluate('[...document.querySelectorAll("#detail .side")].map((el) => Math.round(el.getBoundingClientRect().top))');
  check('the two sides stand on one line', tops.length === 2 && tops[0] === tops[1], tops);
  await page.shot('goruntu-telefon-tur.png');
  await page.close();
}

// ---------- only the data block replaced ----------
async function replacedData(browser) {
  console.log('data block replaced (9 rounds, results, a winner, a draw), today 2026-12-24');
  const html = readFileSync(PAGE, 'utf8');
  const variant = html.replace(/(<script id="veri" type="application\/json">)[\s\S]*?(<\/script>)/,
    (whole, open, close) => open + '\n' + JSON.stringify(variantData(), null, 2) + '\n' + close);
  writeFileSync(VARIANT, variant);
  const base = pathToFileURL(VARIANT).href;

  const page = await openPage(browser, base + '?bugun=2026-12-24', 3440, 1440);
  check('no script error', page.errors.length === 0, page.errors);
  check('no sideways scroll', await page.evaluate(fits));
  check('20 days left', (await page.evaluate(text('#days-left'))) === '20', await page.evaluate(text('#days-left')));
  check('10 days passed', (await page.evaluate(text('#days-passed'))) === '10', await page.evaluate(text('#days-passed')));
  check('2 of 9 rounds done', (await page.evaluate(text('#rounds-done'))) === '2' && (await page.evaluate(text('#rounds-total'))) === '9',
    [await page.evaluate(text('#rounds-done')), await page.evaluate(text('#rounds-total'))]);
  const scores = await page.evaluate('[...document.querySelectorAll(".score-figure")].map((el) => el.dataset.contestant + "=" + el.innerText.trim())');
  check('score is 0 to 1', JSON.stringify(scores) === '["Opus 5.5=0","Astra 6.3=1"]', scores);
  check('the draw is counted apart', /1 berabere/i.test(await page.evaluate('document.body.innerText')));
  const waiting = await page.evaluate(text('#waiting'));
  check('round 2 now waits for his eye', /2\. tur/i.test(waiting) && waiting.includes('Video ve ses analizi') && !waiting.includes('Ekran ve arayüz'), waiting);
  check('nine doors', (await page.evaluate('document.querySelectorAll(".door").length')) === 9);
  await page.shot('goruntu-degisik-genis.png', true);

  await page.evaluate('document.querySelector(".door[data-round=\\"1\\"]").click()');
  await sleep(2600);
  const detail = await page.evaluate(text('#detail'));
  check('filled results are shown', /42\s*dakika/.test(detail) && /57\s*dakika/.test(detail) && detail.includes('Haftalık kotanın yüzde üçü')
    && detail.includes('Temiz ama ağır açılıyor.'), detail);
  check('zero defects is shown as a real 0', /\b0\s*hata/.test(detail) && /\b2\s*hata/.test(detail), detail);
  check('a single empty field still reads "henüz ölçülmedi"', (detail.match(/henüz ölçülmedi/g) || []).length === 1, detail);
  check('data text is never read as markup', detail.includes('Kusur bulunmadı <b>.'), detail);
  check('his verdict and the winner are shown', detail.includes('İkincisi daha güzel.') && !detail.includes('karar bekliyor') && !detail.includes('henüz seçilmedi'), detail);
  check('the winner is marked on its side', (await page.evaluate('document.querySelector("#detail .side.won")?.dataset.contestant ?? null')) === 'Astra 6.3');
  await page.shot('goruntu-degisik-tur.png');
  await page.close();

  const phone = await openPage(browser, base + '?bugun=2026-12-24#tur-3', 390, 844, true);
  check('phone: no sideways scroll with nine rounds', await phone.evaluate(fits));
  check('a round opens from its own address', await phone.evaluate('document.body.classList.contains("detail-open")'));
  check('a draw reads "Berabere"', /berabere/i.test(await phone.evaluate(text('#detail'))), await phone.evaluate(text('#detail')));
  await phone.shot('goruntu-degisik-telefon-tur.png');
  await phone.key('Escape');
  await sleep(1100);
  check('a round opened from its address closes too', !(await phone.evaluate('document.body.classList.contains("detail-open")')) && phone.errors.length === 0, phone.errors);
  await phone.close();

  console.log('the month before it starts and after it ends');
  const before = await openPage(browser, base + '?bugun=2026-12-10', 1600, 900);
  const beforeText = await before.evaluate(text('#month'));
  check('4 days before the start says so, no negative figure', /\b4\b/.test(beforeText) && /başl/i.test(beforeText) && !beforeText.includes('-'), beforeText);
  await before.close();
  const after = await openPage(browser, base + '?bugun=2027-02-01', 1600, 900);
  const afterText = await after.evaluate(text('#month'));
  check('after the end it says the month is over, no negative figure', /bitti|doldu|tamamlandı/i.test(afterText) && !afterText.includes('-'), afterText);
  check('1600x900: no sideways scroll', await after.evaluate(fits));
  await after.shot('goruntu-degisik-orta.png', true);
  await after.close();
}

// ---------- a screen left open over midnight ----------
// The page's clock is replaced by one the check can move, and its minute timer by one the check can fire.
const MOVABLE_CLOCK = `
  (() => {
    const RealDate = Date;
    let now = RealDate.UTC(2026, 11, 16, 12, 0, 0);
    window.Date = class extends RealDate {
      constructor(...parts) { if (parts.length) super(...parts); else super(now); }
      static now() { return now; }
    };
    window.setClock = (year, month, day) => { now = new RealDate(year, month - 1, day, 0, 5, 0).getTime(); };
    window.minuteTimers = [];
    window.setInterval = (callback) => { window.minuteTimers.push(callback); return 0; };
  })();
`;
async function overMidnight(browser) {
  console.log('left open over midnight (no day in the address; the clock is moved)');
  const page = await openPage(browser, pathToFileURL(PAGE).href, 1600, 900, false, SETTLE_MS, MOVABLE_CLOCK);
  check('on 16 December: 28 days left, 2 passed', (await page.evaluate(text('#days-left'))) === '28' && (await page.evaluate(text('#days-passed'))) === '2',
    [await page.evaluate(text('#days-left')), await page.evaluate(text('#days-passed'))]);
  await page.evaluate('setClock(2026, 12, 17); minuteTimers.forEach((timer) => timer());');
  await sleep(1600);
  check('after midnight, untouched: 27 days left, 3 passed', (await page.evaluate(text('#days-left'))) === '27' && (await page.evaluate(text('#days-passed'))) === '3',
    [await page.evaluate(text('#days-left')), await page.evaluate(text('#days-passed'))]);
  check('no script error', page.errors.length === 0, page.errors);
  await page.close();
}

// ---------- for the eye only: the entrance frame by frame, and a door under the hand ----------
async function framesForTheEye(browser) {
  const page = await openPage(browser, pathToFileURL(PAGE).href + '?bugun=2026-12-14', 1720, 720, false, 300);
  for (const moment of ['1', '2', '3', '4', '5']) {
    await page.shot('goruntu-acilis-' + moment + '.png');
    await sleep(170);
  }
  await sleep(3000);
  const spot = await page.evaluate('(() => { const r = document.querySelector(".door[data-round=\\"3\\"]").getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()');
  await page.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: spot[0], y: spot[1] });
  await sleep(1000);
  await page.shot('goruntu-kapi-elde.png');
  await page.close();
  for (const [width, height] of [[1920, 1080], [1024, 768]]) {
    const other = await openPage(browser, pathToFileURL(PAGE).href + '?bugun=2026-12-14', width, height);
    await other.shot('goruntu-' + width + '.png', true);
    await other.evaluate('document.querySelector(".door[data-round=\\"1\\"]").click()');
    await sleep(1400);
    await other.shot('goruntu-' + width + '-tur.png');
    await other.close();
  }
}

// ---------- run ----------
let browser = null;
try {
  if (staticChecks()) {
    browser = await launch();
    await shippedOnMonitor(browser);
    await shippedOnPhone(browser);
    await replacedData(browser);
    await overMidnight(browser);
    if (SHOTS) await framesForTheEye(browser);
  }
} catch (error) {
  failures.push('the run itself: ' + error.message);
  console.log('  FAIL the run itself: ' + (error.stack || error.message));
} finally {
  if (browser) browser.close();
  await sleep(300);
  rmSync(PROFILE, { recursive: true, force: true });
  rmSync(VARIANT, { force: true });
}
console.log('\n' + passed + ' passed, ' + failures.length + ' failed');
process.exit(failures.length === 0 ? 0 : 1);
