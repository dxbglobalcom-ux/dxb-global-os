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
  reach: "all", refuses: true, written_by: w.ceo, written_at: now });

// Only the table constraints are on trial here. The owner writes the
// candidate report by hand, but its run is always an actual claim.
async function candidate(w: Scene, ruling_at: string) {
  const work = await ready(w, undefined, { kind: "check", origin: "class", rule: "halal.screen" });
  return { id: w.id(), subject: "order", answer: "asked", about: "Ziv", ruling_at, job_id: work.job, part_id: work.part,
    run_id: await take(w, work.part), screened_by: w.worker, screened_at: now };
}

async function subject(w: Scene) {
  const rule = version(w);
  await w.owner.query("begin");
  try {
    await put(w, "rulings", rule);
    await put(w, "ruling_terms", { ruling_id: rule.id, number: 1, phrase: "quennit", match: "word" });
    await w.owner.query("commit");
  } finally { await w.owner.query("rollback"); }
  const { number } = await one(w.reader, "select number from os.rulings where id=$1", [rule.id]);
  return { rule, part: await candidate(w, number) };
}

export function probes(test: Step) {
  check(test, "T Versions, predecessor, signature, identity and the terms of a single transaction", async w => {
    const rule = version(w);
    const bad = probe(w, "rulings", rule);
    await empty(w, "rulings", rule, "id key base version withdraws written_by written_at signed_in");
    for (const key of ["", "A", "z_v", "z--v", "z-", "-z", "z".repeat(65)]) await bad("_key_check", { key });
    for (const covers of [null, "", blank, tag, "z".repeat(2001)]) await bad("_covers_check", { covers });
    for (const reach of [null, "", "ziv"]) await bad("_reach_check", { reach });
    await bad("_refuses_check", { refuses: null });
    await bad("_actor_fkey", { written_by: w.missing });
    for (const written_at of ["infinity", "-infinity"]) await bad("_time_check", { written_at });
    await bad("_version_check", { base: -1, version: 0 });
    await bad("_version_check", { version: 2 });
    await bad("_version_check", { base: 2147483646, version: 1 });
    await bad("_withdraws_check", { withdraws: true, refuses: null, covers: null, reach: null });
    await denied(w, insert("rulings", { ...rule, signed_in: "1" }), "23001");
    await w.owner.query("begin");
    try {
      await put(w, "rulings", { ...rule, covers: "🌐".repeat(2000) });
      expect(await one(w.owner, "select before,signed_in=pg_current_xact_id() as signed from os.rulings where id=$1",
        [rule.id])).toEqual({ before: null, signed: true });
      const term = { ruling_id: rule.id, phrase: "東".repeat(100), number: 1, match: "word" };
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
      await trial(() => reject("_ruling_fkey", { ruling_id: w.missing }));
      await put(w, "ruling_terms", term);
      const pk = await primary(w, "ruling_terms");
      await trial(() => reject(pk, { phrase: "quennit" }));
      await trial(() => reject("_phrase_key", { number: 2 }));
      await put(w, "ruling_terms", { ...term, number: 1000, match: "start" });
      await put(w, "ruling_terms", { ...term, number: 3, match: "anywhere" });
      await w.owner.query("commit");
    } finally { await w.owner.query("rollback"); }
    await bad(await primary(w, "rulings"), { key: w.id() });
    await bad("_version_key", { id: w.id() });
    await bad("_before_fkey", { id: w.id(), base: 2, version: 3 });
    const second = { id: w.id(), base: 1, version: 2, withdraws: true, refuses: null, reach: null, covers: null };
    await bad("_covers_check", { ...second, covers: "Ziv" });
    await bad("_reach_check", { ...second, reach: "own" });
    for (const refuses of [false, true]) await bad("_refuses_check", { ...second, refuses });
    await put(w, "rulings", { ...rule, ...second });
    expect(await one(w.reader, "select before from os.rulings where id=$1", [second.id])).toEqual({ before: 1 });
    await identity(w, "rulings", version(w), rule.id);
  });

  check(test, "T Each deal turn is positive, present exactly on a deal and unique on that deal", async w => {
    const row = async (client_id: string | null) => ({
      job_id: await job(w, { client_id }), company_id: w.company, client_id, job_type_id: w.type,
      came_through: "ceo", giver_id: w.giver, source_key: w.id(), said_at: now, born_at: now,
      deal_id: client_id ? w.deal : null,
    });
    const first = await row(w.client);
    const own = await row(null);
    const { expression } = await one(w.reader, `select pg_get_expr(conbin,conrelid) expression from pg_constraint
      where conrelid='os.job_births'::regclass and conname='job_births_turn_check' and convalidated`);
    expect(await one(w.reader, `select count(*)::int n from (values(null::uuid),(gen_random_uuid())) d(deal_id)
      cross join (values(null::integer),(-1),(0),(1),(2)) t(turn) where (${expression}) is unknown`)).toEqual({ n: 0 });
    for (const turn of [null, 0, -1]) await probe(w, "job_births", first)("_turn_check", { turn });
    await probe(w, "job_births", own)("_turn_check", { turn: 1 });
    await put(w, "job_births", { ...own, turn: null });
    await put(w, "job_births", { ...await row(null), turn: null });
    await put(w, "job_births", { ...first, turn: 1 });
    const next = await row(w.client);
    await probe(w, "job_births", next)("_deal_key", { turn: 1 });
    await put(w, "job_births", { ...next, turn: 2 });
  });

  check(test, "T One report per run, its answer, line, quotation, reading and actor", async w => {
    const { part } = await subject(w);
    const bad = probe(w, "screenings", part);
    await empty(w, "screenings", part, "id answer ruling_at job_id part_id run_id screened_by screened_at subject");
    for (const patch of [{ subject: "bad" }, { artifact: 1 }, { manifest_hash: "ab".repeat(32) },
      { subject: "delivery" }, { subject: "delivery", artifact: 1 }, { subject: "delivery", manifest_hash: "ab".repeat(32) }]) {
      await bad("_subject_check", patch);
    }
    await bad("_actor_fkey", { screened_by: w.missing });
    await bad("_ruling_at_fkey", { ruling_at: "-1" });
    for (const answer of ["torva", "allowed"]) await bad("_answer_check", { answer });
    for (const screened_at of ["infinity", "-infinity"]) await bad("_time_check", { screened_at });
    for (const answer of ["asked", "refused", "passed"]) {
      const quote = answer === "refused" ? "Quennit" : null;
      if (answer !== "passed") await bad("_about_check", { answer, quote, about: null });
      for (const about of [...lines, "z".repeat(301)]) await bad("_about_check", { answer, quote, about });
    }
    for (const answer of ["asked", "refused"]) {
      for (const quote of ["", blank, tag, "z".repeat(1001)]) await bad("_quote_check", { answer, quote });
    }
    await bad("_quote_check", { answer: "passed", quote: "Quennit" });
    await bad("_quote_check", { answer: "refused", quote: null });
    await bad("_run_fkey", { run_id: w.missing });
    await bad("_run_fkey", { part_id: w.missing });
    await bad("_run_fkey", { job_id: await job(w) });
    await put(w, "screenings", { ...part, about: "東".repeat(300), quote: "東".repeat(1000) });
    await bad("_run_key", { id: w.id() });
    const other = await candidate(w, part.ruling_at);
    await identity(w, "screenings", other, part.id);
    // A different answer keeps the supporting unique distinct.
    await probe(w, "screenings", other)(await primary(w, "screenings"), { id: part.id, answer: "passed" });
    await put(w, "screenings", { ...other, answer: "passed", about: null });
  });

  check(test, "T Every link is named or marked, one name at most, none on a pass and a marked name on refusal", async w => {
    const { part, rule } = await subject(w);
    const second = await subject(w);
    const third = await subject(w);
    await put(w, "screenings", part);
    await put(w, "screenings", { ...second.part, answer: "passed" });
    await put(w, "screenings", { ...third.part, answer: "refused", quote: "Quennit" });
    const link = { screening_id: part.id, ruling_id: rule.id, answer: "asked", named: false, term: 1 };
    const bad = probe(w, "screening_rulings", link);
    await empty(w, "screening_rulings", link, "screening_id ruling_id answer named");
    await bad("_screening_fkey", { screening_id: w.missing });
    await bad("_screening_fkey", { answer: "refused" });
    await bad("_term_fkey", { term: 2 });
    await bad("_ruling_fkey", { ruling_id: w.missing, named: true, term: null });
    const passed = { ...link, screening_id: second.part.id, answer: "passed" };
    const refused = { ...link, screening_id: third.part.id, answer: "refused" };
    for (const row of [link, passed, refused]) await bad("_shape_check", { ...row, term: null });
    await bad("_shape_check", { ...passed, named: true });
    await bad("_shape_check", { ...refused, named: true, term: null });
    await put(w, "screening_rulings", link);
    await bad(await primary(w, "screening_rulings"));
    await put(w, "screening_rulings", { ...link, ruling_id: second.rule.id });
    await put(w, "screening_rulings", { ...link, ruling_id: third.rule.id, named: true, term: null });
    const unmarked = { ...version(w), refuses: false };
    await put(w, "rulings", unmarked);
    await bad("_named_idx", { ruling_id: unmarked.id, named: true, term: null });
    await put(w, "screening_rulings", passed);
    await put(w, "screening_rulings", { ...refused, named: true });
    await bad("_named_idx", { ...refused, ruling_id: second.rule.id, named: true });
    await put(w, "screening_rulings", { ...refused, ruling_id: second.rule.id });
  });

  check(test, "T Only a question takes an answer, once, with his words for a no", async w => {
    const { part } = await subject(w);
    const other = await candidate(w, part.ruling_at);
    const refusal = { ...await candidate(w, part.ruling_at), answer: "refused", quote: "Quennit" };
    const pass = { ...await candidate(w, part.ruling_at), answer: "passed" };
    for (const row of [part, other, refusal, pass]) await put(w, "screenings", row);
    const row = { screening_id: part.id, asked: "asked", allowed: false, words: "Ziv", decided_by: w.ceo, decided_at: now };
    await empty(w, "screening_answers", row, "screening_id asked allowed decided_by decided_at");
    const answer = probe(w, "screening_answers", row);
    await answer("_actor_fkey", { decided_by: w.missing });
    for (const decided_at of ["-infinity", "infinity"]) await answer("_time_check", { decided_at });
    for (const allowed of [true, false]) for (const words of ["", blank, tag, "z".repeat(1001)]) {
      await answer("_words_check", { words, allowed });
    }
    await answer("_words_check", { words: null });
    await answer("_asked_check", { screening_id: refusal.id, asked: "refused" });
    for (const screening_id of [refusal.id, pass.id, w.missing]) await answer("_screening_fkey", { screening_id });
    await put(w, "screening_answers", { ...row, words: "🌐".repeat(1000) });
    await answer(await primary(w, "screening_answers"), { allowed: true });
    await put(w, "screening_answers", { ...row, screening_id: other.id, allowed: true, words: null });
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
