import { setTimeout as pause } from "node:timers/promises";
import type { Client } from "pg";
import { expect } from "vitest";
import { theStepBinds } from "../../bench/fixtures/the-ceo-step.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { hisSession, say, thePlatformIsRead, untilTheApiServesOs, OS_SERVED } from "../../identity/fixtures/the-platform.ts";
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { THE_FOUR } from "../../roles/fixtures/catalogue.ts";
import { COMMAND_MS, LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { asTheSuperuser } from "../../snapshot/fixtures/superuser.ts";
import { call, deny, one, ready, refused, scalar, snapshot, stage, sweep, take, tick, type Stage } from "../fixtures/stage.ts";

const tables = ["engines", "runs", "run_attempts", "tool_calls"];
const engineDoors = [
  "engine_start", "engine_sweep", "run_claim", "run_renew", "run_end", "attempt_start", "attempt_end", "call_start", "call_end",
];
const internal = ["fn_run_may_act", "fn_run_over", "fn_event", "job_transition", "part_transition"];
const allDoors = [...engineDoors, ...internal];

const declarations = [
  "engine_start() bigint",
  "engine_sweep(life bigint) answer text,run uuid,became text",
  "run_claim(lane text,life bigint) answer text,run uuid,job uuid,part uuid,agent uuid",
  "run_renew(run uuid) void",
  "run_end(run uuid,outcome text) text",
  "attempt_start(run uuid,model uuid,replaces uuid) uuid",
  "attempt_end(attempt uuid,outcome text,failure text,input_tokens bigint,output_tokens bigint,cache_read_tokens bigint,cache_write_tokens bigint,cost numeric,currency text) void",
  "call_start(run uuid,tool uuid) uuid",
  "call_end(call uuid,outcome text,failure text) void",
  "fn_run_may_act(run uuid) job uuid,part uuid,actor uuid",
  "fn_run_over(run uuid,outcome text)",
  "fn_event(type text,actor uuid,company uuid,client uuid,job uuid,part uuid,run uuid,payload jsonb,alert boolean) bigint",
  "job_transition(job uuid,status text,actor uuid,waits_on text,run uuid) bigint",
  "part_transition(part uuid,status text,actor uuid,run uuid) bigint",
];

// Only output fields and their order are fixed for a row. Accept TABLE,
// named OUT fields or a composite. No result was specified for fn_run_over.
// proargtypes is an oidvector (index 0), proargnames an array (index 1).
const signatures = `
select p.proname || '(' || coalesce((
  select string_agg(coalesce(p.proargnames[i+1], '?') || ' ' || p.proargtypes[i]::regtype::text, ',' order by i)
  from generate_series(0,p.pronargs-1) i
), '') || ')' || case
  when p.proname='fn_run_over' then ''
  when p.prorettype='record'::regtype then ' ' || (
    select string_agg(p.proargnames[i] || ' ' || p.proallargtypes[i]::regtype::text, ',' order by i)
    from generate_subscripts(p.proallargtypes,1) i where p.proargmodes[i] in ('o','t','b'))
  when t.typrelid<>0 then ' ' || (
    select string_agg(a.attname || ' ' || a.atttypid::regtype::text, ',' order by a.attnum)
    from pg_attribute a where a.attrelid=t.typrelid and a.attnum>0 and not a.attisdropped)
  else (case when p.proretset then ' setof ' else ' ' end) || p.prorettype::regtype::text end as signature,
  p.proowner='os_owner'::regrole and p.prokind='f' and p.prosecdef and
    'search_path=pg_catalog, pg_temp'=any(p.proconfig) as secured
from pg_proc p join pg_type t on t.oid=p.prorettype
where p.pronamespace='os'::regnamespace and p.proname=any($1)`;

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

async function catalogue(c: Client) {
  await c.query("set search_path = pg_catalog, pg_temp");
  const functions = await c.query(signatures, [allDoors]);
  expect(functions.rows.map((r) => r.signature).sort()).toEqual(declarations.slice().sort());
  expect(functions.rows.filter((r) => !r.secured)).toEqual([]);
  const owned = await c.query(`
    select relname from pg_class where relnamespace='os'::regnamespace and relowner='os_owner'::regrole
      and relkind='r' and relname=any($1)`, [tables]);
  expect(owned.rows.map((r) => r.relname).sort()).toEqual(tables.slice().sort());
  const roles = [...THE_FOUR, "authenticated", "anon", "service_role"];
  const grants = await c.query(privileges, [tables, allDoors, roles, roles]);
  expect(grants.rows.map((r) => r.line).sort()).toEqual(engineDoors.flatMap((name) =>
    [name + " os_engine EXECUTE false", name + " os_engine effective"]).sort());
}

// Use standing ids throughout, including open rows for both kinds of end.
// Object order is positional for SQL, names are sent over HTTP.
async function examples(w: Stage): Promise<Record<string, Record<string, unknown>>> {
  const { job, part } = await ready(w);
  const run = await take(w, part);
  const attempt = await scalar(w.engine, "attempt_start", run, w.model, null);
  const toolCall = await scalar(w.engine, "call_start", run, w.tool);
  return {
    engine_start: {},
    engine_sweep: { life: w.life },
    run_claim: { lane: "seat", life: w.life },
    run_renew: { run },
    run_end: { run, outcome: "done" },
    attempt_start: { run, model: w.model, replaces: null },
    attempt_end: { attempt, outcome: "answered", failure: null, input_tokens: 4, output_tokens: 3,
      cache_read_tokens: 0, cache_write_tokens: null, cost: 1, currency: "EUR" },
    call_start: { run, tool: w.tool },
    call_end: { call: toolCall, outcome: "done", failure: null },
    fn_run_may_act: { run },
    fn_run_over: { run, outcome: "done" },
    fn_event: { type: "part.done", actor: w.worker, company: null, client: null, job: null, part, run, payload: {}, alert: false },
    job_transition: { job, status: "waiting", actor: w.actor, waits_on: "choice", run },
    part_transition: { part, status: "done", actor: w.actor, run },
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
      const request = name === "fn_run_over" ? ["select os.fn_run_over($1,$2)", values] as const : call(name, ...values);
      const error = await refused(w, c, request, { code: "42501" });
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

async function isolated(w: Stage, c: Client, level: string, name: string, values: unknown[], rule: string) {
  await c.query("begin isolation level " + level);
  try {
    expect((await one(c, "show transaction_isolation")).transaction_isolation).toBe(level);
    await deny(w, name, values, rule, c);
  } finally {
    await c.query("rollback");
  }
}

async function order(w: Stage) {
  const args = await examples(w);
  expect(await one(w.owner, "select current_user as who, os.fn_actor() as actor")).toEqual({ who: "os_owner", actor: null });
  const executable = await w.owner.query(`select proname from pg_proc where pronamespace='os'::regnamespace
    and proname=any($1) and has_function_privilege(current_user, oid, 'EXECUTE')`, [engineDoors]);
  expect(executable.rows.map((r) => r.proname).sort()).toEqual(engineDoors.slice().sort());
  for (const name of engineDoors) {
    const values = Object.values(args[name]);
    // engine_start has no argument and therefore no malformed input.
    if (values.length) await isolated(w, w.engine, "repeatable read", name, [null, ...values.slice(1)], "22023");
    for (const level of ["repeatable read", "serializable", "read uncommitted"]) {
      await isolated(w, w.engine, level, name, values, "law.read_committed");
    }
    await isolated(w, w.owner, "repeatable read", name, values, "law.read_committed");
    await refused(w, w.owner, call(name, ...values), { code: "42501" });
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
    w.life = await scalar(w.engine, "engine_start");
    const { job, part } = await ready(w);
    const run = await take(w, part);
    const { pid } = await one(w.engine, "select pg_backend_pid() as pid");
    const countLooks = async () => (await one(w.reader, `
      select count(*)::int as n from realtime.messages where topic=$1 and event='look'`, ["os:job:" + job])).n;
    await tick(w);
    expect(await sweep(w)).toEqual({ answer: "none", run: null, became: null });
    await scalar(w.engine, "run_renew", run);
    expect(await one(w.reader, `select r.renewed_look=e.looks as renewed
      from os.runs r join os.engines e on e.principal_id=r.opened_by where r.id=$1`, [run])).toEqual({ renewed: true });
    const looks = await countLooks();
    const wakes = w.wakes.length;
    const attempt = await scalar(w.engine, "attempt_start", run, w.model, null);
    await scalar(w.engine, "attempt_end", attempt, "answered", null, 1, 2, null, null, null, null);
    const used = await scalar(w.engine, "call_start", run, w.tool);
    await scalar(w.engine, "call_end", used, "done", null);
    expect(await countLooks()).toBe(looks + 4);
    expect(await scalar(w.engine, "run_end", run, "broken")).toBe("ready");
    expect(await one(w.reader, `select a.outcome as attempt, c.outcome as tool, r.outcome as run
      from os.runs r join os.run_attempts a on a.run_id=r.id join os.tool_calls c on c.run_id=r.id
      where r.id=$1 and a.id=$2 and c.id=$3`, [run, attempt, used]))
      .toEqual({ attempt: "answered", tool: "done", run: "broken" });
    expect(w.wakes.slice(wakes)).toEqual([{ pid, payload: "" }]);
    const retry = await take(w, part);
    for (let i = 1; i <= 4; i++) {
      await tick(w);
      expect(await sweep(w)).toEqual(i === 4 ? { answer: "ended", run: retry, became: "ready" }
        : { answer: "none", run: null, became: null });
    }
    expect(await one(w.reader, "select outcome from os.runs where id=$1", [retry])).toEqual({ outcome: "lost" });
    expect(w.wakes.slice(wakes)).toEqual([{ pid, payload: "" }, { pid, payload: "" }]);
  } finally {
    await asTheSuperuser("grant execute on function " + names + " to public");
    expect(await rights()).toEqual(open);
  }
}

export function permissions(test: Step, sysid: () => string) {
  test("P Fourteen sole signatures, owners, direct and effective privileges", LOOK_MS, () => onTheInstance(catalogue));
  test("P Four real logins denied at the schema or the named table and private doors", 3 * LOOK_MS, () => stage(logins));
  test("P His signed-in HTTP session receives 403 42501 at each of fourteen doors and four tables",
    3 * COMMAND_MS, () => stage((w) => overHttp(w, sysid())));
  test("P Nine doors require READ COMMITTED and an actor, with shape before isolation and isolation before actor",
    3 * LOOK_MS, () => stage(order));
  test("P Empty ids precede isolation and actor, missing rows follow both", 3 * LOOK_MS, () => stage(async (w) => {
    const args = await examples(w);
    for (const name of engineDoors) {
      for (const field of ["run", "attempt", "call", "model", "tool", "replaces"]) {
        if (!(field in args[name])) continue;
        const values = (id: string | null) => Object.values({ ...args[name], [field]: id });
        if (field !== "replaces") {
          await isolated(w, w.engine, "repeatable read", name, values(null), "22023");
          await deny(w, name, values(null), "22023", w.owner);
        }
        await isolated(w, w.engine, "repeatable read", name, values(w.missing), "law.read_committed");
        await refused(w, w.owner, call(name, ...values(w.missing)), { code: "42501" });
      }
    }
  }));
  test("P All nine engine doors work with PUBLIC denied advisory locks and pg_notify",
    3 * COMMAND_MS, () => stage(onClosedPlatform, false));
}
