import { expect } from "vitest";
import { authority, channel, check, client, deal, put, use, type Row, type Scene, type Step } from "../../birth/fixtures/scene.ts";
import { screening } from "../../birth/fixtures/screened.ts";
import { clearRun, master } from "../../halal/fixtures/answers.ts";
import { insert, one, ready, scalar, take } from "../../runs/fixtures/stage.ts";
import { birth, denied, tables } from "../fixtures/tables.ts";
import { keyNames } from "./tables-catalogue.ts";

const at = "2024-01-01T00:00:00Z";
const blank = "\u00ad\u061c\u180e\u202f\ufeff\u200b\t\n";
const tag = "q\u{e0001}z";
const lines = ["", " ziv", "ziv ", "q\tz", "q\u0085z", "q\u2028z", tag, "\u200bz", "z\ufeff", "z".repeat(201)];
const files = "artifact 1\ne3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 0 a\n";
const hash = "28a2ff663c121c7cec70d9e0f4174782938ffb2ff27411c5205570b6e1d33cf6";
const other = { files: "artifact 1\ne3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 0 b\n",
  hash: "bbb94caea83bfa07363a965d0fb8dd37d5e92fe6005d9e51bf713be0e62f19b7" };
const artifact = (w: Scene, job_id: string, part_id: string, run_id: string) => ({
  job_id, number: 1, name: "torva", base: 0, version: 1, about: "Ziv", files, hash, part_id, run_id,
  made_by: w.worker, made_at: at,
});

async function probe(w: Scene, table: string, row: Row) {
  const keys = await keyNames(w, table);
  const fields = await w.reader.query(`select c.conname,array_agg(a.attname::text) as columns
    from pg_constraint c join pg_attribute a on a.attrelid=c.conrelid and a.attnum=any(c.conkey)
    where c.conrelid=$1::regclass and c.contype='c' group by c.conname`, ["os." + table]);
  return async (kind: string, patch: Row = {}) => {
    const next = { ...row, ...patch };
    const q = insert(table, next);
    const number = table !== "artifacts" && "number" in patch && ["asks","artifact_checks","verdicts"].includes(table);
    const statement = number ? [q[0].replace(" values ", " overriding system value values "), q[1]] as const : q;
    if (kind === "null") {
      const error = await denied(w, statement, "23502");
      expect(error.column).toBe(Object.keys(patch)[0]);
    } else if (kind === "check" || kind.endsWith("_check")) {
      const error = await denied(w, statement, "23514");
      expect(error.table).toBe(table);
      if (kind === "check") {
        const possible = fields.rows.filter(f => Object.keys(patch).some(k => f.columns.includes(k)));
        expect(possible.map(f => f.conname), error.message).toContain(error.constraint);
      } else expect(error.constraint).toBe(kind);
    } else {
      expect(keys.has(kind), table + " " + kind).toBe(true);
      const error = await denied(w, statement, kind.startsWith("(") ? "23503" : "23505");
      expect(error.constraint).toBe(keys.get(kind));
    }
  };
}

type Probe = Awaited<ReturnType<typeof probe>>;
async function empty(bad: Probe, columns: string) {
  for (const column of columns.split(" ")) await bad("null", { [column]: null });
}
async function extremes(bad: Probe, time: string) {
  for (const x of ["-infinity", "infinity"]) await bad("check", { [time]: x });
}
async function texts(bad: Probe, n: number, patch: Row = {}) {
  for (const words of ["", blank, tag, "z".repeat(n + 1)]) await bad("check", { ...patch, words });
}

// No owner-created runs. The table probes change one field on an
// otherwise admissible row, bypassing only the door under test.
async function work(w: Scene) {
  const job = await birth(w);
  const first = await screening(w, job);
  const run = await take(w, first);
  await clearRun(w, run);
  expect(await scalar(w.engine, "run_end", run, "done")).toBe("done");
  const owner = await master(w, job);
  const row = artifact(w, job, owner.part, owner.run);
  expect(await scalar(w.engine, "run_end", owner.run, "done")).toBe("done");
  const prior = { part_id: first, run_id: run };
  return { job, row, prior };
}

async function submitted(w: Scene) {
  const r = await work(w);
  await put(w, "artifacts", r.row);
  await put(w, "artifacts", { ...r.row, ...other, number: 2, name: "torvi" });
  return r;
}

