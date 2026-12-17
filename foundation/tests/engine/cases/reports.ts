import { expect } from "vitest";
import type { Step } from "../../bench/fixtures/ordered-steps.ts";
import { one, ready } from "../../runs/fixtures/stage.ts";
import { alive } from "../fixtures/process.ts";
import { scene } from "../fixtures/scene.ts";
import { interval, limit, until } from "../fixtures/time.ts";

export function reports(test: Step) {
  scene(test, "a held job delays only its dead seat's report, another job starts, beats and reports", async (s, w) => {
    const room = s.room();
    const held = await ready(w);
    const child = room.start(1);
    const victim = await room.seat(held.part);
    await s.beat();
    await w.reader.query("begin; set local role os_owner");
    try {
      await one(w.reader, "select id from os.jobs where id=$1 for no key update", [held.job]);
      const start = performance.now();
      process.kill(victim.pid, "SIGKILL");
      await w.owner.query("notify os_wake");
      await until("loop's report timed out on the held job", () =>
        s.net.calls("run_end")[0]?.state === "55P03", limit.progress);
      const report = s.net.calls("run_end")[0];
      interval("loop lock timeout", report.finished! - report.at, 1000);
      const from = s.net.asks.length;
      const other = await ready(w);
      await until("other job claimed and subsequent beat committed with first row still held", () => {
        const claim = s.net.calls("run_claim", from).find(a => a.answer === "taken");
        return !!claim?.committed && s.net.calls("liveness_beat", from).some(a => a.at >= claim.committed! && !!a.committed);
      }, limit.progress);
      expect(performance.now() - start, "claim and beat within seconds of death").toBeLessThan(limit.progress);
      const second = await room.seat(other.part);
      room.window("full");
      await s.wake();
      process.kill(second.pid, "SIGKILL");
      await until("second broken report passes the blocked first", async () =>
        (await s.state(other.part)).outcomes[0] === "broken", limit.progress);
      expect(await s.outcome(other.part, "broken")).toBe("ready");
      expect(await s.outcome(held.part, null)).toBe("working");
    } finally { await w.reader.query("rollback"); }
    await s.wake();
    expect(await s.outcome(held.part, "broken")).toBe("ready");
    expect(s.net.calls("run_end").filter(a => a.committed && a.line.role === "loop")).toHaveLength(2);
    await s.stop(child);
  });

  scene(test, "a seat waits twenty seconds for a job lock, then retries its answer", async (s, w) => {
    const room = s.room();
    const held = await ready(w);
    const child = room.start(1);
    const seat = await room.seat(held.part);
    await w.owner.query("begin");
    try {
      await one(w.owner, "select id from os.jobs where id=$1 for no key update", [held.job]);
      room.order(seat.pid, "done");
      await until("seat lock timeout", () => s.net.calls("run_end")[0]?.state === "55P03");
      const end = s.net.calls("run_end")[0];
      interval("seat lock timeout", end.finished! - end.at, 20_000);
      expect(end.line.role).toBe("seat");
      await s.outcome(held.part, null);
    } finally { await w.owner.query("rollback"); }
    expect(await s.outcome(held.part, "done")).toBe("done");
    await s.stop(child);
  });

  scene(test, "done without asking at a choice gate: frame exits one, loop reports broken once", async (s, w) => {
    const room = s.room();
    const ordinary = await ready(w);
    const gate = await ready(w, undefined, { origin: "class", rule: "ceo.choice" });
    const child = room.start(2);
    const control = await room.seat(ordinary.part);
    const seat = await room.seat(gate.part);
    room.window("full");
    await s.wake();
    room.order(control.pid, "done");
    expect(await s.outcome(ordinary.part, "done")).toBe("done");
    const from = s.net.asks.length;
    room.order(seat.pid, "done");
    expect(await s.outcome(gate.part, "broken")).toBe("ready");
    await room.empty();
    expect(room.read(control.pid, "exit"), "ordinary work").toBe(0);
    expect(room.read(seat.pid, "exit"), "law refused done").toBe(1);
    expect(s.net.calls("run_end", from).map(a => [a.line.role, a.state, !!a.committed]))
      .toEqual([["seat", "OS001", false], ["loop", undefined, true]]);
    await s.stop(child);
  });

  scene(test, "40P01 at the loop's broken report is retried once without losing another worker", async (s, w) => {
    const room = s.room();
    const victim = await ready(w);
    const witness = await ready(w);
    const child = room.start();
    const dead = await room.seat(victim.part);
    const other = await room.seat(witness.part);
    room.window("full");
    await s.wake();
    const collision = s.net.trap("run_end", { code: "40P01" }, "loop");
    process.kill(dead.pid, "SIGKILL");
    await collision();
    expect(await s.outcome(victim.part, "broken")).toBe("ready");
    expect(s.net.calls("run_end").map(a => a.state)).toEqual(["40P01", undefined]);
    expect(alive(other.pid)).toBe(true);
    room.window("free");
    await s.wake();
    const retry = await room.seat(victim.part, "work", dead.pid);
    room.order(retry.pid, "done");
    expect(await s.outcome(victim.part, "broken", "done")).toBe("done");
    await s.stop(child);
  });
}
