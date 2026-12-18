import { DatabaseError } from "pg";
import { expect } from "vitest";
import { newPart } from "../../law/fixtures/work.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { insert, job, one, part, ready, refused, snapshot, stage, take, written, type Stage } from "../fixtures/stage.ts";
import { structure } from "./structure.ts";

type Row = Record<string, unknown>;
type Call = readonly [string, unknown[]];
const early = "2001-01-01T00:00:00+00:00";
const later = "2001-01-02T00:00:00+00:00";
const far = "9999-12-31T12:00:00+00:00";
const closed = { ended_at: early, outcome: "done" };
const answered = { ended_at: early, outcome: "answered" };
const failed = { ended_at: early, outcome: "failed", failure: "no_answer" };
const spend = { input_tokens: 0, output_tokens: 0, cache_read_tokens: 0, cache_write_tokens: 0 };
const cost = { cost: 0.00001, currency: "EUR" };
const four = ["input_tokens", "output_tokens", "cache_read_tokens", "cache_write_tokens"];

const runRow = (w: Stage, job_id: string, part_id: string) => ({
  id: w.id(), job_id, part_id, number: 1, agent_id: w.agent, opened_by: w.service,
  life: Number(w.life), claimed_at: later, renewed_at: "2001-01-01T12:00:00+00:00", renewed_look: 0,
  ended_at: null, outcome: null,
});
const attemptRow = (w: Stage, run_id: string) => ({
  id: w.id(), run_id, model_id: w.model, replaces_id: null, started_at: later, ended_at: null,
  outcome: null, failure: null, input_tokens: null, output_tokens: null, cache_read_tokens: null,
  cache_write_tokens: null, cost: null, currency: null,
});
const callRow = (w: Stage, run_id: string) => ({
  id: w.id(), run_id, tool_id: w.tool, job_id: null, artifact: null, started_at: later, ended_at: null, outcome: null, failure: null,
});

async function service(w: Stage, suffix: string) {
  const id = w.id();
  await written(w, "principals", {
    id, kind: "service", agent_id: null, is_ceo: false, sign_in: null, login: w.slug.replaceAll("-", "_") + suffix,
  });
  return id;
}

async function engineRow(w: Stage) {
  const row = { principal_id: await service(w, "_rows"), life: 1, looks: 0, started_at: later, looked_at: early };
  const [sql, args] = insert("engines", row);
  expect((await w.owner.query(sql, args)).rowCount).toBe(1);
  expect(await one(w.reader, "select to_jsonb(e) r from os.engines e where principal_id=$1", [row.principal_id]))
    .toEqual({ r: row });
  return row;
}

// For keys whose names are left open, find the actual name by column.
// The catalogue case separately holds both sides of each key to their lists.
async function key(w: Stage, table: string, kind: "p" | "f", column: string): Promise<string> {
  const { name } = await one(w.reader, `
    select c.conname as name from pg_constraint c
    join pg_attribute a on a.attrelid=c.conrelid and c.conkey=array[a.attnum]
    where c.conrelid=$1::regclass and c.contype=$2 and a.attname=$3`, ["os." + table, kind, column]);
  expect(name).toEqual(expect.any(String));
  return name;
}

// An isolated guard probe needs a competing check or reference out of the way.
// Read before the DDL takes its lock, then again after the roll-back releases it.
async function without(w: Stage, table: string, constraint: string, [sql, values]: Call) {
  const before = await snapshot(w);
  await w.owner.query("begin");
  let failure: unknown;
  try {
    await w.owner.query(`alter table os.${table} drop constraint ${constraint}`);
    try {
      await w.owner.query(sql, values);
    } catch (error) {
      failure = error;
    }
  } finally {
    await w.owner.query("rollback");
  }
  expect(await snapshot(w), sql).toEqual(before);
  if (!(failure instanceof DatabaseError)) throw failure ?? Error("accepted: " + sql);
  return failure;
}

