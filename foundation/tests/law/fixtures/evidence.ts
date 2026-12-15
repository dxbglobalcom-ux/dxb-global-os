import { DatabaseError, type Client } from "pg";
import { expect } from "vitest";
import { aPrivateBroadcast } from "../../broadcast/fixtures/the-door.ts";
import { THE_SHARED_TOPIC, theCompanysTopic } from "../../tells/fixtures/the-looks.ts";
import type { Call, Work } from "./work.ts";

export const jobTopic = (id: string) => "os:job:" + id;
type Row = Record<string, unknown>;
export type Run = Row & { id: string; part_id: string; ended_at: string | null };
export type RecordOfWork = {
  jobs: Row[]; parts: Row[]; edges: Row[]; events: (Row & { id: number })[];
  runs: Run[]; alerts: (Row & { id: string })[]; looks: { id: string }[];
};

// One snapshot. Include the actor's events even if the writer lost the job,
// and read the company and shared channels as well as the expected topic.
const READ = `
with events as (
  select * from os.events e where e.job_id = any($1::uuid[]) or e.part_id = any($2::uuid[]) or e.actor_id = any($3::uuid[])
)
select
  array(select to_jsonb(j) from os.jobs j where j.id = any($1::uuid[]) order by j.id) jobs,
  array(select to_jsonb(p) from os.parts p where p.job_id = any($1::uuid[]) or p.id = any($2::uuid[]) order by p.id) parts,
  array(select to_jsonb(r) from os.runs r where r.job_id = any($1::uuid[]) or r.part_id = any($2::uuid[]) order by r.id) runs,
  array(select to_jsonb(d) from os.part_dependencies d where d.job_id = any($1::uuid[]) order by d.part_id, d.needs_id) edges,
  array(select to_jsonb(e) from events e order by e.id) events,
  array(select to_jsonb(a) from os.alerts a join events e on e.id = a.event_id order by a.id) alerts,
  array(select to_jsonb(m) from realtime.messages m where m.topic = any($4::text[]) order by m.id) looks`;

export async function read(w: Work, session = w.reader): Promise<RecordOfWork> {
  const topics = [THE_SHARED_TOPIC, ...[w.company, w.otherCompany, w.client].map(theCompanysTopic),
    ...[...w.jobs, w.missing, ...w.parts].map(jobTopic), ...w.parts.map((id) => "os:part:" + id)];
  if (session === w.owner) await session.query("reset role");
  try {
    const { rows } = await session.query<RecordOfWork>(READ, [
      [...w.jobs, w.missing], [...w.parts, w.missing], [w.actor, w.giver, w.holder], topics,
    ]);
    return rows[0];
  } finally {
    if (session === w.owner) await session.query("set role os_owner");
  }
}

// T4.6 in tells/ proves the send's lock timeout. Only that failure
// excuses a missing look, and a timed-out send must leave no message.
const lockTimeout = "55P03";
export const lookResult = expect.toBeOneOf([null, lockTimeout]);

export function looks(before: RecordOfWork, after: RecordOfWork, topic: string, n: number) {
  const timedOut = after.events.slice(before.events.length).filter((e) => e.look_failed === lockTimeout);
  exactLooks(before, after, topic, n - timedOut.length);
}

export function exactLooks(before: RecordOfWork, after: RecordOfWork, topic: string, n: number) {
  const prior = new Set(before.looks.map((m) => m.id));
  const added = after.looks.filter((m) => !prior.has(m.id));
  expect(after.looks.filter((m) => prior.has(m.id))).toEqual(before.looks);
  expect(added).toHaveLength(n);
  expect(added).toEqual(added.map(({ id }) => aPrivateBroadcast(topic, "look", { id })));
}

export type Failure = { code: string; constraint?: string; column?: string; table?: string; prefix?: string; detail?: RegExp };
export const constraint = (code: string, constraint: string): Failure => ({ code, constraint });

export async function rejection(session: Client, [sql, values]: Call): Promise<DatabaseError> {
  try {
    await session.query(sql, values);
  } catch (error) {
    if (error instanceof DatabaseError) return error;
    throw error;
  }
  throw new Error("accepted: " + sql);
}

export function checkFailure(error: DatabaseError, expected: Failure) {
  const { prefix, detail, ...fields } = expected;
  expect(error, error.message).toMatchObject(fields);
  if (prefix) expect(error.message.slice(0, prefix.length), error.message).toBe(prefix);
  if (detail) expect(error.detail).toMatch(detail);
  if (prefix && !expected.constraint) expect(error.message).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
}

// Only an autocommit refusal can be observed independently of our own rollback.
export async function observedRejection(w: Work, call: Call) {
  const before = await read(w);
  const error = await rejection(w.owner, call);
  expect(await read(w), call[0]).toEqual(before);
  return error;
}

export async function refused(w: Work, call: Call, expected: Failure, inside = false) {
  let error: DatabaseError;
  if (inside) {
    await w.owner.query("savepoint refusal");
    try {
      error = await rejection(w.owner, call);
    } finally {
      await w.owner.query("rollback to refusal");
      await w.owner.query("release refusal");
    }
  } else error = await observedRejection(w, call);
  checkFailure(error, expected);
  return error;
}

export type Scope = { job?: string | null; part?: string | null; company?: string | null; client?: string | null };
export function writer(w: Work, scope: Scope, type = "job.routed", payload: Row = { from: "received" }, run: string | null = null): Call {
  return [
    "select os.fn_event($1::text,$2::uuid,$3::uuid,$4::uuid,$5::uuid,$6::uuid,$7::uuid,$8::jsonb,$9::bool) as made",
    [type, w.actor, scope.company ?? null, scope.client ?? null, scope.job ?? null, scope.part ?? null, run, payload, false],
  ];
}

export async function numberOf(session: Client, [sql, values]: Call): Promise<number> {
  const { rows } = await session.query(sql, values);
  const number = Number(rows[0]?.made);
  expect(Number.isSafeInteger(number) && number > 0, sql).toBe(true);
  return number;
}
