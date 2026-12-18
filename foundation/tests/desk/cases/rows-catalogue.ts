import { expect } from "vitest";
import { one, stage, type Stage } from "../../runs/fixtures/stage.ts";
import type { Step } from "../fixtures/desk.ts";

const references = [
  "desk_entries_job_fkey (job_id) REFERENCES os.jobs(id)",
  "desk_entries_part_fkey (job_id, part_id) REFERENCES os.parts(job_id, id)",
  "desk_entries_run_fkey (job_id, from_part_id, run_id) REFERENCES os.runs(job_id, part_id, id)",
  "desk_entries_actor_fkey (actor_id) REFERENCES os.principals(id)",
  "desk_entries_replaces_fkey (job_id, kind, replaces, replaces_open) REFERENCES os.desk_entries(job_id, kind, number, stands_open)",
  "desk_entries_replaces_part_fkey (job_id, part_id, replaces) REFERENCES os.desk_entries(job_id, part_id, number)",
  "desk_inputs_spec_fkey (job_id, spec) REFERENCES os.desk_entries(job_id, number)",
  "desk_inputs_entry_fkey (job_id, entry) REFERENCES os.desk_entries(job_id, number)",
  "desk_inputs_artifact_fkey (job_id, artifact) REFERENCES os.artifacts(job_id, number)",
  "desk_reads_run_fkey (job_id, part_id, run_id) REFERENCES os.runs(job_id, part_id, id)",
  "desk_reads_entry_fkey (job_id, entry) REFERENCES os.desk_entries(job_id, number)",
];

const keys = [
  "runs_job_part_id_key UNIQUE (job_id, part_id, id)",
  "desk_entries PRIMARY KEY (job_id, number)",
  "desk_entries_request_key UNIQUE (job_id, request_id)",
  "desk_entries_replaces_key UNIQUE (job_id, replaces)",
  "desk_entries_line_key UNIQUE (job_id, kind, number, stands_open)",
  "desk_entries_part_line_key UNIQUE (job_id, part_id, number)",
  "desk_inputs PRIMARY KEY (job_id, spec, number)",
  "desk_inputs_once_key UNIQUE (job_id, spec, entry)",
  "desk_inputs_artifact_key UNIQUE (job_id, spec, artifact)",
  "desk_reads PRIMARY KEY (id)",
  "desk_reads_slice_key_key UNIQUE (slice_key)",
  "desk_reads_review_key UNIQUE (job_id, part_id, run_id, id)",
];

const tables = ["os.desk_entries", "os.desk_inputs", "os.desk_reads"];
const fields = {
  desk_entries: "job_id:uuid number:int4 request_id:uuid kind:text part_id:uuid? run_id:uuid? from_part_id:uuid? " +
    "actor_id:uuid replaces:int4? closes:bool headline:text body:text? written_at:timestamptz stands_open:bool* replaces_open:bool*",
  desk_inputs: "job_id:uuid spec:int4 number:int4 entry:int4? place:text? why:text artifact:int4?",
  desk_reads: "id:int8! job_id:uuid part_id:uuid run_id:uuid what:text desk_at:int4 entries:int4 characters:int4 " +
    "entry:int4? section:text? budget:int4? left_out:int4? read_at:timestamptz slice_key:uuid? event_at:int8?",
};
const kinds = ["brief", "terms", "card", "answer", "plan", "decision", "spec", "result", "handover", "note", "open_item"];

