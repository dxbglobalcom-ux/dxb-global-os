import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { stage, type Stage } from "../fixtures/stage.ts";

// A dash leaves a constraint name open. All trigger names are fixed.
const references = [
  "engines - (principal_id) REFERENCES os.principals(id)",
  "runs runs_part_fkey (job_id, part_id) REFERENCES os.parts(job_id, id)",
  "runs runs_agent_fkey (agent_id) REFERENCES os.agents(id)",
  "runs runs_opened_by_fkey (opened_by) REFERENCES os.engines(principal_id)",
  "run_attempts - (run_id) REFERENCES os.runs(id)",
  "run_attempts - (model_id) REFERENCES os.models(id)",
  "run_attempts run_attempts_replaces_fkey (run_id, replaces_id) REFERENCES os.run_attempts(run_id, id)",
  "tool_calls - (run_id) REFERENCES os.runs(id)",
  "tool_calls - (tool_id) REFERENCES os.tools(id)",
  "tool_calls tool_calls_job_fkey (run_id, job_id) REFERENCES os.runs(id, job_id)",
  "tool_calls tool_calls_artifact_fkey (job_id, artifact) REFERENCES os.artifacts(job_id, number)",
  "events events_run_fkey (run_id) REFERENCES os.runs(id)",
];
const primaryAndUnique = [
  "engines - PRIMARY KEY (principal_id)",
  "runs - PRIMARY KEY (id)",
  "runs runs_job_part_id_key UNIQUE (job_id, part_id, id)",
  "runs runs_id_job_key UNIQUE (id, job_id)",
  "runs runs_part_number_key UNIQUE (part_id, number)",
  "run_attempts - PRIMARY KEY (id)",
  "run_attempts - UNIQUE (run_id, id)",
  "tool_calls - PRIMARY KEY (id)",
  "tool_calls - UNIQUE (id, run_id, job_id, artifact, tool_id)",
];
const tables = ["os.engines", "os.runs", "os.run_attempts", "os.tool_calls"];

// No physical column order is prescribed. A question mark denotes a nullable column.
const columns: Record<string, string> = {
  engines: "principal_id:uuid life:int8 looks:int8 started_at:timestamptz looked_at:timestamptz",
  runs: "id:uuid job_id:uuid part_id:uuid number:int4 agent_id:uuid? opened_by:uuid life:int8 " +
    "claimed_at:timestamptz renewed_at:timestamptz renewed_look:int8 ended_at:timestamptz? outcome:text?",
  run_attempts: "id:uuid run_id:uuid model_id:uuid replaces_id:uuid? started_at:timestamptz ended_at:timestamptz? " +
    "outcome:text? failure:text? input_tokens:int8? output_tokens:int8? cache_read_tokens:int8? " +
    "cache_write_tokens:int8? cost:numeric? currency:text?",
  tool_calls: "id:uuid run_id:uuid tool_id:uuid started_at:timestamptz ended_at:timestamptz? outcome:text? failure:text? job_id:uuid? artifact:int4?",
  parts: "attempts:int4 cap:int4",
  events: "run_id:uuid?",
};

const guards = [
  "engines engines_fixed AFTER UPDATE ROW fn_fixed principal_id",
  "engines engines_kept BEFORE DELETE OR TRUNCATE STATEMENT fn_keep",
  "runs runs_fixed AFTER INSERT OR UPDATE ROW fn_fixed id job_id part_id number agent_id opened_by life claimed_at end=ended_at",
  "runs runs_over_fixed AFTER UPDATE ROW WHEN-ENDED fn_fixed outcome renewed_at renewed_look",
  "runs runs_kept BEFORE DELETE OR TRUNCATE STATEMENT fn_keep",
  "run_attempts run_attempts_fixed AFTER INSERT OR UPDATE ROW fn_fixed id run_id model_id replaces_id started_at end=ended_at",
  "run_attempts run_attempts_over_fixed AFTER UPDATE ROW WHEN-ENDED fn_fixed outcome failure input_tokens output_tokens cache_read_tokens cache_write_tokens cost currency",
  "run_attempts run_attempts_kept BEFORE DELETE OR TRUNCATE STATEMENT fn_keep",
  "tool_calls tool_calls_fixed AFTER INSERT OR UPDATE ROW fn_fixed id run_id tool_id started_at job_id artifact end=ended_at",
  "tool_calls tool_calls_over_fixed AFTER UPDATE ROW WHEN-ENDED fn_fixed outcome failure",
  "tool_calls tool_calls_kept BEFORE DELETE OR TRUNCATE STATEMENT fn_keep",
];

function byMembership(guard: string) {
  const [where, args] = guard.split(" fn_fixed ");
  if (!args) return guard;
  return where + " fn_fixed " + args.split(" ").sort().join(" ");
}

