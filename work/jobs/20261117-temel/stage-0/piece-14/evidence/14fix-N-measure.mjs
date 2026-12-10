// Piece 14, hand N — measured before the code (SPEC §6.3 items 2 and 3): what the server answers when the functions
// pass would strip a function's grants before its file runs, and what the catalogue holds for item 3's judgement.
// Run by 14fix-N-measure.sh on a fresh instance with the real chain up. Every act of the installer's session is made in
// a transaction rolled back; what the superuser commits is put back by it. The address is the bench's own function's
// and is never printed; no secret is read.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const R = "/home/dxb/DxB Global OS";
const { connectionString } = await import(pathToFileURL(`${R}/foundation/bench/src/index.ts`).href);
const pg = createRequire(`${R}/foundation/bench/src/index.ts`)("pg");

// ---- the superuser, as foundation/tests/snapshot/fixtures/superuser.ts reaches it ----
const CONTAINER = "supabase_db_DxB_Foundation";
const docker = (args) => spawnSync("docker", args, { encoding: "utf8", timeout: 30_000 });
{
  const listed = docker(["ps", "--filter", "label=com.supabase.cli.project=DxB_Foundation", "--format", "{{.Names}}"]);
  const names = listed.stdout.split("\n").map((name) => name.trim()).filter((name) => name.startsWith("supabase_db_") && name.endsWith("_DxB_Foundation"));
  if (names.length !== 1 || names[0] !== CONTAINER) throw new Error(`not exactly one bench database container: ${JSON.stringify(names)}`);
  const facts = docker(["inspect", "--format", '{{.Name}} {{index .Config.Labels "com.supabase.cli.project"}}', CONTAINER]);
  if (facts.stdout.trim() !== `/${CONTAINER} DxB_Foundation`) throw new Error(`refusing to exec into ${CONTAINER}`);
}
/** Statements as supabase_admin in one psql call — each its own transaction — the answer whole, warnings included. */
function asTheSuperuser(...statements) {
  const args = ["exec", CONTAINER, "psql", "-X", "-At", "-v", "ON_ERROR_STOP=0", "-U", "supabase_admin", "-d", "postgres"];
  for (const statement of statements) args.push("-c", statement);
  const ran = docker(args);
  return `exit=${ran.status} ${`${ran.stdout}${ran.stderr}`.trim().replace(/\s*\n\s*/g, " ⏎ ")}`;
}

// ---- the installer's session ----
const c = new pg.Client({ connectionString: connectionString(), application_name: "piece-14 hand N measure", connectionTimeoutMillis: 10_000 });
const notices = [];
c.on("notice", (notice) => notices.push(`${notice.severity} ${notice.code} ${notice.message}`));
await c.connect();

const show = (label, value) => console.log(`${label}: ${typeof value === "string" ? value : JSON.stringify(value)}`);
/** One statement in a savepoint: its rows, or the server's refusal — and the notices it raised either way. */
async function said(sql, values = []) {
  notices.length = 0;
  await c.query("savepoint m");
  try {
    const answer = await c.query(sql, values);
    await c.query("release savepoint m");
    return { ok: true, rows: answer.rows, notices: [...notices] };
  } catch (failure) {
    await c.query("rollback to savepoint m");
    await c.query("release savepoint m");
    return { ok: false, error: `${failure.code} ${failure.message}`, notices: [...notices] };
  }
}
const one = async (sql, values = []) => (await c.query(sql, values)).rows;
const ACL = `select coalesce(p.proacl::pg_catalog.text, 'NULL') as acl, p.ctid::pg_catalog.text as ctid, p.xmin::pg_catalog.text as xmin
               from pg_catalog.pg_proc p where p.oid = $1::pg_catalog.regprocedure`;
const aclOf = async (signature) => (await one(ACL, [signature]))[0];

// The strip as designed: the statements the server builds for every row of `os` that carries the name, each non-owner
// item's grantee once, PUBLIC as the keyword; and what stands after it.
const STRIP = `
select distinct pg_catalog.format('revoke execute on routine %s from %s cascade', p.oid::pg_catalog.regprocedure,
         case when a.grantee = 0 then 'public' else pg_catalog.quote_ident(pg_catalog.pg_get_userbyid(a.grantee)::pg_catalog.text) end) as statement
  from pg_catalog.pg_proc p
 cross join lateral pg_catalog.aclexplode(coalesce(p.proacl, pg_catalog.acldefault('f', p.proowner))) a
 where p.pronamespace = pg_catalog.to_regnamespace('os') and p.proname = $1::pg_catalog.name and a.grantee <> p.proowner
 order by 1`;