function probes(w: Stage, table: string, row: Row) {
  const trial = (changes: Row) => insert(table, { ...row, ...changes });
  return {
    async required(columns: string[]) {
      for (const column of columns) {
        const err = await refused(w, w.owner, trial({ [column]: null }), { code: "23502", column });
        expect(err.table).toBe(table);
      }
    },
    async check(rule: string, ...cases: Row[]) {
      for (const changes of cases) {
        await refused(w, w.owner, trial(changes), { code: "23514", constraint: rule });
      }
    },
    async times(...columns: string[]) {
      for (const column of columns) for (const value of ["infinity", "-infinity"]) {
        await refused(w, w.owner, trial({ [column]: value }), { code: "23514", constraint: table + "_times_check" });
      }
    },
    async missing(column: string) {
      const constraint = await key(w, table, "f", column);
      await refused(w, w.owner, trial({ [column]: w.missing }), { code: "23503", constraint });
    },
    async duplicate(column: string, value: string) {
      const constraint = await key(w, table, "p", column);
      await refused(w, w.owner, trial({ [column]: value }), { code: "23505", constraint });
    },
  };
}

function calls(test: Step, table: "run_attempts" | "tool_calls") {
  const isAttempt = table === "run_attempts";
  const which = isAttempt ? "model_id" : "tool_id";
  const plain = isAttempt ? answered : closed;
  test(`R ${table} — words, paired end, failure, time, identity and references`, LOOK_MS, () => stage(async (w) => {
    const run = await take(w, (await ready(w)).part);
    const open = isAttempt ? attemptRow(w, run) : callRow(w, run);
    const probe = probes(w, table, open);
    await probe.required(["id", "run_id", which, "started_at"]);
    await probe.missing("run_id");
    await probe.missing(which);
    if (!isAttempt) await probe.check("tool_calls_pair_check", { job_id: w.missing }, { artifact: 1 });
    await probe.times("started_at");
    await probes(w, table, { ...open, ...plain }).times("ended_at");
    const outcome = table + "_outcome_check";
    const failure = table + "_failure_check";
    await probe.check(outcome, { outcome: plain.outcome }, { ended_at: early });
    // For an unknown outcome the failure rule has no defined interpretation.
    for (const word of ["", plain.outcome.toUpperCase(), isAttempt ? "done" : "answered"]) {
      const error = await without(w, table, failure, insert(table, { ...open, ended_at: early, outcome: word }));
      expect(error).toMatchObject({ code: "23514", constraint: outcome });
    }
    await probe.check(failure, { failure: "bad" }, { ...plain, failure: "bad" });
    for (const word of isAttempt ? ["failed"] : ["failed", "refused"]) {
      for (const value of [null, "", "1", "_a", "A", "two words", "a-b", "a.b", "a\n", "a".repeat(65)]) {
        await probe.check(failure, { outcome: word, ended_at: early, failure: value });
      }
      for (const value of ["a", "a0__".padEnd(64, "_")]) {
        await written(w, table, { ...open, id: w.id(), ended_at: early, outcome: word, failure: value });
      }
    }
    await written(w, table, { ...open, id: w.id(), ...plain });
    await written(w, table, open);
    // A duplicate attempt id on the same run would violate the pair as well.
    const another = await take(w, (await ready(w)).part);
    await probes(w, table, { ...open, run_id: another }).duplicate("id", open.id);
  }));
}

