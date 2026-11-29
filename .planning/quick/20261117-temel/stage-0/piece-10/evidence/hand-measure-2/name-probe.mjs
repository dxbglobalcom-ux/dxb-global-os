// queue.name reaches the library's SQL text raw ('${name}', plans.js:1445,1499): os_engine writes a queue row whose
// name holds a quote (a harmless marker), then (a) send() into it from the program; (b) a __pgboss__send-it job row
// carrying that name, taken by the library's own cron worker (timekeeper.js:151, errors there are not surfaced).
import { client, engineUrl, adminUrl, clock, err } from './c.mjs';
const N = "p10.q'marker";
const e = await client(engineUrl());
await e.query("insert into os_clock.queue (name, policy, retry_limit, retry_delay, retry_backoff, expire_seconds, retention_seconds, deletion_seconds, partition, table_name) values ($1, 'standard', 2, 0, false, 900, 1209600, 604800, false, 'job_common')", [N]);
console.log('queue row with a quote in its name written by os_engine: ok');
await e.query("insert into os_clock.job_common (name, data, policy) values ('__pgboss__send-it', $1::jsonb, 'standard')", [JSON.stringify({ name: N, data: { mark: 'p10-name-probe' }, options: {} })]);
console.log('send-it job row carrying that name written by os_engine: ok');
await e.end();
const boss = clock.openClock(engineUrl()); const errs = [];
boss.on('error', (x) => errs.push(err(x)));
await boss.start();
try { await boss.send(N, { mark: 'p10-name-probe-direct' }); console.log('(a) send ok'); } catch (x) { console.log('(a) send REFUSED', err(x)); }
await new Promise((r) => setTimeout(r, 12000));
await boss.stop({ graceful: true, timeout: 3000 });
const a = await client(adminUrl());
const r = await a.query("select state, count(*)::int n from os_clock.job where name = '__pgboss__send-it' and data->>'name' = $1 group by 1", [N]);
const j = await a.query('select count(*)::int n from os_clock.job where name = $1', [N]);
console.log('(b) send-it rows carrying the name:', JSON.stringify(r.rows), '; jobs that reached the queue:', j.rows[0].n);
console.log('error events:', JSON.stringify(errs));
await a.end();
