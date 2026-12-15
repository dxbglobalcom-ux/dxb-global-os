import { setTimeout as pause } from "node:timers/promises";
import type { Client } from "pg";
import { expect } from "vitest";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { jobTopic, lookResult, looks, numberOf, read, rejection, writer } from "../fixtures/evidence.ts";
import { ask, checkDenial, checkMove, move, reachJob, reachPart, type Family, type Move } from "../fixtures/moves.ts";
import { job, needs, part, withWork, type Work } from "../fixtures/work.ts";

const backend = async (c: Client) => (await c.query("select pg_backend_pid() as pid")).rows[0].pid as number;

// Never release a waiting race on elapsed time. The observer reads the
// server's wait graph. Time only bounds the failure path.
async function overlap<T>(w: Work, end: "commit" | "rollback", wait: boolean, second: (c: Client) => Promise<T>,
  atBarrier?: () => Promise<void>): Promise<T> {
  return onTheInstance(async (other) => {
    await other.query("set role os_owner");
    await other.query("set statement_timeout = '12s'");
    const holder = await backend(w.owner);
    const waiter = await backend(other);
    expect(waiter).not.toBe(holder);
    let ended = false;
    const pending = second(other).finally(() => { ended = true; });
    pending.catch(() => undefined);
    let released = false;
    try {
      let blocked = false;
      const until = performance.now() + 8_000;
      do {
        const { rows } = await w.reader.query("select $1::int = any(pg_blocking_pids($2::int)) as blocked", [holder, waiter]);
        blocked = rows[0].blocked;
        if (blocked || ended) break;
        await pause(5);
      } while (performance.now() < until);
      expect(blocked, "the first backend blocks the second").toBe(wait);
      if (!wait) expect(ended, "second finished with the first still open").toBe(true);
      if (atBarrier) await atBarrier();
      await w.owner.query(end);
      released = true;
      return await pending;
    } finally {
      if (!released) {
        await w.owner.query("rollback");
        await pending.catch(() => undefined);
      }
    }
  });
}

async function held(w: Work, family: Family, first: Move) {
  const before = await read(w);
  await w.owner.query("begin");
  const made = await numberOf(w.owner, ask(family, first.id, first.to, w.actor));
  const inside = await read(w, w.owner);
  checkMove(before, inside, w.actor, made, family, first);
  expect(await read(w), "nothing visible before commit").toEqual(before);
  return { before, inside };
}

export function atOnce(test: Step) {
  test("L8 An event naming a held job finishes before release", LOOK_MS, () => withWork(async (w) => {
    const id = await job(w);
    const { before } = await held(w, "job", move(id, "received", "routed"));
    const number = await overlap(w, "rollback", false, (c) => numberOf(c, writer(w, { job: id })));
    const after = await read(w);
    expect(after.jobs).toEqual(before.jobs);
    expect(after.events).toEqual([expect.objectContaining({ id: number, job_id: id, type: "job.routed", look_failed: lookResult })]);
    looks(before, after, jobTopic(id), 1);
  }));

  for (const end of ["commit", "rollback"] as const) {
    test("L8 Job waits for routing " + end, LOOK_MS, () => withWork(async (w) => {
      const id = await job(w);
      const { before, inside } = await held(w, "job", move(id, "received", "routed"));
      const call = ask("job", id, "working", w.giver);
      if (end === "commit") {
        const made = await overlap(w, end, true, (c) => numberOf(c, call));
        checkMove(inside, await read(w), w.giver, made, "job", move(id, "routed", "working"));
      } else {
        checkDenial(await overlap(w, end, true, (c) => rejection(c, call)), before, "job", call, "job.no_such_move");
        expect(await read(w)).toEqual(before);
      }
    }));

    test("L8 Delivery waits for completion " + end, LOOK_MS, () => withWork(async (w) => {
      const id = await job(w);
      await reachJob(w, id, "working");
      const p = await part(w, id);
      await reachPart(w, p, "working");
      const { before, inside } = await held(w, "part", move(p, "working", "done"));
      const call = ask("job", id, "delivered", w.giver);
      if (end === "commit") {
        const made = await overlap(w, end, true, (c) => numberOf(c, call));
        checkMove(inside, await read(w), w.giver, made, "job", move(id, "working", "delivered"));
      } else {
        checkDenial(await overlap(w, end, true, (c) => rejection(c, call)), before, "job", call, "job.mandatory_part_not_done");
        expect(await read(w)).toEqual(before);
      }
    }));
  }

  test("L8 Second completion alone readies the shared dependent", LOOK_MS, () => withWork(async (w) => {
    const parent = await job(w);
    await reachJob(w, parent, "working");
    const dependent = await part(w, parent);
    const a = await part(w, parent);
    const b = await part(w, parent);
    await needs(w, parent, dependent, a);
    await needs(w, parent, dependent, b);
    await reachPart(w, a, "working");
    await reachPart(w, b, "working");
    const { inside } = await held(w, "part", move(a, "working", "done"));
    const made = await overlap(w, "commit", true, (c) => numberOf(c, ask("part", b, "done", w.giver)));
    checkMove(inside, await read(w), w.giver, made, "part", move(b, "working", "done"), [move(dependent, "waiting", "ready")]);
  }));

  test("L8 Part waits without holding its row and sees cancellation", LOOK_MS, () => withWork(async (w) => {
    const parent = await job(w);
    await reachJob(w, parent, "working");
    const p = await part(w, parent);
    await reachPart(w, p, "working");
    const { inside } = await held(w, "job", move(parent, "working", "cancelled"));
    const call = ask("part", p, "done", w.giver);
    const error = await overlap(w, "commit", true,
      (c) => rejection(c, call),
      async () => {
        expect((await w.owner.query("select id from os.parts where id=$1 for update nowait", [p])).rows).toEqual([{ id: p }]);
      });
    checkDenial(error, inside, "part", call, "part.job_ended");
    expect(await read(w)).toEqual(inside);
  }));
}
