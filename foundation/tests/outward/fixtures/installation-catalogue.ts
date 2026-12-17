import type { Client } from "pg";
import { expect } from "vitest";
import { asOwner, installer } from "../../birth/fixtures/scene.ts";
import { columnOf, valueOf } from "../../chain/fixtures/looking.ts";
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { THE_FOUR } from "../../roles/fixtures/catalogue.ts";
import type { Step } from "../../roles/fixtures/the-run.ts";
import { earlierDoors, events, kept, tables } from "./installation.ts";

const signatures: Record<string, string> = {
  action_request: "run uuid,label text,artifact integer,previous uuid,slice_key uuid",
  actions_read: "run uuid",
  action_decide: "request uuid,action_hash text,approve boolean,words text",
  delivery_unreadable: "run uuid,artifact integer,reason text",
  program_report: "run uuid,call uuid,case_id uuid,output bytea",
  rulings_read: "run uuid,artifact integer,contents bytea[]",
  screen_report: "run uuid,answer text,ruling_at bigint,ruling text,about text,quote text,artifact integer,contents bytea[]",
  artifact_ask: "run uuid,kind text,about text,artifacts integer[],sending uuid",
  fn_approval_give: "ask uuid,artifact integer,deal uuid,approved boolean,words text,source uuid,use uuid," +
    "authority uuid,source_key text,digest text,said_at timestamp with time zone,sending uuid,received_at timestamp with time zone",
  fn_action_eligibility: "request uuid,stage text",
  desk_read: "run uuid,budget integer",
  run_end: "run uuid,outcome text",
};
const defaults: Record<string, number> = {
  artifact_ask: 1, fn_run_over: 1, part_transition: 1, rulings_read: 2, screen_report: 2,
};
const engine = ["action_request", "actions_read", "delivery_unreadable", "program_report", "artifact_ask",
  "rulings_read", "screen_report", "desk_read", "run_end", "needs_sweep", "artifact_check", "run_claim"];
const authenticated = ["action_decide", "screen_decide"];
const changed = [...new Set([...Object.keys(signatures), ...Object.keys(defaults), ...engine, ...authenticated,
  "fn_job_complete", "job_transition", "job_open", "fn_answers", "fn_desk_write", "fn_moved",
  "fn_gate_met", "fn_part_open", "fn_run_may_act"])];
const roles = [...THE_FOUR, "authenticated", "anon", "service_role"];
const grants = (name: string) => engine.includes(name) ? ["os_engine"] : authenticated.includes(name) ? ["authenticated"] : [];

async function routines(c: Client) {
  const routines = await c.query(`
    select p.proname, p.pronargs, p.pronargdefaults, pg_get_expr(p.proargdefaults,0) defaults,
      p.proowner='os_owner'::regrole and p.prosecdef and p.prokind='f'
        and 'search_path=pg_catalog, pg_temp'=any(p.proconfig) and obj_description(p.oid,'pg_proc')<>'' secured,
      (select string_agg(p.proargnames[i+1]||' '||p.proargtypes[i]::regtype::text,',' order by i)
        from generate_series(0,p.pronargs-1) i) signature,
      p.prorettype::regtype::text result,p.proretset,
      array(select p.proallargtypes[i]::regtype::text from generate_subscripts(p.proallargtypes,1) i
        where p.proargmodes[i] in ('t','o','b') order by i) outputs,
      p.proargnames[array_length(p.proargnames,1)] last_name,
      array(select g.grantee::regrole::text from aclexplode(coalesce(p.proacl,acldefault('f',p.proowner))) g
        where g.grantee<>p.proowner or g.is_grantable) direct,
      array(select r::text from unnest($3::regrole[]) r where has_function_privilege(r,p.oid,'execute')) effective
    from pg_proc p where p.pronamespace='os'::regnamespace and
      (p.proname=any($1) or not p.proname=any($2))`, [changed, earlierDoors, roles]);
  const names = routines.rows.map(r => r.proname);
  expect(new Set(names).size, "one signature per name").toBe(names.length);
  for (const name of changed) expect(names).toContain(name);
  for (const r of routines.rows) {
    const name = r.proname;
    expect(r.secured, name).toBe(true);
    expect(r.direct, name).toEqual(grants(name));
    expect(r.effective, name).toEqual(grants(name));
    if (name in signatures) expect(r.signature, name).toBe(signatures[name]);
    if (name in signatures || name in defaults) {
      expect(r.pronargdefaults, name).toBe(defaults[name] ?? 0);
      if (r.pronargdefaults) {
        expect(r.defaults.split(", ").every((s: string) => /^NULL(?:::(uuid|integer|bytea\[\]))?$/i.test(s)), name).toBe(true);
      }
    }
    if (name === "part_transition" || name === "fn_run_over") {
      const first = name === "part_transition" ? "part uuid,status text,actor uuid,run uuid" : "run uuid,outcome text";
      expect(r.signature, name).toMatch(new RegExp("^" + first + ",[a-z_]+ uuid$"));
    }
    if (["action_request", "delivery_unreadable", "action_decide", "program_report", "fn_action_eligibility"].includes(name)) {
      expect(r.result, name).toBe(name === "action_request" ? "uuid" : "text");
      expect(r.proretset, name).toBe(false);
    }
    if (name === "actions_read") {
      expect(r.proretset).toBe(true);
      expect(r.outputs).toEqual(["uuid","uuid","text","text","integer","text","text","uuid","text","text","timestamp with time zone"]);
    }
    if (name === "desk_read") {
      expect(r.last_name).toBe("slice_key");
      expect(r.outputs.at(-1)).toBe("uuid");
    }
  }
}

