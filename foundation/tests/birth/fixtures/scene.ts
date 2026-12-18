import { randomUUID } from "node:crypto";
import { Client } from "pg";
import { expect } from "vitest";
import { assertFoundationTarget, connectionString } from "@dxb-foundation/bench";
import { state, rejected, refusal, type Step } from "../../memory/fixtures/doors.ts";
import { call, engine, insert, move, one, scalar, sweep, type Stage } from "../../runs/fixtures/stage.ts";

export type { Step };
export type Row = Record<string, unknown>;
export type Scene = Stage & {
  ceo: string; party: string; contact: string; authority: string;
  source: string; channel: string; use: string; deal: string;
};

export async function installer<T>(body: (c: Client) => Promise<T>) {
  const c = new Client({ connectionString: connectionString(), connectionTimeoutMillis: 10_000 });
  await c.connect();
  try {
    await assertFoundationTarget(c);
    return await body(c);
  } finally { await c.end(); }
}

export function asOwner<T>(body: (c: Client) => Promise<T>) {
  return installer(async c => {
    await c.query("set role os_owner; set timezone='UTC'; set statement_timeout='12s'");
    try { return await body(c); }
    finally { await c.query("rollback"); }
  });
}

export async function put(w: Stage, table: string, row: Row) {
  expect((await w.owner.query(...insert(table, row))).rowCount, table).toBe(1);
}

export async function add(w: Stage, table: string, row: Row) {
  const id = w.id();
  await put(w, table, { id, ...row });
  return id;
}

export const deal = (w: Stage, changes: Row = {}) => add(w, "deals", {
  company_id: w.company, client_id: w.client, job_type_id: w.type,
  output: "Ship", done: "Delivered", measure: "Receipt", value_tier: "normal",
  due_at: null, signed_at: "2021-01-01T00:00:00Z", ...changes,
});

export const source = (w: Scene, channel_id = w.channel, party_id: string | null = null) =>
  add(w, "message_sources", { channel_id, party_id, name: party_id ? w.id() : "account" });
export const channel = (w: Stage) => add(w, "channels", {
  platform: "mail", platform_ref: w.id() + "@example.test", kind: "mailbox", holder_company_id: w.company,
});
export const use = (w: Scene, client_id: string | null, changes: Row = {}) => add(w, "channel_uses", {
  channel_id: w.channel, company_id: w.company, serves: client_id ? "client" : "own",
  client_id, role: "owner", starts_at: "2021-01-01T00:00:00Z", ...changes,
});
export const authority = (w: Scene, changes: Row = {}) => add(w, "contact_authorities", {
  contact_id: w.contact, relationship_id: w.client, party_id: w.party, starts_at: "2021-01-01T00:00:00Z", ...changes,
});
export const first = (w: Stage, changes: Row = {}) => put(w, "job_type_parts", {
  job_type_id: w.type, place: 1, kind: "work", origin: "own", rule: null, mandatory: true,
  lane: "seat", cap: 3, seat_role_id: null, headline: "First", body: "First body", ...changes,
});
export const typeRow = (w: Stage, id: string, seat = w.seat) => put(w, "job_types", {
  id, slug: w.id(), name_en: "Work", name_tr: "İş", owner_seat_role_id: seat,
});
export const bookRow = (w: Stage, id: string, version: number, job_type_id = w.type) =>
  put(w, "books", { id, version, job_type_id, path: "books/" + id, hash: "a".repeat(64) });

export async function client(w: Stage, id: string, company_id: string, party_id: string, starts_at = "2020-01-01T00:00:00Z") {
  await one(w.owner, `with r as (insert into os.relationships(id,company_id,party_id,kind,client_id,starts_at)
    values ($1,$2,$3,'client',$1,$4) returning *)
    insert into os.clients(id,company_id,party_id) select id,company_id,party_id from r returning id`,
  [id, company_id, party_id, starts_at]);
}

