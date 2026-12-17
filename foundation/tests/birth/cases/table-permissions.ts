import { Client } from "pg";
import { expect } from "vitest";
import { loginConnectionString } from "@dxb-foundation/bench";
import { call, one } from "../../runs/fixtures/stage.ts";
import { check, mail, opening, type Step } from "../fixtures/scene.ts";
import { refuses } from "../fixtures/table-probes.ts";

const signatures = [
  "job_open(actor uuid,run uuid,came_through text,source uuid,use uuid,authority uuid,company uuid,deal uuid," +
    "job_type uuid,source_key text,digest text,said_at timestamp with time zone,headline text,words text,output text," +
    "done text,measure text,value_tier text,due_at timestamp with time zone,budget text,assumptions text[]) answer text,job uuid",
  "fn_part_open(job uuid,actor uuid,run uuid,kind text,origin text,reason text,rule text,mandatory boolean,lane text," +
    "seat_role uuid,agent uuid,cap integer,needs uuid[],before uuid[]) uuid",
  "fn_needs_unmet(book uuid) book uuid,seat_role uuid,tool uuid",
  "fn_client_card(company uuid,client uuid) headline text,body text",
  "fn_book_signed() trigger",
  "needs_sweep() answer text,job uuid",
];
const services = ["os_engine", "os_executor", "os_intake", "os_reader"] as const;
const objects = ["deals", "message_sources", "job_births", "job_type_parts", "job_type_part_needs",
  "book_tools", "books", "principals", "contacts", "channels", "channel_uses", "contact_authorities",
  "jobs", "desk_entries", "desk_reads"];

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
    p.proname,p.proretset,p.prolang=(select oid from pg_language where lanname='sql') as is_sql,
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
 where not r.rolsuper and (r.rolcanlogin or r.rolname=any($4))
   and has_function_privilege(r.oid,f.oid,'EXECUTE')`;

export function tablePermissions(test: Step) {
  check(test, "T Six signatures, answer columns, direct grants and effective rights", async w => {
    await w.reader.query("set search_path = pg_catalog, pg_temp");
    const names = signatures.map(s => s.split("(")[0]);
    const { rows } = await w.reader.query(catalogue, [names]);
    expect(rows.map(r => r.signature).sort()).toEqual([...signatures].sort());
    for (const row of rows) {
      expect(row.secured, row.proname).toBe(true);
      if (row.proname === "fn_needs_unmet") {
        expect(row.proretset).toBe(true);
        expect(row.is_sql).toBe(true);
      }
    }
    const roles = [...services, "authenticated", "anon", "service_role"];
    const grants = await w.reader.query(privileges, [objects, names, roles, roles]);
    expect(grants.rows.map(r => r.line).sort()).toEqual([
      "needs_sweep os_engine EXECUTE false", "needs_sweep os_engine effective",
    ]);
  });

  check(test, "T Four real logins cannot read the tables or call a private door", async w => {
    for (const login of services) {
      const c = new Client({ connectionString: loginConnectionString(login), connectionTimeoutMillis: 10_000 });
      try {
        await c.connect();
        expect(await one(c, "select current_user,session_user")).toEqual({ current_user: login, session_user: login });
        const queries = [
          ...objects.map(t => ["select * from os." + t + " limit 1", [] as unknown[]] as const),
          opening(mail(w)), call("fn_needs_unmet", w.book), call("fn_client_card", w.company, w.client),
          call("fn_part_open", w.missing, w.worker, null, "work", "own", null, null, true, "seat", null, null, 1, null, null),
        ];
        if (login !== "os_engine") queries.push(call("needs_sweep"));
        for (const q of queries) {
          const error = await refuses(w, q, "42501", undefined, c);
          expect(error.message, login).toMatch(/^permission denied for (schema|table|function) /);
        }
      } finally {
        await c.end();
      }
    }
  });
}
