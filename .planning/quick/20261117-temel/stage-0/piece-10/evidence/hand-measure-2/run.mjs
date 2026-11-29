// The clock run as os_engine through the foundation's own openClock (migration off, schema os_clock): start(), a
// worker on p10.tick, a sent job, one made to fail, a supervision pass, the installer's schedule row's job, stop().
// usage: node run.mjs [mark=<installer mark>] [hold=<min seconds>] [wait=<max seconds>] [createQueue=<name>]
import { client, adminUrl, engineUrl, clock, err } from './c.mjs';
const a = Object.fromEntries(process.argv.slice(2).map((x) => x.split('=')));
const Q = 'p10.tick', hold = Number(a.hold || 0), maxWait = Number(a.wait || 75), inst = a.mark, extraQ = a.createQueue;
const runMark = `p10-run-${Date.now()}`;
const seen = new Map();
const note = (where, e) => { const k = `${where}: ${err(e)}`; if (!seen.has(k)) { seen.set(k, 1); console.log('ERROR', k); } };
const boss = clock.openClock(engineUrl());
boss.on('error', (e) => note('event', e));
boss.on('warning', (w) => console.log('WARNING', w.message));
const t0 = Date.now(); const el = () => `t+${((Date.now() - t0) / 1000).toFixed(0)}s`;
const got = []; const ids = {};
async function finish(stopped) {
  const ad = await client(adminUrl());
  const st = async (id) => id ? (await ad.query('select state from os_clock.job where id = $1', [id])).rows[0]?.state ?? 'absent' : 'none';
  const instDone = inst ? (await ad.query("select count(*)::int n from os_clock.job where name = $1 and data->>'mark' = $2 and state = 'completed'", [Q, inst])).rows[0].n : 'n/a';
  const v = (await ad.query('select version, cron_on is not null cron, flow_on is not null flow, bam_on is not null bam from os_clock.version')).rows[0];
  console.log('version row:', JSON.stringify(v));
  console.log(`RUN_RESULT errors=${seen.size} stopped_at=${stopped ?? 'none'} installer_mark_completed=${instDone} sent=${await st(ids.sent)} fail=${await st(ids.fail)} extra=${await st(ids.extra)} elapsed=${el()}`);
  await ad.end();
}
const step = async (name, fn) => {
  try { const r = await fn(); console.log('ok', name, el()); return r; }
  catch (e) { note(name, e); console.log('STOPPED at', name); await boss.stop({ graceful: false, timeout: 2000 }).catch(() => {}); await finish(name); process.exit(2); }
};
await step('start()', () => boss.start());
if (extraQ) await step(`createQueue(${extraQ}) by the library`, () => boss.createQueue(extraQ));
await step(`work(${Q})`, () => boss.work(Q, { pollingIntervalSeconds: 1 }, async (jobs) => {
  for (const j of jobs) { got.push(j.data?.mark); if (String(j.data?.mark).endsWith('-fail')) { console.log('worker throws for', j.id, el()); throw new Error('p10 deliberate failure'); } console.log('worker took', j.id, JSON.stringify(j.data), el()); }
}));
ids.sent = await step(`send(${Q})`, () => boss.send(Q, { mark: `${runMark}-sent` }));
ids.fail = await step(`send(${Q}) to be failed`, () => boss.send(Q, { mark: `${runMark}-fail` }, { retryLimit: 0 }));
if (extraQ) ids.extra = await step(`send(${extraQ})`, () => boss.send(extraQ, { mark: `${runMark}-extra` }));
await new Promise((r) => setTimeout(r, 3000));
await step('supervise() pass', () => boss.supervise());
const until = Date.now() + maxWait * 1000;
while (Date.now() < until) {
  await new Promise((r) => setTimeout(r, 1000));
  const okInst = !inst || got.includes(inst), okSent = got.includes(`${runMark}-sent`), okFail = got.includes(`${runMark}-fail`);
  if (okInst && okSent && okFail && Date.now() - t0 >= hold * 1000) break;
}
await new Promise((r) => setTimeout(r, 1500));
await step('stop()', () => boss.stop({ graceful: true, timeout: 5000 }));
await finish();
process.exit(seen.size ? 1 : 0);
