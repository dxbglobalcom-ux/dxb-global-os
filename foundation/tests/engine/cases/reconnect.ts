import { expect } from "vitest";
import type { Step } from "../../bench/fixtures/ordered-steps.ts";
import { one, ready } from "../../runs/fixtures/stage.ts";
import { alive } from "../fixtures/process.ts";
import { scene } from "../fixtures/scene.ts";
import { interval, until } from "../fixtures/time.ts";

export function reconnect(test: Step) {
  for (const [code, when] of [["28P01", "start"], ["28000", "start"], ["3D000", "end"]]) {
    scene(test, code + " refused to seat at " + when + ": exit 3, engine 1, outage costs zero, replacement finishes",
      async (s, w) => {
        const room = s.room();
        const { part } = await ready(w);
        const hold = s.net.trap("run_claim", "hold");
        const child = room.start(1);
        const claim = await hold();
        await until("trial passed and claim committed", () => !!claim.release);
        const life = await s.life();
        const loop = s.net.live("loop")[0];
        const ear = s.net.live("ear")[0];
        let before = s.net.attempts.length;
        if (when === "start") {
          s.net.refuse = code;
          claim.release!();
        } else {
          claim.release!();
          const seat = await room.seat(part);
          await until("seat renewed on its own connection", () => !!s.net.calls("run_renew")[0]?.committed);
          before = s.net.attempts.length;
          s.net.refuse = code;
          s.net.live("seat")[0].cut();
          room.order(seat.pid, "done");
        }
        await until("seat connection refused", () => s.net.attempts.length > before);
        const seat = await room.seat(part, "first");
        await child.ended(1, "engine after seat login refusal");
        await room.empty();
        expect(room.read(seat.pid, "exit"), "seat login refusal").toBe(3);
        expect(child.err.length > 0 || child.logs().some(l => /refus|denied|login/i.test(l)), "refusal reported").toBe(true);
        expect(s.net.calls("listen").map(a => a.line === ear)).toEqual([true]);
        expect(s.net.calls("run_claim").map(a => a.line === loop)).toEqual([true]);
        expect(s.net.calls("run_end"), "no report for the machine's fault").toHaveLength(0);
        await s.outcome(part, null);
        s.net.refuse = "";
        const next = room.start(1);
        const replacement = await room.seat(part, "work", seat.pid);
        expect(await s.life()).not.toBe(life);
        await s.outcome(part, "outage", null);
        room.order(replacement.pid, "done");
        expect(await s.outcome(part, "outage", "done")).toBe("done");
        await s.stop(next);
      });
  }

  scene(test, "three incomplete rounds: reconnect at 1, 2, 4, report back and reset only after a beat", async (s, w) => {
    const child = s.room().start();
    await s.beat();
    const life = await s.life();
    const offset = child.out.length;
    const back = () => child.out.slice(offset).split("\n").filter(l => /back|restor|reconnect|recover/i.test(l));
    const failures = [1, 2, 4].map(seconds => ({
      seconds, hit: s.net.trap("liveness_beat", { code: "08006" }),
    }));
    const good = s.net.trap("liveness_beat", "hold");
    await w.owner.query("notify os_wake");
    for (const [i, failure] of failures.entries()) {
      const failed = await failure.hit();
      const from = s.net.asks.indexOf(failed) + 1;
      await until("LISTEN after failed round " + (i + 1), () => !!s.net.calls("listen", from)[0]?.finished);
      const listen = s.net.calls("listen", from)[0];
      interval("reconnect " + (i + 1), listen.at - failed.finished!, 1000 * failure.seconds);
      expect(failed.line.closed, "old loop gone").toBe(true);
    }
    const beat = await good();
    await until("good beat reply withheld", () => !!beat.release);
    expect(back().length, "no recovery message before the first complete round").toBe(0);
    beat.release!();
    await until("recovery announced after beat", () => back().length > 0);
    expect(await s.life()).toBe(life);
    const once = s.net.trap("engine_sweep", { code: "08006" });
    await w.owner.query("notify os_wake");
    const again = await once();
    const from = s.net.asks.indexOf(again) + 1;
    await s.beat(from);
    interval("distance reset after a whole round", s.net.calls("listen", from)[0].at - again.finished!, 1000);
    expect(s.net.calls("engine_start")).toHaveLength(1);
    await s.stop(child);
  });

  scene(test, "collision on reconnect: both live runs renewed before even the first claim", async (s, w) => {
    const room = s.room();
    room.mode("raw");
    const a = await ready(w);
    const b = await ready(w);
    const child = room.start(3);
    await s.beat();
    const seats = await Promise.all([a, b].map(p => room.seat(p.part, "first")));
    await until("two raw seats begun", () => seats.every(m => room.saw(m.pid, "begun")));
    await s.look(seats[0].run!, 1);
    const renewed = async () => (await one(w.reader, `select count(*)::int n from os.runs r
      join os.engines e on e.principal_id=r.opened_by
      where r.id=any($1::uuid[]) and r.renewed_look=e.looks and r.ended_at is null`,
      [seats.map(m => m.run)])).n;
    expect(await renewed(), "neither raw seat renews itself").toBe(0);
    const listen = s.net.trap("listen", "hold");
    s.net.live("loop")[0].cut();
    const barrier = await listen();
    await until("new listener held", () => !!barrier.release);
    const third = await ready(w);
    const from = s.net.asks.length;
    const collision = s.net.trap("run_renew", { code: "55P03" });
    const first = s.net.trap("run_claim", "hold");
    barrier.release!();
    await collision();
    const claim = await first();
    await until("first claim after reconnect", () => !!claim.release);
    expect(claim.answer).toBe("taken");
    expect(s.net.calls("run_renew", from).filter(a => a.committed && a.committed <= claim.at).length,
      "two successful renewals before the claim").toBeGreaterThanOrEqual(2);
    expect(await renewed(), "each distinct living run renewed").toBe(2);
    expect(seats.every(m => alive(m.pid))).toBe(true);
    claim.release!();
    const next = await room.seat(third.part, "first");
    await until("third seat begun", () => room.saw(next.pid, "begun"));
    await s.beat(s.net.asks.indexOf(claim));
    await s.stop(child);
  });
}
