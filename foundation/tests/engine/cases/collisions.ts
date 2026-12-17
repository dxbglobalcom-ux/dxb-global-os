import { expect } from "vitest";
import { setTimeout as delay } from "node:timers/promises";
import type { Step } from "../../bench/fixtures/ordered-steps.ts";
import { one, ready } from "../../runs/fixtures/stage.ts";
import { alive } from "../fixtures/process.ts";
import { scene } from "../fixtures/scene.ts";
import { interval, limit, until } from "../fixtures/time.ts";

export function collisions(test: Step) {
  scene(test, "a real job lock outlasts the claim second, a living seat survives and another starts after release", async (s, w) => {
    const room = s.room();
    const active = await ready(w);
    const child = room.start();
    const first = await room.seat(active.part);
    await s.beat();
    const sweep = s.net.trap("engine_sweep", "hold");
    await w.owner.query("notify os_wake");
    const pending = await sweep();
    await until("sweep held before lock", () => !!pending.release);
    await w.owner.query("begin");
    const held = await ready(w);
    await w.reader.query("begin");
    await w.reader.query("set local role os_owner");
    await w.owner.query("commit");
    try {
      await one(w.reader, "select id from os.jobs where id=$1 for no key update", [held.job]);
      pending.release!();
      await until("one second job lock answer", () => s.net.calls("run_claim").some(a => a.answer === "again"));
      const again = s.net.calls("run_claim").find(a => a.answer === "again")!;
      interval("claim lock", again.finished! - again.at, 1000);
      expect(alive(first.pid)).toBe(true);
    } finally { await w.reader.query("rollback"); }
    await room.seat(held.part);
    expect(alive(first.pid)).toBe(true);
    await s.stop(child);
  });

  scene(test, "real deadlock in a seat's end: retry on 40P01, other worker stays and part finishes", async (s, w) => {
    const room = s.room();
    const part = await ready(w);
    const ongoing = await ready(w);
    const child = room.start();
    const victim = await room.seat(part.part);
    const witness = await room.seat(ongoing.part);
    // The loop's new one-second limit can expire before deadlock detection.
    // The seat has twenty seconds. Identify it by the end on the wire.
    const owner = (await one(w.owner, "select pg_backend_pid() as pid")).pid;
    await w.owner.query("begin");
    try {
      await one(w.owner, "select id from os.parts where id=$1 for no key update", [part.part]);
      room.order(victim.pid, "done");
      await until("seat reporting done", () => !!s.net.calls("run_end").length);
      const backend = s.net.calls("run_end")[0].line.pid;
      // The seat already owns the job when it waits for the part. Ask
      // backwards only now, so its deadlock detector is the first armed.
      await until("seat blocked on the part", async () =>
        (await one(w.reader, "select $1::int=any(pg_blocking_pids($2)) blocked", [owner, backend])).blocked);
      await one(w.owner, "select id from os.jobs where id=$1 for no key update", [part.job]);
      await until("server deadlock victim", () => s.net.calls("run_end").some(a => a.state === "40P01"));
    } finally { await w.owner.query("rollback"); }
    expect(await s.outcome(part.part, "done")).toBe("done");
    expect(s.net.calls("run_end").map(a => a.line.role)).toEqual(["seat", "seat"]);
    expect(alive(witness.pid)).toBe(true);
    await s.stop(child);
  });

  for (const [door, code, rule] of [
    ["engine_start", "40001"], ["engine_sweep", "55P03"], ["needs_sweep", "57014"],
    ["run_claim", "40P01"], ["liveness_beat", "40001"],
    ["run_claim", "OS001", "job.need_unmet"], ["needs_sweep", "OS001", "job.need_unmet"],
  ]) {
    scene(test, door + " " + (rule ?? code) + ": collision ends this try only", async (s, w) => {
      const room = s.room();
      const first = await ready(w);
      const initial = door === "engine_start" ? s.net.trap(door, { code }) : null;
      const child = room.start();
      if (initial) await initial();
      const working = await room.seat(first.part);
      await s.beat();
      const barrier = initial ? null : s.net.trap(door, { code, rule });
      await w.owner.query("begin");
      const second = await ready(w);
      await w.owner.query("commit");
      if (barrier) {
        const failed = await barrier();
        const index = s.net.asks.indexOf(failed);
        if (door !== "liveness_beat") {
          await s.beat(index);
          const end = s.net.asks.findIndex((a, i) => i > index && a.door === "liveness_beat");
          expect(s.net.asks.slice(index + 1, end).filter(a => a.door === door)).toHaveLength(0);
        }
        if (rule) await s.wake();
      }
      await room.seat(second.part);
      expect(alive(working.pid)).toBe(true);
      expect(await s.outcome(first.part, null)).toBe("working");
      await s.stop(child);
    });
  }
}

export function again(test: Step) {
  scene(test, "again for one minute: exponential distance, fewer than ten claims, no sleeping past a look", async (s, w) => {
    const room = s.room();
    const part = await ready(w);
    await w.owner.query("begin");
    try {
      await one(w.owner, "select id from os.jobs where id=$1 for no key update", [part.job]);
      const child = room.start();
      await until("first claim", () => !!s.net.calls("run_claim").length);
      await delay(limit.minute);
      const calls = s.net.calls("run_claim");
      expect(calls.length).toBeLessThan(10);
      expect(calls.length).toBeGreaterThanOrEqual(5);
      expect(calls.every(a => a.answer === "again" || !a.finished)).toBe(true);
      const sweeps = s.net.calls("engine_sweep");
      const beats = s.net.calls("liveness_beat");
      for (let i = 1; i < sweeps.length; i++) {
        const target = Math.min(beats[i-1].finished! + 1000 * 2 ** (i-1), sweeps[i-1].at + limit.idleRound);
        interval("again " + i, sweeps[i].at - target, 0);
      }
      expect(room.seats()).toHaveLength(0);
      await w.owner.query("commit");
      await s.wake();
      await room.seat(part.part);
      await s.stop(child);
    } finally { await w.owner.query("rollback"); }
  });
}