export function records(test: Step) {
  check(test, "T Clean birth and the version's predecessor, run, number, maker and hash", async w => {
    const { row, prior } = await work(w);
    const bad = await probe(w, "artifacts", row);
    await empty(bad, "job_id number name base version about files hash part_id run_id made_by made_at");
    for (const name of ["", "A", "z_v", "z--v", "z-", "-z", "z".repeat(65)]) await bad("check", { name });
    for (const about of lines) await bad("check", { about });
    await bad("check", { number: 0 });
    await bad("check", { base: -1 });
    await bad("check", { version: 0 });
    await bad("artifacts_hash_check", { hash: other.hash });
    for (const wrong of [hash.toUpperCase(), "g".repeat(64), hash.slice(1)]) await bad("check", { hash: wrong });
    await extremes(bad, "made_at");
    await bad("(made_by)", { made_by: w.missing });
    for (const field of ["job_id", "part_id", "run_id"]) await bad("(job_id, part_id, run_id)", { [field]: w.missing });
    await bad("(job_id, name, before)", { base: 1, version: 2 });
    await put(w, "artifacts", row);
    await bad("PRIMARY KEY (job_id, number)", { name: "other", ...other });
    await bad("UNIQUE (job_id, name, version)", { number: 2, ...prior });
    await bad("UNIQUE (run_id, name)", { number: 2, version: 2 });
    await bad("(job_id, name, before)", { number: 2, ...prior, base: 2, version: 3 });
    await bad("check", { number: 2, ...prior, base: 1, version: 0 });
    await put(w, "artifacts", { ...row, number: 2, ...prior, base: 1, version: 3, about: "東".repeat(200) });
    await put(w, "artifacts", { ...row, number: 3, name: "1".repeat(64), version: 2 });
    expect((await w.reader.query("select base,before from os.artifacts where job_id=$1 order by number",
      [row.job_id])).rows).toEqual([{ base: 0, before: null }, { base: 1, before: 1 }, { base: 0, before: null }]);
  });

  check(test, "T Check and verdict identities, versions, actors, words, levels and requests", async w => {
    const { row, prior, job } = await submitted(w);
    const measured = { job_id: job, artifact: 1, ...prior, passed: false, words: "Ziv", checked_by: w.worker, checked_at: at };
    const bad = await probe(w, "artifact_checks", measured);
    await empty(bad, "job_id artifact part_id run_id passed checked_by checked_at number");
    await denied(w, insert("artifact_checks", { ...measured, number: 1 }), "428C9");
    await bad("(job_id, artifact)", { artifact: 3 });
    await bad("(job_id, part_id, run_id)", { part_id: row.part_id });
    await bad("(job_id, part_id, run_id)", { run_id: row.run_id });
    await bad("(checked_by)", { checked_by: w.missing });
    await bad("check", { words: null });
    for (const passed of [true, false]) await texts(bad, 1000, { passed });
    await extremes(bad, "checked_at");
    const [sql, values] = insert("artifact_checks", { ...measured, words: "東".repeat(1000) });
    const { number } = await one(w.owner, sql + " returning number", values);
    await bad("PRIMARY KEY (number)", { artifact: 2, number });
    await bad("UNIQUE (run_id, artifact)");
    await put(w, "artifact_checks", { ...measured, artifact: 2, passed: true, words: null });

    const said = { request_id: w.id(), job_id: job, artifact: 1, level: null, words: "Ziv", given_by: w.ceo, given_at: at };
    const verdict = await probe(w, "verdicts", said);
    await empty(verdict, "number request_id job_id artifact words given_by given_at");
    await verdict("(job_id, artifact)", { artifact: 3 });
    await verdict("(given_by)", { given_by: w.missing });
    await verdict("check", { level: "ziv" });
    await texts(verdict, 4000);
    await extremes(verdict, "given_at");
    await put(w, "verdicts", said);
    const existing = await one(w.reader, "select number from os.verdicts where request_id=$1", [said.request_id]);
    await verdict("PRIMARY KEY (number)", { request_id: w.id(), number: existing.number });
    await verdict("UNIQUE (request_id)", { artifact: 2 });
    for (const level of ["praised", "accepted", "refused"]) {
      await put(w, "verdicts", { ...said, request_id: w.id(), words: "東".repeat(4000), level });
    }
  });

  check(test, "T A desk place has one input, a tool's version and job are paired and fixed", async w => {
    const { job, row } = await submitted(w);
    const slot = { job_id: job, spec: 5, number: 1, entry: null, artifact: 1, place: null, why: "Ziv" };
    const input = await probe(w, "desk_inputs", slot);
    await input("desk_inputs_one_check", { entry: 1 });
    await input("desk_inputs_one_check", { artifact: null });
    await input("desk_inputs_older_check", { entry: 5, artifact: null });
    await input("(job_id, artifact)", { artifact: 3 });
    await put(w, "desk_inputs", slot);
    await input("UNIQUE (job_id, spec, artifact)", { number: 2 });
    await put(w, "desk_inputs", { ...slot, number: 2, artifact: null, entry: 1 });
    const tool = { id: w.id(), tool_id: w.tool, run_id: row.run_id, started_at: at, job_id: job, artifact: 1 };
    const measure = await probe(w, "tool_calls", tool);
    await measure("check", { job_id: null });
    await measure("check", { artifact: null });
    await measure("(job_id, artifact)", { artifact: 3 });
    const another = await ready(w);
    const run = await take(w, another.part);
    await measure("(run_id, job_id)", { run_id: run });
    await put(w, "tool_calls", tool);
    for (const patch of ["artifact=2", "artifact=null, job_id=null"]) {
      const error = await denied(w, ["update os.tool_calls set " + patch + " where id=$1", [tool.id]], "23001");
      expect(error.message).toMatch(/^os.fn_fixed:/);
    }
    await put(w, "tool_calls", { ...tool, id: w.id(), job_id: null, artifact: null });
    expect(await scalar(w.engine, "run_end", run, "done")).toBe("done");
  });

  check(test, "T The owner cannot update, delete or truncate any of the seven records", async w => {
    for (const t of tables) {
      const field = t === "asks" ? "id" : t === "choices" ? "ask_id" : "job_id";
      for (const sql of ["update os." + t + " set " + field + "=" + field, "delete from os." + t, "truncate os." + t + " cascade"]) {
        const err = await denied(w, [sql, []], "23001");
        expect(err.message).toContain("os.fn_keep: os." + t + " ");
      }
    }
  });
}