async function indexes(w: Stage) {
  const { rows } = await w.reader.query(`
    select c.relname as name, x.indisunique as unique_index, x.indisvalid and x.indisready as ready,
      t.relname as tab, array(select pg_get_indexdef(c.oid, i, true) from generate_series(1,x.indnkeyatts) i) as names,
      pg_get_expr(x.indpred,t.oid) as predicate
    from pg_index x join pg_class t on x.indrelid=t.oid join pg_class c on x.indexrelid=c.oid
    where t.oid=any($1::regclass[]) and not exists
      (select 1 from pg_constraint k where k.conindid=c.oid and k.contype in ('p','u'))`, [tables]);
  expect(rows).toHaveLength(7);
  expect(rows).toContainEqual({ name: "desk_reads_latest_idx", names: ["run_id", "what", "id"],
    tab: "desk_reads", unique_index: false, ready: true, predicate: null });
  for (const [name, names, expected] of [
    ["desk_entries_one_brief_idx", ["job_id"], ["brief"]],
    ["desk_entries_one_answer_idx", ["job_id"], ["answer"]],
    ["desk_entries_one_card_idx", ["job_id"], ["card"]],
    ["desk_entries_one_terms_idx", ["job_id"], ["terms"]],
    ["desk_entries_one_plan_idx", ["job_id"], ["plan"]],
    ["desk_entries_one_of_a_part_idx", ["part_id", "kind"], ["handover", "result", "spec"]],
  ] as const) {
    const idx = rows.find(row => row.name === name);
    expect(idx).toEqual({ name, names, tab: "desk_entries", unique_index: true, ready: true, predicate: expect.any(String) });
    const answer = await w.reader.query(`
      select kind,replaces from (
        select kind,replaces,case when kind in ('spec','result','handover','note') then $2::uuid end part_id,
          $3::uuid job_id,false closes,true stands_open,case when replaces is not null then true end replaces_open
        from unnest($1::text[]) k(kind) cross join (values(null::int),(1)) r(replaces)
      ) desk_entries where ${idx.predicate}`, [kinds, w.id(), w.id()]);
    expect(answer.rows.map(r => [r.kind, r.replaces]).sort(), name).toEqual(expected.map(k => [k, null]));
  }
}

// Evaluate the actual catalogue expressions even on shapes an earlier
// check would reject. A null result on ANY row fails independently.
async function twoValued(w: Stage) {
  const grids = {
    desk_entries: `select kind, closes, p.part_id, f.from_part_id, r.run_id,
      replaces, 2 as number, body, 'Title'::text headline, now() written_at,
      not closes stands_open, case when replaces is not null then true end replaces_open,
      $1::uuid job_id, $2::uuid actor_id, $3::uuid request_id
      from unnest($4::text[]) k(kind)
      cross join (values(true),(false)) c(closes)
      cross join (values(null::uuid),($1::uuid),($2::uuid)) p(part_id)
      cross join (values(null::uuid),($1::uuid),($2::uuid)) f(from_part_id)
      cross join (values(null::uuid),($3::uuid)) r(run_id)
      cross join (values(null::int),(1),(2)) n(replaces)
      cross join (values(null::text),(''),('body')) b(body)`,
    desk_inputs: `select $1::uuid job_id, 2 spec, 1 as number, entry, place, 'Reason'::text why, artifact
      from (values(null::text),('line'),('')) p(place)
      cross join (values(null::int),(1),(2)) e(entry)
      cross join (values(null::int),(1)) a(artifact)`,
    desk_reads: `select 1::bigint id, $1::uuid job_id, $2::uuid part_id, $3::uuid run_id, what,
      1 desk_at, 1 entries, 80 characters, entry, section, budget, left_out, now() read_at, slice_key, event_at
      from (values('entry'),('slice'),('headlines'),('unknown')) w(what)
      cross join (values(null::integer),(1),(2)) e(entry)
      cross join (values(null::text),('plan'),('terms'),('card'),('answer'),('bad')) s(section)
      cross join (values(null::int),(24000),(-1)) b(budget)
      cross join (values(null::int),(0),(-1)) l(left_out)
      cross join (values(null::uuid),(gen_random_uuid())) k(slice_key)
      cross join (values(null::bigint),(-1),(0),(1)) m(event_at)`,
  };
  for (const [table, grid] of Object.entries(grids)) {
    const checks = await w.reader.query(`
      select conname,pg_get_expr(conbin,conrelid) as expression from pg_constraint
      where conrelid=$1::regclass and contype='c' and convalidated`, ["os." + table]);
    expect(checks.rows.length).toBeGreaterThan(0);
    const args: unknown[] = table === "desk_inputs" ? [w.id()] : [w.id(), w.id(), w.id()];
    if (table === "desk_entries") args.push([...kinds, "bad"]);
    for (const { conname, expression } of checks.rows) {
      const row = await one(w.reader,
        `select count(*)::int as unknown from (${grid}) ${table} where (${expression}) is unknown`, args);
      expect(row, conname + ": " + expression).toEqual({ unknown: 0 });
    }
  }
}

