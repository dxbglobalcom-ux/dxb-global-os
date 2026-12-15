import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { engine, move, one, ready, scalar, snapshot, stage, sweep, take, tick, type Stage } from "../fixtures/stage.ts";
import { barrier, endings, loser, pair } from "./barrier.ts";

const none = { answer: "none", run: null, became: null };
const working = { job: "working", part: "working", attempts: 0, outcome: null, ended: false };
const lost = { job: "working", part: "ready", attempts: 1, outcome: "lost", ended: true };

const state = (w: Stage, run: string) => one(w.reader, `
  select j.status as job, p.status as part, p.attempts, r.outcome, r.ended_at is not null as ended
    from os.runs r join os.parts p on p.id=r.part_id join os.jobs j on j.id=r.job_id
   where r.id=$1`, [run]);

// No engine row can be removed. Roll both transactions back in the first
// case so the commit race also starts with no row on this same instance.
export function firstStarts(test: Step) {
  for (const end of ["rollback", "commit"] as const) {
    test("C Two first starts with no engine row, first " + end, LOOK_MS, () => stage((w) => engine(async (other) => {
      expect((await w.reader.query("select * from os.engines")).rows).toEqual([]);
      const read = () => one(w.reader, "select principal_id,life,looks from os.engines");
      const initial = { principal_id: w.service, life: "1", looks: "0" };
      await w.engine.query("begin");
      expect(await scalar(w.engine, "engine_start")).toBe("1");
      await other.query("begin");
      try {
        const second = await barrier(w, w.engine, other, end, "wait", () => scalar(other, "engine_start"));
        if (end === "rollback") {
          expect(second).toBe("1");
          // The second session can actually use life 1 before we undo its insert.
          expect(await sweep(w, other)).toEqual(none);
          await other.query("rollback");
          expect((await w.reader.query("select * from os.engines")).rows).toEqual([]);
        } else {
          expect(second).toBe("2");
          expect(await read()).toEqual(initial);
          await other.query("commit");
          expect(await read()).toEqual({ ...initial, life: "2" });
        }
      } finally {
        await other.query("rollback");
      }
    }), false));
  }
}

function twoEnds(test: Step) {
  const done = { reply: "done", outcome: "done", attempts: 0 };
  const broken = { reply: "ready", outcome: "broken", attempts: 1 };
  for (const [first, second] of [[done, broken], [broken, done]] as const) {
    for (const end of endings) {
      pair(test, `Two run_end calls, ${first.outcome} then ${second.outcome}, first ${end}`, async (w, other) => {
        const run = await take(w, (await ready(w)).part);
        const before = await snapshot(w);
        await w.engine.query("begin");
        expect(await scalar(w.engine, "run_end", run, first.outcome)).toBe(first.reply);
        expect(await snapshot(w)).toEqual(before);
        const last = () => scalar(other, "run_end", run, second.outcome);
        if (end === "commit") {
          await barrier({ ...w, reader: w.owner }, w.engine, other, end, "wait", () =>
            loser(w, other, "run_end: run.not_current", last, "run_end", [second.outcome]));
        } else {
          expect(await barrier(w, w.engine, other, end, "wait", last)).toBe(second.reply);
        }
        const winner = end === "commit" ? first : second;
        expect(await state(w, run)).toEqual({
          job: "working", part: winner.reply, attempts: winner.attempts, outcome: winner.outcome, ended: true,
        });
        expect(w.wakes.slice(before.wakes.length)).toHaveLength(winner === broken ? 1 : 0);
      });
    }
  }
}

export function concurrentEnds(test: Step) {
  twoEnds(test);

  pair(test, "run_end waiting on cancellation commits job_ended without counting broken", async (w, other) => {
    const target = await ready(w);
    const run = await take(w, target.part);
    const before = await snapshot(w);
    await w.owner.query("begin");
    await move(w, "job", target.job, "cancelled");
    expect(await state(w, run)).toEqual(working);
    const reply = await barrier(w, w.owner, other, "commit", "wait", () => scalar(other, "run_end", run, "broken"));
    expect(reply).toBe("job_ended");
    expect(await state(w, run)).toEqual({ ...working, job: "cancelled", outcome: "job_ended", ended: true });
    expect(await snapshot(w)).toMatchObject({ parts: before.parts, alerts: before.alerts, wakes: before.wakes });
  });

  pair(test, "Two sweeps count one due fourth look and each end one silent run", async (w, other) => {
    const a = await take(w, (await ready(w)).part);
    const b = await take(w, (await ready(w)).part);
    const looks = async () => BigInt((await one(w.reader,
      "select looks from os.engines where principal_id=$1", [w.service])).looks);
    const initial = await looks();
    for (let i = 0; i < 3; i++) {
      await tick(w);
      expect(await sweep(w)).toEqual(none);
    }
    await tick(w);
    expect(await looks()).toBe(initial + 3n);
    await w.engine.query("begin");
    const reply = await sweep(w);
    expect(reply).toEqual({ answer: "ended", run: expect.any(String), became: "ready" });
    expect([a, b]).toContain(reply.run);
    const [first, second] = reply.run === a ? [a, b] as const : [b, a] as const;
    // Either order is legal on a tie. Compare at the server's full precision.
    expect(await one(w.reader, `
      select a.renewed_at <= b.renewed_at as oldest from os.runs a, os.runs b
       where a.id=$1 and b.id=$2`, [first, second])).toEqual({ oldest: true });
    expect(await state(w, first)).toEqual(working);
    expect(await looks()).toBe(initial + 3n);
    await other.query("begin");
    const next = await barrier(w, w.engine, other, "commit", "wait", () => sweep(w, other));
    expect(next).toEqual({ answer: "ended", run: second, became: "ready" });
    expect(await looks()).toBe(initial + 4n);
    expect(await state(w, first)).toEqual(lost);
    expect(await state(w, second)).toEqual(working);
    await other.query("commit");
    expect(await looks()).toBe(initial + 4n);
    expect(await state(w, first)).toEqual(lost);
    expect(await state(w, second)).toEqual(lost);
  });
}
