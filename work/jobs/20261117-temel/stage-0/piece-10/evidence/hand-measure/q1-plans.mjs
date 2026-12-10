// Q1: the library's construction / migration / rollback text for os_clock, written to files, measured.
import { writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const lib = await import('/home/dxb/DxB Global OS/packages/outbox-executor/node_modules/pg-boss/dist/index.js');
const W = process.argv[2];
const a = lib.getConstructionPlans('os_clock');
const b = lib.getConstructionPlans('os_clock');
const sha = (s) => createHash('sha256').update(s).digest('hex');
writeFileSync(`${W}/q1-construction-os_clock.sql`, a);
console.log('exports:', Object.keys(lib).filter(k => /Plans/.test(k)).join(','));
console.log('construction bytes', Buffer.byteLength(a), 'sha256', sha(a));
console.log('second call identical:', a === b, sha(b));
let m, r;
try { m = lib.getMigrationPlans('os_clock', 35); writeFileSync(`${W}/q1-migration-35-to-36.sql`, m); console.log('migration 35->36 bytes', Buffer.byteLength(m)); } catch (e) { console.log('migration err', e.message); }
try { r = lib.getRollbackPlans('os_clock', 36); writeFileSync(`${W}/q1-rollback-36-to-35.sql`, r); console.log('rollback 36->35 bytes', Buffer.byteLength(r)); } catch (e) { console.log('rollback err', e.message); }
// statement kinds (rough lexical count at top level, plus inside function bodies)
const kinds = {};
for (const mm of a.matchAll(/\b(CREATE\s+(?:SCHEMA|TYPE|TABLE|UNIQUE INDEX|INDEX(?: IF NOT EXISTS)?|FUNCTION)|ALTER\s+TABLE[^;]*?(?:ATTACH PARTITION|ADD PRIMARY KEY|ADD CONSTRAINT)|INSERT INTO|SELECT pg_advisory_xact_lock|SET LOCAL \w+|BEGIN;|COMMIT;|DO \$\$|EXECUTE format|SELECT os_clock\.job_table_run)/g)) {
  const k = mm[1].replace(/\s+/g, ' ').replace(/ALTER TABLE.*?(ATTACH PARTITION|ADD PRIMARY KEY|ADD CONSTRAINT).*/, 'ALTER TABLE … $1');
  kinds[k] = (kinds[k] || 0) + 1;
}
console.log(JSON.stringify(kinds, null, 1));
console.log('mentions schema creation:', /CREATE SCHEMA IF NOT EXISTS os_clock/.test(a));
console.log('mentions EXTENSION:', /EXTENSION/i.test(a), ' SECURITY DEFINER:', /SECURITY DEFINER/i.test(a), ' GRANT/REVOKE:', /\b(GRANT|REVOKE)\b/.test(a), ' OWNER:', /OWNER/i.test(a));
console.log('version insert:', a.match(/INSERT INTO os_clock\.version[^\n]*/)[0]);
console.log('default schema text differs only by name:', lib.getConstructionPlans('pgboss').replaceAll('pgboss','X') === a.replaceAll('os_clock','X'));
