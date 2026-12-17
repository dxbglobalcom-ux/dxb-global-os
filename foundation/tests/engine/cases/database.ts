import { readFileSync } from "node:fs";
import { expect } from "vitest";
import type { Step } from "../../bench/fixtures/ordered-steps.ts";
import { one, ready } from "../../runs/fixtures/stage.ts";
import { alive } from "../fixtures/process.ts";
import { scene, type Scene } from "../fixtures/scene.ts";
import type { Line } from "../fixtures/relay.ts";
import { interval, limit, until } from "../fixtures/time.ts";

function current(s: Scene) {
  const [loop] = s.net.live("loop");
  const [ear] = s.net.live("ear");
  expect(!!loop && !!ear && loop !== ear, "separate live engine lines").toBe(true);
  return { loop, ear, from: s.net.asks.length };
}
async function rejoined(s: Scene, prior: ReturnType<typeof current>, life: string) {
  await until("both old lines closed and LISTEN established again", () =>
    prior.loop.closed && prior.ear.closed && !!s.net.calls("listen", prior.from).at(-1)?.finished);
  const listen = s.net.calls("listen", prior.from).at(-1)!;
  await s.beat(s.net.asks.indexOf(listen));
  const next = current(s);
  expect(await s.life()).toBe(life);
  expect(s.net.calls("engine_start")).toHaveLength(1);
  const doors = s.net.asks.slice(prior.from).filter(a => a.line === next.loop && !["begin", "commit", "other"].includes(a.door));
  expect(doors[0].at).toBeGreaterThanOrEqual(listen.finished!);
  expect(doors.map(a => a.door).filter(d => d !== "run_renew").slice(0, 2)).toEqual(["engine_sweep", "needs_sweep"]);
  expect(doors.some(a => a.door === "liveness_beat")).toBe(true);
  return doors;
}

function keepAlive(ear: Line) {
  const row = readFileSync("/proc/net/tcp", "utf8").split("\n").map(line => line.trim().split(/\s+/))
    .find(parts => parseInt(parts[1]?.split(":")[1], 16) === ear.peer && parseInt(parts[2]?.split(":")[1], 16) === ear.port);
  expect(row, "listening client's TCP socket").toBeDefined();
  const [timer, ticks] = row![5].split(":");
  expect(timer, "keepalive armed").toBe("02");
  // /proc/net/tcp reports USER_HZ (100 here).
  expect(parseInt(ticks, 16)).toBeLessThanOrEqual(1100);
  expect(parseInt(ticks, 16)).toBeGreaterThan(500);
}

