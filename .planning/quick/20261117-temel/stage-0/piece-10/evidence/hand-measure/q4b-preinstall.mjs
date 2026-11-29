// Shape (b): the installer (postgres acting as os_owner, chain form) makes the queues and the schedule row beforehand,
// with the library's own statement texts.
import { client, adminUrl, plans, chainExecute, stripTx } from './common.mjs';
const c = await client(adminUrl());
await c.query('begin');
await c.query('set local role os_owner');
const texts = [
  stripTx(plans.createQueue('os_clock', '__pgboss__send-it', { policy: 'standard' })),
  stripTx(plans.createQueue('os_clock', 'p10.tick', { policy: 'standard' })),
];
for (const t of texts) { console.log('installer runs:', t.replace(/\s+/g, ' ').trim()); await chainExecute(c, t); }
const mark = `p10-b-installer-${Date.now()}`;
await c.query(plans.schedule('os_clock'), ['p10.tick', '', '* * * * *', 'UTC', { mark }, {}]);
await c.query('commit');
console.log('schedule row mark', mark);
const r = await c.query("select name, policy, partition, table_name from os_clock.queue order by 1");
console.log('queues:', JSON.stringify(r.rows));
const s = await c.query("select name, key, cron, timezone, data from os_clock.schedule");
console.log('schedule:', JSON.stringify(s.rows));
await c.end();
