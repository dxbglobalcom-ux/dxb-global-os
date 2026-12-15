import { setTimeout as pause } from "node:timers/promises";
import { type Client, DatabaseError } from "pg";
import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { engine, one, snapshot, stage, type Stage } from "../fixtures/stage.ts";
import { checkExplanation } from "../fixtures/explanation.ts";

export const endings = ["commit", "rollback"] as const;
type End = typeof endings[number];
const pid = async (c: Client): Promise<number> => (await one(c, "select pg_backend_pid() as pid")).pid;

export function pair(test: Step, title: string, body: (w: Stage, other: Client) => Promise<void>) {
  test("C " + title, LOOK_MS, () => stage((w) => engine(async (other) => {
    const sessions = [w.owner, w.engine, other];
    try {
      await body(w, other);
    } finally {
      await Promise.all(sessions.map((c) => c.query("rollback")));
    }
  })));
}

// All participants use live sessions. The reader releases a wait only on
// evidence from the server. For SKIP LOCKED the second must instead finish
// while the first still holds its transaction, without a sampled wait.
// In wait-then-skip the callback removes just the initial barrier.
export async function barrier<T>(w: Stage, holder: Client, second: Client, end: End,
  how: "wait" | "skip" | "timeout" | "either" | "wait-then-skip",
  act: () => Promise<T>, beforeRelease?: () => Promise<void>): Promise<T> {
  const blocker = await pid(holder);
  const waiter = await pid(second);
  expect(blocker).not.toBe(waiter);
  let finished = false;
  const pending = act().finally(() => { finished = true; });
  pending.catch(() => undefined);
  async function observe() {
    const deadline = performance.now() + 6_000;
    let blocked = false;
    do {
      const state = await one(w.reader, "select $1::int = any(pg_blocking_pids($2::int)) as blocked", [blocker, waiter]);
      blocked = state.blocked;
      if (blocked || finished) break;
      await pause(2);
    } while (performance.now() < deadline);
    if (finished) await pending; // surface a server error before the barrier assertion
    return blocked;
  }
  let released = false;
  try {
    const blocked = await observe();
    if (how !== "either") expect(blocked, `backend ${waiter} behind ${blocker}`).toBe(how !== "skip");
    if (!blocked) expect(finished, "second finished before release").toBe(true);
    if (how === "timeout") await pending;
    if (beforeRelease) await beforeRelease();
    if (how === "wait-then-skip") {
      expect(await observe(), "waited for the held job").toBe(false);
      expect(finished, "claim answered before the job was released").toBe(true);
    } else if (blocked && how !== "timeout") {
      expect(finished, "still waiting at release").toBe(false);
    }
    await holder.query(end);
    released = true;
    return await pending;
  } finally {
    if (!released) {
      await holder.query("rollback");
      await pending.catch(() => undefined);
    }
  }
}

// A simultaneous commit can legitimately change the reader's snapshot.
// In that case identify the loser's transaction and every wake by its
// source, and account separately for the winner's one permitted look.
const changes = {
  start: ["engines"],
  run_end: ["runs", "parts", "events", "messages", "wakes"],
  sweep: ["engines", "runs", "parts", "events", "messages", "wakes"],
  cancellation: ["jobs", "events", "messages"],
  attempt: ["run_attempts", "messages"],
  call: ["tool_calls", "messages"],
  none: [],
};

export async function loser(w: Stage, c: Client, prefix: string, act: () => Promise<unknown>,
  winner: keyof typeof changes, supplied: unknown[] = []) {
  const before = await snapshot(w);
  const counts = () => one(w.reader, `select
    (select count(*)::int from realtime.messages where topic like 'os:%') as messages,
    (select count(*)::int from os.events) as events`);
  const prior = await counts();
  await c.query("begin");
  try {
    const { xid, backend } = await one(c, "select pg_current_xact_id()::text as xid, pg_backend_pid() as backend");
    try {
      await act();
      throw new Error("accepted instead of " + prefix);
    } catch (error) {
      if (!(error instanceof DatabaseError)) throw error;
      if (prefix === "55P03") expect(error.code, error.message).toBe(prefix);
      else {
        expect(error.code, error.message).toBe("OS001");
        checkExplanation(error.message, "os." + prefix + ":", supplied);
      }
    }
    // Check before our cleanup could itself cause the abort.
    expect(await one(w.reader, "select pg_xact_status($1::xid8) as state", [xid])).toEqual({ state: "aborted" });
    const after: Record<string, unknown> & { wakes: Stage["wakes"] } = await snapshot(w);
    expect(after.wakes.slice(before.wakes.length).some((notice: { pid: number }) => notice.pid === backend)).toBe(false);
    const allowed: string[] = changes[winner];
    for (const [table, digest] of Object.entries(before)) {
      if (!allowed.includes(table)) expect(after[table], table).toEqual(digest);
    }
    const current = await counts();
    expect(current.events - prior.events).toBe(allowed.includes("events") ? 1 : 0);
    expect(current.messages - prior.messages).toBe(allowed.includes("messages") ? 1 : 0);
  } finally {
    await c.query("rollback");
  }
}