const STANDING = `
select p.oid::pg_catalog.regprocedure::pg_catalog.text || ' to ' || case when a.grantee = 0 then 'PUBLIC' else pg_catalog.pg_get_userbyid(a.grantee)::pg_catalog.text end
       || ' by ' || pg_catalog.pg_get_userbyid(a.grantor)::pg_catalog.text || case when a.is_grantable then ' with grant option' else '' end as item
  from pg_catalog.pg_proc p
 cross join lateral pg_catalog.aclexplode(coalesce(p.proacl, pg_catalog.acldefault('f', p.proowner))) a
 where p.pronamespace = pg_catalog.to_regnamespace('os') and p.proname = $1::pg_catalog.name and a.grantee <> p.proowner
 order by 1`;
async function strip(name) {
  const statements = (await one(STRIP, [name])).map((row) => row.statement);
  const answers = [];
  for (const statement of statements) {
    const answer = await said(statement);
    answers.push(`${statement} → ${answer.ok ? "ok" : `ERROR ${answer.error}`}${answer.notices.length ? ` [${answer.notices.join("; ")}]` : ""}`);
  }
  return { statements: answers, remaining: (await one(STANDING, [name])).map((row) => row.item) };
}
const roledBack = async (work) => {
  await c.query("begin");
  try {
    await work();
  } finally {
    await c.query("rollback");
  }
};
const BEAT = "os.liveness_beat()";
const FILE = readFileSync(`${R}/db/functions/liveness_beat.sql`, "utf8");
/** A function file's text as the runner executes it (foundation/chain/src/session.ts). */
async function asTheRunnerExecutes(text) {
  await c.query("select pg_catalog.set_config('os_chain.file', $1, true) is not null", [text]);
  await c.query("do $w$ begin execute pg_catalog.current_setting('os_chain.file'); end $w$");
}

console.log(`== ${new Date().toISOString()} ${(await one("select pg_catalog.version() as v"))[0].v}`);
show("session", (await one("select session_user::text || ' ' || current_user::text as who"))[0].who);

console.log("\n## M0 the baseline: the real doors, the owner's default, the logins");
for (const door of [BEAT, "os.broadcast(text,text,jsonb)"]) show(`M0 ${door} acl`, await aclOf(door));
show("M0 owner of the two doors", (await one("select pg_catalog.string_agg(p.proname || ' ' || pg_catalog.pg_get_userbyid(p.proowner), ', ' order by p.proname) as o from pg_catalog.pg_proc p where p.pronamespace = 'os'::regnamespace"))[0].o);
show("M0 pg_default_acl of os_owner and of schema os", await one("select pg_catalog.pg_get_userbyid(d.defaclrole)::text as role, d.defaclnamespace::regnamespace::text as in_schema, d.defaclobjtype::text as kind, d.defaclacl::text as acl from pg_catalog.pg_default_acl d where d.defaclrole = 'os_owner'::regrole or d.defaclnamespace = 'os'::regnamespace order by 1, 2, 3"));
await roledBack(async () => {
  await c.query("set local role os_owner");
  await c.query("create function os.m0_probe() returns integer language sql as 'select 1'");
  show("M0 a function os_owner makes in os is born with", await aclOf("os.m0_probe()"));
});
show("M0 the strip's statements for liveness_beat as the real chain left it", (await one(STRIP, ["liveness_beat"])).map((row) => row.statement));
show("M0 the strip's statements for broadcast", (await one(STRIP, ["broadcast"])).map((row) => row.statement));
show("M0 the login roles (rolcanlogin), superuser marked", (await one("select r.rolname::text || case when r.rolsuper then ' (superuser)' else '' end as r from pg_catalog.pg_roles r where r.rolcanlogin order by 1")).map((row) => row.r));
show("M0 the installer's membership in os_owner", await one("select m.inherit_option, m.set_option, m.admin_option from pg_catalog.pg_auth_members m where m.roleid = 'os_owner'::regrole and m.member = 'postgres'::regrole"));