export async function accountant(w: Scene, party_id: string) {
  return add(w, "contacts", { party_id, name: "One accountant", email: "books@example.test" });
}

async function seed(w: Scene) {
  for (const id of [w.company, w.otherCompany]) {
    await put(w, "companies", { id, slug: id, name: "Office", kind: "legal", currency: "EUR", jurisdiction: "DE" });
  }
  for (const id of [w.client, w.neighbour, w.foreign]) {
    const party = id === w.client ? w.party : w.id();
    await put(w, "parties", { id: party, kind: "organisation", name: "Client" });
    await client(w, id, id === w.foreign ? w.otherCompany : w.company, party);
  }
  for (const id of [w.actor, w.giver, w.holder]) await put(w, "principals", { id, kind: "human" });
  await put(w, "departments", { id: w.home, slug: w.slug, name: "Office" });
  for (const [seat, agent, type, book] of [
    [w.seat, w.agent, w.type, w.book], [w.otherSeat, w.otherAgent, w.otherType, w.otherBook],
  ]) {
    await put(w, "seat_roles", { id: seat, slug: seat, wall: "walled", name: "Seat", does: "Work" });
    await put(w, "agents", { id: agent, slug: agent, name: "Worker", seat_role_id: seat,
      home_department_id: w.home, status: "active" });
    await typeRow(w, type, seat);
    await bookRow(w, book, 1, type);
  }
  await put(w, "principals", { id: w.worker, kind: "agent", agent_id: w.agent });
  await put(w, "tools", { id: w.tool, slug: w.slug.replaceAll("-", "_"), reach: "door" });
  await put(w, "seat_role_tools", { seat_role_id: w.seat, seat_role_wall: "walled", tool_id: w.tool, tool_reach: "door" });
  w.channel = await channel(w);
  w.source = await source(w);
  w.use = await use(w, null);
  w.contact = await accountant(w, w.party);
  w.authority = await authority(w);
  w.deal = await deal(w);
  await first(w);
}

// The old stage's exact read-backs predate contact_id and signed_in. Keep its
// login, claim and retirement protocol, with our own rows on the new chain.
export function scene(body: (w: Scene) => Promise<void>, start = true) {
  return asOwner(owner => installer(reader => engine(async session => {
    await reader.query("set timezone='UTC'; set statement_timeout='12s'; listen os_wake");
    const id = (): string => randomUUID();
    const w: Scene = {
      outward: (await one(reader, "select exists(select from os_chain.ledger where file='0023-the-outward-path.sql') outward")).outward,
      id, owner, reader, engine: session, jobs: [], parts: [], wakes: [], slug: "birth-" + id(),
      company: id(), otherCompany: id(), client: id(), neighbour: id(), foreign: id(),
      actor: id(), giver: id(), holder: id(), seat: "1" + id().slice(1), otherSeat: "2" + id().slice(1), home: id(),
      agent: id(), otherAgent: id(), type: id(), otherType: id(), book: id(), otherBook: id(),
      missing: id(), worker: id(), tool: "2" + id().slice(1), model: id(), life: "0", party: id(),
      ceo: (await one(reader, "select id from os.principals where is_ceo")).id,
      service: await scalar(session, "fn_actor"),
      channel: "", source: "", use: "", authority: "", contact: "", deal: "",
    };
    reader.on("notification", m => {
      if (m.channel === "os_wake") w.wakes.push({ pid: m.processId, payload: m.payload ?? "" });
    });
    await owner.query("begin");
    try {
      await seed(w);
      await owner.query("commit");
    } finally { await owner.query("rollback"); }
    if (start) w.life = await scalar(session, "engine_start");
    try { await body(w); }
    finally {
      await owner.query("rollback");
      await session.query("rollback");
      const open = await reader.query(`select id from os.jobs where company_id in ($1,$2)
        and status in ('received','routed','working','waiting')`, [w.company, w.otherCompany]);
      for (const row of open.rows) await move(w, "job", row.id, "cancelled");
      const runs = await reader.query("select id from os.runs where opened_by=$1 and ended_at is null", [w.service]);
      for (const _ of runs.rows) expect((await sweep(w)).answer).toBe("ended");
    }
  })));
}

