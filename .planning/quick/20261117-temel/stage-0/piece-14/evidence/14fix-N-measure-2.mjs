// Piece 14, hand N — the second measurement (after 14fix-N-measured.out): M4 again with a grantee that may name the
// door (os_engine holds USAGE on os; os_reader does not, which is why the first M4's re-grant was refused at the
// schema); a savepoint against a role set before it; item 3's judgement, drafted, over the real chain and over planted
// functions; and the passes world's set-up of a role of a case's own, in a throwaway database. Every act of the
// installer's is rolled back; what the superuser commits is put back by it. No secret is read or printed.
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const R = "/home/dxb/DxB Global OS";
const { connectionString } = await import(pathToFileURL(`${R}/foundation/bench/src/index.ts`).href);
const pg = createRequire(`${R}/foundation/bench/src/index.ts`)("pg");

const CONTAINER = "supabase_db_DxB_Foundation";
const docker = (args) => spawnSync("docker", args, { encoding: "utf8", timeout: 30_000 });
{
  const listed = docker(["ps", "--filter", "label=com.supabase.cli.project=DxB_Foundation", "--format", "{{.Names}}"]);
  const names = listed.stdout.split("\n").map((name) => name.trim()).filter((name) => name.startsWith("supabase_db_") && name.endsWith("_DxB_Foundation"));
  if (names.length !== 1 || names[0] !== CONTAINER) throw new Error(`not exactly one bench database container: ${JSON.stringify(names)}`);
  const facts = docker(["inspect", "--format", '{{.Name}} {{index .Config.Labels "com.supabase.cli.project"}}', CONTAINER]);
  if (facts.stdout.trim() !== `/${CONTAINER} DxB_Foundation`) throw new Error(`refusing to exec into ${CONTAINER}`);
}
function asTheSuperuser(...statements) {
  const args = ["exec", CONTAINER, "psql", "-X", "-At", "-v", "ON_ERROR_STOP=0", "-U", "supabase_admin", "-d", "postgres"];
  for (const statement of statements) args.push("-c", statement);
  const ran = docker(args);
  return `exit=${ran.status} ${`${ran.stdout}${ran.stderr}`.trim().replace(/\s*\n\s*/g, " ⏎ ")}`;
}

const connect = async (database) => {
  const address = new URL(connectionString());
  if (database !== undefined) address.pathname = `/${database}`;
  const client = new pg.Client({ connectionString: address.toString(), application_name: "piece-14 hand N measure 2", connectionTimeoutMillis: 10_000 });
  client.notices = [];
  client.on("notice", (notice) => client.notices.push(`${notice.severity} ${notice.code} ${notice.message}`));
  await client.connect();
  return client;
};
const c = await connect();
const show = (label, value) => console.log(`${label}: ${typeof value === "string" ? value : JSON.stringify(value)}`);
async function said(client, sql, values = []) {
  client.notices.length = 0;
  await client.query("savepoint m");
  try {
    const answer = await client.query(sql, values);
    await client.query("release savepoint m");
    return { ok: true, rows: answer.rows, notices: [...client.notices] };
  } catch (failure) {
    await client.query("rollback to savepoint m");
    await client.query("release savepoint m");
    return { ok: false, error: `${failure.code} ${failure.message}`, notices: [...client.notices] };
  }
}
const rows = async (client, sql, values = []) => (await client.query(sql, values)).rows;
const rolledBack = async (client, work) => {
  await client.query("begin");
  try {
    await work();
  } finally {
    await client.query("rollback");
  }
};
const ACL = "select coalesce(p.proacl::pg_catalog.text, 'NULL') as acl from pg_catalog.pg_proc p where p.oid = $1::pg_catalog.regprocedure";
const aclOf = async (client, signature) => (await rows(client, ACL, [signature]))[0].acl;
const STRIP = `
select distinct pg_catalog.format('revoke execute on routine %s from %s cascade', p.oid::pg_catalog.regprocedure,
         case when a.grantee = 0 then 'public' else pg_catalog.quote_ident(pg_catalog.pg_get_userbyid(a.grantee)::pg_catalog.text) end) as statement
  from pg_catalog.pg_proc p
 cross join lateral pg_catalog.aclexplode(coalesce(p.proacl, pg_catalog.acldefault('f', p.proowner))) a
 where p.pronamespace = pg_catalog.to_regnamespace('os') and p.proname = $1::pg_catalog.name and a.grantee <> p.proowner
 order by 1`;