console.log("\n## M1 a grant os_owner made, revoked by os_owner");
await roledBack(async () => {
  await c.query("set local role os_owner");
  show("M1 grant to os_reader", await said(`grant execute on function ${BEAT} to os_reader`));
  show("M1 acl", await aclOf(BEAT));
  show("M1 revoke from os_reader cascade", await said(`revoke execute on routine ${BEAT} from os_reader cascade`));
  show("M1 acl", await aclOf(BEAT));
  show("M1 revoke again from os_reader, who holds nothing now", await said(`revoke execute on routine ${BEAT} from os_reader cascade`));
});

console.log("\n## M2 the installer grants without becoming the owner");
await roledBack(async () => {
  show("M2 grant to os_reader as postgres", await said(`grant execute on function ${BEAT} to os_reader`));
  await c.query("set local role os_owner");
  show("M2 the same after set role os_owner", await said(`grant execute on function ${BEAT} to os_reader`));
  show("M2 acl — the grantor recorded", await aclOf(BEAT));
});

console.log("\n## M3 the superuser grants (supabase_admin); os_owner revokes");
show("M3 supabase_admin grants to os_reader", asTheSuperuser(`grant execute on function ${BEAT} to os_reader`));
show("M3 acl — the grantor recorded", await aclOf(BEAT));
await roledBack(async () => {
  await c.query("set local role os_owner");
  show("M3 the strip as os_owner", await strip("liveness_beat"));
  show("M3 acl", await aclOf(BEAT));
});
show("M3 put back by the superuser", asTheSuperuser(`revoke execute on function ${BEAT} from os_reader`));
show("M3 acl as the chain left it", await aclOf(BEAT));

console.log("\n## M4 a grantee that re-granted: is cascade needed, and does the order of the revokes matter");
show("M4 os_owner gives os_reader the grant option; os_reader grants authenticated", asTheSuperuser(
  `set role os_owner; grant execute on function ${BEAT} to os_reader with grant option`,
  `set role os_reader; grant execute on function ${BEAT} to authenticated`,
));
show("M4 acl", await aclOf(BEAT));
await roledBack(async () => {
  await c.query("set local role os_owner");
  show("M4 revoke from os_reader without cascade", await said(`revoke execute on routine ${BEAT} from os_reader`));
  show("M4 revoke from authenticated (granted by os_reader), as os_owner", await said(`revoke execute on routine ${BEAT} from authenticated cascade`));
  show("M4 acl after it", await aclOf(BEAT));
  show("M4 revoke from os_reader cascade", await said(`revoke execute on routine ${BEAT} from os_reader cascade`));
  show("M4 acl after it", await aclOf(BEAT));
});
await roledBack(async () => {
  await c.query("set local role os_owner");
  show("M4 the strip as designed, as os_owner", await strip("liveness_beat"));
  show("M4 acl", await aclOf(BEAT));
});
show("M4 put back by the superuser", asTheSuperuser(`set role os_owner; revoke execute on function ${BEAT} from os_reader cascade`));
show("M4 acl as the chain left it", await aclOf(BEAT));

console.log("\n## M5 PUBLIC");
await roledBack(async () => {
  await c.query("set local role os_owner");
  show("M5 grant to public", await said(`grant execute on function ${BEAT} to public`));
  show("M5 acl", await aclOf(BEAT));
  show("M5 the strip", await strip("liveness_beat"));
  show("M5 acl", await aclOf(BEAT));
});

console.log("\n## M6 a pass's role that is not the function's owner");
await roledBack(async () => {
  show("M6a as postgres, who holds nothing on the door: the strip", await strip("liveness_beat"));
});
show("M6b the superuser gives postgres EXECUTE (no grant option)", asTheSuperuser(`grant execute on function ${BEAT} to postgres`));
show("M6b acl", await aclOf(BEAT));
await roledBack(async () => {
  show("M6b as postgres, holding EXECUTE: the strip", await strip("liveness_beat"));
});
show("M6c the superuser gives postgres the grant option too", asTheSuperuser(`grant execute on function ${BEAT} to postgres with grant option`));
show("M6c acl", await aclOf(BEAT));
await roledBack(async () => {
  show("M6c as postgres, holding the grant option: the strip", await strip("liveness_beat"));
});
show("M6 put back by the superuser", asTheSuperuser(`set role os_owner; revoke execute on function ${BEAT} from postgres cascade`));
show("M6 acl as the chain left it", await aclOf(BEAT));

