// Piece 14 — the stage's audit reads the database through the auditor's login (piece 13's SPEC §7): the blind
// auditors' boxes have no network, so the lead runs this reading on a fresh instance with the real chain up and hands
// its output over whole. Read-only: every statement is a SELECT on the catalogue or on the chain's three schemas, in
// one read-only transaction. The address is taken from the bench's own function and is never printed.
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
const R = "/home/dxb/DxB Global OS";
const { auditorConnectionString } = await import(pathToFileURL(`${R}/foundation/bench/src/index.ts`).href);
const pg = createRequire(`${R}/foundation/bench/src/index.ts`)("pg");
const THREE = `('os','os_clock','os_chain')`;
const Q = [
  ["who reads", `select session_user, current_user, version(), current_setting('transaction_read_only') as read_only`],
  ["roles — every role of the cluster, its attributes", `select rolname, rolsuper, rolinherit, rolcreaterole, rolcreatedb, rolcanlogin, rolreplication, rolbypassrls, rolconnlimit, rolvaliduntil, rolconfig from pg_roles order by rolname`],
  ["memberships", `select r.rolname as role, m.rolname as member, g.rolname as grantor, a.admin_option, a.inherit_option, a.set_option from pg_auth_members a join pg_roles r on r.oid=a.roleid join pg_roles m on m.oid=a.member left join pg_roles g on g.oid=a.grantor order by 1,2`],
  ["the database", `select d.datname, o.rolname as owner, d.datacl from pg_database d join pg_roles o on o.oid=d.datdba order by 1`],
  ["schemas — every schema, its owner and grants", `select n.nspname, o.rolname as owner, n.nspacl from pg_namespace n join pg_roles o on o.oid=n.nspowner where n.nspname !~ '^pg_(toast|temp)' order by 1`],
  ["relations of the three schemas", `select n.nspname, c.relname, c.relkind, o.rolname as owner, c.relacl, c.relrowsecurity, c.relforcerowsecurity, c.reloptions, c.relispartition from pg_class c join pg_namespace n on n.oid=c.relnamespace join pg_roles o on o.oid=c.relowner where n.nspname in ${THREE} order by 1,2`],
  ["column grants in the three schemas", `select n.nspname, c.relname, a.attname, a.attacl from pg_attribute a join pg_class c on c.oid=a.attrelid join pg_namespace n on n.oid=c.relnamespace where n.nspname in ${THREE} and a.attacl is not null order by 1,2,3`],
  ["views of the three schemas, their text", `select schemaname, viewname, viewowner, definition from pg_views where schemaname in ${THREE} order by 1,2`],
  ["functions of the three schemas", `select n.nspname, p.proname, pg_get_function_identity_arguments(p.oid) as args, pg_get_function_result(p.oid) as result, o.rolname as owner, l.lanname, p.prokind, p.prosecdef, p.provolatile, p.proleakproof, p.proconfig, p.proacl from pg_proc p join pg_namespace n on n.oid=p.pronamespace join pg_roles o on o.oid=p.proowner join pg_language l on l.oid=p.prolang where n.nspname in ${THREE} order by 1,2,3`],
  ["functions of the three schemas, their text", `select n.nspname, p.proname, pg_get_functiondef(p.oid) as def from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname in ${THREE} and p.prokind in ('f','p') order by 1,2`],
  ["who may EXECUTE each function of the three schemas (effective, memberships included)", `select n.nspname, p.proname, pg_get_function_identity_arguments(p.oid) as args, array_agg(r.rolname order by r.rolname) filter (where has_function_privilege(r.oid, p.oid, 'EXECUTE')) as may_execute from pg_proc p join pg_namespace n on n.oid=p.pronamespace cross join pg_roles r where n.nspname in ${THREE} group by 1,2,3 order by 1,2,3`],
  ["who holds what on each relation of the three schemas (effective, memberships and predefined roles included)", `select n.nspname, c.relname, pr.p as privilege, array_agg(r.rolname order by r.rolname) filter (where has_table_privilege(r.oid, c.oid, pr.p)) as holders from pg_class c join pg_namespace n on n.oid=c.relnamespace cross join pg_roles r cross join (values ('SELECT'),('INSERT'),('UPDATE'),('DELETE'),('TRUNCATE'),('REFERENCES'),('TRIGGER'),('MAINTAIN')) pr(p) where n.nspname in ${THREE} and c.relkind in ('r','p','v','m','f') group by 1,2,3 order by 1,2,3`],
  ["who holds what on each of the three schemas (effective)", `select n.nspname, pr.p as privilege, array_agg(r.rolname order by r.rolname) filter (where has_schema_privilege(r.oid, n.oid, pr.p)) as holders from pg_namespace n cross join pg_roles r cross join (values ('USAGE'),('CREATE')) pr(p) where n.nspname in ${THREE} group by 1,2 order by 1,2`],
  ["row policies — the three schemas and every table a chain role is named on", `select schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check from pg_policies where schemaname in ${THREE} or policyname ~ '^(os|dxb)' or roles::text ~ 'os_' order by 1,2,3`],
  ["default privileges", `select o.rolname as of_role, n.nspname as in_schema, d.defaclobjtype, d.defaclacl from pg_default_acl d join pg_roles o on o.oid=d.defaclrole left join pg_namespace n on n.oid=d.defaclnamespace order by 1,2,3`],
  ["triggers on relations of the three schemas", `select n.nspname, c.relname, t.tgname, t.tgenabled, pg_get_triggerdef(t.oid) as def from pg_trigger t join pg_class c on c.oid=t.tgrelid join pg_namespace n on n.oid=c.relnamespace where n.nspname in ${THREE} and not t.tgisinternal order by 1,2,3`],
  ["event triggers", `select e.evtname, e.evtevent, o.rolname as owner, e.evtenabled, e.evtfoid::regproc::text as function from pg_event_trigger e join pg_roles o on o.oid=e.evtowner order by 1`],
  ["types of the three schemas (not a table's row type)", `select n.nspname, t.typname, t.typtype, o.rolname as owner, t.typacl from pg_type t join pg_namespace n on n.oid=t.typnamespace join pg_roles o on o.oid=t.typowner where n.nspname in ${THREE} and (t.typrelid=0 or (select relkind from pg_class where oid=t.typrelid)='c') and t.typelem=0 order by 1,2`],
  ["sequences of the three schemas", `select schemaname, sequencename, sequenceowner from pg_sequences where schemaname in ${THREE} order by 1,2`],
  ["extensions", `select e.extname, e.extversion, n.nspname as schema, o.rolname as owner, e.extrelocatable from pg_extension e join pg_namespace n on n.oid=e.extnamespace join pg_roles o on o.oid=e.extowner order by 1`],
  ["what a chain role or the auditor owns or is granted, by the shared dependencies", `select r.rolname, s.deptype, s.classid::regclass::text as catalogue, case when s.classid='pg_class'::regclass then s.objid::regclass::text when s.classid='pg_proc'::regclass then s.objid::regprocedure::text when s.classid='pg_namespace'::regclass then (select nspname from pg_namespace where oid=s.objid) else s.objid::text end as object, s.objsubid from pg_shdepend s join pg_roles r on r.oid=s.refobjid where s.refclassid='pg_authid'::regclass and (r.rolname ~ '^os_' or r.rolname='dxb_bench_auditor') and s.dbid in (0,(select oid from pg_database where datname=current_database())) order by 1,3,4,5`],
  ["settings fixed per role or database", `select coalesce(r.rolname,'(all)') as role, coalesce(d.datname,'(all)') as database, s.setconfig from pg_db_role_setting s left join pg_roles r on r.oid=s.setrole left join pg_database d on d.oid=s.setdatabase order by 1,2`],
];
const client = new pg.Client({ connectionString: auditorConnectionString(), application_name: "piece-14 the auditor's reading", connectionTimeoutMillis: 10_000 });
await client.connect();
let failed = 0;
const refused = (e) => `${e.code ?? "-"} ${String(e.message).split("\n")[0]}`;
try {
  await client.query("begin transaction read only");
  for (const [title, sql] of Q) {
    console.log(`\n## ${title}`);
    console.log(`-- ${sql}`);
    await client.query("savepoint s");
    try {
      const res = await client.query(sql);
      // A setting whose name says secret, password or key is not kept (the platform's local default JWT secret stands in one).
      for (const row of res.rows) console.log(JSON.stringify(row).replace(/((?:secret|password|key)[a-z_]*=)[^"]*/gi, "$1<not kept>"));
      console.log(`-- rows=${res.rowCount}`);
    } catch (e) { failed++; console.log(`REFUSED ${refused(e)}`); await client.query("rollback to savepoint s"); }
  }
  // Every table of the three schemas: its count; and the chain's ledger and the liveness table, every row.
  console.log(`\n## rows per table of the three schemas`);
  const tables = await client.query(`select n.nspname, c.relname from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname in ${THREE} and c.relkind in ('r','p') order by 1,2`);
  for (const t of tables.rows) {
    const name = `${pg.escapeIdentifier(t.nspname)}.${pg.escapeIdentifier(t.relname)}`;
    await client.query("savepoint s");
    try {
      const n = await client.query(`select count(*)::int as rows from ${name}`);
      console.log(JSON.stringify({ ...t, rows: n.rows[0].rows }));
    } catch (e) { failed++; console.log(JSON.stringify({ ...t, refused: refused(e) })); await client.query("rollback to savepoint s"); }
  }
  for (const t of tables.rows.filter((t) => t.nspname === "os_chain" || (t.nspname === "os" && t.relname === "liveness"))) {
    console.log(`\n## ${t.nspname}.${t.relname} — every row`);
    await client.query("savepoint s");
    try {
      const res = await client.query(`select * from ${pg.escapeIdentifier(t.nspname)}.${pg.escapeIdentifier(t.relname)} order by 1`);
      for (const row of res.rows) console.log(JSON.stringify(row));
    } catch (e) { failed++; console.log(`REFUSED ${refused(e)}`); await client.query("rollback to savepoint s"); }
  }
  await client.query("rollback");
  // One write tried outside the read-only transaction: the login this reading came through writes nothing here.
  try { await client.query(`update os.liveness set readiness = readiness`); console.log("\n## a write tried: NOT REFUSED"); failed++; }
  catch (e) { console.log(`\n## a write tried: refused ${refused(e)}`); }
} finally { await client.end(); }
console.log(`\nREADING_DONE refused_statements=${failed}`);
process.exit(failed === 0 ? 0 : 1);
