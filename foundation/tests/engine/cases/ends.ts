import { expect } from "vitest";
import type { Step } from "../../bench/fixtures/ordered-steps.ts";
import { one, ready } from "../../runs/fixtures/stage.ts";
import { alive } from "../fixtures/process.ts";
import { scene } from "../fixtures/scene.ts";
import { interval, limit, until } from "../fixtures/time.ts";

export function ends(test: Step) {
  scene(test, "raised, killed and exit 23 lose exactly once each, third blocks with a single alert", async (s, w) => {
    const room = s.room();
    const { part } = await ready(w);
    const child = room.start(1);
    const outcomes: string[] = [];
    for (const order of ["raise", "kill", "exit"]) {
      await until("next working seat for " + order, () => room.pids("work").some(alive));
      const [pid] = room.pids("work").filter(alive);
      room.window("full");
      await s.wake();
      if (order === "kill") process.kill(pid, "SIGKILL");
      else room.order(pid, order);
      outcomes.push("broken");
      expect(await s.outcome(part, ...outcomes)).toBe(outcomes.length === 3 ? "blocked" : "ready");
      await until("worker ended", () => !alive(pid));
      if (order !== "kill") expect(room.read(pid, "exit")).toBe(order === "raise" ? 0 : 23);
      room.window("free");
      await s.wake();
    }
    expect(s.net.calls("run_end").map(a => a.line.role)).toEqual(["seat", "loop", "loop"]);
    expect(await one(w.reader, `select e.type,r.number from os.alerts a join os.events e on e.id=a.event_id
      join os.runs r on r.id=e.run_id where e.part_id=$1`, [part])).toEqual({ type: "part.blocked", number: 3 });
    await s.stop(child);
  });

  for (const mode of ["zero", "raw"]) {
    scene(test, `${mode}: no report, lost only at look four, gone before replacement claim`, async (s, w) => {
      const room = s.room();
      room.mode(mode);
      const { part } = await ready(w);
      const child = room.start(1);
      const first = await room.seat(part, "first");
      await until("raw seat begun", () => room.saw(first.pid, "begun"));
      if (mode === "zero") await until("silent exit", () => !alive(first.pid));
      await s.beat();
      for (let i = 1; i < 4; i++) await s.look(first.run!, i);
      expect(alive(first.pid)).toBe(mode === "raw");
      expect(s.net.calls("run_end")).toHaveLength(0);
      room.mode("frame");
      s.net.requireGoneByClaim(() => !alive(first.pid));
      const replacement = s.net.trap("run_claim", "hold");
      await s.look(first.run!, 4);
      const claim = await replacement();
      expect(alive(first.pid), "old seat before claim reply").toBe(false);
      await until("replacement claim", () => !!claim.release);
      expect(claim.answer).toBe("taken");
      claim.release!();
      const worker = await room.seat(part);
      room.order(worker.pid, "done");
      expect(await s.outcome(part, "lost", "done")).toBe("done");
      await s.stop(child);
    });
  }

  scene(test, "a channel closed by a live child ends it and counts one broken run", async (s, w) => {
    const room = s.room();
    room.mode("disconnect");
    const { part } = await ready(w);
    const child = room.start(1);
    const first = await room.seat(part, "first");
    room.window("full");
    await until("disconnected seat gone", () => !alive(first.pid), limit.exit);
    expect(await s.outcome(part, "broken")).toBe("ready");
    await s.stop(child);
  });
}

export function delivery(test: Step) {
  scene(test, "bad delivery: no claims, beats and sweeps continue, trials at 30 and 60, repair", async (s, w) => {
    const room = s.room();
    room.mode("broken");
    const { part } = await ready(w);
    const child = room.start();
    await until("initial trial failed", () => room.pids("exit").length === 1);
    const first = performance.now();
    await s.wake();
    await s.wake();
    await until("second trial failed", () => room.pids("exit").length >= 2);
    const second = performance.now();
    interval("first trial retry", second - first, 30000);
    expect(s.net.calls("engine_sweep").length).toBeGreaterThanOrEqual(2);
    expect(s.net.calls("liveness_beat").length).toBeGreaterThanOrEqual(2);
    expect(s.net.calls("run_claim")).toHaveLength(0);
    expect(await s.state(part)).toEqual({ attempts: 0, outcomes: [], status: "ready" });
    expect(/fail|refus|broken|start|exit/i.test(child.out + child.err)).toBe(true);
    room.mode("frame");
    await until("repaired third trial", () => room.messages().some(m => m.run === null), limit.long);
    interval("second trial retry", performance.now() - second, 60000);
    const worker = await room.seat(part);
    room.order(worker.pid, "done");
    expect(await s.outcome(part, "done")).toBe("done");
    await s.stop(child);
  });

  scene(test, "program breaks between parts: one loss, no more claims until successful re-trial", async (s, w) => {
    const room = s.room();
    const first = await ready(w);
    const next = await ready(w);
    const child = room.start(1);
    const seat = await room.seat(first.part);
    room.mode("broken");
    room.order(seat.pid, "done");
    await room.empty();
    await s.wake();
    expect(await s.outcome(next.part, "broken")).toBe("ready");
    const count = s.net.calls("run_claim").length;
    await s.wake();
    expect(s.net.calls("run_claim")).toHaveLength(count);
    room.mode("frame");
    const worker = await room.seat(next.part);
    expect(room.messages().filter(m => !m.run)).toHaveLength(2);
    room.order(worker.pid, "done");
    expect(await s.outcome(next.part, "broken", "done")).toBe("done");
    await s.stop(child);
  });
}

export function mute(test: Step) {
  scene(test, "trial silent for thirty seconds: no claim until another trial at thirty", async (s, w) => {
    const room = s.room();
    room.mode("mute");
    const { part } = await ready(w);
    const child = room.start();
    await until("trial given no run", () => room.messages().length === 1);
    const trial = room.messages()[0];
    const start = performance.now();
    expect(trial.run).toBeNull();
    room.mode("frame");
    await until("mute trial killed", () => !alive(trial.pid));
    const killed = performance.now();
    interval("begun timeout", killed - start, 30000);
    expect(s.net.calls("run_claim")).toHaveLength(0);
    await until("new trial", () => room.messages().length >= 2);
    interval("retry after timeout", performance.now() - killed, 30000);
    expect(room.messages().filter(m => !m.run)).toHaveLength(2);
    const worker = await room.seat(part);
    room.order(worker.pid, "done");
    expect(await s.outcome(part, "done")).toBe("done");
    await s.stop(child);
  });
}