async function triggers(w: Stage) {
  const { rows } = await w.reader.query(`
    select c.relname as tab, t.tgname, t.tgenabled, pg_get_triggerdef(t.oid) as def
    from pg_trigger t join pg_class c on t.tgrelid=c.oid
    where t.tgrelid=any($1::regclass[]) and not t.tgisinternal`, [tables]);
  const actual = rows.map(({ tab, tgname, tgenabled, def }) => {
    expect(tgenabled, def).toBe("A");
    const text = (def as string).replace(/^CREATE TRIGGER \S+ /, "")
      .replace(" ON os." + tab + " FOR EACH ", " ")
      .replace(" WHEN ((old.ended_at IS NOT NULL))", " WHEN-ENDED")
      .replace(" EXECUTE FUNCTION os.", " ")
      .replace("()", "").replace("('", " ").replace("')", "").replaceAll("', '", " ");
    return byMembership(tab + " " + tgname + " " + text);
  });
  expect(actual.sort()).toEqual(guards.map(byMembership).sort());
}

async function indexes(w: Stage) {
  const { rows } = await w.reader.query(`
    select t.relname as tab, i.relname as name, x.indisunique as unique_index,
      pg_get_indexdef(i.oid,1,true) as col, pg_get_expr(x.indpred,t.oid) as predicate
    from pg_index x join pg_class t on x.indrelid=t.oid join pg_class i on x.indexrelid=i.oid
    where i.relnamespace='os'::regnamespace and i.relname in ('runs_one_open_idx','parts_ready_idx')
      and x.indisvalid and x.indisready and x.indnkeyatts=1 and x.indpred is not null
    order by i.relname`);
  expect(rows).toEqual([
    { tab: "parts", name: "parts_ready_idx", unique_index: false, col: "lane", predicate: expect.any(String) },
    { tab: "runs", name: "runs_one_open_idx", unique_index: true, col: "part_id", predicate: expect.any(String) },
  ]);

  // Test the predicates as expressions over the full status vocabulary and
  // both end states, allowing equivalent SQL spellings.
  const states = await w.reader.query(`
    select status from (values ('waiting'),('ready'),('working'),('done'),('failed'),('blocked')) parts(status)
    where ${rows[0].predicate}`);
  expect(states.rows).toEqual([{ status: "ready" }]);
  const ends = await w.reader.query(`
    select ended_at from (values (null::timestamptz),(clock_timestamp())) runs(ended_at)
    where ${rows[1].predicate}`);
  expect(ends.rows).toEqual([{ ended_at: null }]);
}

export function structure(test: Step) {
  test("R Columns, defaults, always-enabled guards and both partial indexes", LOOK_MS, () => stage(async (w) => {
    await w.reader.query("set search_path = pg_catalog, pg_temp");
    const { rows } = await w.reader.query(`
      select c.relname || '.' || a.attname || ':' || t.typname || case when a.attnotnull then '' else '?' end as field,
        c.relname in ('runs','parts') and (a.atthasdef or a.attidentity <> '') as forbidden_default
      from pg_attribute a join pg_class c on c.oid=a.attrelid join pg_type t on t.oid=a.atttypid
      where a.attnum>0 and not a.attisdropped and t.typnamespace='pg_catalog'::regnamespace and a.atttypmod=-1
        and (c.oid=any($1::regclass[]) or (c.oid='os.parts'::regclass and a.attname in ('attempts','cap'))
          or (c.oid='os.events'::regclass and a.attname='run_id'))`, [tables]);
    expect(rows.filter((r) => r.forbidden_default)).toEqual([]);
    const expected = Object.entries(columns).flatMap(([table, fields]) => fields.split(" ").map((f) => table + "." + f));
    expect(rows.map((r) => r.field).sort()).toEqual(expected.sort());
    await triggers(w);
    await indexes(w);
  }));

  test("R Every reference is immediate and RESTRICT, primary and unique keys including the run's job and part", LOOK_MS, () => stage(async (w) => {
    await w.reader.query("set search_path = pg_catalog, pg_temp");
    const { rows } = await w.reader.query(`
      select t.relname || ' ' || case when
        (c.contype='f' and t.relname in ('runs','events')) or
        (c.contype='f' and cardinality(c.conkey)=2) or (c.contype='u' and t.relname='runs')
        then c.conname::text else '-' end || ' ' ||
        replace(pg_get_constraintdef(c.oid),'FOREIGN KEY ','') as line
      from pg_constraint c join pg_class t on t.oid=c.conrelid
      where c.contype in ('f','p','u') and (c.conrelid=any($1::regclass[]) or
        (t.oid='os.events'::regclass and exists (
          select 1 from pg_attribute a where a.attrelid=t.oid and a.attnum=any(c.conkey) and a.attname='run_id')))
        and c.convalidated and not c.condeferrable and not c.condeferred`, [tables]);
    expect(rows.map((r) => r.line).sort()).toEqual([
      ...primaryAndUnique, ...references.map((r) => r + " ON DELETE RESTRICT"),
    ].sort());
  }));
}
