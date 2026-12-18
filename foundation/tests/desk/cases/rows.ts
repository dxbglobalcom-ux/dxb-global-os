import { truncateStartingAt } from "../../law/fixtures/job-cascade.ts";
import { DatabaseError } from "pg";
import { expect } from "vitest";
import { insert, one, part, ready, stage, take, type Stage } from "../../runs/fixtures/stage.ts";
import { brief, refused, snapshot, type Step } from "../fixtures/desk.ts";
import { sections } from "../fixtures/slice.ts";
import { catalogue } from "./rows-catalogue.ts";

type Row = Record<string, unknown>;
type Call = readonly [string, unknown[]];
const entries = "desk_entries";
const inputs = "desk_inputs";
const reads = "desk_reads";
const tables = [entries, inputs, reads];
const at = "2001-01-01T00:00:00+00:00";
const absent = { run_id: null, from_part_id: null };

async function desk(w: Stage) {
  const first = await ready(w);
  const run = await take(w, first.part);
  const other = await part(w, first.job);
  function entry(number: number, changes: Row = {}) {
    return {
      job_id: first.job, number, request_id: w.id(), kind: "decision", part_id: null,
      run_id: run, from_part_id: first.part, actor_id: w.worker, replaces: null, closes: false,
      headline: "İş", body: "Şimdi", written_at: at, ...changes,
    };
  }
  return { ...first, run, other, entry };
}

// Generated fields are asserted too, at the observer's connection.
async function accepted(w: Stage, table: string, row: Row) {
  const [sql, values] = insert(table, row);
  const reply = await one(w.owner, sql + " returning ctid::text as address", values);
  const { actual } = await one(w.reader, `select to_jsonb(t) actual from os.${table} t where ctid=$1::tid`, [reply.address]);
  const additions = table === entries ? { stands_open: !row.closes, replaces_open: row.replaces === null ? null : true }
    : table === reads ? { id: expect.any(Number) } : {};
  expect(actual).toEqual({ ...row, ...additions });
  return actual;
}

async function primary(w: Stage, table: string): Promise<string> {
  const result = await one(w.reader,
    "select conname from pg_constraint where conrelid=$1::regclass and contype='p'", ["os." + table]);
  return result.conname;
}

async function required(w: Stage, table: string, row: Row, fields: string[]) {
  for (const column of fields) {
    await refused(w, w.owner, insert(table, { ...row, [column]: null }), { code: "23502", column, table });
  }
}

function invalid(w: Stage, table: string, row: Row, constraint: string, code = "23514") {
  return refused(w, w.owner, insert(table, row), { code, constraint });
}

// Some invalid shapes also break the run check (e.g. a result
// without a part). Lift only the competing checks inside a rollback.
// No other session can read the table while ALTER TABLE holds it.
async function isolated(w: Stage, table: string, omit: string[], call: Call, constraint: string) {
  const before = await snapshot(w);
  let failure: unknown;
  await w.owner.query("begin");
  try {
    for (const name of omit) {
      const suffix = name.endsWith("_fkey") ? name : name + "_check";
      await w.owner.query(`alter table os.${table} drop constraint ${table}_${suffix}`);
    }
    try {
      await w.owner.query(...call);
    } catch (error) {
      failure = error;
    }
  } finally {
    await w.owner.query("rollback");
  }
  expect(await snapshot(w)).toEqual(before);
  if (!(failure instanceof DatabaseError)) throw failure ?? Error("accepted: " + call[0]);
  expect(failure).toMatchObject({ code: "23514", constraint });
}

const kinds = [
  ["brief", false, false, true, false],
  ["terms", false, false, true, false],
  ["answer", false, false, true, false],
  ["card", false, false, false, false],
  ["plan", false, true, true, false],
  ["decision", false, true, false, true],
  ["spec", true, false, true, false],
  ["result", true, true, false, false],
  ["handover", true, true, false, false],
  ["note", true, true, false, true],
  ["open_item", false, true, false, true],
] as const;

