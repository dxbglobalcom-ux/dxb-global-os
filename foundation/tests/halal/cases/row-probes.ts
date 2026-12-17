import { expect } from "vitest";
import { check, put, type Row, type Scene, type Step } from "../../birth/fixtures/scene.ts";
import { primary } from "../../birth/fixtures/table-probes.ts";
import { insert, job, one, ready, take } from "../../runs/fixtures/stage.ts";
import { denied, tables } from "../fixtures/columns.ts";

const now = "2024-01-01T00:00:00Z";
const blank = "\u00ad\u061c\u180e\u202f\ufeff\u200b\t\n";
const tag = "q\u{e0001}z";
const lines = ["", " ziv", "ziv ", "q\tz", "q\u0085z", "q\u2028z", tag, "\u200bz", "z\ufeff"];
function probe(w: Scene, table: string, row: Row) {
  return async (constraint: string, change: Row = {}) => {
    const name = constraint.startsWith("_") ? table + constraint : constraint;
    const code = name.endsWith("_check") ? "23514" : name.endsWith("_fkey") ? "23503" : "23505";
    return denied(w, insert(table, { ...row, ...change }), code, name);
  };
}

async function empty(w: Scene, table: string, row: Row, fields: string) {
  for (const column of fields.split(" ")) {
    const err = await denied(w, insert(table, { ...row, [column]: null }), "23502");
    expect(err.column).toBe(column);
  }
}

// OVERRIDING isolates the column's nullability and uniqueness from
// GENERATED ALWAYS, which would otherwise refuse either value first.
async function identity(w: Scene, table: "rulings" | "screenings", fresh: Row, existing: string) {
  const withNumber = (number: string | null) => insert(table, { ...fresh, number });
  const override = (number: string | null) => {
    const [sql, args] = withNumber(number);
    return [sql.replace(" values ", " overriding system value values "), args] as const;
  };
  const { number } = await one(w.reader, "select number from os." + table + " where id=$1", [existing]);
  await denied(w, withNumber(number), "428C9");
  expect((await denied(w, override(null), "23502")).column).toBe("number");
  await denied(w, override(number), "23505", table + "_number_key");
}

const version = (w: Scene) => ({ id: w.id(), key: w.id(), base: 0, version: 1, withdraws: false, covers: "Ziv",
  reach: "all", written_by: w.ceo, written_at: now });

async function subject(w: Scene) {
  const rule = version(w);
  await w.owner.query("begin");
  try {
    await put(w, "rulings", rule);
    await put(w, "ruling_terms", { ruling_id: rule.id, number: 1, phrase: "quennit", match: "word", effect: "ask" });
    await w.owner.query("commit");
  } finally { await w.owner.query("rollback"); }
  const { number } = await one(w.reader, "select number from os.rulings where id=$1", [rule.id]);
  const common = { ruling_at: number, company_id: w.company, client_id: w.client, screened_by: w.worker, screened_at: now };
  const brief = { ...common, id: w.id(), what: "brief", answer: "asked", came_through: "client", source_id: w.source,
    source_key: w.id(), digest: "b".repeat(64) };
  const work = await ready(w);
  const part = { ...common, id: w.id(), what: "part", answer: "asked", about: "Ziv", job_id: work.job,
    part_id: work.part, run_id: await take(w, work.part) };
  return { rule, brief, part };
}