export function rows(test: Step) {
  structure(test);

  test("R Engines — keys, life, looks and finite times", LOOK_MS, () => stage(async (w) => {
    const row = await engineRow(w);
    const base = { ...row, principal_id: await service(w, "_next") };
    const probe = probes(w, "engines", base);
    await probe.required(["principal_id", "life", "looks", "started_at", "looked_at"]);
    await probe.missing("principal_id");
    await probe.duplicate("principal_id", row.principal_id);
    await probe.check("engines_life_check", { life: 0 }, { life: -1 });
    await probe.check("engines_looks_check", { looks: -1 });
    await probe.times("started_at", "looked_at");
    await fixed(w, "engines", row.principal_id, { principal_id: base.principal_id });
    await kept(w, "engines", row.principal_id);
  }));

  test("R Parts — cap and both bounds on counted losses", LOOK_MS, () => stage(async (w) => {
    const j = await job(w);
    await part(w, j, { attempts: 1, cap: 1 });
    const probe = probes(w, "parts", newPart(w, j, { attempts: 0, cap: 3 }));
    await probe.required(["attempts", "cap"]);
    await probe.check("parts_attempts_check", { cap: 0 }, { attempts: -1 }, { attempts: 4 });
  }));

  test("R Owner writes runs — one open, number per part, identity, scope and references", LOOK_MS, () => stage(async (w) => {
    const a = await ready(w);
    const taken = await take(w, a.part);
    const other = await job(w);
    const base = runRow(w, a.job, await part(w, a.job));
    const probe = probes(w, "runs", base);
    await probe.required(["id", "job_id", "part_id", "number", "opened_by", "life", "claimed_at", "renewed_at", "renewed_look"]);
    // A duplicate in the same job also collides with runs_id_job_key.
    await probes(w, "runs", runRow(w, other, await part(w, other))).duplicate("id", taken);
    for (const [changes, constraint] of [
      [{ part_id: a.part, number: 2 }, "runs_one_open_idx"],
      [{ part_id: a.part, ...closed }, "runs_part_number_key"],
    ] as const) {
      await refused(w, w.owner, insert("runs", { ...base, ...changes }), { code: "23505", constraint });
    }
    for (const [changes, constraint] of [
      [{ job_id: other }, "runs_part_fkey"], [{ part_id: w.missing }, "runs_part_fkey"],
      [{ agent_id: w.missing }, "runs_agent_fkey"], [{ opened_by: w.actor }, "runs_opened_by_fkey"],
    ] as const) {
      await refused(w, w.owner, insert("runs", { ...base, ...changes }), { code: "23503", constraint });
    }
    await refused(w, w.owner, insert("events", {
      type: "job.routed", actor_id: w.actor, payload: {}, company_id: w.company, client_id: w.client,
      job_id: a.job, run_id: w.missing,
    }), { code: "23503", constraint: "events_run_fkey" });
  }));

  test("R Owner writes runs — eight ends, life, number, look and reversed times", LOOK_MS, () => stage(async (w) => {
    const j = await job(w);
    const base = runRow(w, j, await part(w, j, { lane: "machine" }));
    const probe = probes(w, "runs", base);
    await probe.check("runs_life_check", { life: 0 }, { life: -1 });
    await probe.check("runs_number_check", { number: 0 }, { number: -1 });
    await probe.check("runs_look_check", { renewed_look: -1 });
    await probe.times("claimed_at", "renewed_at");
    await probes(w, "runs", { ...base, ...closed }).times("ended_at");
    await probe.check("runs_outcome_check", { outcome: "done" }, { ended_at: early },
      { ...closed, outcome: "answered" }, { ...closed, outcome: "DONE" }, { ...closed, outcome: "" });
    const words = ["done", "failed", "broken", "lost", "outage", "withdrawn", "job_ended", "paused"];
    for (const [i, outcome] of words.entries()) {
      await written(w, "runs", { ...base, id: w.id(), agent_id: null, number: i + 1, ended_at: early, outcome });
    }
  }));

  calls(test, "run_attempts");
  calls(test, "tool_calls");

  test("R Attempts — replacing another run’s, a missing one or itself", LOOK_MS, () => stage(async (w) => {
    const own = await take(w, (await ready(w)).part);
    const other = await take(w, (await ready(w)).part);
    const first = { ...attemptRow(w, own), ...failed };
    await written(w, "run_attempts", first);
    const next = { ...attemptRow(w, own), replaces_id: first.id };
    for (const row of [{ ...next, run_id: other }, { ...next, replaces_id: w.missing }]) {
      await refused(w, w.owner, insert("run_attempts", row), { code: "23503", constraint: "run_attempts_replaces_fkey" });
    }
    // A self-reference satisfies the composite foreign key. Its check is unnamed in §2.
    const error = await refused(w, w.owner, insert("run_attempts", { ...next, replaces_id: next.id }), { code: "23514" });
    expect(await one(w.reader, `select c.contype,
      array(select a.attname::text from pg_attribute a
        where a.attrelid=c.conrelid and a.attnum=any(c.conkey) order by a.attname) as fields
      from pg_constraint c where c.conrelid='os.run_attempts'::regclass and c.conname=$1`, [error.constraint]))
      .toEqual({ contype: "c", fields: expect.arrayContaining(["id", "replaces_id"]) });
    await written(w, "run_attempts", next);
  }));

  test("R Attempts — zero counts, unknown spend, positive finite cost with currency", LOOK_MS, () => stage(async (w) => {
    const base = attemptRow(w, await take(w, (await ready(w)).part));
    const open = probes(w, "run_attempts", base);
    const ended = probes(w, "run_attempts", { ...base, ...answered });
    for (const column of four) {
      await ended.check("run_attempts_tokens_check", { [column]: -1 });
      await open.check("run_attempts_spend_check", { [column]: 0 });
      await written(w, "run_attempts", { ...base, id: w.id(), ...answered, [column]: 4294967296 });
    }
    await open.check("run_attempts_spend_check", cost);
    for (const value of [null, 0, -0.01, "NaN", "Infinity", "-Infinity"]) {
      await ended.check("run_attempts_cost_check", { ...cost, cost: value });
    }
    for (const currency of [null, "", "euR", "EU", "EURO", "EU0", "EUR\n"]) {
      await ended.check("run_attempts_cost_check", { ...cost, currency });
    }
    await written(w, "run_attempts", { ...base, ...answered });
    await written(w, "run_attempts", { ...base, id: w.id(), ...answered, ...spend });
    await written(w, "run_attempts", { ...base, id: w.id(), ...answered, ...cost });
    await written(w, "run_attempts", { ...base, id: w.id(), ...failed, ...spend, ...cost });
  }));

  guards(test);
}

