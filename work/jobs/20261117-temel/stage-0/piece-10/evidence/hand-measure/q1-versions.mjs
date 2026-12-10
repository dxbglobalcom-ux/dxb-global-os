// Q1: what start() does as os_engine when the recorded version is older, newer or absent (migrate false and true).
import { client, adminUrl, engineUrl, lib, err } from './common.mjs';
const a = await client(adminUrl());
const setv = async (sql) => { await a.query('begin'); await a.query('set local role os_owner'); await a.query(sql); await a.query('commit'); };
const tryStart = async (label, migrate) => {
  const b = new lib.PgBoss({ connectionString: engineUrl(), schema: 'os_clock', migrate, supervise: false, schedule: false });
  b.on('error', (e) => console.log('   event:', err(e)));
  try { await b.start(); console.log(label, `migrate:${migrate} => STARTED`); await b.stop({ graceful: false }); }
  catch (e) { console.log(label, `migrate:${migrate} => REFUSED:`, err(e)); }
};
for (const [label, sql] of [['version 35 (older)', 'update os_clock.version set version = 35'], ['version 37 (newer)', 'update os_clock.version set version = 37'], ['no version row', 'delete from os_clock.version']]) {
  await a.query('begin'); await a.query('set local role os_owner'); await a.query('create temp table if not exists p10_v as select * from os_clock.version'); await a.query('commit');
  await setv(sql);
  const v = await a.query('select version from os_clock.version');
  console.log(`== ${label}: row now`, JSON.stringify(v.rows));
  await tryStart(label, false);
  await tryStart(label, true);
  const after = await a.query('select version from os_clock.version');
  console.log('   row after the tries', JSON.stringify(after.rows));
  await setv('delete from os_clock.version'); await setv('insert into os_clock.version (version) values (36)');
}
const v = await a.query('select version from os_clock.version'); console.log('restored', JSON.stringify(v.rows));
await a.end();