const STANDING = `
select p.oid::pg_catalog.regprocedure::pg_catalog.text || ' to ' || case when a.grantee = 0 then 'PUBLIC' else pg_catalog.pg_get_userbyid(a.grantee)::pg_catalog.text end
       || ' by ' || pg_catalog.pg_get_userbyid(a.grantor)::pg_catalog.text as item
  from pg_catalog.pg_proc p
 cross join lateral pg_catalog.aclexplode(coalesce(p.proacl, pg_catalog.acldefault('f', p.proowner))) a
 where p.pronamespace = pg_catalog.to_regnamespace('os') and p.proname = $1::pg_catalog.name and a.grantee <> p.proowner
 order by 1`;
async function strip(client, name) {
  const statements = (await rows(client, STRIP, [name])).map((row) => row.statement);
  const answers = [];
  for (const statement of statements) {
    const answer = await said(client, statement);
    answers.push(`${statement} → ${answer.ok ? "ok" : `ERROR ${answer.error}`}${answer.notices.length ? ` [${answer.notices.join("; ")}]` : ""}`);
  }
  return { statements: answers, remaining: (await rows(client, STANDING, [name])).map((row) => row.item) };
}
const BEAT = "os.liveness_beat()";

console.log(`== ${new Date().toISOString()}`);
console.log("\n## M4b a grantee that re-granted on its grant option (os_engine, which holds USAGE on os)");
const asItStood = await aclOf(c, BEAT);
show("M4b at first", asItStood);
show("M4b os_owner gives os_engine the grant option; os_engine grants os_reader", asTheSuperuser(
  `set role os_owner; grant execute on function ${BEAT} to os_engine with grant option`,
  `set role os_engine; grant execute on function ${BEAT} to os_reader`,
));
show("M4b acl", await aclOf(c, BEAT));
await rolledBack(c, async () => {
  await c.query("set local role os_owner");
  show("M4b revoke from os_engine without cascade", await said(c, `revoke execute on routine ${BEAT} from os_engine`));
  show("M4b revoke from os_reader (granted by os_engine), as os_owner", await said(c, `revoke execute on routine ${BEAT} from os_reader cascade`));
  show("M4b acl after it", await aclOf(c, BEAT));
  show("M4b revoke from os_engine cascade", await said(c, `revoke execute on routine ${BEAT} from os_engine cascade`));
  show("M4b acl after it", await aclOf(c, BEAT));
});
await rolledBack(c, async () => {
  await c.query("set local role os_owner");
  show("M4b the strip as designed, as os_owner", await strip(c, "liveness_beat"));
  show("M4b acl", await aclOf(c, BEAT));
});
show("M4b put back by the superuser", asTheSuperuser(`set role os_owner; revoke grant option for execute on function ${BEAT} from os_engine cascade`));
show("M4b acl as the chain left it", await aclOf(c, BEAT));
show("M4b equal to how it stood", (await aclOf(c, BEAT)) === asItStood);

console.log("\n## M14 a role set before a savepoint outlives a rollback to it");
await rolledBack(c, async () => {
  await c.query("set role os_owner");
  await c.query("savepoint s");
  show("M14 a statement that fails", await c.query("select 1/0").then(() => "ok", (failure) => `${failure.code} ${failure.message}`));
  await c.query("rollback to savepoint s");
  await c.query("release savepoint s");
  show("M14 current_user after the rollback to the savepoint", (await rows(c, "select current_user::text as who"))[0].who);
  await c.query("reset role");
});

