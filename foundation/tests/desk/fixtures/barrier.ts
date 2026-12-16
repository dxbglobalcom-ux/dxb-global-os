import { setTimeout as pause } from "node:timers/promises";
import { DatabaseError, type Client } from "pg";
import { expect } from "vitest";
import { checkExplanation } from "../../runs/fixtures/explanation.ts";
import { engine, one, stage, type Stage } from "../../runs/fixtures/stage.ts";
import { expectReference, snapshot, type Step } from "./desk.ts";

export const endings = ["commit", "rollback"] as const;
type End = typeof endings[number];

export function pair(test: Step, title: string, body: (w: Stage, other: Client) => Promise<void>) {
  test(title, 30_000, () => stage((w) => engine(async (other) => {
    try {
      await body(w, other);
    } finally {
      await Promise.all([other, w.engine, w.owner].map((c) => c.query("rollback")));
    }
  })));
}

const pid = async (c: Client): Promise<number> => (await one(c, "select pg_backend_pid() as pid")).pid;

// Waiters on the same row can queue behind a tuple lock held by another
// waiter. Trace every path to the specific holder, in one server reading.
const blocked = `
  with recursive queue(waiter, blocker) as (
    select p, unnest(pg_blocking_pids(p)) from unnest($1::int[]) p
    union
    select waiter, unnest(pg_blocking_pids(blocker)) from queue
  )
  select count(distinct waiter)::int as n from queue where blocker=$2`;

export async function together<T>(w: Stage, holder: Client, waiters: Client[], end: End,
  act: (c: Client, index: number) => Promise<T>, during?: () => Promise<void>, untilAnswer: boolean | "cancel" = false) {
  const blocker = await pid(holder);
  const pids = await Promise.all(waiters.map(pid));
  expect(new Set([blocker, ...pids]).size).toBe(1 + waiters.length);
  let finished = false;
  const tasks = waiters.map((c, i) => act(c, i).finally(() => { finished = true; }));
  const settled = Promise.allSettled(tasks);
  const replies = Promise.all(tasks);
  replies.catch(() => undefined);
  try {
    // A cancelled send has no race against a clock. Its trigger stays
    // blocked until the observer signals it or the holder rolls back.
    const deadline = untilAnswer === "cancel" ? Infinity : performance.now() + 5_000;
    for (;;) {
      const row = await one(w.reader, blocked, [pids, blocker]);
      if (row.n === pids.length) break;
      if (finished || performance.now() > deadline) {
        if (finished && tasks.length === 1) await replies;
        throw new Error(`Observed ${row.n} of ${pids.length} waiting behind backend ${blocker}`);
      }
      await pause(2);
    }
    if (during) await during();
    if (untilAnswer) await replies;
    else expect(finished, "a waiter finished before release").toBe(false);
    await holder.query(end);
    return await replies;
  } finally {
    await holder.query("rollback");
    await settled;
  }
}

export async function meet<T>(w: Stage, holder: Client, waiter: Client, end: End,
  act: () => Promise<T>, during?: () => Promise<void>, untilAnswer: boolean | "cancel" = false) {
  const [answer] = await together(w, holder, [waiter], end, act, during, untilAnswer);
  return answer;
}

// Keep the job locked through the answer and its independent snapshot.
// On a regression, observe the wait itself and free the caller in cleanup.
export async function withoutWaiting<T>(w: Stage, job: string, act: () => Promise<T>) {
  const caller = await pid(w.engine);
  let settled: Promise<unknown> | undefined;
  await w.owner.query("begin");
  try {
    await one(w.owner, "select id from os.jobs where id=$1 for update", [job]);
    let finished = false;
    const reply = act().finally(() => { finished = true; });
    settled = Promise.allSettled([reply]);
    while (!finished) {
      const row = await one(w.owner, "select pg_backend_pid() = any(pg_blocking_pids($1)) as waiting", [caller]);
      expect(row.waiting, "the foreign caller queued on the job").toBe(false);
    }
    return await reply;
  } finally {
    await w.owner.query("rollback");
    await settled;
  }
}

// A committed winner can legitimately change the second session's view.
// Account for its exact event, broadcast and wake counts. Verify the loser's
// own transaction aborted before any client cleanup and no wake came from it.
const effects = {
  none: [],
  desk: ["desk_entries", "messages"],
  owner: ["jobs"],
  start: ["engines"],
  cancel: ["jobs", "events", "messages"],
  claim: ["parts", "runs", "events", "messages"],
  sweep: ["engines", "parts", "runs", "events", "messages", "wakes"],
};

export async function refusedAfterWait(w: Stage, holder: Client, waiter: Client, end: End,
  winner: keyof typeof effects, door: string, rule: string, act: () => Promise<unknown>,
  during?: () => Promise<void>) {
  const before = await snapshot(w);
  const counts = () => one(w.reader, `select
    (select count(*)::int from realtime.messages) as messages,
    (select count(*)::int from os.events) as events,
    (select count(*)::int from os.desk_entries) as entries`);
  const previous = await counts();
  const backend = await pid(holder);
  await waiter.query("begin");
  try {
    const { xid } = await one(waiter, "select pg_current_xact_id()::text as xid");
    const error = await meet(w, holder, waiter, end, async () => {
      try {
        await act();
      } catch (caught) {
        if (caught instanceof DatabaseError) return caught;
        throw caught;
      }
      throw new Error("accepted instead of " + rule);
    }, during);
    expect(error.code, error.message).toBe("OS001");
    checkExplanation(error.message, "os." + door + ": " + rule + ":", []);
    expect(error.message).not.toMatch(/rival_alpha|rival_beta|private_original|private_attempt/i);
    if (rule === "desk.not_in_force") expectReference(error.message, "the entry replaced");
    expect(await one(w.reader, "select pg_xact_status($1::xid8) as state", [xid])).toEqual({ state: "aborted" });
    const after: Record<string, unknown> = await snapshot(w);
    const allowed: string[] = effects[winner];
    for (const [table, digest] of Object.entries(before)) {
      if (!allowed.includes(table)) expect(after[table], table).toEqual(digest);
    }
    expect(await counts()).toEqual({
      messages: previous.messages + Number(allowed.includes("messages")),
      events: previous.events + Number(allowed.includes("events")),
      entries: previous.entries + Number(allowed.includes("desk_entries")),
    });
    expect(w.wakes.slice(before.wakes.length)).toEqual(winner === "sweep" ? [{ pid: backend, payload: "" }] : []);
  } finally {
    await waiter.query("rollback");
  }
}

// A SKIP LOCKED caller must finish while a genuine conflicting waiter
// is still blocked on the held job. Neither elapsed time nor a sleep proves it.
export async function whileHeld(w: Stage, job: string, end: End, during: () => Promise<void>) {
  await meet(w, w.engine, w.owner, end,
    () => one(w.owner, "select id from os.jobs where id=$1 for no key update", [job]), during);
}
