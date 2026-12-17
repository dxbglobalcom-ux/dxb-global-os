import { unlinkSync } from "node:fs";
import { join } from "node:path";
import { expect } from "vitest";
import type { Step } from "../../bench/fixtures/ordered-steps.ts";
import { ready } from "../../runs/fixtures/stage.ts";
import { alive } from "../fixtures/process.ts";
import { scene } from "../fixtures/scene.ts";
import { interval, limit, until } from "../fixtures/time.ts";

export function starts(test: Step) {
  scene(test, "four failed starts share one retry, only a real begun restores four seats", async (s, w) => {
    const room = s.room();
    room.mode("barrier");
    for (let i = 0; i < 4; i++) await ready(w);
    const child = room.start(4);
    await s.beat();
    await until("four runs waiting before begun", () => room.seats().length >= 4);
    const first = room.seats();
    expect(first.map(m => m.part).sort()).toEqual([...w.parts].sort());
    expect(first.every(m => alive(m.pid) && !room.saw(m.pid, "begun"))).toBe(true);
    const trials = () => room.messages().filter(m => !m.run);
    const claims = () => s.net.calls("run_claim").length;
    const retry = async (turn: number, failedAt: number, delay: number) => {
      const expected = 4 + turn;
      await s.wake();
      expect(claims(), "no claims while waiting for trial " + turn).toBe(expected - 1);
      await until("successful retry trial " + turn, () => trials().length >= turn + 1, limit.long);
      interval("retry trial " + turn, performance.now() - failedAt, delay);
      await until("one real start after trial " + turn, () => room.seats().length >= expected);
      await s.wake();
      expect(trials()).toHaveLength(turn + 1);
      expect(trials().every(m => room.saw(m.pid, "begun") && !alive(m.pid))).toBe(true);
      expect(claims(), "no second claim before a real begun").toBe(expected);
      const live = room.seats().filter(m => alive(m.pid));
      expect(live).toHaveLength(1);
      expect(room.saw(live[0].pid, "begun")).toBe(false);
      return live[0];
    };

    expect(trials()).toHaveLength(1);
    const wave = performance.now();
    room.write("fail-wave", "fail");
    for (const { part } of first) expect(await s.outcome(part, "broken")).toBe("ready");
    unlinkSync(join(room.dir, "fail-wave"));
    const fifth = await retry(1, wave, 30_000);
    const failed = performance.now();
    room.order(fifth.pid, "fail");
    expect(await s.outcome(fifth.part, "broken", "broken")).toBe("ready");
    const repaired = await retry(2, failed, 60_000);
    room.mode("frame");
    room.order(repaired.pid, "begin");
    await until("repaired run said begun", () => room.saw(repaired.pid, "begun"));
    await s.wake();
    await until("three more workers after repair", () => room.pids("work").length >= 3);
    expect(claims()).toBe(9);
    expect(room.seats().filter(m => alive(m.pid)).map(m => m.part).sort()).toEqual([...w.parts].sort());
    for (const { part } of first) {
      const losses = part === fifth.part ? ["broken", "broken"] : ["broken"];
      await s.outcome(part, ...losses, null);
    }
    await s.stop(child);
  });
}
