import { expect } from "vitest";
import { check, type Scene, type Step } from "../../birth/fixtures/scene.ts";
import { one } from "../../runs/fixtures/stage.ts";
import { events } from "../fixtures/tables-files.ts";
import { changed, columns, tables } from "../fixtures/tables.ts";

// A named constraint is part of the interface. Otherwise ask the server
// for its name by the exact key, including every referenced column.
const keys: Record<string, string[]> = {
  artifacts: [
    "PRIMARY KEY (job_id, number)", "artifacts_exact_key UNIQUE (job_id, number, hash)",
    "artifacts_version_key UNIQUE (job_id, name, version)", "artifacts_run_key UNIQUE (run_id, name)",
    "artifacts_before_fkey (job_id, name, before) REFERENCES os.artifacts(job_id, name, version)",
    "artifacts_run_fkey (job_id, part_id, run_id) REFERENCES os.runs(job_id, part_id, id)",
    "(made_by) REFERENCES os.principals(id)",
  ],
  artifact_checks: [
    "PRIMARY KEY (number)", "(job_id, artifact) REFERENCES os.artifacts(job_id, number)",
    "(job_id, part_id, run_id) REFERENCES os.runs(job_id, part_id, id)", "artifact_checks_run_key UNIQUE (run_id, artifact)",
    "(checked_by) REFERENCES os.principals(id)",
  ],
  asks: [
    "PRIMARY KEY (id)", "UNIQUE (number)", "asks_run_key UNIQUE (run_id)", "asks_kind_key UNIQUE (id, kind)",
    "asks_job_key UNIQUE (id, job_id)", "(job_id, part_id, run_id) REFERENCES os.runs(job_id, part_id, id)",
    "(asked_by) REFERENCES os.principals(id)",
  ],
  ask_versions: [
    "PRIMARY KEY (ask_id, artifact)", "UNIQUE (ask_id, place)", "(ask_id, job_id) REFERENCES os.asks(id, job_id)",
    "(job_id, artifact) REFERENCES os.artifacts(job_id, number)",
  ],
  choices: [
    "PRIMARY KEY (ask_id)", "(ask_id, kind) REFERENCES os.asks(id, kind)",
    "(ask_id, picked) REFERENCES os.ask_versions(ask_id, artifact)", "(decided_by) REFERENCES os.principals(id)",
  ],
  approvals: [
    "PRIMARY KEY (ask_id)", "(ask_id, kind) REFERENCES os.asks(id, kind)",
    "(ask_id, job_id) REFERENCES os.asks(id, job_id)", "(ask_id, artifact) REFERENCES os.ask_versions(ask_id, artifact)",
    "(company_id, job_id) REFERENCES os.jobs(company_id, id)", "(job_id, client_id) REFERENCES os.jobs(id, client_id)",
    "(job_id, deal_id) REFERENCES os.job_births(job_id, deal_id)",
    "(source_id, channel_id) REFERENCES os.message_sources(id, channel_id)",
    "(company_id, use_id) REFERENCES os.channel_uses(company_id, id)",
    "(use_id, channel_id) REFERENCES os.channel_uses(id, channel_id)",
    "(authority_id, client_id) REFERENCES os.contact_authorities(id, relationship_id)",
    "(authority_id, contact_id, party_id) REFERENCES os.contact_authorities(id, contact_id, party_id)",
    "(given_by, contact_id) REFERENCES os.principals(id, contact_id)",
    "approvals_source_key UNIQUE (source_id, source_key)",
  ],
  verdicts: ["PRIMARY KEY (number)", "UNIQUE (request_id)", "(job_id, artifact) REFERENCES os.artifacts(job_id, number)",
    "(given_by) REFERENCES os.principals(id)"],
  desk_inputs: ["desk_inputs_artifact_fkey (job_id, artifact) REFERENCES os.artifacts(job_id, number)",
    "desk_inputs_artifact_key UNIQUE (job_id, spec, artifact)"],
  tool_calls: ["(run_id, job_id) REFERENCES os.runs(id, job_id)", "(job_id, artifact) REFERENCES os.artifacts(job_id, number)"],
  runs: ["UNIQUE (id, job_id)"], job_births: ["UNIQUE (job_id, deal_id)"],
};

const additional: Record<string, string[]> = {
  asks: ["UNIQUE (sending)", "asks_answer_key UNIQUE (id, job_id, part_id, sending)",
    "asks_reply_key UNIQUE (id, job_id, sending)",
    "asks_sending_fkey (sending, job_id, part_id) REFERENCES os.delivery_receipts(request_id, job_id, part_id)"],
  approvals: ["approvals_correction_key UNIQUE (ask_id, job_id, artifact, deal_id)",
    "approvals_completion_key UNIQUE (ask_id, job_id, approved)"],
};

export async function keyNames(w: Scene, table: string) {
  await w.reader.query("set search_path = pg_catalog, pg_temp");
  const { rows } = await w.reader.query(`select conname,contype,convalidated,confdeltype,
    pg_get_constraintdef(oid) def from pg_constraint where conrelid=$1::regclass and contype in ('f','p','u')`,
  ["os." + table]);
  const expected = [...keys[table], ...(w.outward ? additional[table] ?? [] : [])];
  const names = new Map<string, string>();
  for (const r of rows) {
    const def = r.def.replaceAll('"', "").replace(/^FOREIGN KEY /, "").split(/ ON | DEFERRABLE/)[0];
    if (!expected.some(k => k === def || k === r.conname + " " + def)) continue;
    expect(r.convalidated, r.conname).toBe(true);
    if (r.contype === "f") expect(r.confdeltype, r.conname).toBe("r");
    names.set(def.split(" REFERENCES")[0], r.conname);
  }
  expect(names.size, table + ": " + rows.map(r => r.conname + " " + r.def).join(", ")).toBe(expected.length);
  return names;
}