function byKind(test: Step) {
  for (const [kind, hasPart, needsRun, needsBody, canClose] of kinds) {
    test(`R ${kind} with and without part, run, body and closing successor`, 30000, () => stage(async w => {
      const d = await desk(w);
      const addressed = kind === "note" ? d.other : d.part;
      const shape = { kind, part_id: hasPart ? addressed : null };
      const withRun = d.entry(1, shape);
      const fromBirth = kind === "brief" || kind === "terms" || kind === "card" || kind === "answer";
      const first = fromBirth ? { ...withRun, ...absent } : withRun;
      const check = (changes: Row, rule: string) =>
        invalid(w, entries, { ...first, ...changes }, "desk_entries_" + rule + "_check");
      const wrongPart = { ...first, part_id: hasPart ? null : addressed };
      if (kind === "result" || kind === "handover" || kind === "note") {
        await isolated(w, entries, ["run"], insert(entries, wrongPart), "desk_entries_part_check");
      } else await check(wrongPart, "part");
      for (const column of ["run_id", "from_part_id"]) {
        await check({ ...withRun, [column]: null }, "run");
      }
      if (needsRun) await check(absent, "run");
      if (fromBirth) await check(withRun, "run");
      if (kind === "result" || kind === "handover") await check({ part_id: d.other }, "run");
      if (kind === "note") await check({ part_id: d.part }, "run");
      if (needsBody) await check({ body: null }, "body");
      if (canClose) await check({ closes: true }, "closes");

      if (kind === "brief") expect(await brief(w, d.job, "İş", "Şimdi")).toBe(1);
      else await accepted(w, entries, needsRun ? first : { ...first, ...absent });
      const successor = d.entry(2, { ...shape, replaces: 1, ...(fromBirth ? absent : {}) });
      if (!canClose) {
        await invalid(w, entries, { ...successor, closes: true }, "desk_entries_closes_check");
      }
      if (kind === "brief") {
        expect(await brief(w, d.job, "Second", "More", 1)).toBe(2);
      } else await accepted(w, entries, needsBody ? successor : { ...successor, body: null });
      if (canClose) await accepted(w, entries, d.entry(3, { ...shape, replaces: 2, closes: true }));
      if (fromBirth || ["plan", "spec", "result", "handover"].includes(kind)) {
        const name = fromBirth || kind === "plan" ? kind : "of_a_part";
        await invalid(w, entries, { ...first, request_id: w.id(), number: 4 }, "desk_entries_one_" + name + "_idx", "23505");
      } else await accepted(w, entries, d.entry(4, shape));
    }));
  }
}

async function scope(w: Stage) {
  const a = await desk(w);
  const b = await desk(w);
  const row = a.entry(1);
  await required(w, entries, row, ["job_id", "number", "request_id", "kind", "actor_id", "closes", "headline", "written_at"]);
  for (const kind of ["", "SPEC", "other"]) {
    await isolated(w, entries, ["part", "body", "run", "closes"], insert(entries, { ...row, kind }), "desk_entries_kind_check");
  }
  for (const number of [0, -1]) await invalid(w, entries, a.entry(number), "desk_entries_number_check");
  for (const written_at of ["infinity", "-infinity"]) {
    await invalid(w, entries, { ...row, written_at }, "desk_entries_time_check");
  }
  for (const [changes, rule] of [
    [{ job_id: w.missing, kind: "brief", ...absent }, "job"],
    [{ actor_id: w.missing }, "actor"],
    [{ part_id: b.part, kind: "spec" }, "part"],
    [{ part_id: w.missing, kind: "spec" }, "part"],
    [{ from_part_id: a.other }, "run"],
    [{ from_part_id: b.part, run_id: b.run }, "run"],
    [{ run_id: w.missing }, "run"],
  ] as const) {
    await invalid(w, entries, { ...row, ...changes }, "desk_entries_" + rule + "_fkey", "23503");
  }
  await accepted(w, entries, row);
  await accepted(w, entries, b.entry(1, { request_id: row.request_id }));
  await invalid(w, entries, a.entry(2, { request_id: row.request_id }), "desk_entries_request_key", "23505");
  await invalid(w, entries, a.entry(1, { kind: "note", part_id: a.other }), await primary(w, entries), "23505");
  await accepted(w, entries, a.entry(2));
  for (const number of [3, 4]) await accepted(w, entries, a.entry(number, { kind: "open_item" }));
}

