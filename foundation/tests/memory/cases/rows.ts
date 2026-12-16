import { expect } from "vitest";
import { call, insert, one, stage } from "../../runs/fixtures/stage.ts";
import {
  accept, addClient, decide, fact, open, own, propose, rejected, state, tables, transaction, unchanged,
  type Stage, type Seat, type Step,
} from "../fixtures/doors.ts";
import { controls, edge, tagged } from "../fixtures/samples.ts";
import { item, named } from "../fixtures/reading.ts";

type Row = Record<string, unknown>;
const time = "2030-01-01T00:00:00Z";
const kinds = "memory_kinds";
const [proposals, decisions, entries, reads] = tables;

function proposal(w: Stage, s: Seat) {
  return { id: w.id(), job_id: s.job, part_id: s.part, run_id: s.run, request_id: w.id(), proposed_by: w.worker,
    company_id: s.company, client_id: s.client, kind: s.client ? fact : own, front: false, key: "ink", base: 0, replaces: 0,
    withdraws: false, headline: "İ", body: null, origin: "inside", evidence: 1, proposed_at: time };
}
const decision = (w: Stage, id: string) => ({
  proposal_id: id, proposed_by: w.worker, accepted: true, decided_by: w.actor, reason: null, decided_at: time,
});
const entry = (s: Seat, id: string) => ({
  proposal_id: id, accepted: true, company_id: s.company, client_id: s.client, kind: s.client ? fact : own,
  key: "ink", base: 0, version: 1,
});

async function bad(w: Stage, table: string, row: Row, code: string, constraint?: string, column?: string) {
  const fields = await unchanged(w, () => rejected(w.owner, insert(table, row)));
  expect(fields.code, table + " " + (constraint ?? column ?? "")).toBe(code);
  if (constraint) expect(fields.constraint).toBe(constraint);
  if (column) expect(fields.column).toBe(column);
}
async function required(w: Stage, table: string, row: Row, optional: string[]) {
  for (const column of Object.keys(row)) {
    if (!optional.includes(column)) await bad(w, table, { ...row, [column]: null }, "23502", undefined, column);
  }
}
async function broken(w: Stage, table: string, row: Row, faults: Record<string, Row[]>) {
  for (const [suffix, edits] of Object.entries(faults)) {
    const code = suffix.endsWith("_fkey") ? "23503" : suffix.endsWith("_key") ? "23505" : "23514";
    for (const edit of edits) await bad(w, table, { ...row, ...edit }, code, table + "_" + suffix);
  }
}
async function primary(w: Stage, table: string) {
  return (await one(w.reader, "select conname from pg_constraint where conrelid=$1::regclass and contype='p'",
    ["os." + table])).conname as string;
}
const times = (field: string) => ["infinity", "-infinity"].map(value => ({ [field]: value }));

function proposalsAndKinds(test: Step) {
  test("T Vocabulary and proposal checks, required values and isolated scope keys", 90_000, () => stage(async w => {
    const word = { slug: "9-a", about: "client", front: false, store: "plain" };
    await required(w, kinds, word, []);
    await broken(w, kinds, word, {
      about_check: [{ about: "personal" }], front_check: [{ about: "company", front: true }],
      store_check: [{ store: "other" }],
    });
    for (const slug of ["", "A", "two--words", "-end", "a_", "a-"]) await bad(w, kinds, { ...word, slug }, "23514");
    await bad(w, kinds, { ...word, slug: fact, about: "company" }, "23505", await primary(w, kinds));
    const s = await open(w);
    const other = await open(w, w.neighbour);
    const row = proposal(w, s);
    await required(w, proposals, row, ["client_id", "body"]);
    await broken(w, proposals, row, {
      run_fkey: [{ run_id: other.run }, { part_id: other.part }],
      actor_fkey: [{ proposed_by: w.missing }], job_fkey: [{ company_id: w.otherCompany }],
      job_client_fkey: [{ client_id: w.neighbour }], job_own_fkey: [{ client_id: null, kind: own }],
      kind_fkey: [{ kind: own }, { kind: "unknown" }], evidence_fkey: [{ evidence: 2 }],
      key_check: ["", "A", "ü", "a--b", "a_", "-a", "a-", "a".repeat(65)].map(key => ({ key })),
      base_check: [{ base: -1 }], withdraws_check: [{ withdraws: true }],
      headline_check: ["", " ", "a\nb", "\u200ba", "ü\u00a0", "ş".repeat(201), ...tagged].map(headline => ({ headline })),
      body_check: [{ body: "" }, { body: controls + edge }, { body: "ş".repeat(4001) },
        { withdraws: true, base: 1, body: "no" }, ...tagged.map(body => ({ body }))],
      origin_check: [{ origin: "unknown" }], time_check: times("proposed_at"),
    });
    await w.owner.query(...insert(proposals, row));
    await broken(w, proposals, row, { request_key: [{ id: w.id() }] });
    await bad(w, proposals, { ...proposal(w, other), id: row.id, proposed_by: w.actor },
      "23505", await primary(w, proposals));
    for (const field of ["scope_id", "own", "about"]) {
      await bad(w, proposals, { ...proposal(w, s), [field]: null }, "428C9");
    }
  }));

  test("T The owner must use the kind's front flag, main, the short body and zero or base", 30_000, () => stage(async w => {
    const row = proposal(w, await open(w));
    const front = { ...row, kind: "client-brand", front: true, key: "main" };
    await broken(w, proposals, front, {
      kind_fkey: [{ front: false }, { kind: fact }],
      front_check: [{ key: "other" }, { body: "😀".repeat(1001) }],
      replaces_check: [{ replaces: -1 }, { replaces: 1 }, { base: 2, replaces: 1 }, { base: 2, replaces: 3 }],
    });
    for (const edit of [{}, { base: 2, replaces: 0 }, { base: 2, replaces: 2, body: "😀".repeat(1000) }]) {
      await unchanged(w, () => transaction(w.owner, async () => {
        expect((await w.owner.query(...insert(proposals, { ...front, ...edit }))).rowCount).toBe(1);
      }));
    }
  }));
}