export function questionRowsAt22(test: Step) {
  check(test, "T Questions, place, kind and offered version bind each choice", async w => {
    const { row, job, prior } = await submitted(w);
    const question = { job_id: job, part_id: row.part_id, run_id: row.run_id, id: w.id(), kind: "choice",
      about: "Ziv", asked_by: w.worker, asked_at: at };
    const bad = await probe(w, "asks", question);
    await empty(bad, "number id kind job_id part_id run_id about asked_by asked_at");
    await bad("(asked_by)", { asked_by: w.missing });
    await bad("(job_id, part_id, run_id)", { part_id: prior.part_id });
    for (const about of lines) await bad("check", { about });
    await extremes(bad, "asked_at");
    await bad("check", { kind: "ziv" });
    await put(w, "asks", { ...question, about: "東".repeat(200) });
    const first = await one(w.reader, "select number from os.asks where id=$1", [question.id]);
    await bad("UNIQUE (number)", { ...prior, id: w.id(), number: first.number });
    await bad("UNIQUE (run_id)", { id: w.id() });
    const elsewhere = await ready(w);
    const second = await take(w, elsewhere.part);
    await bad("PRIMARY KEY (id)", { job_id: elsewhere.job, part_id: elsewhere.part, run_id: second, kind: "approval" });
    const approval = { ...question, ...prior, id: w.id(), kind: "approval" };
    await put(w, "asks", approval);
    const option = { job_id: job, ask_id: question.id, artifact: 1, place: 1 };
    const offer = await probe(w, "ask_versions", option);
    await empty(offer, "job_id ask_id artifact place");
    for (const place of [0, 11]) await offer("check", { place });
    await offer("(job_id, artifact)", { artifact: 3 });
    await offer("(ask_id, job_id)", { ask_id: w.missing });
    await put(w, "ask_versions", option);
    await offer("PRIMARY KEY (ask_id, artifact)", { place: 2 });
    await offer("UNIQUE (ask_id, place)", { artifact: 2 });
    await put(w, "ask_versions", { ...option, ask_id: approval.id, place: 10 });
    const pick = { ask_id: question.id, kind: "choice", picked: 1, words: null, decided_by: w.ceo, decided_at: at };
    const answer = await probe(w, "choices", pick);
    await empty(answer, "ask_id kind decided_by decided_at");
    await answer("(decided_by)", { decided_by: w.missing });
    await answer("(ask_id, kind)", { ask_id: approval.id });
    await answer("check", { ask_id: approval.id, kind: "approval" });
    await answer("(ask_id, picked)", { picked: 2 });
    await extremes(answer, "decided_at");
    await answer("check", { picked: null });
    for (const picked of [null, 1]) await texts(answer, 1000, { picked });
    await put(w, "choices", pick);
    await answer("PRIMARY KEY (ask_id)", { words: "New" });
    await put(w, "ask_versions", { ...option, place: 2, artifact: 2 });
    const another = { ...question, id: w.id(), job_id: elsewhere.job, part_id: elsewhere.part, run_id: second };
    await put(w, "asks", another);
    await put(w, "choices", { ...pick, ask_id: another.id, picked: null, words: "東".repeat(1000) });
    expect(await scalar(w.engine, "run_end", second, "done")).toBe("done");
  });

  check(test, "T Every approval member binds its question, deal, authority, source and use", async w => {
    const { row, job, prior } = await submitted(w);
    const question = { job_id: job, part_id: row.part_id, run_id: row.run_id, id: w.id(), kind: "approval",
      about: "Ziv", asked_by: w.worker, asked_at: at };
    await put(w, "asks", question);
    const option = { job_id: job, ask_id: question.id, artifact: 1, place: 1 };
    await put(w, "ask_versions", option);
    const { giver_id } = await one(w.reader, "select giver_id from os.jobs where id=$1", [job]);
    const yes = { ask_id: question.id, kind: "approval", job_id: job, artifact: 1,
      company_id: w.company, client_id: w.client, deal_id: w.deal, source_id: w.source, use_id: w.use,
      channel_id: w.channel, authority_id: w.authority, contact_id: w.contact, party_id: w.party, given_by: giver_id,
      approved: true, words: null, source_key: "ziv", digest: "a".repeat(64), said_at: at, given_at: at };
    const answer = await probe(w, "approvals", yes);
    await empty(answer, "ask_id kind job_id artifact company_id client_id deal_id source_id use_id channel_id " +
      "authority_id contact_id party_id given_by approved source_key digest said_at given_at");
    await answer("(ask_id, artifact)", { artifact: 2 });
    await answer("(job_id, deal_id)", { deal_id: await deal(w) });
    await answer("(source_id, channel_id)", { source_id: w.missing });
    const ownUse = await use(w, null, { company_id: w.otherCompany, role: "staff" });
    await answer("(company_id, job_id)", { company_id: w.otherCompany, use_id: ownUse });
    await answer("(company_id, use_id)", { use_id: ownUse });
    const outside = w.id();
    await client(w, outside, w.otherCompany, w.party);
    const elsewhere = await authority(w, { relationship_id: outside });
    await answer("(use_id, channel_id)", { use_id: await use(w, null, { channel_id: await channel(w) }) });
    await answer("(authority_id, client_id)", { authority_id: elsewhere });
    await answer("(job_id, client_id)", { client_id: outside, authority_id: elsewhere });
    await answer("(authority_id, contact_id, party_id)", { party_id: w.missing });
    await answer("(given_by, contact_id)", { given_by: w.ceo });
    const choice = { ...question, ...prior, id: w.id(), kind: "choice" };
    await put(w, "asks", choice);
    await put(w, "ask_versions", { ...option, ask_id: choice.id });
    await answer("(ask_id, kind)", { ask_id: choice.id });
    await answer("check", { ask_id: choice.id, kind: "choice" });
    for (const digest of ["A".repeat(64), "b".repeat(63), "z".repeat(64)]) await answer("check", { digest });
    for (const source_key of ["", "ş".repeat(501), "q\nz", "q\u2029z"]) await answer("check", { source_key });
    for (const approved of [true, false]) await texts(answer, 4000, { approved });
    await answer("check", { approved: false });
    await answer("check", { said_at: "2024-01-01T00:00:01Z" });
    await extremes(answer, "given_at");
    await extremes(answer, "said_at");
    const another = await ready(w, job);
    const run = await take(w, another.part);
    const again = { ...question, id: w.id(), run_id: run, part_id: another.part };
    await put(w, "asks", again);
    await put(w, "ask_versions", { ...option, ask_id: again.id });
    const twin = await ready(w);
    const twinRun = await take(w, twin.part);
    const parallel = { ...question, id: w.id(), job_id: twin.job, part_id: twin.part, run_id: twinRun, about: "Zevro" };
    await put(w, "artifacts", { ...artifact(w, twin.job, twin.part, twinRun), ...other, about: "Zevro" });
    await put(w, "asks", parallel);
    await put(w, "ask_versions", { ...option, ask_id: parallel.id, job_id: twin.job });
    await answer("(ask_id, job_id)", { ask_id: parallel.id });
    expect(await scalar(w.engine, "run_end", twinRun, "done")).toBe("done");
    await put(w, "approvals", yes);
    await answer("UNIQUE (source_id, source_key)", { ask_id: again.id });
    await put(w, "approvals", { ...yes, ask_id: again.id, source_key: "ş".repeat(500),
      approved: false, words: "東".repeat(4000) });
    expect(await scalar(w.engine, "run_end", run, "done")).toBe("done");
    await answer("PRIMARY KEY (ask_id)", { source_key: "second" });
  });
}
