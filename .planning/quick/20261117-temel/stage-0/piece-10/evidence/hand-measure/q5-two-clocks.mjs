// Q5: the old clock (schema pgboss, as postgres — as the old system runs it) and the new one (os_clock, as os_engine)
// on one database; same queue name; each worker must receive only its own work, each schedule fire only in its own.
import { client, adminUrl, engineUrl, lib, plans, err } from './common.mjs';
const Q = 'p10.same'; const run = Date.now();
const waitS = Number(process.argv[2] || 130);
const mk = (url, schema, app) => { const b = new lib.PgBoss({ connectionString: url, schema, migrate: false, application_name: app, useListenNotify: true, superviseIntervalSeconds: 5 }); b.on('error', (e) => console.log(`ERROR ${schema}:`, err(e))); return b; };
const oldc = mk(adminUrl(), 'pgboss', 'p10-old'); const newc = mk(engineUrl(), 'os_clock', 'p10-new');
await oldc.start(); await newc.start(); console.log('both started');
await oldc.createQueue(Q); await newc.createQueue(Q);
await oldc.schedule(Q, '* * * * *', { mark: `old-cron-${run}` }); await newc.schedule(Q, '* * * * *', { mark: `new-cron-${run}` });
const got = { pgboss: [], os_clock: [] };
await oldc.work(Q, { pollingIntervalSeconds: 1 }, async (jobs) => { for (const j of jobs) got.pgboss.push(j.data.mark); });
await newc.work(Q, { pollingIntervalSeconds: 1 }, async (jobs) => { for (const j of jobs) got.os_clock.push(j.data.mark); });
await oldc.send(Q, { mark: `old-sent-${run}` }, { notify: true }); await newc.send(Q, { mark: `new-sent-${run}` });
const a = await client(adminUrl());
const t0 = Date.now();
while (Date.now() - t0 < waitS * 1000) {
  await new Promise((r) => setTimeout(r, 2000));
  if (got.pgboss.includes(`old-cron-${run}`) && got.os_clock.includes(`new-cron-${run}`) && got.pgboss.includes(`old-sent-${run}`) && got.os_clock.includes(`new-sent-${run}`)) break;
}
console.log('waited s', ((Date.now() - t0) / 1000).toFixed(0));
const ls = await a.query("select application_name, usename, query from pg_stat_activity where application_name in ('p10-old','p10-new') and query ilike 'LISTEN%' order by 1");
console.log('LISTEN sessions:'); for (const r of ls.rows) console.log('  ', JSON.stringify(r));
const conns = await a.query("select application_name, usename, count(*)::int from pg_stat_activity where application_name in ('p10-old','p10-new') group by 1,2 order by 1");
console.log('connections:', JSON.stringify(conns.rows));
await oldc.stop({ graceful: true, timeout: 3000 }); await newc.stop({ graceful: true, timeout: 3000 });
console.log('worker on pgboss received:', JSON.stringify(got.pgboss.filter((m) => String(m).endsWith(String(run)))));
console.log('worker on os_clock received:', JSON.stringify(got.os_clock.filter((m) => String(m).endsWith(String(run)))));
console.log('pgboss worker got any new-*:', got.pgboss.some((m) => String(m).startsWith('new-')), '| os_clock worker got any old-*:', got.os_clock.some((m) => String(m).startsWith('old-')));
for (const s of ['pgboss', 'os_clock']) {
  const r = await a.query(`select data->>'mark' mark, state from ${s}.job where name=$1 and data->>'mark' like $2 order by created_on`, [Q, `%${run}`]);
  console.log(`rows in ${s}.job for ${Q}:`, JSON.stringify(r.rows));
}
const keys = await a.query(`select ${plans.notifyChannelSql('pgboss')} ch_pgboss, ${plans.notifyChannelSql('os_clock')} ch_os_clock,
  ('x' || encode(sha224((current_database() || '.pgboss.pgboss')::bytea), 'hex'))::bit(64)::bigint lock_pgboss,
  ('x' || encode(sha224((current_database() || '.pgboss.os_clock')::bytea), 'hex'))::bit(64)::bigint lock_os_clock,
  ('x' || encode(sha224((current_database() || '.pgboss.pgbosscreate-queue')::bytea), 'hex'))::bit(64)::bigint lock_pgboss_cq,
  ('x' || encode(sha224((current_database() || '.pgboss.os_clockcreate-queue')::bytea), 'hex'))::bit(64)::bigint lock_os_clock_cq`);
console.log('channel and advisory-lock keys:', JSON.stringify(keys.rows[0]));
await a.end();