console.log("\n## M7 the order against notItsOwn: the strip, then the before picture, then the file as the runner runs it");
await roledBack(async () => {
  const atFirst = await aclOf(BEAT);
  await c.query("set role os_owner");
  show("M7 a revoke from os_reader, who holds nothing (os_owner)", await said(`revoke execute on routine ${BEAT} from os_reader cascade`));
  await c.query("reset role");
  const afterANoOp = await aclOf(BEAT);
  await c.query("set role os_owner");
  const stripped = await strip("liveness_beat");
  await c.query("reset role");
  const before = await aclOf(BEAT);
  await c.query("set role os_owner");
  await asTheRunnerExecutes(FILE);
  await c.query("reset role");
  await c.query("reset all");
  const after = await aclOf(BEAT);
  show("M7 at first", atFirst);
  show("M7 after a revoke that removed nothing", afterANoOp);
  show("M7 the strip", stripped);
  show("M7 after the strip — the before picture", before);
  show("M7 after the file", after);
  show("M7 the ctid moved by the file, after the strip", before.ctid !== after.ctid);
  show("M7 the acl after the file equals the acl at first", after.acl === atFirst.acl);
});

console.log("\n## M8 a name that stands under two signatures");
await roledBack(async () => {
  await c.query("set local role os_owner");
  await c.query("create function os.liveness_beat(integer) returns pg_catalog.void language sql as 'select'");
  show("M8 grant on the second signature to os_reader", await said("grant execute on function os.liveness_beat(integer) to os_reader"));
  show("M8 the strip", await strip("liveness_beat"));
  show("M8 acl of each", [await aclOf(BEAT), await aclOf("os.liveness_beat(integer)")]);
});

console.log("\n## M9 a procedure and an aggregate");
await roledBack(async () => {
  await c.query("set local role os_owner");
  await c.query("create procedure os.m9_proc() language sql as 'select 1'");
  await c.query("create aggregate os.m9_agg(integer) (sfunc = int4pl, stype = integer)");
  show("M9 grants", [await said("grant execute on procedure os.m9_proc() to os_reader"), await said("grant execute on function os.m9_agg(integer) to os_reader, public")]);
  show("M9 the strip of the procedure", await strip("m9_proc"));
  show("M9 the strip of the aggregate", await strip("m9_agg"));
});

console.log("\n## M10 a NULL ACL: the default it stands for, stripped");
await roledBack(async () => {
  await c.query("set local role os_owner");
  show("M10 os_owner's default put back to the built-in one", await said("alter default privileges for role os_owner grant execute on functions to public"));
  await c.query("create function os.m10_born_open() returns integer language sql as 'select 1'");
  show("M10 born with", await aclOf("os.m10_born_open()"));
  show("M10 what aclexplode alone reads of it", await one("select count(*)::int as items from pg_catalog.pg_proc p, pg_catalog.aclexplode(p.proacl) a where p.oid = 'os.m10_born_open()'::regprocedure"));
  show("M10 the strip", await strip("m10_born_open"));
  show("M10 after", await aclOf("os.m10_born_open()"));
});

console.log("\n## M11 item 3: every function of os as the real chain leaves it");
const EVERY = `
select p.oid::pg_catalog.regprocedure::text as routine, p.prokind::text as kind, p.prosecdef as definer, p.proconfig as config,
       coalesce(p.proacl::text, 'NULL') as acl,
       (select pg_catalog.array_agg(t.typname::text || ':' || t.typtype::text || ':' || t.typcategory::text order by u.at)
          from pg_catalog.unnest(p.proargtypes::pg_catalog.oid[]) with ordinality u(type, at) join pg_catalog.pg_type t on t.oid = u.type) as arguments,
       (select pg_catalog.array_agg(r.rolname::text order by r.rolname) from pg_catalog.pg_roles r
         where r.rolcanlogin and not r.rolsuper and pg_catalog.has_function_privilege(r.oid, p.oid, 'EXECUTE')) as logins,
       (select pg_catalog.array_agg(r.rolname::text order by r.rolname) from pg_catalog.pg_roles r
         where r.rolcanlogin and r.rolsuper and pg_catalog.has_function_privilege(r.oid, p.oid, 'EXECUTE')) as superusers
  from pg_catalog.pg_proc p where p.pronamespace = pg_catalog.to_regnamespace('os') order by 1`;
