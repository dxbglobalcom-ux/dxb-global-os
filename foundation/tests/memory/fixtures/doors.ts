import { DatabaseError, type Client } from "pg";
import { expect } from "vitest";
import { acquireHostLock, bindTheCeo } from "@dxb-foundation/bench";
import { snapshot, write, serverFields, type Step } from "../../desk/fixtures/desk.ts";
import { call, job, move, one, ready, take, type Stage } from "../../runs/fixtures/stage.ts";
import {
  asked, hisSession, OS_SERVED, thePlatformIsRead, untilTheApiServesOs, type Answer, type Token,
} from "../../identity/fixtures/the-platform.ts";

export type { Stage, Step };
export type Seat = { job: string; part: string; run: string; company: string; client: string | null };
export const fact = "client-fact";
export const own = "company-fact";

export async function addClient(w: Stage, id: string, company: string, sourceClient: string) {
  expect((await w.owner.query(`with r as (
    insert into os.relationships(id,company_id,party_id,kind,client_id)
    select $1,$2,party_id,'client',$1 from os.clients where id=$3 returning *)
    insert into os.clients(id,company_id,party_id) select id,company_id,party_id from r`,
  [id, company, sourceClient])).rowCount).toBe(1);
}

export async function open(w: Stage, client: string | null = w.client, company = w.company): Promise<Seat> {
  const parent = await job(w, { owner_id: w.worker, company_id: company, client_id: client });
  await move(w, "job", parent, "routed");
  const row = await ready(w, parent, { company_id: company, agent_id: w.agent });
  const run = await take(w, row.part);
  expect(await write(w, run, { kind: "decision", headline: "Source " + parent })).toBe(1);
  return { ...row, run, company, client };
}

let session: Token;
export function signIn(test: Step, sysid: () => string) {
  test("B His own sign-in reaches the data service", 120_000, async () => {
    await thePlatformIsRead();
    const lock = acquireHostLock();
    try {
      expect((await bindTheCeo(lock)).sysid).toBe(sysid());
    } finally {
      lock.release();
    }
    expect((await untilTheApiServesOs(30_000)).said).toBe(OS_SERVED);
    session = await hisSession();
    expect(await rpc("fn_is_ceo", {})).toEqual({ status: 200, body: true });
  });
}

export function rpc(name: string, body: object, bearer: Token | "the anon key" = session) {
  if (!bearer) throw new Error("sign-in did not stand");
  return asked({ method: "POST", path: "/rest/v1/rpc/" + name, body, bearer });
}

export type Change = Partial<{
  request: string | null; kind: string | null; key: string | null; replaces: number | null;
  withdraws: boolean | null; headline: string | null; body: string | null; origin: string | null; evidence: number | null;
}>;
export function offer(w: Stage, run: string | null, change: Change = {}) {
  const p = { request: w.id(), kind: fact, key: "ink", replaces: 0, withdraws: false,
    headline: "Blue", body: null, origin: "inside", evidence: 1, ...change };
  return call("memory_propose", run, p.request, p.kind, p.key, p.replaces, p.withdraws,
    p.headline, p.body, p.origin, p.evidence);
}
export const read = (run: string | null, kind: string | null = null, key: string | null = null, after: string | null = null) =>
  call("memory_recall", run, kind, key, after);

export async function propose(w: Stage, run: string, change: Change = {}, c = w.engine): Promise<string> {
  const { rows } = await c.query(...offer(w, run, change));
  expect(rows).toHaveLength(1);
  const fields = Object.values(rows[0]);
  expect(fields).toHaveLength(1);
  expect(fields[0]).toMatch(/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/);
  return fields[0] as string;
}

export const decide = (proposal: string | null, accept: boolean | null = true, reason: string | null = null,
  bearer?: Token | "the anon key") => rpc("memory_decide", { proposal, accept, reason }, bearer);

export const getDecision = (proposal: string, reason: string) =>
  asked({ method: "GET", bearer: session, path: "/rest/v1/rpc/memory_decide?" +
    new URLSearchParams({ proposal, accept: "true", reason }) });

export async function accept(w: Stage, run: string, change: Change = {}, version = 1) {
  const id = await propose(w, run, change);
  expect(await decide(id)).toEqual({ status: 200, body: version });
  return id;
}

export const tables = ["memory_proposals", "memory_decisions", "memory_entries", "memory_reads"];
const digest = "select " + [...tables, "memory_kinds"].map(t =>
  "(select md5(string_agg(h,'' order by h)) from (select md5(to_jsonb(r)::text) h from os." + t + " r) s) as " + t
).join(", ");
export async function state(w: Stage) {
  const work = await snapshot(w);
  return { ...work, ...await one(w.reader, digest), wakes: w.wakes.slice() };
}

export async function unchanged<T>(w: Stage, act: () => Promise<T>) {
  const before = await state(w);
  try { return await act(); }
  finally { expect(await state(w)).toEqual(before); }
}

// Assert booleans so a door repeating a supplied value cannot print it in the diff.
export function refusal(door: string, rule: string, fields: Record<string, unknown>, argument?: string) {
  const code = ["22023", "42501"].includes(rule) ? rule : "OS001";
  const prefix = "os." + door + ":" + (code === "OS001" ? " " + rule + ":" : "");
  expect(fields.code, prefix).toBe(code);
  const message = String(fields.message);
  expect(message.startsWith(prefix) && message.slice(prefix.length).trim() !== "", prefix).toBe(true);
  if (argument) {
    const words: string[] = message.slice(prefix.length).toLowerCase().match(/\b(key|headline|body|reason)\b/g) ?? [];
    expect(words.includes(argument), "which argument: " + argument).toBe(true);
  }
  expect(/canary|[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}/i.test(JSON.stringify(fields)), "no private words or ids").toBe(false);
  return fields;
}

type Query = ReturnType<typeof call>;
export async function rejected(c: Client, q: Query) {
  try { await c.query(...q); }
  catch (error) {
    if (error instanceof DatabaseError) return serverFields(error);
    throw error;
  }
  throw new Error("unexpected success: " + q[0]);
}

export async function deny(w: Stage, q: Query, rule: string, argument?: string, c = w.engine) {
  const name = /os\.(\w+)\(/.exec(q[0])![1];
  return refusal(name, rule, await unchanged(w, () => rejected(c, q)), argument);
}

export function deniedDecision(answer: Answer, rule: string) {
  expect(answer.status).toBe(rule === "42501" ? 403 : 400);
  return refusal("memory_decide", rule, answer.body as Record<string, unknown>,
    rule === "memory.looks_secret" ? "reason" : undefined);
}

export async function denyDecision(w: Stage, proposal: string | null, accept: boolean | null,
  reason: string | null, rule: string) {
  return deniedDecision(await unchanged(w, () => decide(proposal, accept, reason)), rule);
}

export async function transaction<T>(c: Client, body: () => Promise<T>, begin = "begin") {
  await c.query(begin);
  try { return await body(); }
  finally { await c.query("rollback"); }
}