export function probes(test: Step) {
  check(test, "T Versions, predecessor, signature, identity and the terms of a single transaction", async w => {
    const rule = version(w);
    const bad = probe(w, "rulings", rule);
    await empty(w, "rulings", rule, "id key base version withdraws written_by written_at signed_in");
    for (const key of ["", "A", "z_v", "z--v", "z-", "-z", "z".repeat(65)]) await bad("_key_check", { key });
    for (const covers of [null, "", blank, tag, "z".repeat(2001)]) await bad("_covers_check", { covers });
    for (const reach of [null, "", "ziv"]) await bad("_reach_check", { reach });
    await bad("_actor_fkey", { written_by: w.missing });
    for (const written_at of ["infinity", "-infinity"]) await bad("_time_check", { written_at });
    await bad("_version_check", { base: -1, version: 0 });
    await bad("_version_check", { version: 2 });
    await bad("_version_check", { base: 2147483646, version: 1 });
    await bad("_withdraws_check", { withdraws: true, covers: null, reach: null });
    await denied(w, insert("rulings", { ...rule, signed_in: "1" }), "23001");
    await w.owner.query("begin");
    try {
      await put(w, "rulings", { ...rule, covers: "🌐".repeat(2000) });
      expect(await one(w.owner, "select before,signed_in=pg_current_xact_id() as signed from os.rulings where id=$1",
        [rule.id])).toEqual({ before: null, signed: true });
      const term = { ruling_id: rule.id, phrase: "東".repeat(100), number: 1, match: "word", effect: "ask" };
      const reject = probe(w, "ruling_terms", term);
      async function trial(act: () => Promise<unknown>) {
        await w.owner.query("savepoint trial");
        try { await act(); }
        finally { await w.owner.query("rollback to trial"); }
      }
      for (const column of Object.keys(term)) await trial(() => empty(w, "ruling_terms", term, column));
      for (const number of [0, 1001]) await trial(() => reject("_number_check", { number }));
      for (const phrase of [...lines, "q".repeat(101)]) await trial(() => reject("_phrase_check", { phrase }));
      await trial(() => reject("_match_check", { match: "ziv" }));
      await trial(() => reject("_effect_check", { effect: "ziv" }));
      await trial(() => reject("_ruling_fkey", { ruling_id: w.missing }));
      await put(w, "ruling_terms", term);
      const pk = await primary(w, "ruling_terms");
      await trial(() => reject(pk, { phrase: "quennit" }));
      await trial(() => reject("_phrase_key", { number: 2, effect: "refuse" }));
      await put(w, "ruling_terms", { ...term, number: 1000, match: "start", effect: "refuse" });
      await put(w, "ruling_terms", { ...term, number: 3, match: "anywhere", effect: "clear" });
      await w.owner.query("commit");
    } finally { await w.owner.query("rollback"); }
    await bad(await primary(w, "rulings"), { key: w.id() });
    await bad("_version_key", { id: w.id() });
    await bad("_before_fkey", { id: w.id(), base: 2, version: 3 });
    const second = { id: w.id(), base: 1, version: 2, withdraws: true, reach: null, covers: null };
    await bad("_covers_check", { ...second, covers: "Ziv" });
    await bad("_reach_check", { ...second, reach: "own" });
    await put(w, "rulings", { ...rule, ...second });
    expect(await one(w.reader, "select before from os.rulings where id=$1", [second.id])).toEqual({ before: 1 });
    await identity(w, "rulings", version(w), rule.id);
  });

  check(test, "T Brief and part fields, source, digest, scope, follow-up, one brief and one report", async w => {
    const { brief, part } = await subject(w);
    const bad = probe(w, "screenings", brief);
    const report = probe(w, "screenings", part);
    await empty(w, "screenings", brief, "id what answer company_id ruling_at screened_by screened_at");
    await bad("_actor_fkey", { screened_by: w.missing });
    await bad("_company_fkey", { company_id: w.missing, client_id: null, came_through: "ceo", source_id: null });
    for (const client_id of [w.foreign, w.missing]) await bad("_client_fkey", { client_id });
    await bad("_ruling_at_fkey", { ruling_at: "-1" });
    await bad("_source_fkey", { source_id: w.missing });
    await bad("_shape_check", { client_id: null });
    await bad("_answer_check", { answer: "torva" });
    // For unknown kinds the independent shape test may also fail.
    const { expression } = await one(w.reader, `select pg_get_expr(conbin,conrelid) expression from pg_constraint
      where conrelid='os.screenings'::regclass and conname='screenings_what_check'`);
    expect(await one(w.reader, "select (" + expression + ") ok from (select 'zor'::text what) t")).toEqual({ ok: false });
    await denied(w, insert("screenings", { ...brief, what: "zor" }), "23514");
    for (const screened_at of ["infinity", "-infinity"]) await bad("_time_check", { screened_at });
    for (const source_key of [null, "", "q\tz", "q\u007fz", "🌐".repeat(250) + "a"]) await bad("_shape_check", { source_key });
    for (const digest of [null, "", "A".repeat(64), "a".repeat(63), "g".repeat(64), brief.digest + "a"]) {
      await bad("_shape_check", { digest });
    }
    for (const came_through of [null, "ziv", "ceo", "clock", "owner", "revenue"]) await bad("_shape_check", { came_through });
    await bad("_shape_check", { came_through: "ziv", source_id: null });
    for (const change of [{ source_id: null }, { part_id: part.part_id }, { run_id: part.run_id },
      { job_id: part.job_id }, { answer: "refused", job_id: part.job_id }, { answer: "passed" },
      { answer: "allowed", job_id: part.job_id }, { follows: w.id() }, { about: "Ziv" }]) {
      await bad("_shape_check", change);
    }
    for (const change of [{ job_id: null }, { run_id: null }, { part_id: null }, { answer: "refused", about: null },
      { answer: "passed" }, { follows: w.id() }, { answer: "allowed", follows: w.id(), about: null },
      { came_through: "ceo" }, { source_id: w.source }, { source_key: w.id() }, { digest: brief.digest }]) {
      await report("_shape_check", change);
    }
    for (const about of [null, ...lines, "z".repeat(301)]) await report("_shape_check", { about });
    await report("_run_fkey", { run_id: w.missing });
    await report("_run_fkey", { part_id: w.missing });
    await report("_run_fkey", { job_id: await job(w) });
    const passed = { answer: "passed", job_id: part.job_id, came_through: "ceo", source_id: null };
    await bad("_job_own_fkey", { ...passed, client_id: null });
    await bad("_job_client_fkey", { ...passed, client_id: w.neighbour });
    await bad("_job_fkey", { ...passed, job_id: await job(w, { client_id: null }), client_id: null,
      company_id: w.otherCompany });
    await put(w, "screenings", { ...brief, source_key: "🌐".repeat(250) });
    await identity(w, "screenings", { ...brief, id: w.id(), source_key: w.id() }, brief.id);
    // Keep both supporting uniques distinct while repeating just the id.
    await bad(await primary(w, "screenings"), { answer: "refused" });
    await put(w, "screenings", { ...part, about: "🌐".repeat(300) });
    await report("_run_key", { id: w.id() });
    const yes = { ...passed, id: w.id(), answer: "allowed", follows: brief.id };
    await bad("_follows_fkey", { ...yes, follows: w.missing });
    await put(w, "screenings", { ...brief, ...yes });
    expect(await one(w.reader, "select asked,own from os.screenings where id=$1", [yes.id]))
      .toEqual({ asked: "asked", own: false });
    await bad("_one_brief_idx", { ...passed, id: w.id() });
    await bad("_follows_fkey", { ...yes, id: w.id(), follows: yes.id, job_id: await job(w) });
    const own = { ...brief, ...passed, id: w.id(), client_id: null, job_id: await job(w, { client_id: null }) };
    await put(w, "screenings", own);
    expect(await one(w.reader, "select asked,own from os.screenings where id=$1", [own.id]))
      .toEqual({ asked: null, own: true });
  });

  check(test, "T Links hold kind, answer and term together, and only a question takes an answer", async w => {
    const { brief, part, rule } = await subject(w);
    await put(w, "screenings", brief);
    await put(w, "screenings", part);
    const link = { screening_id: brief.id, ruling_id: rule.id, what: "brief", answer: "asked", term: 1 };
    const bad = probe(w, "screening_rulings", link);
    await empty(w, "screening_rulings", link, "screening_id ruling_id what answer");
    await bad("_screening_fkey", { screening_id: part.id });
    await bad("_screening_fkey", { answer: "refused" });
    await bad("_term_fkey", { term: 2 });
    await bad("_term_check", { term: null });
    await put(w, "screening_rulings", link);
    await bad(await primary(w, "screening_rulings"));
    const worker = { ...link, screening_id: part.id, what: "part", term: null };
    await bad("_ruling_fkey", { ...worker, ruling_id: w.missing });
    await bad("_term_check", { ...worker, term: 1 });
    await put(w, "screening_rulings", worker);
    const row = { screening_id: brief.id, asked: "asked", allowed: false, words: "Ziv", decided_by: w.ceo, decided_at: now };
    await empty(w, "screening_answers", row, "screening_id asked allowed decided_by decided_at");
    const answer = probe(w, "screening_answers", row);
    await answer("_actor_fkey", { decided_by: w.missing });
    for (const decided_at of ["-infinity", "infinity"]) await answer("_time_check", { decided_at });
    for (const allowed of [true, false]) for (const words of ["", blank, tag, "z".repeat(1001)]) {
      await answer("_words_check", { words, allowed });
    }
    await answer("_words_check", { words: null });
    const refusal = { ...brief, id: w.id(), answer: "refused" };
    await put(w, "screenings", refusal);
    await answer("_asked_check", { screening_id: refusal.id, asked: "refused" });
    for (const screening_id of [refusal.id, w.missing]) await answer("_screening_fkey", { screening_id });
    await put(w, "screening_answers", { ...row, words: "🌐".repeat(1000) });
    await answer(await primary(w, "screening_answers"), { allowed: true });
    await put(w, "screening_answers", { ...row, screening_id: part.id, allowed: true, words: null });
  });

  check(test, "T A desk answer has a body, no run, one first line and a headlines section", async w => {
    const { part } = await subject(w);
    const row = { job_id: part.job_id, number: 1, request_id: w.id(), actor_id: w.ceo,
      written_at: now, closes: false, kind: "answer", headline: "Ziv", body: "Torva" };
    const bad = probe(w, "desk_entries", row);
    const run = { run_id: part.run_id, from_part_id: part.part_id };
    await bad("_kind_check", { ...run, kind: "zor" });
    for (const change of [run, { run_id: part.run_id }, { from_part_id: part.part_id }]) await bad("_run_check", change);
    for (const body of [null, blank]) await bad("_body_check", { body });
    await put(w, "desk_entries", row);
    const other = { number: 2, request_id: w.id() };
    await bad("_one_answer_idx", other);
    await put(w, "desk_entries", { ...row, ...other, replaces: 1 });
    const read = { job_id: part.job_id, part_id: part.part_id, run_id: part.run_id, what: "headlines",
      section: "answer", desk_at: 2, entries: 1, characters: 5, read_at: now };
    await probe(w, "desk_reads", read)("_shape_check", { section: "zor" });
    await put(w, "desk_reads", read);
  });

  check(test, "T Even the owner cannot update, delete or truncate any of the five tables", async w => {
    for (const t of tables) for (const sql of ["update os." + t + " set " +
      (t === "rulings" || t === "screenings" ? "id=id" : t === "ruling_terms" ? "phrase=phrase" : "screening_id=screening_id"),
      "delete from os." + t, "truncate os." + t + " cascade"]) {
      const err = await denied(w, [sql, []], "23001");
      expect(err.message).toContain("os.fn_keep: os." + t + " ");
    }
  });
}