const keyColumn = (table: string) => table === "engines" ? "principal_id" : "id";

async function kept(w: Stage, table: string, id: string) {
  for (const target of [id, w.missing]) {
    const call: Call = [`delete from os.${table} where ${keyColumn(table)}=$1`, [target]];
    await refused(w, w.owner, call, { code: "23001", prefix: `os.fn_keep: os.${table} keeps what is written: DELETE` });
  }
  // Without CASCADE references can stop TRUNCATE before its own guard fires.
  // From engines or runs this now reaches os.memory_proposals, os.memory_decisions,
  // os.memory_entries, os.memory_reads, os.screenings, os.screening_rulings
  // and os.screening_answers, plus the versions, checks, questions and replies. The named root must still refuse first.
  const call: Call = [`truncate os.${table} cascade`, []];
  await refused(w, w.owner, call, { code: "23001", prefix: `os.fn_keep: os.${table} keeps what is written: TRUNCATE` });
}

async function fixed(w: Stage, table: string, id: string, changes: Row) {
  for (const [column, value] of Object.entries(changes)) {
    const call: Call = [`update os.${table} set ${column}=$2 where ${keyColumn(table)}=$1`, [id, value]];
    const message = column === "ended_at" ? `os.fn_fixed: the end ended_at of os.${table} is written once`
      : `os.fn_fixed: ${column} of os.${table} is fixed once written`;
    // A job cannot change leaving its part unchanged. A failed attempt
    // cannot become answered leaving its failure unchanged.
    const obstacle = table === "runs" && column === "job_id" ? "runs_part_fkey"
      : table === "run_attempts" && column === "outcome" ? "run_attempts_failure_check" : null;
    const err = obstacle ? await without(w, table, obstacle, call)
      : await refused(w, w.owner, call, { code: "23001", prefix: "os.fn_fixed:" });
    expect(err).toMatchObject({ code: "23001", message });
  }
}

