import { Client } from "pg";
import { expect } from "vitest";
import { loginConnectionString } from "@dxb-foundation/bench";
import { call, one } from "../../runs/fixtures/stage.ts";
import { check, type Step } from "../../birth/fixtures/scene.ts";
import { changed, denied, tables } from "../fixtures/tables.ts";

const listing = "number integer,name text,version integer,about text,hash text,part uuid,made_by uuid," +
  "in_force boolean,latest integer,checked text,chosen boolean,approved boolean";
const spec = "request uuid,kind text,part uuid,headline text,body text,replaces integer,closes boolean," +
  "inputs integer[],places text[],reasons text[],artifacts integer[]) integer";
const signatures = [
  "artifact_put(run uuid,name text,base integer,about text,files text) integer",
  "artifact_open(run uuid,artifact integer) hash text,files text",
  "artifacts_read(run uuid) " + listing,
  "artifact_check(run uuid,artifact integer,passed boolean,words text) text",
  "artifact_ask(run uuid,kind text,about text,artifacts integer[],sending uuid) uuid",
  "choice_decide(ask uuid,picked integer,words text) text",
  "verdict_write(request uuid,job uuid,artifact integer,level text,words text) bigint",
  "fn_approval_give(ask uuid,artifact integer,deal uuid,approved boolean,words text,source uuid,use uuid," +
    "authority uuid,source_key text,digest text,said_at timestamp with time zone,sending uuid,received_at timestamp with time zone) text",
  "action_decide(request uuid,action_hash text,approve boolean,words text) text",
  "fn_correction_write(ask uuid,artifact integer,deal uuid,words text,source uuid,use uuid,authority uuid," +
    "source_key text,digest text,said_at timestamp with time zone,sending uuid,received_at timestamp with time zone) uuid",
  "fn_client_reply_verify(ask uuid,artifact integer,deal uuid,approved boolean,source uuid,use uuid,authority uuid," +
    "said_at timestamp with time zone,sending uuid,received_at timestamp with time zone,door text) " +
    "company_id uuid,client_id uuid,book_id uuid,channel_id uuid,contact_id uuid,party_id uuid,giver uuid,given_at timestamp with time zone",
  "fn_artifacts(job uuid) " + listing, "fn_gate_met(part uuid) integer",
  "fn_answers_write(job uuid,actor uuid)",
  "fn_answers(job uuid) headline text,body text",
  "screen_decide(screening uuid,allow boolean,words text) text",
  "job_transition(job uuid,status text,actor uuid,waits_on text,run uuid) bigint",
  "part_transition(part uuid,status text,actor uuid,run uuid,request uuid) bigint",
  "fn_part_open(job uuid,actor uuid,run uuid,kind text,origin text,reason text,rule text,mandatory boolean,lane text," +
    "seat_role uuid,agent uuid,cap integer,needs uuid[],before uuid[]) uuid",
  "fn_run_over(run uuid,outcome text,request uuid) ended_as text,became text", "needs_sweep() answer text,job uuid",
  "call_start(run uuid,tool uuid,artifact integer) uuid",
  "desk_write(run uuid," + spec, "fn_desk_write(job uuid,from_part uuid,run uuid,actor uuid," + spec,
  "desk_open(run uuid,entry integer) kind text,part uuid,from_part uuid,outcome text,stands boolean," +
    "written_at timestamp with time zone,headline text,body text,replaces integer,replaced_by integer,closes boolean," +
    "inputs integer[],places text[],reasons text[],desk_at integer,artifacts integer[]",
  "desk_read(run uuid,budget integer) section text,ordinal integer,entry integer,kind text,part uuid,headline text," +
    "body text,whole boolean,place text,why text,outcome text,stands boolean,latest integer,ended boolean," +
    "left_out integer,desk_at integer,artifact integer,slice_key uuid",
  "desk_headlines(run uuid,section text,after integer) ordinal integer,entry integer,kind text,part uuid,headline text," +
    "place text,why text,outcome text,stands boolean,latest integer,ended boolean,desk_at integer,artifact integer",
];
const services = ["os_engine", "os_executor", "os_intake", "os_reader"] as const;
const objects = [...tables, ...changed];
const granted = {
  os_engine: ["artifact_put", "artifact_open", "artifacts_read", "artifact_check", "artifact_ask",
    "call_start", "desk_write", "desk_open", "desk_read", "desk_headlines", "needs_sweep"],
  authenticated: ["action_decide", "choice_decide", "verdict_write", "screen_decide"],
};