function decisionsAndEntries(test: Step) {
  test("B An omitted client with the company's id is invisible to both scopes inside a rollback", 30_000, () => stage(async w => {
    await addClient(w, w.company, w.company, w.foreign);
    const s = await open(w, w.company);
    const id = await propose(w, s.run);
    // Both rows have the same generated scope. Only the complete one may be read.
    for (const [client_id, visibleToClient] of [[w.company, [id]], [null, []]] as const) {
      await unchanged(w, () => transaction(w.owner, async () => {
        await w.owner.query(...insert(decisions, decision(w, id)));
        const row = { ...entry(s, id), client_id };
        expect((await w.owner.query(...insert(entries, row))).rowCount).toBe(1);
        await w.owner.query("set constraints all immediate");
        for (const name of ["fn_memory_last", "fn_memory_in_force"]) {
          for (const pair of [[fact, "ink"], [null, null]]) {
            const ids = async (client: string | null) =>
              (await w.owner.query(...call(name, w.company, client, ...pair))).rows.map(r => r.proposal);
            expect(await ids(w.company), name).toEqual(visibleToClient);
            expect(await ids(null), name).toEqual([]);
          }
        }
      }));
    }
  }));

  test("T Other decider, reason, accepted pair and deferred entry at commit", 60_000, () => stage(async w => {
    const s = await open(w);
    const id = await propose(w, s.run);
    const d = decision(w, id);
    await required(w, decisions, d, ["reason"]);
    await broken(w, decisions, d, {
      proposal_fkey: [{ proposed_by: w.giver }, { proposal_id: w.missing, accepted: false, reason: "No" }],
      actor_fkey: [{ decided_by: w.missing }], other_check: [{ decided_by: w.worker }],
      reason_check: [{ accepted: false }, { reason: "" }, { reason: "a\nb" }, { reason: " a" },
        { reason: "a\u200b" }, { reason: "ç".repeat(301) }, ...tagged.map(reason => ({ accepted: false, reason }))],
    });
    for (const edit of times("decided_at")) {
      await bad(w, decisions, { ...d, accepted: false, reason: "No", ...edit }, "23514");
    }
    await bad(w, decisions, { ...d, entry_id: id }, "428C9");
    await unchanged(w, () => transaction(w.owner, async () => {
      expect((await w.owner.query(...insert(decisions, d))).rowCount).toBe(1);
      expect(await rejected(w.owner, ["commit", []])).toMatchObject({
        code: "23503", constraint: "memory_decisions_entry_fkey",
      });
    }));
    await bad(w, entries, entry(s, id), "23503", "memory_entries_decision_fkey");
    expect(await decide(id, false, "No")).toEqual({ status: 200, body: null });
    await bad(w, decisions, d, "23505", await primary(w, decisions));
    await bad(w, entries, entry(s, id), "23503", "memory_entries_decision_fkey");
    await bad(w, entries, { ...entry(s, id), accepted: false }, "23514", "memory_entries_accepted_check");
  }));

  test("T The owner cannot branch, skip version two or change a proposal's place", 60_000, () => stage(async w => {
    const s = await open(w);
    const company = await open(w, null);
    const first = await accept(w, s.run);
    // A literal duplicate also violates the version key. Remove only
    // that competitor and its dependent reference inside a rollback.
    const pk = await primary(w, entries);
    await unchanged(w, () => transaction(w.owner, async () => {
      await w.owner.query("alter table os.memory_entries drop constraint memory_entries_before_fkey");
      await w.owner.query("alter table os.memory_entries drop constraint memory_entries_version_key");
      expect(await rejected(w.owner, insert(entries, entry(s, first)))).toMatchObject({ code: "23505", constraint: pk });
    }));
    const testEntry = async (seat: Seat, base: number, version: number, key: string, faults: Record<string, Row[]>) => {
      const row = { ...proposal(w, seat), base, key };
      await w.owner.query(...insert(proposals, row));
      const candidate = { ...entry(seat, row.id), base, version, key };
      for (const [suffix, changes] of Object.entries(faults)) for (const change of changes) {
        await transaction(w.owner, async () => {
          await w.owner.query(...insert(decisions, decision(w, row.id)));
          await broken(w, entries, candidate, { [suffix]: [change] });
        });
      }
    };
    await testEntry(s, 0, 1, "ink", { version_key: [{}] });
    await testEntry(s, 2, 3, "ink", { before_fkey: [{}] });
    await testEntry(s, 0, 1, "paper", {
      version_check: [{ version: 2 }, { version: 0 }],
      place_fkey: [{ company_id: w.otherCompany }, { client_id: null }, { key: "other" }, { kind: "client-material" }],
    });
    // The target predecessor exists, so only the place key can speak.
    await testEntry(s, 0, 1, "ink", { place_fkey: [{ base: 1, version: 2 }] });
    // This client leaves the generated scope equal to the proposal's.
    await testEntry(company, 0, 1, "ink", { client_fkey: [{ client_id: w.company }] });
    const isolated = await propose(w, s.run, { key: "other" });
    const plain = { ...entry(s, isolated), key: "other" };
    for (const column of Object.keys(plain).filter(c => c !== "client_id")) {
      await transaction(w.owner, async () => {
        await w.owner.query(...insert(decisions, decision(w, isolated)));
        await bad(w, entries, { ...plain, [column]: null }, "23502", undefined, column);
      });
    }
    for (const field of ["scope_id", "before"]) await bad(w, entries, { ...plain, [field]: null }, "428C9");
  }));
}

