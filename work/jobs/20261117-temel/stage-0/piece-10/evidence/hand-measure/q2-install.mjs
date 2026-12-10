// Q2: the library's construction text applied by the installer (postgres) so that os_owner owns os_clock and all in it.
import { writeFileSync } from 'node:fs';
import { client, adminUrl, lib, plans, chainExecute, stripTx, err } from './common.mjs';
const W = process.argv[2]; const commitFinal = process.argv[3] === 'commit';
const exact = lib.getConstructionPlans('os_clock');
const exactNoTx = stripTx(exact);
const noSchema = plans.create('os_clock', 36, { createSchema: false });
const noSchemaNoTx = stripTx(noSchema);
writeFileSync(`${W}/q2-text-noschema-notx.sql`, noSchemaNoTx);
console.log('bytes: exact', Buffer.byteLength(exact), 'exact-minus-BEGIN/COMMIT', Buffer.byteLength(exactNoTx), 'createSchema:false', Buffer.byteLength(noSchema), 'createSchema:false-minus-BEGIN/COMMIT', Buffer.byteLength(noSchemaNoTx));
console.log('createSchema:false differs from exact only by the CREATE SCHEMA line:', exact.replace('CREATE SCHEMA IF NOT EXISTS os_clock', '') === noSchema);
const c = await client(adminUrl());
const tries = [
  ['A  exact text, chain form, schema made first by postgres AUTHORIZATION os_owner, then set local role os_owner', async () => { await c.query('create schema os_clock authorization os_owner'); await c.query('set local role os_owner'); await chainExecute(c, exact); }],
  ['A2 exact text as one plain query, as postgres, no role change (the library\'s own way)', null],
  ['B  text minus BEGIN/COMMIT, chain form, schema by postgres AUTHORIZATION os_owner, set local role os_owner', async () => { await c.query('create schema os_clock authorization os_owner'); await c.query('set local role os_owner'); await chainExecute(c, exactNoTx); }],
  ['B2 text minus BEGIN/COMMIT, chain form, NO schema made first, set local role os_owner', async () => { await c.query('set local role os_owner'); await chainExecute(c, exactNoTx); }],
  ['C  createSchema:false minus BEGIN/COMMIT, chain form, schema by postgres AUTHORIZATION os_owner, set local role os_owner', async () => { await c.query('create schema os_clock authorization os_owner'); await c.query('set local role os_owner'); await chainExecute(c, noSchemaNoTx); }],
  ['D  text minus BEGIN/COMMIT, chain form, as postgres without role change (owner would be postgres)', async () => { await chainExecute(c, exactNoTx); }],
];
for (const [name, fn] of tries) {
  if (fn === null) {
    // a plain multi-statement query outside any transaction of ours; we drop what it made right after (as postgres owns it)
    try { await c.query(exact); const o = await c.query("select pg_get_userbyid(nspowner) o from pg_namespace where nspname='os_clock'"); console.log(name, '=> APPLIED; schema owner', o.rows[0]?.o); await c.query('drop schema os_clock cascade'); console.log('   (dropped again)'); }
    catch (e) { console.log(name, '=> REFUSED:', err(e)); await c.query('rollback').catch(() => {}); }
    continue;
  }
  await c.query('begin');
  try { await fn(); console.log(name, '=> APPLIED (rolled back)'); }
  catch (e) { console.log(name, '=> REFUSED:', err(e)); }
  await c.query('rollback');
}
if (commitFinal) {
  await c.query('begin');
  await c.query('create schema os_clock authorization os_owner');
  await c.query('set local role os_owner');
  await chainExecute(c, noSchemaNoTx);
  await c.query('commit');
  console.log('FINAL: form C committed');
}
await c.end();