async function privileges(c: Client) {
  const leaks = await columnOf(c, `
    with objects as (
      select * from pg_class where relnamespace='os'::regnamespace and relname=any($1)
    )
    select t.relname from objects t, lateral aclexplode(coalesce(t.relacl,acldefault('r',t.relowner))) g
      where g.grantee<>t.relowner or g.is_grantable
    union all
    select t.relname from objects t join pg_attribute a on a.attrelid=t.oid, lateral aclexplode(a.attacl) g
      where g.grantee<>t.relowner or g.is_grantable
    union all
    select t.relname from objects t, unnest($2::regrole[]) r
      where has_table_privilege(r,t.oid,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER,MAINTAIN')
         or has_any_column_privilege(r,t.oid,'SELECT,INSERT,UPDATE,REFERENCES')`, [tables, roles]);
  expect(leaks).toEqual([]);
}

// Do not rely solely on grants in the catalogue. Test the actual login and
// distinguish a refusal at the schema from the function's own identity test.
async function logins() {
  for (const login of THE_FOUR) await asItself(login, async c => {
    const refusal = (object: string) => ({
      code: "42501", message: "permission denied for " + (login === "os_reader" ? "schema os" : object),
    });
    for (const table of tables) {
      for (const sql of ["select * from os." + table + " limit 1", "insert into os." + table + " default values"]) {
        await expect(c.query(sql), login).rejects.toMatchObject(refusal("table " + table));
      }
    }
    for (const [name, signature] of Object.entries(signatures)) {
      if (grants(name).includes(login)) continue;
      const call = "select * from os." + name + "(" + signature.split(",").map(() => "null").join(",") + ")";
      await expect(c.query(call), login).rejects.toMatchObject(refusal("function " + name));
    }
  });
}

async function storage(c: Client) {
  const rows = await columnOf(c, `
    select t.relname from pg_class t,pg_class previous
     where t.relnamespace='os'::regnamespace and t.relname=any($1) and t.relowner='os_owner'::regrole
       and t.relkind='r' and t.relpersistence='p' and obj_description(t.oid,'pg_class')<>''
       and previous.oid='os.artifacts'::regclass and t.relrowsecurity=previous.relrowsecurity
       and t.relforcerowsecurity=previous.relforcerowsecurity
       and not exists(select 1 from pg_policy p where p.polrelid=t.oid)
       and not exists(select 1 from pg_constraint k where k.conrelid=t.oid
         and (not k.convalidated or k.contype='f' and k.confdeltype<>'r'))
       and not exists(select 1 from pg_trigger g where g.tgrelid=t.oid and not g.tgisinternal and g.tgenabled<>'A')
       and exists(select 1 from pg_constraint k where k.conrelid=t.oid and k.contype='p')`, [tables]);
  expect(rows.sort()).toEqual([...tables].sort());
  expect(await valueOf(c, "select obj_description('os.action_handlers'::regclass,'pg_class')")).toMatch(/^vocabulary\b/);
  expect(await columnOf(c, "select slug from os.action_handlers")).toEqual(["test"]);
  expect(await columnOf(c, "select slug from os.event_types where slug=any($1)", [events])).toEqual(expect.arrayContaining(events));
  expect((await c.query("select * from os.action_rules order by effect")).rows).toEqual([
    { effect: "delivery", revision: 1, risk: "locked", class: "gated" },
    { effect: "probe", revision: 1, risk: "ordinary", class: "autonomous" },
  ]);
  const guarded = await columnOf(c, `select t.relname from pg_class t join pg_trigger g on g.tgrelid=t.oid
    where t.relnamespace='os'::regnamespace and t.relname=any($1) and g.tgenabled='A'
      and g.tgtype=58 and g.tgqual is null and g.tgattr=''::int2vector and g.tgfoid='os.fn_keep()'::regprocedure`, [tables]);
  expect(guarded.sort()).toEqual([...kept].sort());
}

async function keepers(c: Client) {
  for (const table of kept) {
    const field = await valueOf(c, `select quote_ident(attname) from pg_attribute
      where attrelid=$1::regclass and attnum>0 and not attisdropped and attgenerated='' and attidentity=''
      order by attnum limit 1`, ["os." + table]);
    expect(field, table).toBeTypeOf("string");
    for (const sql of ["update os." + table + " set " + field + "=" + field,
      "delete from os." + table, "truncate os." + table + " cascade"]) {
      const op = sql.split(" ")[0].toUpperCase();
      await c.query("begin");
      try {
        await expect(c.query(sql), sql).rejects.toMatchObject({
          code: "23001", message: "os.fn_keep: os." + table + " keeps what is written: " + op + " is refused",
        });
      } finally { await c.query("rollback"); }
    }
  }
}

export function catalogue(test: Step) {
  test("A Installed seeds, chain ownership, reference rows, row security and protections", 30_000, () => installer(storage));
  test("A Exact signatures, null defaults, closed helpers and effective privileges", 30_000, () => installer(async c => {
    await routines(c);
    await privileges(c);
  }));
  test("A Service connections cannot read or insert directly or call another role's door", 45_000, logins);
  test("A The owner cannot update, delete or truncate even an empty kept table", 30_000, () => asOwner(keepers));
}
