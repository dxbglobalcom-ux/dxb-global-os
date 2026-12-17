import { setTimeout as pause } from "node:timers/promises";
import { expect } from "vitest";
import { theStepBinds } from "../../bench/fixtures/the-ceo-step.ts";
import { hisSession, say, thePlatformIsRead, untilTheApiServesOs, OS_SERVED } from "../../identity/fixtures/the-platform.ts";
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { THE_FOUR } from "../../roles/fixtures/catalogue.ts";
import { COMMAND_MS, LOOK_MS } from "../../roles/fixtures/the-run.ts";
import { asTheSuperuser } from "../../snapshot/fixtures/superuser.ts";
import { call, one, ready, scalar, stage, take, type Stage } from "../../runs/fixtures/stage.ts";
import { refused, snapshot, type Step } from "../fixtures/desk.ts";

const tables = ["desk_entries", "desk_inputs", "desk_reads"];
const engineDoors = ["desk_write", "desk_read", "desk_headlines", "desk_open"];
const internal = ["fn_desk_write"];
const allDoors = [...engineDoors, ...internal];

// A direct grant (including PUBLIC's default), a column-only grant,
// a grant option and an inherited right are separate ways to fail.
const privileges = `
with tabs as (
  select * from pg_class where relnamespace='os'::regnamespace and relname=any($1)
), funcs as (
  select * from pg_proc where pronamespace='os'::regnamespace and proname=any($2)
), objects as (
  select relname::text obj, relowner owner_id, coalesce(relacl,acldefault('r',relowner)) acl from tabs
  union all
  select t.relname || '.' || a.attname, t.relowner, a.attacl
    from tabs t join pg_attribute a on a.attrelid=t.oid and a.attnum>0 and not a.attisdropped
  union all
  select proname, proowner, coalesce(proacl,acldefault('f',proowner)) from funcs
)
select obj || ' ' || g.grantee::regrole::text || ' ' || g.privilege_type || ' ' || g.is_grantable::text as line
  from objects cross join lateral aclexplode(acl) g
 where g.grantee<>owner_id or g.is_grantable
union all
select relname || ' ' || role_id::text || ' table' from tabs cross join unnest($3::regrole[]) role_id
 where has_table_privilege(role_id,oid,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER,MAINTAIN')
    or has_any_column_privilege(role_id,oid,'SELECT,INSERT,UPDATE,REFERENCES')
union all
select f.proname || ' ' || r.rolname || ' effective' from funcs f cross join pg_roles r
 where not r.rolsuper and (r.rolcanlogin or r.rolname=any($4))
   and has_function_privilege(r.oid,f.oid,'EXECUTE')`;

async function catalogue({ reader }: Stage) {
  const owned = await reader.query(`
    select relname from pg_class where relnamespace='os'::regnamespace and relowner='os_owner'::regrole
      and relkind='r' and relname=any($1)`, [tables]);
  expect(owned.rows.map((r) => r.relname).sort()).toEqual(tables.slice().sort());
  const roles = [...THE_FOUR, "authenticated", "anon", "service_role"];
  const grants = await reader.query(privileges, [tables, allDoors, roles, roles]);
  expect(grants.rows.map((r) => r.line).sort()).toEqual(engineDoors.flatMap((name) =>
    [name + " os_engine EXECUTE false", name + " os_engine effective"]).sort());
}

async function examples(w: Stage): Promise<Record<string, Record<string, unknown>>> {
  const { job, part } = await ready(w);
  const run = await take(w, part);
  const fields = { request: w.id(), kind: "open_item", part: null, headline: "Review", body: null,
    replaces: null, closes: false, inputs: null, places: null, reasons: null, artifacts: null };
  const entry = await scalar(w.engine, "desk_write", run, ...Object.values({ ...fields, request: w.id() }));
  expect(entry).toBe(1);
  return {
    desk_write: { run, ...fields },
    desk_read: { run, budget: 24000 },
    desk_headlines: { run, section: "all", after: 0 },
    desk_open: { run, entry },
    fn_desk_write: { job, from_part: part, run, actor: w.worker, ...fields },
  };
}

async function logins(w: Stage) {
  const args = await examples(w);
  for (const login of THE_FOUR) await asItself(login, async (c) => {
    const reason = (object: string) => "permission denied for " + (login === "os_reader" ? "schema os" : object);
    for (const name of tables) {
      const error = await refused(w, c, [`select * from os.${name} limit 1`, []], { code: "42501" });
      expect(error.message, login).toBe(reason("table " + name));
    }
    for (const name of login === "os_engine" ? internal : allDoors) {
      const values = Object.values(args[name]);
      const error = await refused(w, c, call(name, ...values), { code: "42501" });
      expect(error.message, login).toBe(reason("function " + name));
    }
  });
}