export function catalogue(test: Step) {
  test("R Columns, generated fields, identity, six partial indexes and always-on keepers", 30000, () => stage(async w => {
    const { rows } = await w.reader.query(`
      select c.relname || '.' || a.attname || ':' || t.typname ||
        case when a.attgenerated='s' then '*' when a.attidentity='a' then '!'
          when a.attnotnull then '' else '?' end as field,
        c.relname='desk_entries' and a.attgenerated='' and (a.atthasdef or a.attidentity<>'') as forbidden_default
      from pg_attribute a join pg_class c on c.oid=a.attrelid join pg_type t on t.oid=a.atttypid
      where c.oid=any($1::regclass[]) and a.attnum>0 and not a.attisdropped
      and a.atttypmod=-1 and t.typnamespace='pg_catalog'::regnamespace`, [tables]);
    expect(rows.filter(r => r.forbidden_default)).toEqual([]);
    const wanted = Object.entries(fields).flatMap(([tab, list]) => list.split(" ").map(f => tab + "." + f));
    expect(rows.map(r => r.field).sort()).toEqual(wanted.sort());
    const guards = await w.reader.query(`
      select c.relname tab, t.tgname, t.tgenabled, t.tgtype, t.tgfoid='os.fn_keep()'::regprocedure keeper,
        t.tgqual is null unconditional
      from pg_trigger t join pg_class c on t.tgrelid=c.oid
      where t.tgrelid=any($1::regclass[]) and not t.tgisinternal order by c.relname`, [tables]);
    // BEFORE (2), DELETE (8), UPDATE (16), TRUNCATE (32), statement (no ROW bit).
    expect(guards.rows).toEqual(["desk_entries", "desk_inputs", "desk_reads"].map(tab => ({
      tab, tgname: tab + "_kept", tgenabled: "A", tgtype: 58, keeper: true, unconditional: true,
    })));
    await indexes(w);
  }));

  test("R All references are immediate RESTRICT, with the primary and unique keys", 30000, () => stage(async w => {
    await w.reader.query("set search_path = pg_catalog, pg_temp");
    const { rows } = await w.reader.query(`
      select t.relname as tab, c.conname, c.contype,
        replace(pg_get_constraintdef(c.oid),'FOREIGN KEY ','') as def,
        c.contype<>'f' or c.confdeltype='r' as restricted,
        c.convalidated and not c.condeferrable and not c.condeferred as immediate
      from pg_constraint c join pg_class t on t.oid=c.conrelid where c.contype in ('f','p','u')
      and (c.conrelid=any($1::regclass[]) or
        (c.conrelid='os.runs'::regclass and c.conname='runs_job_part_id_key'))`, [tables]);
    expect(rows.filter(r => !r.immediate || !r.restricted ||
      (!r.conname.startsWith(r.tab + "_") && r.contype !== "p"))).toEqual([]);
    // Neither an ON UPDATE action nor a primary key name is fixed here.
    const lines = rows.map(r => (r.contype === "p" ? r.tab : r.conname) + " " + r.def.split(" ON ")[0]);
    expect(lines.sort()).toEqual([...keys, ...references].sort());
  }));

  test("R No catalogue check answers unknown on any combination of nullable fields", 30000, () => stage(twoValued));
}