// Clearing just the end would also leave the outcome on an open row.
// Use rows with neither failure nor spend, and lift only the pair check.
async function clearEnd(w: Stage, table: string, id: string) {
  const err = await without(w, table, table + "_outcome_check", [
    `update os.${table} set ended_at=null where id=$1`, [id],
  ]);
  expect(err).toMatchObject({ code: "23001", message: `os.fn_fixed: the end ended_at of os.${table} is written once` });
}

async function neverAhead(w: Stage, table: string, row: Row) {
  const err = await refused(w, w.owner, insert(table, { ...row, ended_at: far }), { code: "23001", prefix: "os.fn_fixed:" });
  expect(err.message).toBe(`os.fn_fixed: the end ended_at of os.${table} is written when it takes effect, never ahead`);
}

function guards(test: Step) {
  test("R Owner writes an ended run — fixed columns, end, beat and removal", LOOK_MS, () => stage(async (w) => {
    const j = await job(w);
    const row = { ...runRow(w, j, await part(w, j)), ...closed };
    const other = await engineRow(w);
    await neverAhead(w, "runs", row);
    await written(w, "runs", row);
    await fixed(w, "runs", row.id, {
      id: w.id(), job_id: await job(w), part_id: await part(w, j), number: 2, agent_id: null,
      opened_by: other.principal_id, life: row.life + 1, claimed_at: early, ended_at: later,
      renewed_at: later, renewed_look: 1, outcome: "broken",
    });
    await clearEnd(w, "runs", row.id);
    await kept(w, "runs", row.id);
  }));

  test("R Attempts and calls — fixed columns, every field written at the end and removal", LOOK_MS, () => stage(async (w) => {
    const run = await take(w, (await ready(w)).part);
    const other = await take(w, (await ready(w)).part);
    const secondModel = w.id();
    const secondTool = w.id();
    const { maker_id } = await one(w.reader, "select maker_id from os.models where id=$1", [w.model]);
    await written(w, "models", { id: secondModel, maker_id, maker_ref: "other-" + w.slug, status: "testing", tier: null });
    await written(w, "tools", { id: secondTool, slug: w.slug.replaceAll("-", "_") + "_second", reach: "door" });
    const first = { ...attemptRow(w, run), ...answered };
    await written(w, "run_attempts", first);
    await clearEnd(w, "run_attempts", first.id);
    const attempt = { ...attemptRow(w, run), ...failed, ...cost, ...spend };
    await neverAhead(w, "run_attempts", attempt);
    await written(w, "run_attempts", attempt);
    await fixed(w, "run_attempts", attempt.id, {
      id: w.id(), run_id: other, model_id: secondModel, replaces_id: first.id, started_at: early, ended_at: later,
      outcome: "answered", failure: "different", input_tokens: 1, output_tokens: 1, cache_read_tokens: 1,
      cache_write_tokens: 1, cost: 1, currency: "USD",
    });
    await kept(w, "run_attempts", attempt.id);

    const done = { ...callRow(w, run), ...closed };
    await written(w, "tool_calls", done);
    await clearEnd(w, "tool_calls", done.id);
    const call = { ...callRow(w, run), ...failed };
    await neverAhead(w, "tool_calls", call);
    await written(w, "tool_calls", call);
    await fixed(w, "tool_calls", call.id, {
      id: w.id(), run_id: other, tool_id: secondTool, started_at: early, ended_at: later,
      outcome: "refused", failure: "different",
    });
    await kept(w, "tool_calls", call.id);
  }));
}
