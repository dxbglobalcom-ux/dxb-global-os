import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { setImmediate as turn } from "node:timers/promises";
import { basename } from "node:path";
import { expect } from "vitest";
import { ready } from "../../runs/fixtures/stage.ts";
import type { Step } from "../../bench/fixtures/ordered-steps.ts";
import { scopes, members } from "../../wall/fixtures/scopes.ts";
import { alive, env, inspect, manager, randomName } from "../fixtures/process.ts";
import { scene } from "../fixtures/scene.ts";
import { interval, limit, until } from "../fixtures/time.ts";

export function deaths(test: Step) {
  for (const when of ["claim committed", "starting", "working"]) {
    for (const how of ["SIGKILL", "SIGTERM", "error"] as const) {
      scene(test, `${how} while ${when}: whole scope gone, outage costs zero, done once`, async (s, w) => {
        const room = s.room();
        const { part } = await ready(w);
        const held = when === "claim committed" ? s.net.trap("run_claim", how === "error" ? "fatal" : "hold") : undefined;
        if (when === "starting") room.mode("starting");
        const child = room.start(1);
        let pid: number | undefined;
        if (held) {
          const claim = await held();
          await until("claim committed but not delivered", () => !!claim.committed);
          expect(await s.outcome(part, null)).toBe("working");
          expect(room.seats()).toHaveLength(0);
        } else {
          pid = (await room.seat(part, when === "working" ? "work" : "first")).pid;
          expect(alive(pid)).toBe(true);
        }
        const life = await s.life();
        if (how === "error") {
          if (!held) {
            const hit = s.net.trap("engine_sweep", { code: "XX000" });
            await w.owner.query("notify os_wake");
            await hit();
          }
          await child.ended(1);
          expect(child.err.length, "fatal error told").toBeGreaterThan(0);
        } else {
          child.kill(how);
          if (held && how === "SIGTERM") (await held()).release!();
          await child.ended(how === "SIGKILL" ? how : 0);
          if (how === "SIGTERM" && when === "working") {
            expect(room.saw(pid!, "stop")).toBe(true);
            expect(room.saw(pid!, "aborted")).toBe(true);
          }
        }
        await room.empty();
        if (held) expect(room.seats(), "no seat for withheld claim").toHaveLength(0);
        expect(s.net.calls("run_end"), "engine death must not cost a loss").toHaveLength(0);
        await s.outcome(part, null);
        room.mode("frame");
        const next = room.start();
        const successor = await room.seat(part, "work", pid);
        expect(BigInt(await s.life())).toBe(BigInt(life) + 1n);
        expect(await s.outcome(part, "outage", null)).toBe("working");
        room.order(successor.pid, "done");
        expect(await s.outcome(part, "outage", "done")).toBe("done");
        await s.stop(next);
      });
    }
  }

  scene(test, "kill at first visible spawn after claim, before any begun is required", async (s, w) => {
    const room = s.room();
    const { part } = await ready(w);
    const held = s.net.trap("run_claim", "hold");
    const child = room.start(1);
    const claim = await held();
    await until("claim barrier and trial gone", () => !!claim.release && !room.pids("entered").some(alive));
    const children = () => readFileSync(`/proc/${child.pid}/task/${child.pid}/children`, "utf8")
      .trim().split(/\s+/).filter(Boolean).map(Number);
    const baseline = children();
    const deadline = performance.now() + limit.event;
    claim.release!();
    let spawned: number | undefined;
    while (!(spawned = children().find(pid => !baseline.includes(pid)))) {
      if (performance.now() > deadline) throw new Error("no child after claim");
      await turn();
    }
    child.kill("SIGKILL");
    await child.ended("SIGKILL");
    await until("first child gone even in the spawning window", () => !alive(spawned!), limit.exit);
    await room.empty();
    expect(await s.outcome(part, null)).toBe("working");
    const next = room.start();
    const worker = await room.seat(part, "work", spawned);
    room.order(worker.pid, "done");
    expect(await s.outcome(part, "outage", "done")).toBe("done");
    await s.stop(next);
  });

  scene(test, "SIGKILL cannot leave an uncooperative child or its box, even without the unit", async (s, w) => {
    const room = s.room();
    room.mode("boxed");
    const { part } = await ready(w);
    const child = room.start(1);
    const seat = await room.seat(part, "first");
    await until("box spawned", () => room.saw(seat.pid, "box"));
    const box: number = room.read(seat.pid, "box");
    await until("box has a descendant", () =>
      !!readFileSync(`/proc/${box}/task/${box}/children`, "utf8").trim());
    const pids = scopes(room.name).flatMap(members);
    expect(pids).toContain(box);
    expect(pids.length).toBeGreaterThanOrEqual(3);
    for (const pid of pids) inspect(pid, room.address());
    child.kill("SIGKILL");
    await child.ended("SIGKILL");
    await room.empty();
    expect(pids.filter(alive)).toEqual([]);
    await s.outcome(part, null);
  });

  scene(test, "stop() asks every seat, waits ten seconds then kills a stubborn scope", async (s, w) => {
    const room = s.room();
    room.mode("stubborn");
    for (let i = 0; i < 2; i++) await ready(w);
    const child = room.start();
    await until("both begun", () => room.pids("begun").filter(alive).length === 2);
    const workers = room.seats();
    const start = performance.now();
    await s.stop(child);
    await room.empty();
    interval("forced stop", performance.now() - start, 10000);
    expect(workers.every(m => room.saw(m.pid, "stop"))).toBe(true);
    expect(s.net.calls("run_end")).toHaveLength(0);
    for (const part of w.parts) await s.outcome(part, null);
  });

  scene(test, "same name touches nothing, second name takes life and the first ends with 5", async (s, w) => {
    const room = s.room();
    const { part } = await ready(w);
    const first = room.start();
    const seat = await room.seat(part);
    const life = await s.life();
    const count = s.net.lines.filter(l => l.role !== "clock").length;
    await room.start().ended(4);
    expect(s.net.lines.filter(l => l.role !== "clock").length).toBe(count);
    expect(await s.life()).toBe(life);
    expect(alive(seat.pid)).toBe(true);
    const other = s.room();
    other.window("full");
    const second = other.start();
    await until("other life", async () => await s.life() !== life);
    await w.owner.query("notify os_wake");
    await first.ended(5);
    await room.empty();
    expect(await s.outcome(part, "outage")).toBe("ready");
    await s.stop(second);
  });

  scene(test, "stale scope and folder are gone before database contact, neighbouring owner's survive", async (s, w) => {
    const room = s.room();
    const other = randomName();
    const planted = [room.name, other].map(name => {
      const unit = "dxb-seat-" + name + "-" + randomBytes(6).toString("hex") + "-run.scope";
      const child = spawn("/usr/bin/systemd-run", ["--user", "--scope", "--quiet", "--collect",
        "--slice=dxb-seats.slice", "--unit=" + unit, "--", "/usr/bin/sleep", "180"], { env, stdio: "ignore" });
      const folder = "/tmp/dxb-seat-" + name + "-planted";
      mkdirSync(folder);
      return { child, name, unit, folder };
    });
    try {
      await until("both planted scopes", () => planted.every(p => scopes(p.name)
        .some(path => basename(path) === p.unit && members(path).includes(p.child.pid!))));
      s.net.refuse = "cut";
      const child = room.start();
      await until("database attempt", () => s.net.attempts.length > 0);
      expect(alive(planted[0].child.pid!)).toBe(false);
      expect(alive(planted[1].child.pid!)).toBe(true);
      expect(planted.map(p => existsSync(p.folder)), "stale folder, neighbour's folder").toEqual([false, true]);
      s.net.refuse = "";
      await s.beat();
      expect(alive(planted[1].child.pid!)).toBe(true);
      await s.stop(child);
    } finally {
      for (const { child, name, unit, folder } of planted) {
        rmSync(folder, { recursive: true, force: true });
        if (child.exitCode === null && !child.signalCode) child.kill("SIGKILL");
        if (scopes(name).some(path => basename(path) === unit)) {
          try { manager("stop", unit); } catch { /* checked below */ }
        }
      }
      await until("planted scopes reaped", () => planted.every(p => !scopes(p.name).length && !alive(p.child.pid!)));
    }
  });
}
