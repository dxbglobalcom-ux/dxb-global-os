import { expect } from "vitest";
import { one, stage, type Stage } from "../../runs/fixtures/stage.ts";
import { args, deny, start, write, type Step } from "../fixtures/desk.ts";

const tail = "request uuid,kind text,part uuid,headline text,body text,replaces integer,closes boolean,inputs integer[],places text[],reasons text[],artifacts integer[]";
const expected = [
  "desk_write(run uuid," + tail + ") integer",
  "fn_desk_write(job uuid,from_part uuid,run uuid,actor uuid," + tail + ") integer",
  "desk_read(run uuid,budget integer) section text,ordinal integer,entry integer,kind text,part uuid,headline text,body text,whole boolean,place text,why text,outcome text,stands boolean,latest integer,ended boolean,left_out integer,desk_at integer,artifact integer,slice_key uuid",
  "desk_headlines(run uuid,section text,after integer) ordinal integer,entry integer,kind text,part uuid,headline text,place text,why text,outcome text,stands boolean,latest integer,ended boolean,desk_at integer,artifact integer",
  "desk_open(run uuid,entry integer) kind text,part uuid,from_part uuid,outcome text,stands boolean,written_at timestamp with time zone,headline text,body text,replaces integer,replaced_by integer,closes boolean,inputs integer[],places text[],reasons text[],desk_at integer,artifacts integer[]",
];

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
    else (case when p.proretset then 'setof ' else '' end) || p.prorettype::regtype::text end as signature,
    p.proowner='os_owner'::regrole and p.prokind='f' and p.prosecdef and
      'search_path=pg_catalog, pg_temp'=any(p.proconfig) as secured
  from pg_proc p join pg_type t on t.oid=p.prorettype
  where p.pronamespace='os'::regnamespace and p.proname=any($1)`;

async function isolated(w: Stage, name: string, values: unknown[], rule: string, level = "repeatable read") {
  await w.engine.query("begin isolation level " + level);
  try {
    expect((await one(w.engine, "show transaction_isolation")).transaction_isolation).toBe(level);
    await deny(w, name, values, rule);
  } finally {
    await w.engine.query("rollback");
  }
}

// Hide the principal from the real session's actor lookup. No change of login,
// no direct call by the installer, no grant or replacement of a production door.
async function nobody(w: Stage, body: () => Promise<void>) {
  const prior = await one(w.reader, "select relrowsecurity, relforcerowsecurity from pg_class where oid='os.principals'::regclass");
  await w.owner.query(`create policy nobody_for_desk_test on os.principals as restrictive for select using (false);
    alter table os.principals enable row level security;
    alter table os.principals force row level security`);
  try {
    expect(await one(w.engine, "select session_user as login,os.fn_actor() as actor"))
      .toEqual({ login: "os_engine", actor: null });
    await body();
  } finally {
    await w.owner.query(`drop policy nobody_for_desk_test on os.principals;
      alter table os.principals ${prior.relforcerowsecurity ? "" : "no"} force row level security;
      alter table os.principals ${prior.relrowsecurity ? "enable" : "disable"} row level security`);
    expect(await one(w.engine, "select os.fn_actor() as actor")).toEqual({ actor: w.service });
  }
}

export function doors(test: Step) {
  test("P Five signatures and ordered answers", 30_000, () => stage(async (w) => {
    await w.reader.query("set search_path = pg_catalog, pg_temp");
    const { rows } = await w.reader.query(catalogue, [expected.map((s) => s.split("(")[0])]);
    expect(rows.map((r) => r.signature).sort()).toEqual(expected.slice().sort());
    expect(rows.filter((r) => !r.secured)).toEqual([]);
  }));

  test("P Shape before isolation before actor before run lookup at all four doors", 60_000, () => stage(async (w) => {
    const { run } = await start(w);
    await write(w, run, { kind: "result" });
    const calls: Record<string, unknown[]> = {
      desk_write: args(w, run, { kind: "decision" }), desk_read: [run, 24_000],
      desk_headlines: [run, "all", 0], desk_open: [run, 1],
    };
    for (const [name, values] of Object.entries(calls)) {
      for (const level of ["repeatable read", "serializable", "read uncommitted"]) {
        await isolated(w, name, values, "law.read_committed", level);
      }
      const rest = values.slice(1);
      await deny(w, name, [null, ...rest], "22023");
      await isolated(w, name, [null, ...rest], "22023");
      await isolated(w, name, [w.missing, ...rest], "law.read_committed");
    }
    await isolated(w, "desk_write", args(w, run, { kind: "brief", body: "full" }), "22023");
    await isolated(w, "desk_read", [run, 19_999], "22023");
    await isolated(w, "desk_headlines", [run, "unknown", 0], "22023");
    await isolated(w, "desk_open", [run, 0], "22023");
    await nobody(w, async () => {
      for (const [name, values] of Object.entries(calls)) {
        await isolated(w, name, values, "law.read_committed");
        await deny(w, name, values, "42501");
        await deny(w, name, [w.missing, ...values.slice(1)], "42501");
      }
    });
  }));
}