// OUT fields or a named composite, in the order actually answered.
const catalogue = `
  select p.proname || '(' || coalesce((
    select string_agg(coalesce(p.proargnames[i+1],'?') || ' ' || p.proargtypes[i]::regtype::text, ',' order by i)
      from generate_series(0,p.pronargs-1) i
  ),'') || ') ' || case
    when p.prorettype='record'::regtype then (
      select string_agg(p.proargnames[i] || ' ' || p.proallargtypes[i]::regtype::text, ',' order by i)
        from generate_subscripts(p.proallargtypes,1) i where p.proargmodes[i] in ('o','t','b'))
    when t.typrelid<>0 then (
      select string_agg(a.attname || ' ' || a.atttypid::regtype::text, ',' order by a.attnum)
        from pg_attribute a where a.attrelid=t.typrelid and a.attnum>0 and not a.attisdropped)
    else (case when p.proretset then 'setof ' else '' end) || p.prorettype::regtype::text end as signature,
    p.proname,p.proretset,p.provolatile,p.pronargdefaults,pg_get_expr(p.proargdefaults,0) defaults,
    p.proowner='os_owner'::regrole and p.prokind='f' and p.prosecdef and
      'search_path=pg_catalog, pg_temp'=any(p.proconfig) as secured
  from pg_proc p join pg_type t on t.oid=p.prorettype
  where p.pronamespace='os'::regnamespace and p.proname=any($1)`;

// Direct grants include PUBLIC, column-only rights and grant options. Also
// ask the server about inherited rights of logins and platform roles.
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
 where not r.rolsuper and r.rolname=any($4)
   and has_function_privilege(r.oid,f.oid,'EXECUTE')`;

export function doors(test: Step) {
  check(test, "T Signatures, defaults, answer order and direct and inherited privileges", async w => {
    await w.reader.query("set search_path = pg_catalog, pg_temp");
    const names = signatures.map(s => s.split("(")[0]);
    const { rows } = await w.reader.query(catalogue, [names]);
    // No result type was chosen for the answer writer.
    expect(rows.map(r => r.proname === "fn_answers_write" ? r.signature.split(") ")[0] + ")" : r.signature).sort())
      .toEqual([...signatures].sort());
    for (const row of rows) {
      expect(row.secured, row.proname).toBe(true);
      if (["fn_artifacts", "fn_gate_met", "fn_client_reply_verify"].includes(row.proname)) expect(row.provolatile).toBe("s");
      if (["fn_artifacts", "artifacts_read"].includes(row.proname)) expect(row.proretset).toBe(true);
      if (["artifact_ask", "fn_run_over", "part_transition"].includes(row.proname)) {
        expect(row.pronargdefaults).toBe(1);
        expect(row.defaults).toMatch(/^NULL(::uuid)?$/i);
      }
      if (["call_start", "desk_write", "fn_desk_write"].includes(row.proname)) {
        expect(row.pronargdefaults).toBe(1);
        expect(row.defaults).toMatch(/^NULL(::integer(\[\])?)?$/i);
      }
    }
    const roles = [...services, "authenticated", "anon", "service_role"];
    const grants = await w.reader.query(privileges, [objects, names, roles, roles]);
    expect(grants.rows.map(r => r.line).sort()).toEqual(Object.entries(granted).flatMap(([role, names]) =>
      names.flatMap(name => [name + " " + role + " EXECUTE false", name + " " + role + " effective"])).sort());
  });

  check(test, "T Four real logins cannot read the tables or call a door without its grant", async w => {
    for (const login of services) {
      const c = new Client({ connectionString: loginConnectionString(login), connectionTimeoutMillis: 10_000 });
      try {
        await c.connect();
        expect(await one(c, "select current_user,session_user")).toEqual({ current_user: login, session_user: login });
        const queries = objects.map(t => ["select * from os." + t + " limit 1", [] as unknown[]] as const);
        for (const s of signatures) {
          const [name, params] = s.split(")")[0].split("(");
          if (login === "os_engine" && granted.os_engine.includes(name)) continue;
          queries.push(call(name, ...params.split(",").filter(Boolean).map(() => null)));
        }
        for (const q of queries) {
          const error = await denied(w, q, "42501", c);
          expect(error.message, login).toMatch(/^permission denied for (schema|table|function) /);
        }
      } finally { await c.end(); }
    }
  });
}
