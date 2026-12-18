import type { DatabaseError } from "pg";
import { expect } from "vitest";
import {
  checkFailure, constraint, jobTopic, lookResult, looks, numberOf, read, rejection, type RecordOfWork,
} from "./evidence.ts";
import { needs, part, type Call, type Work } from "./work.ts";
import { jobEnded, stageRun } from "./owner-run.ts";

export type Family = "job" | "part";
export type Move = { id: string; from: string; to: string; on?: string; loss?: boolean };
export const move = (id: string, from: string, to: string, on?: string): Move => ({ id, from, to, on });

export function ask(family: Family, id: string | null, to: string | null, actor: string | null,
  on: string | null = null, run: string | null = null): Call {
  return family === "job"
    ? ["select os.job_transition($1::uuid,$2::text,$3::uuid,$4::text,$5::uuid) as made", [id, to, actor, on, run]]
    : ["select os.part_transition($1::uuid,$2::text,$3::uuid,$4::uuid) as made", [id, to, actor, run]];
}

const statusesAndWaits = [
  "received", "routed", "working", "waiting", "delivered", "closed", "cancelled", "failed",
  "ready", "done", "blocked", "need", "ruling", "choice", "approval", "release",
];

export function checkDenial(error: DatabaseError, family: Family, call: Call, rule: string) {
  if (rule === "events_actor_id_fkey") return checkFailure(error, constraint("23503", rule));
  const door = `os.${family}_transition:`;
  checkFailure(error, { code: rule === "22023" ? rule : "OS001", prefix: door });
  let text = error.message.slice(door.length).trimStart();
  if (rule !== "22023") {
    expect(text.match(/^\w+(?:\.\w+)*/)?.[0], error.message).toBe(rule);
    text = text.slice(rule.length);
  }

  // Even an explanation must not disclose a status or a wait the caller didn't supply.
  const [, to] = call[1];
  const on = family === "job" ? call[1][3] : null;
  for (const word of text.toLowerCase().match(/\w+/g) ?? []) {
    if (word !== to && word !== on) expect(statusesAndWaits, error.message).not.toContain(word);
  }
}

export async function denied(w: Work, family: Family, call: Call, rule: string, isolation?: string) {
  const before = await read(w);
  const [id, to, actor] = call[1];
  const from = family === "part" ? before.parts.find((p) => p.id === id)?.status : null;
  const change = typeof id === "string" && typeof from === "string" && typeof to === "string"
    && (from === "working" || to === "working") ? move(id, from, to) : null;
  // Keep the autocommit probe wherever no setup must share its transaction.
  if (isolation) await w.owner.query("begin isolation level " + isolation);
  else if (change) await w.owner.query("begin");
  try {
    if (change) {
      // The owner supplies even an illegal pair's run. Preserve malformed actors.
      const { run } = await stageRun(w, w.owner, before, change);
      call = [call[0], [id, to, actor, run]];
    }
    checkDenial(await rejection(w.owner, call), family, call, rule);
  } finally {
    if (isolation || change) await w.owner.query("rollback");
  }
  expect(await read(w), call[0]).toEqual(before);
}

export const jobDenied = (w: Work, id: string, to: string, rule: string, on?: string) =>
  denied(w, "job", ask("job", id, to, w.actor, on), rule);
export const partDenied = (w: Work, id: string, to: string, rule: string) =>
  denied(w, "part", ask("part", id, to, w.actor), rule);

export function invariant(record: RecordOfWork) {
  const statuses = new Map(record.parts.map((p) => [p.id, p.status]));
  for (const p of record.parts) {
    if (jobEnded(record, p.job_id)) continue;
    const open = record.runs.filter((r) => r.part_id === p.id && r.ended_at === null);
    expect(open, String(p.id)).toHaveLength(p.status === "working" ? 1 : 0);
  }
  for (const edge of record.edges) {
    if (["working", "done", "ready"].includes(String(statuses.get(edge.part_id)))) {
      expect(statuses.get(edge.needs_id), `${edge.part_id} needs ${edge.needs_id}`).toBe("done");
    }
  }
}

