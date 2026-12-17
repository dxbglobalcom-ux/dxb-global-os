import { existsSync } from "node:fs";
import { expect } from "vitest";
import type { Step } from "../../bench/fixtures/ordered-steps.ts";
import { ready } from "../../runs/fixtures/stage.ts";
import { alive } from "../fixtures/process.ts";
import { scene } from "../fixtures/scene.ts";
import { until } from "../fixtures/time.ts";

export function stops(test: Step) {
  scene(test, "stop() during a silent initial trial ends it with no claim and returns zero", async (s, w) => {
    const room = s.room();
    room.mode("mute");
    const { part } = await ready(w);
    const child = room.start();
    await until("live trial before begun", () => room.messages().some(m => !m.run && alive(m.pid)));
    await s.stop(child);
    await room.empty();
    expect(s.net.calls("run_claim")).toHaveLength(0);
    expect(await s.state(part)).toEqual({ attempts: 0, outcomes: [], status: "ready" });
  });

  scene(test, "stop() during reconnect returns zero without waiting for the database to come back", async s => {
    const room = s.room();
    const child = room.start();
    await s.beat();
    const [loop] = s.net.live("loop");
    const [ear] = s.net.live("ear");
    s.net.refuse = "53300";
    const before = s.net.attempts.length;
    loop.cut();
    await until("old pair gone and reconnect refused", () =>
      loop.closed && ear.closed && s.net.attempts.length > before);
    await s.stop(child);
    expect(s.net.calls("listen")).toHaveLength(1);
  });

  scene(test, "stop() while reconnect LISTEN is in flight returns zero and claims nothing", async (s, w) => {
    const room = s.room();
    const child = room.start();
    await s.beat();
    const reconnect = s.net.trap("listen", "hold");
    s.net.live("loop")[0].cut();
    const listen = await reconnect();
    await until("reconnect awaiting the LISTEN reply", () => !!listen.release);
    const from = s.net.asks.length;
    const { part } = await ready(w);
    child.kill("SIGUSR2");
    await until("driver called stop before the reply", () => existsSync(room.path + ".stopping") || child.closed);
    if (!listen.line.closed) listen.release!();
    await child.ended(0, "stop during LISTEN");
    expect(s.net.calls("run_claim", from)).toHaveLength(0);
    expect(await s.state(part)).toEqual({ attempts: 0, outcomes: [], status: "ready" });
  });

  for (const twice of [false, true]) {
    scene(test, (twice ? "double" : "single") + " stop() waits for work settling one second after abort, exits zero",
      async (s, w) => {
        const room = s.room();
        room.mode("settle");
        const { part } = await ready(w);
        const child = room.start(1);
        const seat = await room.seat(part);
        await s.beat();
        await s.stop(child, twice ? "SIGHUP" : "SIGUSR2");
        expect(room.saw(seat.pid, "stop"), "stop delivered").toBe(true);
        expect(room.saw(seat.pid, "aborted"), "work signalled").toBe(true);
        expect(room.saw(seat.pid, "settled"), "work settled before exit").toBe(true);
        expect(room.read(seat.pid, "exit")).toBe(0);
        expect(s.net.calls("run_end")).toHaveLength(0);
        await s.outcome(part, null);
      });
  }
}
