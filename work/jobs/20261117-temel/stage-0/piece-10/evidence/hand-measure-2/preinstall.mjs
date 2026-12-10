// The installer (postgres acting as os_owner, in the chain's form, one transaction) places queues with the library's
// own statement text and, with schedule=1, a `* * * * *` schedule row on p10.tick carrying a mark.
// usage: node preinstall.mjs queues=p10.tick[,..] [schedule=1]
import { client, adminUrl, plans, chainExecute, stripTx, err } from './c.mjs';
const a = Object.fromEntries(process.argv.slice(2).map((x) => x.split('=')));
const queues = (a.queues || 'p10.tick').split(',');
const c = await client(adminUrl());
try {
  await c.query('begin'); await c.query('set local role os_owner');
  for (const q of queues) { const t = stripTx(plans.createQueue('os_clock', q, { policy: 'standard' })); console.log('installer runs:', t.replace(/\s+/g, ' ').trim().slice(0, 200)); await chainExecute(c, t); }
  if (a.schedule === '1') { const mark = `p10-installer-${Date.now()}`; await c.query(plans.schedule('os_clock'), ['p10.tick', '', '* * * * *', 'UTC', { mark }, {}]); console.log('SCHEDULE_MARK', mark); }
  await c.query('commit'); console.log('PREINSTALL_OK');
} catch (e) { await c.query('rollback').catch(() => {}); console.log('PREINSTALL_REFUSED', err(e)); process.exitCode = 1; }
const r = await c.query('select name, policy, partition, table_name, notify from os_clock.queue order by 1');
console.log('queues:', JSON.stringify(r.rows));
await c.end();