console.log("\n## M15 item 3's judgement, drafted: over the real chain, then over planted functions (rolled back)");
const JUDGEMENT = `
with recursive
doors as (
  select p.oid, p.oid::pg_catalog.regprocedure::pg_catalog.text as door, p.prosecdef as definer,
         (select pg_catalog.array_agg(setting) from pg_catalog.unnest(p.proconfig) setting where setting like 'search\\_path=%') as paths,
         coalesce(p.proacl, pg_catalog.acldefault('f', p.proowner)) as acl,
         exists (select from pg_catalog.pg_roles r
                  where r.rolcanlogin and not r.rolsuper and pg_catalog.has_function_privilege(r.oid, p.oid, 'EXECUTE')) as a_login_calls,
         p.proargtypes::pg_catalog.oid[] as arguments
    from pg_catalog.pg_proc p
   where p.pronamespace = pg_catalog.to_regnamespace('os')
),
walked as (
  select d.oid, a.at, a.type as given, a.type as type
    from doors d cross join lateral pg_catalog.unnest(d.arguments) with ordinality a(type, at)
   where d.a_login_calls
  union all
  select w.oid, w.at, w.given, case when t.typtype = 'd' then t.typbasetype else t.typelem end
    from walked w join pg_catalog.pg_type t on t.oid = w.type
   where t.typtype = 'd' or (t.typcategory = 'A' and t.typelem <> 0)
),
offences as (
  select d.door, 'it is not SECURITY DEFINER' as offence from doors d where not d.definer
  union all
  select d.door, case when d.paths is null then 'no setting fixes its search_path'
                      else 'its setting ' || pg_catalog.array_to_string(d.paths, ' ') || ' is not search_path=pg_catalog, pg_temp' end
    from doors d where d.paths is distinct from array['search_path=pg_catalog, pg_temp']
  union all
  select d.door, 'PUBLIC may execute it' from doors d where exists (select from pg_catalog.aclexplode(d.acl) i where i.grantee = 0)
  union all
  select d.door, case when i.grantee = 0 then 'PUBLIC' else pg_catalog.pg_get_userbyid(i.grantee)::pg_catalog.text end
                 || ' holds a grant option, given by ' || pg_catalog.pg_get_userbyid(i.grantor)::pg_catalog.text
    from doors d cross join lateral pg_catalog.aclexplode(d.acl) i where i.is_grantable
  union all
  select d.door, 'a login may call it, and argument ' || w.at::pg_catalog.text || ' is ' || pg_catalog.format_type(w.given, null)
                 || case when w.type = w.given then '' else ' (over ' || pg_catalog.format_type(w.type, null) || ')' end
    from walked w join doors d on d.oid = w.oid join pg_catalog.pg_type t on t.oid = w.type
   where t.typtype = 'p'
      or (t.typnamespace = pg_catalog.to_regnamespace('pg_catalog') and t.typname::pg_catalog.text like 'reg%')
      or t.oid = pg_catalog.to_regtype('pg_catalog.refcursor')
)
select d.door || ': ' || coalesce(o.offence, 'in the house form') as verdict
  from doors d left join offences o on o.door = d.door
 order by d.door collate "C", o.offence collate "C"`;
show("M15 the real chain", (await rows(c, JUDGEMENT)).map((row) => row.verdict));
await rolledBack(c, async () => {
  await c.query("set local role os_owner");
  const HOUSE = "language plpgsql security definer set search_path = pg_catalog, pg_temp as $f$ begin end $f$";
  for (const statement of [
    "create function os.planted_invoker() returns pg_catalog.void language plpgsql set search_path = pg_catalog, pg_temp as $f$ begin end $f$",
    "create function os.planted_no_path() returns pg_catalog.void language plpgsql security definer as $f$ begin end $f$",
    "create function os.planted_empty_path() returns pg_catalog.void language plpgsql security definer set search_path = '' as $f$ begin end $f$",
    "create function os.planted_two_settings() returns pg_catalog.void language plpgsql security definer set search_path = pg_catalog, pg_temp set statement_timeout = '5s' as $f$ begin end $f$",
    `create function os.planted_for_public() returns pg_catalog.void ${HOUSE}`,
    "grant execute on function os.planted_for_public() to public",
    `create function os.planted_grant_option() returns pg_catalog.void ${HOUSE}`,
    "grant execute on function os.planted_grant_option() to os_reader with grant option",
    `create function os.planted_any(x anyelement) returns pg_catalog.void ${HOUSE}`,
    "grant execute on function os.planted_any(anyelement) to os_engine",
    `create function os.planted_regclass(x pg_catalog.regclass) returns pg_catalog.void ${HOUSE}`,
    "grant execute on function os.planted_regclass(pg_catalog.regclass) to os_engine",
    `create function os.planted_regclasses(x pg_catalog.regclass[]) returns pg_catalog.void ${HOUSE}`,
    "grant execute on function os.planted_regclasses(pg_catalog.regclass[]) to os_engine",
    "create domain os.planted_relation as pg_catalog.regclass",
    `create function os.planted_domain(x os.planted_relation) returns pg_catalog.void ${HOUSE}`,
    "grant execute on function os.planted_domain(os.planted_relation) to os_engine",
    `create function os.planted_refcursor(x pg_catalog.refcursor) returns pg_catalog.void ${HOUSE}`,
    "grant execute on function os.planted_refcursor(pg_catalog.refcursor) to os_engine",
    `create function os.planted_regclass_to_nobody(x pg_catalog.regclass) returns pg_catalog.void ${HOUSE}`,
    "alter default privileges for role os_owner grant execute on functions to public",
    `create function os.planted_born_open() returns pg_catalog.void ${HOUSE}`,
  ]) {
    const answer = await said(c, statement);
    if (!answer.ok) show("M15 refused", `${statement} → ${answer.error}`);
  }
  show("M15 planted", (await rows(c, JUDGEMENT)).map((row) => row.verdict));
});