async function overHttp(w: Stage, sysid: string) {
  await thePlatformIsRead();
  await w.reader.query("notify pgrst, 'reload schema'");
  expect((await untilTheApiServesOs(LOOK_MS)).said).toBe(OS_SERVED);
  await theStepBinds(sysid);
  const bearer = await hisSession();
  const rpc = (name: string, body: object) => say({ method: "POST", path: "/rest/v1/rpc/" + name, body, bearer });
  expect(await rpc("fn_is_ceo", {})).toBe("200 true");
  const args = await examples(w);
  const before = await snapshot(w);
  for (const name of allDoors) {
    // A cold schema cache can miss the routine. Only refusal at the
    // named function counts, even if a different refusal has code 42501.
    const until = performance.now() + LOOK_MS;
    let answer = await rpc(name, args[name]);
    while (answer.startsWith("404 PGRST202 ") && performance.now() < until) {
      await pause(100);
      answer = await rpc(name, args[name]);
    }
    expect(answer).toBe("403 42501 permission denied for function " + name);
    expect(await snapshot(w)).toEqual(before);
  }
  for (const name of tables) {
    expect(await say({ method: "GET", path: `/rest/v1/${name}?select=*&limit=1`, bearer }))
      .toBe("403 42501 permission denied for table " + name);
    expect(await snapshot(w)).toEqual(before);
  }
}

const platformFunctions = [
  "pg_advisory_lock(bigint)", "pg_advisory_lock(integer,integer)",
  "pg_advisory_lock_shared(bigint)", "pg_advisory_lock_shared(integer,integer)",
  "pg_advisory_unlock(bigint)", "pg_advisory_unlock(integer,integer)", "pg_advisory_unlock_all()",
  "pg_advisory_unlock_shared(bigint)", "pg_advisory_unlock_shared(integer,integer)",
  "pg_advisory_xact_lock(bigint)", "pg_advisory_xact_lock(integer,integer)",
  "pg_advisory_xact_lock_shared(bigint)", "pg_advisory_xact_lock_shared(integer,integer)",
  "pg_try_advisory_lock(bigint)", "pg_try_advisory_lock(integer,integer)",
  "pg_try_advisory_lock_shared(bigint)", "pg_try_advisory_lock_shared(integer,integer)",
  "pg_try_advisory_xact_lock(bigint)", "pg_try_advisory_xact_lock(integer,integer)",
  "pg_try_advisory_xact_lock_shared(bigint)", "pg_try_advisory_xact_lock_shared(integer,integer)",
  "pg_notify(text,text)",
].map((fn) => "pg_catalog." + fn);

async function onClosedPlatform(w: Stage) {
  const names = platformFunctions.join(", ");
  async function rights() {
    return one(w.reader, `
      select count(*)::int as total,
        count(*) filter (where has_function_privilege('public',f,'execute'))::int as everyone,
        count(*) filter (where has_function_privilege('os_owner',f,'execute'))::int as owner,
        count(*) filter (where has_function_privilege('os_engine',f,'execute'))::int as engine
      from unnest($1::text[]) f`, [platformFunctions]);
  }
  expect(new Set(platformFunctions).size).toBe(22);
  const open = { total: 22, everyone: 22, owner: 22, engine: 22 };
  expect(await rights()).toEqual(open);
  try {
    await asTheSuperuser("revoke execute on function " + names + " from public");
    expect(await rights()).toEqual({ total: 22, everyone: 0, owner: 0, engine: 0 });
    const args = await examples(w); // writes entry 1 with PUBLIC already closed
    const ask = (name: string) => w.engine.query(...call(name, ...Object.values(args[name])));
    expect((await ask("desk_read")).rows.map(r => r.section)).toEqual(["spec", "brief"]);
    expect((await ask("desk_headlines")).rows).toMatchObject([{ entry: 1, headline: "Review" }]);
    expect((await ask("desk_open")).rows).toMatchObject([{ kind: "open_item", headline: "Review" }]);
    expect((await w.reader.query("select what from os.desk_reads where run_id=$1 order by what",
      [args.desk_open.run])).rows).toEqual([{ what: "entry" }, { what: "headlines" }, { what: "slice" }]);
  } finally {
    await asTheSuperuser("grant execute on function " + names + " to public");
    expect(await rights()).toEqual(open);
  }
}

export function permissions(test: Step, sysid: () => string) {
  test("P Only os_engine can execute the four doors, no grant on the fifth or the tables",
    LOOK_MS, () => stage(catalogue));
  test("P Four real logins are refused at the schema, table or private function",
    3 * LOOK_MS, () => stage(logins));
  test("P Signed-in HTTP gets 403 42501 at each named function and table",
    3 * COMMAND_MS, () => stage(w => overHttp(w, sysid())));
  test("P One write and three reads with PUBLIC denied advisory locks and pg_notify",
    3 * COMMAND_MS, () => stage(onClosedPlatform));
}