for (const row of await one(EVERY)) show("M11", row);

console.log("\n## M12 item 3's planted functions, as they stand when made (rolled back)");
await roledBack(async () => {
  await c.query("set local role os_owner");
  const HOUSE = "language plpgsql security definer set search_path = pg_catalog, pg_temp as $f$ begin end $f$";
  const planted = [
    "create function os.planted_invoker() returns pg_catalog.void language plpgsql set search_path = pg_catalog, pg_temp as $f$ begin end $f$",
    "create function os.planted_no_path() returns pg_catalog.void language plpgsql security definer as $f$ begin end $f$",
    "create function os.planted_empty_path() returns pg_catalog.void language plpgsql security definer set search_path = '' as $f$ begin end $f$",
    "create function os.planted_temp_first() returns pg_catalog.void language plpgsql security definer set search_path = pg_catalog as $f$ begin end $f$",
    "create function os.planted_one_string() returns pg_catalog.void language plpgsql security definer set search_path to 'pg_catalog, pg_temp' as $f$ begin end $f$",
    "create function os.planted_two_settings() returns pg_catalog.void language plpgsql security definer set search_path = pg_catalog, pg_temp set statement_timeout = '5s' as $f$ begin end $f$",
    `create function os.planted_for_public() returns pg_catalog.void ${HOUSE}`,
    `create function os.planted_grant_option() returns pg_catalog.void ${HOUSE}`,
    `create function os.planted_any(x anyelement) returns pg_catalog.void ${HOUSE}`,
    `create function os.planted_regclass(x pg_catalog.regclass) returns pg_catalog.void ${HOUSE}`,
    `create function os.planted_refcursor(x pg_catalog.refcursor) returns pg_catalog.void ${HOUSE}`,
    `create function os.planted_regclass_to_nobody(x pg_catalog.regclass) returns pg_catalog.void ${HOUSE}`,
    `create function os.planted_regclasses(x pg_catalog.regclass[]) returns pg_catalog.void ${HOUSE}`,
    "create domain os.planted_relation as pg_catalog.regclass",
    `create function os.planted_domain(x os.planted_relation) returns pg_catalog.void ${HOUSE}`,
    "grant execute on function os.planted_for_public() to public",
    "grant execute on function os.planted_grant_option() to os_reader with grant option",
    "grant execute on function os.planted_any(anyelement) to os_engine",
    "grant execute on function os.planted_regclass(pg_catalog.regclass) to os_engine",
    "grant execute on function os.planted_refcursor(pg_catalog.refcursor) to os_engine",
    "grant execute on function os.planted_regclasses(pg_catalog.regclass[]) to os_engine",
    "grant execute on function os.planted_domain(os.planted_relation) to os_engine",
    "alter default privileges for role os_owner grant execute on functions to public",
    `create function os.planted_born_open() returns pg_catalog.void ${HOUSE}`,
  ];
  for (const statement of planted) {
    const answer = await said(statement);
    if (!answer.ok) show("M12 refused", `${statement} → ${answer.error}`);
  }
  for (const row of await one(EVERY)) show("M12", row);
  show("M12 the domain's walk", await one("select t.typname::text, t.typtype::text, t.typbasetype::regtype::text as base from pg_catalog.pg_type t where t.oid = 'os.planted_relation'::regtype"));
  show("M12 an array's element", await one("select t.typname::text, t.typcategory::text, t.typelem::regtype::text as element from pg_catalog.pg_type t where t.oid = 'pg_catalog.regclass[]'::regtype"));
});

console.log("\n## M13 the real doors once more, as the chain left them");
for (const door of [BEAT, "os.broadcast(text,text,jsonb)"]) show(`M13 ${door} acl`, await aclOf(door));
await c.end();
console.log("== done");