async function lines(w: Stage) {
  const a = await desk(w);
  const b = await desk(w);
  await accepted(w, entries, b.entry(1));
  const fail = (n: number, changes: Row, rule: string, code: string) =>
    invalid(w, entries, a.entry(n, changes), "desk_entries_" + rule, code);
  await fail(2, { replaces: 1 }, "replaces_fkey", "23503");
  await accepted(w, entries, a.entry(1));
  await fail(2, { kind: "open_item", replaces: 1 }, "replaces_fkey", "23503");
  await accepted(w, entries, a.entry(2, { replaces: 1 }));
  await fail(3, { replaces: 1 }, "replaces_key", "23505");
  await accepted(w, entries, a.entry(3, { replaces: 2, closes: true }));
  await fail(4, { replaces: 3 }, "replaces_fkey", "23503");
  await fail(4, { replaces: 4 }, "older_check", "23514");
  await accepted(w, entries, a.entry(6));
  await fail(4, { replaces: 6 }, "older_check", "23514");
  const [sql, values] = insert(entries, a.entry(4, { replaces: 5 }));
  const [, next] = insert(entries, a.entry(5, { replaces: 4 }));
  const second = next.map((_, i) => "$" + (values.length + i + 1)).join(",");
  await refused(w, w.owner, [sql + ", (" + second + ")", [...values, ...next]],
    { code: "23514", constraint: "desk_entries_older_check" });

  const otherRun = await take(w, (await ready(w, a.job)).part);
  const { part_id } = await one(w.reader, "select part_id from os.runs where id=$1", [otherRun]);
  const third = { run_id: otherRun, from_part_id: part_id };
  for (const [i, kind] of ["spec", "result", "handover", "note"].entries()) {
    const n = 7 + i * 3;
    const target = kind === "note" ? a.other : a.part;
    await accepted(w, entries, a.entry(n, { kind, part_id: target }));
    const wrong = kind === "note" ? { kind, part_id } : { kind, part_id, ...third };
    await fail(n + 1, { ...wrong, replaces: n }, "replaces_part_fkey", "23503");
    await accepted(w, entries, a.entry(n + 1, wrong));
    if (kind === "note") {
      const run = await take(w, (await ready(w, a.job)).part);
      const author = await one(w.reader, "select part_id from os.runs where id=$1", [run]);
      // A key holds the addressee, not the author. The door judges authorship.
      await accepted(w, entries, a.entry(n + 2, { kind, part_id: target, replaces: n, run_id: run, from_part_id: author.part_id }));
    }
  }
}

async function inputRows(w: Stage) {
  const a = await desk(w);
  const b = await desk(w);
  await accepted(w, entries, b.entry(2));
  await accepted(w, entries, b.entry(6, { kind: "spec", part_id: b.part }));
  await accepted(w, entries, a.entry(1));
  await accepted(w, entries, a.entry(3));
  await accepted(w, entries, a.entry(4, { kind: "spec", part_id: a.part }));
  await accepted(w, entries, a.entry(5));
  const row = { job_id: a.job, spec: 4, number: 1, entry: 1, artifact: null, place: null, why: "İlk" };
  await required(w, inputs, row, ["job_id", "spec", "number", "why"]);
  await invalid(w, inputs, { ...row, entry: null }, "desk_inputs_one_check");
  await invalid(w, inputs, { ...row, artifact: 1 }, "desk_inputs_one_check");
  await invalid(w, inputs, { ...row, entry: null, artifact: 1 }, "desk_inputs_artifact_fkey", "23503");
  for (const number of [0, 21]) await invalid(w, inputs, { ...row, number }, "desk_inputs_number_check");
  for (const entry of [4, 5]) await invalid(w, inputs, { ...row, entry }, "desk_inputs_older_check");
  await invalid(w, inputs, { ...row, entry: 2 }, "desk_inputs_entry_fkey", "23503");
  await invalid(w, inputs, { ...row, spec: 6 }, "desk_inputs_spec_fkey", "23503");
  await accepted(w, inputs, row);
  await invalid(w, inputs, { ...row, number: 2 }, "desk_inputs_once_key", "23505");
  await invalid(w, inputs, { ...row, entry: 3 }, await primary(w, inputs), "23505");
  await accepted(w, inputs, { ...row, number: 20, entry: 3, place: "Son" });
}

