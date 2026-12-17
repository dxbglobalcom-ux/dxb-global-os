import { Client } from "pg";
import { expect } from "vitest";
import { loginConnectionString } from "@dxb-foundation/bench";
import { call, one } from "../../runs/fixtures/stage.ts";
import { check, type Step } from "../../birth/fixtures/scene.ts";
import { denied, tables } from "../fixtures/columns.ts";

const signatures = [
  "ruling_write(key text,base integer,covers text,reach text,withdraws boolean,phrases text[],matches text[],effects text[]) integer",
  "screen_decide(screening uuid,allow boolean,words text) text",
  "rulings_read(run uuid) ruling_at bigint,key text,version integer,covers text",
  "screen_report(run uuid,answer text,ruling_at bigint,ruling text,about text) text",
  "fn_screen_form(words text) text",
  "fn_rulings_in_force() id uuid,number bigint,key text,version integer,covers text,reach text",
  "fn_screen(words text[],own boolean) answer text,ruling_at bigint,rulings uuid[],terms integer[]",
  "fn_answers(job uuid) headline text,body text",
  "fn_order_screened(actor uuid,run uuid,came_through text,source uuid,source_key text,company uuid,client uuid,message text,words text,headline text,output text,done text,measure text,budget text,assumptions text[]) answer text,ruling_at bigint,digest text,follows uuid,rulings uuid[],terms integer[]",
  "fn_screen_keep(what text,answer text,ruling_at bigint,company uuid,client uuid,job uuid,part uuid,run uuid,came_through text,source uuid,source_key text,digest text,follows uuid,about text,actor uuid,rulings uuid[],terms integer[]) uuid",
  "fn_first_parts(job uuid,actor uuid,run uuid,parts os.job_type_parts[],needs os.job_type_part_needs[]) void",
  "fn_ruling_signed() trigger",
];
const services = ["os_engine", "os_executor", "os_intake", "os_reader"] as const;
const objects = [...tables, "desk_entries", "desk_reads"];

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
    p.proname,p.proretset,p.provolatile,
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

export function permissions(test: Step) {
  check(test, "T Each signature, volatility, answer columns, direct grants and effective rights", async w => {
    await w.reader.query("set search_path = pg_catalog, pg_temp");
    const names = signatures.map(s => s.split("(")[0]);
    const { rows } = await w.reader.query(catalogue, [names]);
    expect(rows.map(r => r.signature).sort()).toEqual([...signatures].sort());
    for (const row of rows) {
      expect(row.secured, row.proname).toBe(true);
      if (row.proname === "fn_screen_form") expect(row.provolatile).toBe("i");
      if (["fn_screen", "fn_rulings_in_force"].includes(row.proname)) expect(row.provolatile).toBe("s");
      if (["fn_rulings_in_force", "rulings_read"].includes(row.proname)) expect(row.proretset).toBe(true);
    }
    const roles = [...services, "authenticated", "anon", "service_role"];
    const grants = await w.reader.query(privileges, [objects, names, roles, roles]);
    expect(grants.rows.map(r => r.line).sort()).toEqual([
      "ruling_write authenticated EXECUTE false", "ruling_write authenticated effective",
      "rulings_read os_engine EXECUTE false", "rulings_read os_engine effective",
      "screen_decide authenticated EXECUTE false", "screen_decide authenticated effective",
      "screen_report os_engine EXECUTE false", "screen_report os_engine effective",
    ]);
  });

  check(test, "T Four real logins cannot read tables or enter a private door", async w => {
    for (const login of services) {
      const c = new Client({ connectionString: loginConnectionString(login), connectionTimeoutMillis: 10_000 });
      try {
        await c.connect();
        expect(await one(c, "select current_user,session_user")).toEqual({ current_user: login, session_user: login });
        const queries = [
          ...objects.map(t => ["select * from os." + t + " limit 1", [] as unknown[]] as const),
          call("fn_rulings_in_force"), call("fn_screen_form", "ziv"), call("fn_screen", ["ziv"], true),
          call("fn_answers", w.missing), call("ruling_write", "ziv", 0, "Torva", "all", false, null, null, null),
          call("fn_order_screened", w.worker, w.missing, "ceo", null, "zor", w.company, null, null,
            "Ziv", "Qen", "Vel", "Nuf", "Vuli", null, null),
          call("screen_decide", w.missing, true, null),
        ];
        if (login !== "os_engine") queries.push(call("rulings_read", w.missing),
          call("screen_report", w.missing, "clear", 1, null, null));
        for (const q of queries) {
          const error = await denied(w, q, "42501", undefined, c);
          expect(error.message, login).toMatch(/^permission denied for (schema|table|function) /);
        }
      } finally {
        await c.end();
      }
    }
  });
}
