import { setTimeout as pause } from "node:timers/promises";
import { expect } from "vitest";
import { boundOn, ceo } from "../../bench/fixtures/the-ceo-step.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { answered, type Act } from "../../fixed/fixtures/the-guards-road.ts";
import { hisSession, say, thePlatformIsRead, untilTheApiServesOs, OS_SERVED } from "../../identity/fixtures/the-platform.ts";
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { THE_FOUR } from "../../roles/fixtures/catalogue.ts";
import { COMMAND_MS, LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { refusedAtTheSchema, rolledBack } from "../../separation/fixtures/attempts-forms.ts";
import { asExpected } from "../../shape/fixtures/the-owners-acts.ts";
import { read, writer } from "../fixtures/evidence.ts";
import { ask } from "../fixtures/moves.ts";
import { job, part, withWork } from "../fixtures/work.ts";

const tables = ["jobs", "parts", "part_dependencies"];
const routines = ["fn_event", "fn_moved", "job_transition", "part_transition"];
const signatures = [
  "fn_event(text,uuid,uuid,uuid,uuid,uuid,uuid,jsonb,boolean) type,actor,company,client,job,part,run,payload,alert bigint",
  "fn_moved()  trigger",
  "job_transition(uuid,text,uuid,text,uuid) job,status,actor,waits_on,run bigint",
  "part_transition(uuid,text,uuid,uuid,uuid) part,status,actor,run,request bigint",
];

// Inspect the ACLs themselves (including a NULL ACL's defaults, PUBLIC,
// column grants and grant options), and effective rights through membership.
const privileges = `
with tabs as (
  select c.* from pg_class c where c.oid = any($1::regclass[])
), funcs as (
  select p.* from pg_proc p where p.oid = any($2::regprocedure[])
), objects as (
  select relname::text object, relowner owner_id, coalesce(relacl,acldefault('r',relowner)) acl from tabs
  union all
  select t.relname || '.' || a.attname, t.relowner, a.attacl from tabs t join pg_attribute a on a.attrelid=t.oid and a.attnum>0
  union all
  select proname, proowner, coalesce(proacl,acldefault('f',proowner)) from funcs
), roles as (select unnest($3::regrole[]) as role_id)
select o.object, g.grantee::text, g.privilege_type
  from objects o cross join lateral aclexplode(o.acl) g
 where g.grantee <> o.owner_id or g.is_grantable
union all
select relname, role_id::text, 'table' from tabs cross join roles
 where has_table_privilege(role_id,oid,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER,MAINTAIN')
    or has_any_column_privilege(role_id,oid,'SELECT,INSERT,UPDATE,REFERENCES')
union all
select proname, role_id::text, 'routine' from funcs cross join roles
 where has_function_privilege(role_id,oid,'EXECUTE')`;

export function ownerOnly(test: Step, sysid: () => string) {
  test("L5 L10 L11 Sole signatures, owners and privileges", LOOK_MS, () => onTheInstance(async (c) => {
    await c.query("set search_path = pg_catalog, pg_temp");
    const calls = await c.query(`
      select replace(oid::regprocedure::text,'os.','') || ' ' || coalesce(array_to_string(proargnames,','),'')
        || ' ' || prorettype::regtype::text as signature
      from pg_proc where pronamespace='os'::regnamespace and proname=any($1)
        and proowner='os_owner'::regrole and prosecdef and not proretset`, [routines]);
    expect(calls.rows.map((r) => r.signature).sort()).toEqual(signatures.slice().sort());
    const all = await c.query(`
      select proname from pg_proc where pronamespace='os'::regnamespace and proname=any($1)`, [routines]);
    expect(all.rows.map((r) => r.proname).sort()).toEqual(routines.slice().sort());
    const held = await c.query(`select relname from pg_class where relnamespace='os'::regnamespace
      and relkind='r' and relowner='os_owner'::regrole and relname=any($1)`, [tables]);
    expect(held.rows.map((r) => r.relname).sort()).toEqual(tables.slice().sort());
    const inspected = await c.query(privileges, [
      tables.map((name) => "os." + name), signatures.map((s) => "os." + s.split(" ")[0]),
      [...THE_FOUR, "authenticated", "anon", "service_role"],
    ]);
    expect(inspected.rows).toEqual([]);
  }));

  test("L11 Four real logins denied at schema or object", 2 * LOOK_MS, () => withWork(async (w) => {
    const parent = await job(w);
    const child = await part(w, parent);
    const before = await read(w);
    for (const login of THE_FOUR) {
      const refusal = (kind: string, name: string) => login === "os_reader" ? refusedAtTheSchema("os") : `42501 permission denied for ${kind} ${name}`;
      const acts: Act[] = [
        ["jobs", ["select * from os.jobs where id=$1", [parent]], refusal("table", "jobs")],
        ["parts", ["select * from os.parts where id=$1", [child]], refusal("table", "parts")],
        ["dependencies", ["select * from os.part_dependencies where job_id=$1", [parent]], refusal("table", "part_dependencies")],
        ["job", ask("job", parent, "routed", w.actor), refusal("function", "job_transition")],
        ["part", ask("part", child, "ready", w.actor), refusal("function", "part_transition")],
        ["writer", writer(w, { job: parent }), refusal("function", "fn_event")],
        ["guard", "select os.fn_moved()", refusal("function", "fn_moved")],
      ];
      await asItself(login, (session) => rolledBack(session, async () => {
        for (const act of acts) {
          expect(await answered(session, [act]), login).toEqual(asExpected([act]));
          expect(await read(w)).toEqual(before);
        }
      }));
    }
  }));

  test("L11 His signed-in HTTP calls find both doors and receive 403 42501", 3 * COMMAND_MS, () => withWork(async (w) => {
    await thePlatformIsRead();
    await w.reader.query("notify pgrst, 'reload schema'");
    expect((await untilTheApiServesOs(LOOK_MS)).said).toBe(OS_SERVED);
    const bound = await ceo();
    expect(bound.code).toBe(0);
    expect(boundOn(sysid()).test(bound.lastLine)).toBe(true);
    const bearer = await hisSession();
    const rpc = (door: string, body: Record<string, unknown>) => say({ method: "POST", path: "/rest/v1/rpc/" + door, body, bearer });
    expect(await rpc("fn_is_ceo", {})).toBe("200 true");
    const parent = await job(w);
    const child = await part(w, parent);
    const before = await read(w);
    const requests: [string, Record<string, unknown>][] = [
      ["job_transition", { job: parent, status: "routed", actor: w.actor, waits_on: null, run: null }],
      ["part_transition", { part: child, status: "ready", actor: w.actor, run: null }],
    ];
    for (const [door, body] of requests) {
      const until = performance.now() + LOOK_MS;
      let answer = await rpc(door, body);
      while (answer.startsWith("404 PGRST202 ") && performance.now() < until) {
        await pause(100);
        answer = await rpc(door, body);
      }
      expect(answer).toBe("403 42501 permission denied for function " + door);
      expect(await read(w)).toEqual(before);
    }
  }));
}
