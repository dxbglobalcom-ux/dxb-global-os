import { Client } from "pg";
import { expect } from "vitest";
import { loginConnectionString } from "@dxb-foundation/bench";
import { call, one, stage } from "../../runs/fixtures/stage.ts";
import { open, propose, rejected, tables, unchanged, type Step } from "../fixtures/doors.ts";

const signatures = [
  "memory_propose(run uuid,request uuid,kind text,key text,replaces integer,withdraws boolean,headline text,body text,origin text,evidence integer) uuid",
  "memory_decide(proposal uuid,accept boolean,reason text) integer",
  "memory_recall(run uuid,wanted_kind text,wanted_key text,after text) kind text,key text,version integer,front boolean,headline text,body text,origin text,accepted_at timestamp with time zone",
  "fn_memory_last(company uuid,client uuid,wanted_kind text,wanted_key text) proposal uuid,kind text,key text,version integer,front boolean,withdraws boolean",
  "fn_memory_in_force(company uuid,client uuid,wanted_kind text,wanted_key text) proposal uuid,kind text,key text,version integer,front boolean",
  "fn_looks_secret(words text) boolean",
];
const services = ["os_engine", "os_executor", "os_intake", "os_reader"] as const;
const objects = ["memory_kinds", ...tables];

// Read the same catalogue facts as the desk, with distinct grants for the decision.
// A composite and named output parameters expose the same row. Read their fields
// in declaration order. proargtypes is zero based, unlike proallargtypes.
const catalogue = `
  select p.proname || '(' || (
    select string_agg(coalesce(p.proargnames[i+1],'?') || ' ' || p.proargtypes[i]::regtype::text, ',' order by i)
      from generate_series(0,p.pronargs-1) i
  ) || ') ' || case
    when p.prorettype='record'::regtype then (
      select string_agg(p.proargnames[i] || ' ' || p.proallargtypes[i]::regtype::text, ',' order by i)
        from generate_subscripts(p.proallargtypes,1) i where p.proargmodes[i] in ('o','t','b'))
    when t.typrelid<>0 then (
      select string_agg(a.attname || ' ' || a.atttypid::regtype::text, ',' order by a.attnum)
        from pg_attribute a where a.attrelid=t.typrelid and a.attnum>0 and not a.attisdropped)
    else (case when p.proretset then 'setof ' else '' end) || p.prorettype::regtype::text end as signature,p.proname,p.proretset,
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
 where not r.rolsuper and r.rolname=any($4)
   and has_function_privilege(r.oid,f.oid,'EXECUTE')`;

export function permissions(test: Step) {
  test("T Six signatures, answer columns, direct grants and effective rights", 30_000, () => stage(async w => {
    await w.reader.query("set search_path = pg_catalog, pg_temp");
    const names = signatures.map(s => s.split("(")[0]);
    const { rows } = await w.reader.query(catalogue, [names]);
    expect(rows.map(r => r.signature).sort()).toEqual([...signatures].sort());
    for (const row of rows) {
      expect(row.secured, row.proname).toBe(true);
      expect(row.proretset).toBe(["memory_recall", "fn_memory_last", "fn_memory_in_force"].includes(row.proname));
    }
    const roles = [...services, "authenticated", "anon", "service_role"];
    const grants = await w.reader.query(privileges, [objects, names, roles, roles]);
    expect(grants.rows.map(r => r.line).sort()).toEqual([
      "memory_decide authenticated EXECUTE false", "memory_decide authenticated effective",
      "memory_propose os_engine EXECUTE false", "memory_propose os_engine effective",
      "memory_recall os_engine EXECUTE false", "memory_recall os_engine effective",
    ]);
  }));

  test("T Four real logins cannot read tables, decide or call private doors", 60_000, () => stage(async w => {
    const s = await open(w);
    const id = await propose(w, s.run);
    for (const login of services) {
      const c = new Client({ connectionString: loginConnectionString(login), connectionTimeoutMillis: 10_000 });
      try {
        await c.connect();
        expect(await one(c, "select current_user,session_user")).toEqual({ current_user: login, session_user: login });
        const queries = [
          ...objects.map(t => ["select * from os." + t + " limit 1", [] as unknown[]] as const),
          call("memory_decide", id, true, null), call("fn_looks_secret", "Hello"),
          call("fn_memory_last", s.company, s.client, null, null),
          call("fn_memory_in_force", s.company, s.client, null, null),
        ];
        if (login !== "os_engine") {
          queries.push(call("memory_propose", s.run, w.id(), "client-fact", "ink", 0, false, "Blue", null, "inside", 1),
            call("memory_recall", s.run, null, null, null));
        }
        for (const q of queries) {
          expect((await unchanged(w, () => rejected(c, q))).code, login + " " + q[0]).toBe("42501");
        }
      } finally {
        await c.end();
      }
    }
  }));
}