export function catalogue(test: Step) {
  check(test, "T Owned columns, generated fields, always-on guards and the seven events", async w => {
    const { rows } = await w.reader.query(`select c.relname||'.'||a.attname||':'||
        case when c.relname='ask_versions' and a.attname='place' and t.typname in ('int2','int4','int8')
          then 'integer' else t.typname::text end ||
        case when a.attgenerated='s' and not a.attnotnull then '*'
          when a.attidentity<>'' and a.attnotnull and (c.relname<>'artifact_checks' or a.attidentity='a') then '!'
          when a.attnotnull then '' else '?' end field
      from pg_attribute a join pg_class c on c.oid=a.attrelid join pg_type t on t.oid=a.atttypid
      where c.relnamespace='os'::regnamespace and c.relkind='r' and c.relowner='os_owner'::regrole
        and a.attnum>0 and not a.attisdropped and t.typnamespace='pg_catalog'::regnamespace and
        (c.relname=any($1) or c.relname='tool_calls' and a.attname in ('job_id','artifact')
          or c.relname='desk_inputs' and a.attname in ('entry','artifact'))`, [tables]);
    expect(rows.map(r => r.field).sort()).toEqual(Object.entries({
      ...columns, desk_inputs: "entry:int4? artifact:int4?", tool_calls: "job_id:uuid? artifact:int4?",
    }).flatMap(([t, text]) => text.split(" ").map(f => t + "." + f)).sort());
    const guards = await w.reader.query(`select c.relname,t.tgtype from pg_trigger t join pg_class c on c.oid=t.tgrelid
      where c.relnamespace='os'::regnamespace and t.tgfoid='os.fn_keep()'::regprocedure
        and t.tgenabled='A' and t.tgqual is null and t.tgattr=''::int2vector`);
    for (const relname of tables) expect(guards.rows).toContainEqual({ relname, tgtype: 58 });
    expect((await w.reader.query("select slug from os.event_types where slug=any($1)", [events]))
      .rows.map(r => r.slug).sort()).toEqual([...events].sort());
  });

  check(test, "T Composite keys, restricted deletes, lookup indexes and partial event coverage", async w => {
    for (const table of Object.keys(keys)) await keyNames(w, table);
    for (const [table, index, fields] of [
      ["asks", "asks_part_idx", ["part_id", "number"]], ["events", "events_job_idx", ["job_id", "id"]],
    ] as const) {
      const row = await one(w.reader, `select pg_get_expr(indpred,indrelid) predicate,
        array(select pg_get_indexdef(indexrelid,i,true) from generate_series(1,indnkeyatts) i) fields
        from pg_index where indexrelid=$1::regclass and indrelid=$2::regclass and indisready and indisvalid`,
      ["os." + index, "os." + table]);
      expect(row.fields).toEqual(fields);
      if (table === "asks") expect(row.predicate).toBeNull();
      else {
        expect(row.predicate).toBeTypeOf("string");
        expect((await w.reader.query(`select id from (values (1,null::uuid),(2,gen_random_uuid())) e(id,job_id)
          where ${row.predicate}`)).rows).toEqual([{ id: 2 }]);
      }
    }
  });
}

// Every nullable member, varied independently of the others. Even rows
// one constraint would reject must produce a boolean in the next.
const axes: Record<string, Record<string, unknown[]>> = {
  artifacts: { base: [0, 1], version: [1, 2], before: [null, 1] },
  artifact_checks: { passed: [true, false], words: [null, "", "Ziv"] },
  asks: { kind: ["choice", "approval"] }, ask_versions: { place: [0, 1, 10, 11] },
  choices: { words: [null, "", "Ziv"], picked: [null, 1] },
  approvals: { approved: [true, false], words: [null, "", "Ziv"] },
  verdicts: { level: [null, "praised", "refused", "accepted", "Ziv"] },
  desk_inputs: { entry: [null, 1, 2], artifact: [null, 1], place: [null, "Ziv"] },
  tool_calls: { artifact: [null, 1], ended_at: [null, "2024-01-01"], outcome: [null, "done", "failed"],
    failure: [null, "ziv"] },
};

export function checks(test: Step) {
  check(test, "T No new check answers unknown for any subset of nullable columns", async w => {
    for (const table of [...tables, ...changed]) {
      const fields = { ...axes[table] };
      if (table === "asks") fields.sending = [null, w.missing];
      if (table === "tool_calls") fields.job_id = [null, w.missing];
      let grid: object[] = [{}];
      for (const [name, values] of Object.entries(fields)) {
        grid = grid.flatMap(p => values.map(v => ({ ...p, [name]: v })));
      }
      const result = await w.reader.query(`select conname,convalidated,pg_get_expr(conbin,conrelid) expression
        from pg_constraint where conrelid=$1::regclass and contype='c' and
        conname not in ('tool_calls_times_check','tool_calls_outcome_check','tool_calls_failure_check')`, ["os." + table]);
      expect(result.rows.length, table).toBeGreaterThan(0);
      for (const { conname, convalidated, expression } of result.rows) {
        expect(convalidated, conname).toBe(true);
        expect(await one(w.reader, `select count(*)::int n from (
          select (jsonb_populate_record(t,patch)).* from os.${table} t
            cross join jsonb_array_elements($1::jsonb) patch) ${table} where (${expression}) is unknown`,
        [JSON.stringify(grid)]), conname).toEqual({ n: 0 });
      }
      expect(await one(w.reader, "select exists(select from os." + table + ") present")).toEqual({ present: true });
    }
  });
}