console.log("\n## M16 the roles the installer may SET ROLE to, beside the chain's");
show("M16", (await rows(c, "select r.rolname::text as r from pg_catalog.pg_roles r where pg_catalog.pg_has_role('postgres', r.oid, 'SET') and r.rolname::text !~ '^os_' order by 1")).map((row) => row.r));

console.log("\n## M17 the passes world: a role of a case's own owns a function in a throwaway database's os");
const name = `m17_${Date.now()}`;
await c.query(`create database ${name}`);
const t = await connect(name);
try {
  show("M17 the throwaway's default privileges", await rows(t, "select count(*)::int as rows from pg_catalog.pg_default_acl"));
  await rolledBack(t, async () => {
    show("M17 a role made, given to the installer with SET", [
      await said(t, "create role m17_other nologin"),
      await said(t, "grant m17_other to postgres with set true, inherit false"),
    ]);
    await t.query("create schema os");
    show("M17 the role may make in os", await said(t, "grant usage, create on schema os to m17_other"));
    await t.query("set local role m17_other");
    show("M17 the role makes greet, revokes PUBLIC, grants pg_monitor", [
      await said(t, "create function os.greet() returns text language sql as $f$ select 'hello'::text $f$"),
      await said(t, "revoke all on function os.greet() from public"),
      await said(t, "grant execute on function os.greet() to pg_monitor"),
    ]);
    await t.query("reset role");
    show("M17 acl", await aclOf(t, "os.greet()"));
    show("M17 the strip as the installer, who holds nothing on greet", await strip(t, "greet"));
    show("M17 the file as the installer", await said(t, "create or replace function os.greet() returns text language sql as $f$ select 'hello'::text $f$"));
  });
  await rolledBack(t, async () => {
    await t.query("create role m17_lender nologin");
    await t.query("grant m17_lender to postgres with set true, inherit false");
    await t.query("create schema os");
    await t.query("create function os.greet() returns text language sql as $f$ select 'hello'::text $f$");
    show("M17 greet born with", await aclOf(t, "os.greet()"));
    show("M17 the lender given USAGE on os and the grant option on greet", [
      await said(t, "grant usage on schema os to m17_lender"),
      await said(t, "grant execute on function os.greet() to m17_lender with grant option"),
    ]);
    await t.query("set local role m17_lender");
    show("M17 the lender grants pg_monitor", await said(t, "grant execute on function os.greet() to pg_monitor"));
    await t.query("reset role");
    show("M17 acl", await aclOf(t, "os.greet()"));
    show("M17 the strip as the installer, the owner", await strip(t, "greet"));
    show("M17 acl after", await aclOf(t, "os.greet()"));
    show("M17 the lender's USAGE on os stands", await rows(t, "select pg_catalog.has_schema_privilege('m17_lender', 'os', 'USAGE') as usage"));
  });
} finally {
  await t.end();
  await c.query(`drop database ${name} with (force)`);
}
show("M17 the throwaway dropped; roles m17_ left", await rows(c, "select count(*)::int as left from pg_catalog.pg_roles where rolname::text ~ '^m17_'"));
await c.end();
console.log("== done");