// The caller supplies the entire set of moves, including the status left by
// each. The database supplies only the numbers and the instants.
export function checkMove(before: RecordOfWork, after: RecordOfWork, actor: string, made: number,
  family: Family, asked: Move, unasked: Move[] = [], run: string | null = null) {
  const expected = structuredClone(before);
  if (family === "part" && (asked.from === "working" || asked.to === "working")) {
    expect(before.runs.find((r) => r.id === run)?.part_id).toBe(asked.id);
  }
  const added = after.events.filter((e) => !before.events.some((old) => old.id === e.id));
  const order = [asked, ...unasked.slice().sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0)];
  expect(added).toHaveLength(order.length);
  expect(added[0].id).toBe(made);
  for (const [i, change] of order.entries()) {
    const { id, from, to, on } = change;
    const isJob = family === "job" && i === 0;
    const row = (isJob ? expected.jobs : expected.parts).find((r) => r.id === id);
    if (!row) throw new Error("no source row " + id);
    expect(row.status, id).toBe(from);
    const parent = isJob ? row : expected.jobs.find((j) => j.id === row.job_id);
    if (!parent) throw new Error("no job of " + id);
    const event = added[i].id;
    if (row.status_event_id !== null) expect(event).toBeGreaterThan(Number(row.status_event_id));
    row.status = to;
    row.status_event_id = event;
    if (isJob) row.waits_on = on ?? null;
    else if (to === "waiting" && ["failed", "blocked", "done"].includes(from)) row.attempts = 0;
    expected.events.push({
      id: event, type: (isJob ? "job." : "part.") + to, actor_id: actor, happened_at: expect.any(String),
      company_id: parent.company_id, client_id: parent.client_id, own: parent.client_id === null,
      job_id: parent.id, part_id: isJob ? null : id, run_id: run, look_failed: lookResult,
      // These jobs have empty needs. A manual need wait still says how many lack.
      payload: { from, ...(on ? { on } : {}), ...(i ? { after: asked.id } : {}),
        ...(isJob && on === "need" ? { lacking: 0, seat_role: null, tool: null } : {}) },
    });
    if (i === 0) looks(before, after, jobTopic(String(parent.id)), order.length);
  }
  if ((family === "part" && asked.from === "working" && asked.to === "blocked") ||
      (family === "job" && asked.on === "need")) {
    const alert = after.alerts.find((a) => a.event_id === made);
    if (!alert) throw new Error("no alert for event " + made);
    expect(alert.id).toEqual(expect.any(String));
    expected.alerts.push({ id: alert.id, event_id: made });
    expected.alerts.sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  }
  expected.looks = after.looks;
  expect(after, `${family} ${asked.from} → ${asked.to}`).toStrictEqual(expected);
  invariant(after);
}

export async function taken(w: Work, family: Family, asked: Move, others: Move[] = [], actor = w.actor) {
  const before = await read(w);
  if (family === "part" && (asked.from === "working" || asked.to === "working")) {
    await w.owner.query("begin");
    try {
      const { staged, run } = await stageRun(w, w.owner, before, asked);
      const made = await numberOf(w.owner, ask("part", asked.id, asked.to, actor, null, run));
      await w.owner.query("commit");
      checkMove(staged, await read(w), actor, made, family, asked, others, run);
    } catch (error) {
      await w.owner.query("rollback");
      throw error;
    }
    return;
  }
  const made = await numberOf(w.owner, ask(family, asked.id, asked.to, actor, asked.on));
  checkMove(before, await read(w), actor, made, family, asked, others);
}

export const jobMove = (w: Work, id: string, from: string, to: string, on?: string) =>
  taken(w, "job", move(id, from, to, on));
export const partMove = (w: Work, id: string, from: string, to: string, ...others: Move[]) =>
  taken(w, "part", move(id, from, to), others);

// On the third run the owner can now report the loss that reaches the cap.
export async function twoLosses(w: Work, id: string) {
  for (let i = 0; i < 2; i++) {
    await taken(w, "part", { ...move(id, "working", "ready"), loss: true });
    await partMove(w, id, "ready", "working");
  }
}

// Routes to sources, independent of the two verdict tables.
const JOB_ROADS: Record<string, string[]> = {
  received: [], routed: ["routed"], working: ["routed", "working"], waiting: ["routed", "waiting"],
  delivered: ["routed", "working", "delivered"], closed: ["routed", "working", "delivered", "closed"],
  failed: ["failed"], cancelled: ["cancelled"],
};

export async function reachJob(w: Work, id: string, status: string) {
  let from = "received";
  for (const to of JOB_ROADS[status]) {
    await jobMove(w, id, from, to, to === "waiting" ? (w.outward ? "need" : "release") : undefined);
    from = to;
  }
}

const PART_ROADS: Record<string, string[]> = {
  waiting: [], ready: ["ready"], working: ["ready", "working"],
  done: ["ready", "working", "done"], failed: ["ready", "working", "failed"],
};

export async function reachPart(w: Work, id: string, status: string) {
  let from = "waiting";
  for (const to of PART_ROADS[status]) {
    await partMove(w, id, from, to);
    from = to;
  }
}

// Leave the cause failed. Where a blocked source may return, the case
// repairs that cause through its own door before asking for the return.
export async function block(w: Work, parent: string, id: string) {
  const cause = await part(w, parent, { mandatory: false });
  await needs(w, parent, id, cause);
  await reachPart(w, cause, "working");
  await partMove(w, cause, "working", "failed", move(id, "waiting", "blocked"));
  return cause;
}
