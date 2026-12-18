import type { Client } from "pg";
import { expect } from "vitest";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { ACCEPTED, answered, type Act } from "../../fixed/fixtures/the-guards-road.ts";
import { asExpected } from "../../shape/fixtures/the-owners-acts.ts";
import { clientsRow, company, inserted, party, relationship, type Row } from "../../shape/fixtures/the-shape.ts";
import { agent, book, bookBeforeBirth, department, inserted as worker, jobType, principal, principalBeforeBirth, seatRole } from "../../workers/fixtures/the-workers.ts";

// Cases commit on their own instance. Each has its own principals, clients, slugs and paths.
let serial = 0;
function addresses() {
  const n = ++serial;
  let next = 0;
  const id = () => `${String(n).padStart(8, "0")}-0020-4000-8000-${String(++next).padStart(12, "0")}`;
  return {
    id, slug: `law-${n}`, jobs: [] as string[], parts: [] as string[],
    company: id(), otherCompany: id(), client: id(), neighbour: id(), foreign: id(),
    actor: id(), giver: id(), holder: id(), seat: id(), otherSeat: id(), home: id(),
    agent: id(), otherAgent: id(), type: id(), otherType: id(), book: id(), otherBook: id(),
    missing: id(),
  };
}

export type Work = ReturnType<typeof addresses> & { owner: Client; reader: Client; outward: boolean };

async function roots(w: Work, beforeBirth: boolean) {
  const version = beforeBirth ? bookBeforeBirth : book;
  const who = beforeBirth ? principalBeforeBirth : principal;
  const acts: Act[] = [];
  for (const key of [w.company, w.otherCompany]) {
    acts.push(["company", inserted("companies", company(key, "legal", "EUR", "DE")), ACCEPTED]);
  }
  for (const key of [w.client, w.neighbour, w.foreign]) {
    const unit = key === w.foreign ? w.otherCompany : w.company;
    const person = w.id();
    acts.push(
      ["party", inserted("parties", party(person, "person")), ACCEPTED],
      ["relationship", inserted("relationships", relationship(key, unit, person, "client", key)), ACCEPTED],
      ["client", inserted("clients", clientsRow(key, unit, person)), ACCEPTED],
    );
  }
  for (const key of [w.actor, w.giver, w.holder]) acts.push(["principal", worker("principals", who(key, "human", null)), ACCEPTED]);
  acts.push(["department", worker("departments", department(w.home, w.slug)), ACCEPTED]);
  for (const [seat, hand, type, volume, slug] of [
    [w.seat, w.agent, w.type, w.book, w.slug],
    [w.otherSeat, w.otherAgent, w.otherType, w.otherBook, w.slug + "-other"],
  ]) {
    acts.push(
      ["seat", worker("seat_roles", seatRole(seat, slug, "walled")), ACCEPTED],
      ["agent", worker("agents", agent(hand, slug, seat, w.home, "active")), ACCEPTED],
      ["type", worker("job_types", jobType(type, slug, seat)), ACCEPTED],
      ["book", worker("books", version(volume, type, 1, `law/${slug}/v1.md`)), ACCEPTED],
    );
  }
  expect(await answered(w.owner, acts)).toEqual(asExpected(acts));
}

// The observer is a separate guarded installer session. The owner normally acts in
// single-statement transactions so even a refusal can be checked from outside.
export const withWork = (body: (w: Work) => Promise<void>, beforeBirth = false): Promise<void> =>
  onTheInstance((owner) => onTheInstance(async (reader) => {
    // The same fixtures drive upgrades at files 17–22. Choose the row
    // shape by the installed migration, never by the column under test.
    const { rows } = await reader.query("select exists(select from os_chain.ledger where file='0023-the-outward-path.sql') outward");
    const w = { ...addresses(), owner, reader, outward: rows[0].outward as boolean };
    await owner.query("set role os_owner");
    await owner.query("set timezone = 'UTC'");
    await reader.query("set timezone = 'UTC'");
    expect((await owner.query("select current_user as who")).rows).toEqual([{ who: "os_owner" }]);
    await owner.query("begin");
    try {
      await roots(w, beforeBirth);
      await owner.query("commit");
      await body(w);
    } finally {
      await owner.query("rollback");
    }
  }));

export type Call = readonly [sql: string, values: unknown[]];

export const insert = (table: string, row: Row): Call => [
  `insert into os.${table} (${Object.keys(row).join(", ")}) values (${Object.keys(row).map((_, i) => "$" + (i + 1)).join(", ")})`,
  Object.values(row),
];

export function newJob(w: Work, overrides: Row = {}) {
  const id = w.id();
  w.jobs.push(id);
  return {
    id, company_id: w.company, client_id: w.client, job_type_id: w.type, book_id: w.book,
    came_through: "ceo", giver_id: w.giver, owner_id: w.holder, value_tier: "normal", priority: 1,
    due_at: null, wake_at: null, not_after: null, status: "received", waits_on: null, status_event_id: null,
    ...overrides,
  };
}

export function newPart(w: Work, job: string, overrides: Row = {}) {
  const id = w.id();
  w.parts.push(id);
  return {
    id, job_id: job, company_id: w.company, kind: "work", origin: "own", reason: null, rule: null,
    mandatory: true, lane: "seat", seat_role_id: w.seat, agent_id: null, wake_at: null,
    not_after: null, status: "waiting", status_event_id: null, attempts: 0, cap: 3,
    ...(w.outward ? { request_id: null } : {}), ...overrides,
  };
}

export async function written(w: Work, table: string, row: Row, call = insert(table, row)) {
  const [sql, values] = call;
  expect((await w.owner.query(sql, values)).rowCount, sql).toBe(1);
  const expected = table === "jobs" ? { ...row, own: row.client_id === null }
    : table === "principals" ? { contact_id: null, ...row } : row;
  const where = table === "part_dependencies" ? "part_id = $1 and needs_id = $2" : "id = $1";
  const keys = table === "part_dependencies" ? [row.part_id, row.needs_id] : [row.id];
  expect((await w.owner.query(`select to_jsonb(t) as r from os.${table} t where ${where}`, keys)).rows).toEqual([{ r: expected }]);
}

export async function job(w: Work, overrides: Row = {}) {
  const row = newJob(w, overrides);
  await written(w, "jobs", row);
  return row.id;
}

export async function part(w: Work, parent: string, overrides: Row = {}) {
  const row = newPart(w, parent, overrides);
  await written(w, "parts", row);
  return row.id;
}

export const needs = (w: Work, job_id: string, part_id: string, needs_id: string) =>
  written(w, "part_dependencies", { job_id, part_id, needs_id });