async function readRows(w: Stage) {
  const a = await desk(w);
  const b = await desk(w);
  await accepted(w, entries, a.entry(1));
  await accepted(w, entries, b.entry(2));
  const page = { job_id: a.job, part_id: a.part, run_id: a.run, what: "headlines", desk_at: 1,
    entries: 0, characters: 0, entry: null, section: "all", budget: null, left_out: null, read_at: at, slice_key: null, event_at: null };
  const slice = { ...page, what: "slice", section: null, budget: 20000, left_out: 0 };
  const open = { ...page, what: "entry", section: null, entry: 1, entries: 1, characters: 87 };
  await required(w, reads, page, ["job_id", "part_id", "run_id", "what", "desk_at", "entries", "characters", "read_at"]);
  const review = { slice_key: w.id(), event_at: 0 };
  for (const bad of [{ ...page, ...review }, { ...open, ...review }, { ...slice, event_at: 0 },
    { ...slice, slice_key: review.slice_key }, { ...slice, ...review, event_at: -1 }]) {
    await invalid(w, reads, bad, "desk_reads_review_check");
  }
  await accepted(w, reads, { ...slice, ...review });
  await invalid(w, reads, { ...slice, ...review, event_at: 1 }, "desk_reads_slice_key_key", "23505");
  const saved = await accepted(w, reads, page);
  const [sql, values] = insert(reads, { id: saved.id, ...page });
  const override = sql.replace(" values ", " overriding system value values ");
  await refused(w, w.owner, [override, values], { code: "23505", constraint: await primary(w, reads) });
  await refused(w, w.owner, [override, [null, ...values.slice(1)]], { code: "23502", column: "id", table: reads });
  for (const what of ["", "ENTRY", "other"]) {
    await isolated(w, reads, ["shape"], insert(reads, { ...page, what }), "desk_reads_what_check");
  }
  for (const changes of [{ part_id: a.other }, { run_id: b.run, part_id: b.part }, { run_id: w.missing }]) {
    await invalid(w, reads, { ...page, ...changes }, "desk_reads_run_fkey", "23503");
  }
  await invalid(w, reads, { ...open, entry: 2, desk_at: 2 }, "desk_reads_entry_fkey", "23503");
  for (const read_at of ["infinity", "-infinity"]) {
    await refused(w, w.owner, insert(reads, { ...page, read_at }), { code: "23514", table: reads });
  }
  for (const row of [page, slice, open]) {
    await accepted(w, reads, row);
    for (const field of ["entry", "section", "budget", "left_out"] as const) {
      const extra = { entry: 1, section: "all", budget: 20000, left_out: 0 };
      await invalid(w, reads, { ...row, [field]: row[field] === null ? extra[field] : null }, "desk_reads_shape_check");
    }
    for (const column of ["entries", "characters"]) {
      await invalid(w, reads, { ...row, [column]: -1 }, "desk_reads_shape_check");
    }
  }
  for (const changes of [{ section: "" }, { section: "unknown" }, { desk_at: -1 }, { budget: 20000, left_out: 0 }]) {
    await invalid(w, reads, { ...page, ...changes }, "desk_reads_shape_check");
  }
  for (const changes of [{ budget: -1 }, { left_out: -1 }, { desk_at: -1 }]) {
    await invalid(w, reads, { ...slice, ...changes }, "desk_reads_shape_check");
  }
  await invalid(w, reads, { ...open, desk_at: 0 }, "desk_reads_shape_check");
  await isolated(w, reads, ["entry_fkey"], insert(reads, { ...open, entry: -1 }), "desk_reads_shape_check");
  for (const section of [...sections, "all"]) {
    await accepted(w, reads, { ...page, section, desk_at: 0 });
  }
}

