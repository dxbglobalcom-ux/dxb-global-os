// Q4: run pg-boss as os_engine with migrate:false against os_clock and report the first refusal of each step.
// usage: node q4-run.mjs <shape a|b> <fast|real> <waitSeconds> [extra-json-options]
import { client, adminUrl, engineUrl, lib, err } from './common.mjs';
const [shape, mode, waitS, extra] = [process.argv[2], process.argv[3], Number(process.argv[4] || 20), process.argv[5]];
const Q = 'p10.tick';
const mark = `p10-${shape}-${mode}-${Date.now()}`;
const fast = mode === 'fast';
const opts = {
  connectionString: engineUrl(), schema: 'os_clock', migrate: false, application_name: 'p10-engine',
  ...(fast ? { cronMonitorIntervalSeconds: 2, superviseIntervalSeconds: 2, monitorIntervalSeconds: 1, maintenanceIntervalSeconds: 1, flowIntervalSeconds: 1 }
           : { superviseIntervalSeconds: 5, monitorIntervalSeconds: 1, maintenanceIntervalSeconds: 1 }),
  ...(extra ? JSON.parse(extra) : {}),
};
const seen = new Map();
const note = (where, e) => { const k = `${where}: ${err(e)}`; if (!seen.has(k)) { seen.set(k, 1); console.log('ERROR', k); } };
const boss = new lib.PgBoss(opts);
boss.on('error', (e) => note('event', e));
boss.on('warning', (w) => console.log('WARNING', w.message));
const step = async (name, fn) => { try { const r = await fn(); console.log('ok', name); return r; } catch (e) { note(name, e); console.log('STOPPED at', name); await boss.stop({ graceful: false }).catch(() => {}); process.exit(2); } };
const t0 = Date.now();
await step('start()', () => boss.start());
if (shape === 'a') {
  await step(`createQueue(${Q})`, () => boss.createQueue(Q));
  await step(`schedule(${Q}, * * * * *)`, () => boss.schedule(Q, '* * * * *', { mark }));
}
let got = [];
await step(`work(${Q})`, () => boss.work(Q, { pollingIntervalSeconds: 1 }, async (jobs) => { for (const j of jobs) { got.push(j.data); if (String(j.data?.mark).endsWith('-fail')) { console.log('worker throws for', j.id); throw new Error('p10 deliberate failure'); } console.log('worker took', j.id, JSON.stringify(j.data), `t+${((Date.now() - t0) / 1000).toFixed(0)}s`); } }));
await step(`send(${Q})`, () => boss.send(Q, { mark: `${mark}-sent` }));
await step(`send(${Q}) to be failed`, () => boss.send(Q, { mark: `${mark}-fail` }, { retryLimit: 0 }));
await new Promise((r) => setTimeout(r, 3000));
await step('supervise() pass', () => boss.supervise());
await step('getQueueStats', () => boss.getQueueStats(Q));
const until = Date.now() + waitS * 1000;
while (Date.now() < until) { await new Promise((r) => setTimeout(r, 1000)); if ((mode === 'real' ? got.some((d) => d?.mark === mark || d?.mark === process.env.P10_MARK) : true) && got.some((d) => String(d?.mark).endsWith('-sent')) && Date.now() - t0 > 8000) break; }
const a = await client(adminUrl());
const conns = await a.query("select count(*)::int n from pg_stat_activity where usename='os_engine' and application_name='p10-engine'");
console.log('connections of the instance (os_engine, p10-engine):', conns.rows[0].n);
await step('stop()', () => boss.stop({ graceful: true, timeout: 5000 }));
const rows = await a.query("select name, state, data->>'mark' mark, (data->>'name') sendit_for, completed_on is not null done from os_clock.job where name in ($1,'__pgboss__send-it') and created_on > now() - interval '10 minutes' order by created_on", [Q]);
console.log('jobs of this run in os_clock:'); for (const r of rows.rows) if (r.mark === null || String(r.mark).startsWith(mark)) console.log('  ', JSON.stringify(r)); console.log('older rows:', rows.rows.filter((r) => r.mark !== null && !String(r.mark).startsWith(mark)).length);
const v = await a.query('select version, cron_on is not null cron, flow_on is not null flow, bam_on is not null bam from os_clock.version');
console.log('version row:', JSON.stringify(v.rows[0]));
const q = await a.query('select name, monitor_on is not null monitored, maintain_on is not null maintained from os_clock.queue order by name');
console.log('queues:', JSON.stringify(q.rows));
await a.end();
console.log('cron mark of this run', mark, 'received by the worker:', got.some((d) => d?.mark === mark)); console.log('elapsed s', ((Date.now() - t0) / 1000).toFixed(0)); console.log('errors seen:', seen.size);
process.exit(seen.size ? 1 : 0);