export function loss(test: Step) {
  scene(test, "both seats finish through an outage, both renewed before claim, clock writes again", async (s, w) => {
    const room = s.room();
    const parts = [await ready(w), await ready(w)];
    const child = room.start(3);
    const workers = await Promise.all(parts.map(p => room.seat(p.part)));
    await s.beat();
    await until("two seat connections", () => s.net.live("seat").length === 2);
    const prior = current(s);
    const life = await s.life();
    const version = async () => (await one(w.reader, "select xmin::text as stamp from os_clock.version")).stamp;
    const logStart = child.out.length;
    s.net.refuse = "53300";
    const count = s.net.attempts.length;
    for (const line of s.net.live()) line.cut();
    await until("database loss reported", () => /lost|down|disconnect|unavail/i.test(child.out.slice(logStart)));
    await until("reconnect refused", () => s.net.attempts.length > count);
    expect(workers.every(m => alive(m.pid) && !room.saw(m.pid, "aborted"))).toBe(true);
    s.net.refuse = "";
    const doors = await rejoined(s, prior, life);
    const claim = doors.findIndex(a => a.door === "run_claim");
    expect(claim).toBeGreaterThan(1);
    expect(doors.slice(0, claim).filter(a => a.door === "run_renew" && a.committed)).toHaveLength(2);
    await until("database back reported after the whole round", () =>
      /back|restor|reconnect|recover/i.test(child.out.slice(logStart)));
    for (const work of workers) room.order(work.pid, "done");
    for (const part of parts) expect(await s.outcome(part.part, "done")).toBe("done");
    const before = await version();
    await until("clock writes again after recovery", async () => await version() !== before);
    expect(s.net.live("clock").length).toBeGreaterThan(0);
    await s.stop(child);
    child.logs();
  });

  scene(test, "clock runtime error reported and the clock keeps writing", async (s, w) => {
    const room = s.room();
    const child = room.start();
    await s.beat();
    const from = (child.out + child.err).length;
    const fault = s.net.trap("other", { code: "XX000" }, "clock");
    await fault();
    await until("reported running clock error", () => (child.out + child.err).length > from);
    const stamp = async () => (await one(w.reader, "select xmin::text as stamp from os_clock.version")).stamp;
    const initial = await stamp();
    await until("clock recovery", async () => await stamp() !== initial);
    expect(s.net.calls("engine_start")).toHaveLength(1);
    await s.stop(child);
  });

  scene(test, "server ends LISTEN, wake missed, whole next round takes the part", async (s, w) => {
    const room = s.room();
    const child = room.start();
    await s.beat();
    const prior = current(s);
    const life = await s.life();
    s.net.refuse = "cut";
    expect(prior.ear.pid).toBeGreaterThan(0);
    expect((await one(w.reader, `select pg_terminate_backend(pid) killed from pg_stat_activity
      where pid=$1 and usename='os_engine' and datname=current_database()`, [prior.ear.pid])).killed).toBe(true);
    await until("terminated ear", () => prior.ear.closed);
    const { part } = await ready(w);
    s.net.refuse = "";
    const doors = await rejoined(s, prior, life);
    expect(doors.find(a => a.door === "run_claim")?.answer).toBe("taken");
    await room.seat(part);
    await s.stop(child);
  });

  scene(test, "silent listening socket stays open, each round probes it with two seconds to answer", async (s, w) => {
    const room = s.room();
    const child = room.start();
    await s.beat();
    const prior = current(s);
    const life = await s.life();
    await until("first listener probe", () => s.net.calls("other").some(a => a.line === prior.ear && !!a.finished));
    keepAlive(prior.ear);
    const hit = s.net.trap("other", "stall", "ear");
    await w.owner.query("notify os_wake");
    const probe = await hit();
    expect(prior.ear.closed).toBe(false);
    await until("silent listener dropped", () => prior.ear.closed);
    interval("listener probe", performance.now() - probe.at, 2000);
    await rejoined(s, prior, life);
    await s.stop(child);
  });

  scene(test, "listener falls silent between rounds: missed notification covered by the idle round", async (s, w) => {
    const room = s.room();
    const child = room.start();
    await s.beat();
    const prior = current(s);
    const life = await s.life();
    const heard = prior.ear.wakes;
    prior.ear.silent = true;
    const { part } = await ready(w);
    expect(prior.ear.closed).toBe(false);
    await rejoined(s, prior, life);
    expect(prior.ear.wakes).toBe(heard);
    const seat = await room.seat(part);
    expect(alive(seat.pid)).toBe(true);
    await s.stop(child);
  });

  scene(test, "loop stands still for 30 seconds, then both lines replaced", async (s, w) => {
    const room = s.room();
    const child = room.start();
    await s.beat();
    const prior = current(s);
    const life = await s.life();
    const hit = s.net.trap("needs_sweep", "stall");
    await w.owner.query("notify os_wake");
    const call = await hit();
    await until("loop unanswered", () => prior.loop.closed);
    interval("loop call", performance.now() - call.at, 30000);
    await rejoined(s, prior, life);
    await s.stop(child);
  });

  for (const code of ["08006", "57P01", "57P02", "57P03", "53100", "53300"]) {
    scene(test, code + " drops both lines, same life continues", async (s, w) => {
      const room = s.room();
      const child = room.start();
      await s.beat();
      const before = current(s);
      const life = await s.life();
      const hit = s.net.trap("engine_sweep", { code });
      await w.owner.query("notify os_wake");
      await hit();
      await rejoined(s, before, life);
      await s.stop(child);
    });
  }
}

export function missingAnswers(test: Step) {
  for (const lost of ["run_claim", "engine_sweep"]) {
    scene(test, "committed " + lost + " reply swallowed: no twins and one loss", async (s, w) => {
      const room = s.room();
      const { part } = await ready(w);
      room.mode("raw");
      const hit = s.net.trap("run_claim", lost === "run_claim" ? "lose" : "hold");
      const child = room.start(1);
      const claim = await hit();
      await until("first claim committed", () => !!claim.committed);
      const run = (await one(w.reader, "select id,life from os.runs where part_id=$1", [part]));
      if (lost === "run_claim") {
        await until("round after claim loss", () => s.net.calls("listen").length === 2);
        await s.beat();
        expect(room.seats()).toHaveLength(0);
      } else {
        claim.release!();
        await room.seat(part, "first");
        await s.beat();
      }
      for (let i = 1; i < 4; i++) await s.look(run.id, i);
      const old = room.seats()[0];
      if (old) expect(alive(old.pid)).toBe(true);
      room.mode("frame");
      const sweep = old && s.net.trap("engine_sweep", "lose");
      if (old) s.net.requireGoneByClaim(() => !alive(old.pid));
      const next = s.net.trap("run_claim", "hold");
      await s.look(run.id, 4);
      if (sweep) {
        const lostSweep = await sweep();
        expect(lostSweep.answer).toBe("ended");
        expect(lostSweep.committed).toBeDefined();
      }
      const replacement = await next();
      await until("second claim held", () => !!replacement.release);
      if (old) {
        expect(alive(old.pid), "old seat gone before successor").toBe(false);
        expect(s.net.calls("run_renew").filter(a => a.line.role === "loop").map(a => a.state)).toEqual(["OS001"]);
      }
      expect(await s.life()).toBe(run.life);
      expect(replacement.answer).toBe("taken");
      replacement.release!();
      const worker = await room.seat(part);
      room.order(worker.pid, "done");
      expect(await s.outcome(part, "lost", "done")).toBe("done");
      await s.stop(child);
    });
  }
}