async function kept(w: Stage) {
  const a = await desk(w);
  await accepted(w, entries, a.entry(1));
  await accepted(w, entries, a.entry(2, { kind: "spec", part_id: a.part }));
  await accepted(w, inputs, { job_id: a.job, spec: 2, number: 1, entry: 1, artifact: null, place: null, why: "Read" });
  await accepted(w, reads, { job_id: a.job, part_id: a.part, run_id: a.run, what: "slice", desk_at: 2,
    entries: 1, characters: 80, entry: null, section: null, budget: 20000, left_out: 0, read_at: at,
    slice_key: w.id(), event_at: 0 });
  for (const table of tables) {
    const guard = (sql: string, args: unknown[], action: string) => refused(w, w.owner, [sql, args],
      { code: "23001", prefix: `os.fn_keep: os.${table} keeps what is written: ${action}` });
    for (const id of [a.job, w.missing]) {
      await guard(`delete from os.${table} where job_id=$1`, [id], "DELETE");
      await guard(`update os.${table} set job_id=job_id where job_id=$1`, [id], "UPDATE");
    }
    await guard(truncateStartingAt(table), [], "TRUNCATE");
  }
}

function characters(first: number, last: number) {
  return Array.from({ length: last - first + 1 }, (_, i) => String.fromCodePoint(first + i));
}
const anywhere = [...characters(1, 31), ...characters(127, 159), "\u2028", "\u2029"];
const edges = [" ", "\u00a0", "\u1680", ...characters(0x2000, 0x200a), "\u202f", "\u205f", "\u3000",
  "\u00ad", "\u061c", "\u180e", ...characters(0x200b, 0x200f), ...characters(0x202a, 0x202e),
  ...characters(0x2060, 0x206f), "\ufeff"];

function words(test: Step) {
  for (const column of ["headline", "place", "why", "body"]) {
    test(`R ${column} — Unicode edges, controls, joined emoji and visibility`, 180000, () => stage(async w => {
      const d = await desk(w);
      const input = column === "place" || column === "why";
      const table = input ? inputs : entries;
      const rule = input ? "desk_inputs_words_check" : "desk_entries_" + column + "_check";
      const limit = column === "why" ? 300 : 200;
      const spec = 10;
      if (input) {
        for (let n = 1; n <= 6; n++) await accepted(w, entries, d.entry(n));
        await accepted(w, entries, d.entry(spec, { kind: "spec", part_id: d.part }));
      }
      const row = (value: string, number = 1) => input
        ? { job_id: d.job, spec, number, entry: number, artifact: null, place: "Bölüm", why: "Önemli", [column]: value }
        : d.entry(number, { [column]: value });
      const bad = async (value: string) => {
        try {
          await invalid(w, table, row(value), rule);
        } catch (error) {
          throw Error(column + " code points: " + [...value].map(c => c.codePointAt(0)).join(","), { cause: error });
        }
      };
      for (const value of ["", " ", "\u200d", "\u2060", "\u200d\u2060"]) await bad(value);
      if (column === "body") {
        for (const c of [...anywhere, ...edges]) await bad(c);
        await bad([...anywhere, ...edges].join(""));
        await accepted(w, table, row([...anywhere, ...edges].join("") + "İ\n", 1));
      } else {
        for (const c of [...anywhere, ...edges]) {
          await bad(c + "İ");
          await bad("İ" + c);
        }
        for (const c of anywhere) await bad("İ" + c + "ş");
        await bad("ı".repeat(limit + 1));
        await accepted(w, table, row("ı".repeat(limit), 1));
        await accepted(w, table, row("İ" + edges.join("") + "ş", 2));
      }
      await accepted(w, table, row("Ö", 3));
      await accepted(w, table, row("👨‍👩‍👧‍👦", 4));
      await accepted(w, table, row("Ğüşİ", 5));
    }));
  }
}

export function rows(test: Step) {
  words(test);
  catalogue(test);
  byKind(test);
  test("R Entry identity, finite time, actor, job, part and run scope", 30000, () => stage(scope));
  test("R A replacement line never branches, loops, changes desk, kind or part, or continues after closing",
    30000, () => stage(lines));
  test("R Input ordinals, older entries, uniqueness and same-desk references", 30000, () => stage(inputRows));
  test("R Read shapes, section vocabulary, optional pairs, counts, time and references", 30000, () => stage(readRows));
  test("R Owner update, delete and truncate of the three desk tables and the four memory tables meet the first named keeper", 30000, () => stage(kept));
}