export function rows(test: Step) {
  proposalsAndKinds(test);
  decisionsAndEntries(test);
  test("T Read shape, counts, finite time, run and entry references", 60_000, () => stage(async w => {
    const s = await open(w);
    const id = await accept(w, s.run);
    const pending = await propose(w, s.run, { key: "other" });
    const row = { job_id: s.job, part_id: s.part, run_id: s.run, what: "entry", entries: 1, characters: 4,
      proposal_id: id, read_at: time };
    await required(w, reads, row, ["proposal_id"]);
    await broken(w, reads, row, {
      run_fkey: [{ run_id: w.missing }, { part_id: w.missing }, { job_id: w.missing }],
      entry_fkey: [{ proposal_id: pending }], shape_check: [{ entries: 2 }, { entries: 0 },
        { characters: -1 }, { proposal_id: null }, { what: "list" }],
    });
    const page = { ...row, what: "list", proposal_id: null };
    await broken(w, reads, page, { shape_check: [{ entries: -1 }, { entries: 51 }, { characters: -1 }] });
    for (const edit of times("read_at")) await bad(w, reads, { ...row, ...edit }, "23514");
    // A CASE with an ELSE false can also refuse an unknown discriminator.
    await unchanged(w, () => transaction(w.owner, async () => {
      await w.owner.query("alter table os.memory_reads drop constraint memory_reads_shape_check");
      const error = await rejected(w.owner, insert(reads, { ...page, what: "other" }));
      expect(error).toMatchObject({ code: "23514", constraint: "memory_reads_what_check" });
    }));
    await named(w, s, item(id), 4);
    const before = await state(w);
    const error = await rejected(w.owner, [`insert into os.memory_reads overriding system value
      select * from os.memory_reads where run_id=$1`, [s.run]]);
    expect(error).toMatchObject({ code: "23505", constraint: await primary(w, reads) });
    expect(await state(w)).toEqual(before);
  }));

  test("T Owner update, delete and truncate meet each keeper first", 60_000, () => stage(async w => {
    const s = await open(w);
    await named(w, s, item(await accept(w, s.run)), 4);
    for (const table of tables) {
      const column = table === proposals ? "id" : "proposal_id";
      const names = [table, ...tables.filter(t => t !== table)].map(t => "os." + t);
      for (const [action, sql] of [
        ["UPDATE", "update os." + table + " set " + column + "=" + column],
        ["DELETE", "delete from os." + table], ["TRUNCATE", "truncate " + names.join(",")],
      ]) {
        const error = await unchanged(w, () => transaction(w.owner, () => rejected(w.owner, [sql, []])));
        expect(error).toMatchObject({ code: "23001",
          message: "os.fn_keep: os." + table + " keeps what is written: " + action + " is refused" });
      }
    }
  }));
}
