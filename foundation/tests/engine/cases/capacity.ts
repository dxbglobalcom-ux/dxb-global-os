import { expect } from "vitest";
import type { Step } from "../../bench/fixtures/ordered-steps.ts";
import { ready, scalar } from "../../runs/fixtures/stage.ts";
import { alive } from "../fixtures/process.ts";
import { scene } from "../fixtures/scene.ts";
import { until } from "../fixtures/time.ts";

export function capacity(test: Step) {
  for (const [reading, age, allowed] of [
    ["free", 595000, 2], ["free", 605000, 1], ["full", 595000, 0], ["full", 605000, 1],
    ["free", -595000, 2], ["free", -605000, 1], ["full", -595000, 0], ["full", -605000, 1],
    ["null", 0, 1], ["throw", 0, 1],
  ] as const) {
    scene(test, `window ${reading} age ${age} ms allows ${allowed}, full never cuts a worker`, async (s, w) => {
      const room = s.room();
      room.window(reading, age);
      for (let i = 0; i < 3; i++) await ready(w);
      const child = room.start();
      await s.beat();
      await s.wake();
      expect(s.net.calls("run_claim").length, "limit before claiming").toBe(allowed);
      await until("allowed seats started", () => room.pids("work").length >= allowed);
      const workers = room.pids("work");
      expect(workers).toHaveLength(allowed);
      if (reading === "throw") expect(/window|refus/i.test(child.err + child.out), "window error reported").toBe(true);
      room.window("full");
      const from = await s.wake();
      expect(s.net.calls("run_claim", from)).toHaveLength(0);
      expect(workers.every(pid => alive(pid) && !room.saw(pid, "stop"))).toBe(true);
      room.window("null");
      for (const pid of workers) room.order(pid, "done");
      await until("old seats gone", () => workers.every(pid => !alive(pid)));
      await s.wake();
      await until("one replacement", () => room.pids("work").length > workers.length);
      expect(room.pids("work").filter(alive)).toHaveLength(1);
      await s.stop(child);
    });
  }

  scene(test, "a completed row does not free capacity while its process lives", async (s, w) => {
    const room = s.room();
    room.mode("raw");
    const a = await ready(w);
    const b = await ready(w);
    const child = room.start(1);
    const first = await room.seat(a.part, "first");
    await until("first child begun", () => room.saw(first.pid, "begun"));
    expect(await scalar(w.engine, "run_end", first.run, "done")).toBe("done");
    const start = await s.wake();
    expect(s.net.calls("run_claim", start)).toHaveLength(0);
    expect((await s.state(b.part)).status).toBe("ready");
    expect(alive(first.pid)).toBe(true);
    process.kill(first.pid, "SIGKILL");
    await until("broken after committed end", () => s.net.calls("run_end").some(a => a.state === "OS001"));
    await s.wake();
    await room.seat(b.part, "first");
    expect(await s.outcome(a.part, "done")).toBe("done");
    await s.stop(child);
  });
}
