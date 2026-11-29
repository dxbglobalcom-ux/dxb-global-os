// Q4 tail: holding only the final list, what os_engine is refused. Each probe in its own transaction, rolled back.
import { client, engineUrl, lib, err } from './common.mjs';
const c = await client(engineUrl());
const who = await c.query('select current_user, session_user');
console.log('connected as', JSON.stringify(who.rows[0]));
const probes = [
  'create table os_clock.p10_x (id int)',
  'alter table os_clock.queue add column p10_z int',
  'drop table os_clock.warning',
  'create index p10_i on os_clock.job_common (id)',
  'truncate os_clock.job_common',
  'lock table os_clock.queue in access exclusive mode',
  'create function os_clock.p10_f() returns int language sql as $$select 1$$',
  "create table os_clock.p10_part partition of os_clock.job for values in ('p10.part')",
  "create table os_clock.queue_stats_20991231 partition of os_clock.queue_stats for values from ('2099-12-31 00:00:00+00') to ('2100-01-01 00:00:00+00')",
  'alter function os_clock.create_queue(text, jsonb) security definer',
  'comment on table os_clock.queue is $$p10$$',
  'grant select on os_clock.queue to anon',
  "select os_clock.create_queue('p10.partitioned', '{\"policy\":\"standard\",\"partition\":true}'::jsonb)",
  "select os_clock.delete_queue('p10.tick')",
  "select os_clock.job_table_run('select 1')",
  'select count(*) from os_clock.warning',
  'select count(*) from os_clock.bam',
  'select count(*) from os_clock.subscription',
  'insert into os_clock.queue_stats (name) values ($$p10$$)',
  'delete from os_clock.queue where false',
  'delete from os_clock.version where false',
  'delete from os_clock.schedule where false',
  'set role os_owner',
  'select count(*) from pgboss.version',
  'select count(*) from pgboss.job',
  "insert into pgboss.job (name) values ('p10.same')",
  "update pgboss.version set cron_on = now()",
  "select pgboss.create_queue('p10.x', '{}'::jsonb)",
  'create table pgboss.p10_x (id int)',
  'create schema p10_new',
  'create table public.p10_x (id int)',
  'create temp table p10_t (id int)',
];
for (const sql of probes) {
  await c.query('begin');
  try { const r = await c.query(sql); console.log('ALLOWED  ', sql, r.rowCount != null ? `(rows ${r.rowCount})` : ''); }
  catch (e) { console.log('REFUSED  ', sql, '=>', err(e)); }
  await c.query('rollback');
}
const hp = await c.query(`select has_schema_privilege('os_engine','pgboss','USAGE') pgboss_usage, has_schema_privilege('os_engine','os_clock','CREATE') os_clock_create, has_schema_privilege('os_engine','os','CREATE') os_create, has_database_privilege('os_engine', current_database(), 'CREATE') db_create`);
console.log('privilege functions:', JSON.stringify(hp.rows[0]));
await c.end();
// the library's own refusals as os_engine
const boss = new lib.PgBoss({ connectionString: engineUrl(), schema: 'os_clock', migrate: false, supervise: false, schedule: false });
boss.on('error', () => {});
await boss.start();
for (const [name, fn] of [
  ['createQueue partition:true', () => boss.createQueue('p10.partitioned', { partition: true })],
  ['deleteQueue(p10.tick) — the library swallows errors here', () => boss.deleteQueue('p10.tick')],
  ['deleteAllJobs() — TRUNCATE', () => boss.deleteAllJobs()],
]) { try { await fn(); console.log('LIB OK     ', name); } catch (e) { console.log('LIB REFUSED', name, '=>', err(e)); } }
await boss.stop({ graceful: false });
const migr = new lib.PgBoss({ connectionString: engineUrl(), schema: 'os_clock', migrate: true, supervise: false, schedule: false });
migr.on('error', (e) => console.log('migrate:true event', err(e)));
try { await migr.start(); console.log('migrate:true start() as os_engine on an installed v36 schema: OK (nothing to migrate)'); await migr.stop({ graceful: false }); } catch (e) { console.log('migrate:true start() REFUSED', err(e)); }
const other = new lib.PgBoss({ connectionString: engineUrl(), schema: 'pgboss', migrate: false });
other.on('error', () => {});
try { await other.start(); console.log('start() on schema pgboss: OK'); await other.stop({ graceful: false }); } catch (e) { console.log('start() on schema pgboss REFUSED =>', err(e)); }
const absent = new lib.PgBoss({ connectionString: engineUrl(), schema: 'p10_absent', migrate: false });
absent.on('error', () => {});
try { await absent.start(); console.log('start() on absent schema: OK'); await absent.stop({ graceful: false }); } catch (e) { console.log('start() migrate:false on absent schema =>', err(e)); }