export const check = (test: Step, title: string, body: (w: Scene) => Promise<void>) =>
  test(title, 90_000, () => scene(body));

export const said = "2022-01-01T00:00:00Z";
export const order = (w: Scene) => ({
  actor: w.worker, run: null, came_through: "ceo", source: null, use: null, authority: null,
  company: null, deal: w.deal, job_type: null, source_key: w.id(), digest: null, said_at: said,
  headline: "Commission", words: "Please begin", output: null, done: null, measure: null,
  value_tier: null, due_at: null, budget: null, assumptions: null,
});
export const own = (w: Scene) => ({
  ...order(w), company: w.company, deal: null, job_type: w.type,
  output: "Ship", done: "Delivered", measure: "Receipt", value_tier: "normal",
});
export const mail = (w: Scene) => ({
  ...order(w), actor: w.service, came_through: "client", source: w.source,
  use: w.use, authority: w.authority, digest: "ab".repeat(32),
});

const names = ("actor run came_through source use authority company deal job_type source_key " +
  "digest said_at headline words output done measure value_tier due_at budget assumptions").split(" ");
export function opening(args: Row) {
  expect(Object.keys(args).sort()).toEqual([...names].sort());
  return call("job_open", ...names.map(k => args[k]));
}

export async function born(w: Scene, args: Row, c = w.owner): Promise<string> {
  const result = await one(c, ...opening(args));
  expect(result).toEqual({ answer: "born", job: expect.any(String) });
  w.jobs.push(result.job);
  return result.job;
}

const extra = ["principals", "job_births", "books", "book_tools", "seat_role_tools",
  "screenings", "screening_rulings", "screening_answers"];
const digests = "select " + extra.map(t =>
  "(select md5(string_agg(h,'' order by h)) from (select md5(to_jsonb(r)::text) h from os." + t + " r) s) as " + t
).join(", ");
export async function snapshot(w: Stage) {
  const prior = await state(w);
  return { ...prior, ...await one(w.reader, digests), wakes: w.wakes.slice() };
}
// Read the holder's own uncommitted effects with the installer's visibility
// of the platform broadcasts. Only the observer sees the wake at commit.
export async function pending(w: Scene) {
  await w.owner.query("reset role");
  try { return await snapshot({ ...w, reader: w.owner }); }
  finally { await w.owner.query("set role os_owner"); }
}
export async function unchanged<T>(w: Stage, act: () => Promise<T>) {
  const before = await snapshot(w);
  try { return await act(); }
  finally { expect(await snapshot(w)).toEqual(before); }
}
export async function deny(w: Stage, q: ReturnType<typeof call>, rule: string, c = w.owner) {
  const door = /os\.(\w+)\(/.exec(q[0])![1];
  return refusal(door, rule, await unchanged(w, () => rejected(c, q)));
}
// Only the pre-0023 law let these unconfigured jobs reach a terminal
// success. The current twin also proves neither move leaves an event.
export async function finishUnconfigured(w: Scene, job: string, close = false) {
  if (!w.outward) {
    await move(w, "job", job, "delivered");
    if (close) await move(w, "job", job, "closed");
    return;
  }
  for (const state of ["delivered", "closed"]) {
    await deny(w, call("job_transition", job, state, w.actor, null, null), "job.no_completion");
  }
  expect(await one(w.reader, "select status from os.jobs where id=$1", [job])).toEqual({ status: "working" });
}

export const refuse = (w: Scene, args: Row, rule: string) => deny(w, opening(args), rule);
export const again = (w: Scene, args: Row, job: string) => unchanged(w, async () => {
  expect(await one(w.owner, ...opening(args))).toEqual({ answer: "again", job });
});
