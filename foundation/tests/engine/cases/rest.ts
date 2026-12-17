import { expect } from "vitest";
import { setTimeout as delay } from "node:timers/promises";
import type { Step } from "../../bench/fixtures/ordered-steps.ts";
import { one } from "../../runs/fixtures/stage.ts";
import { scene } from "../fixtures/scene.ts";
import { interval, limit, until } from "../fixtures/time.ts";

export function rest(test: Step) {
  scene(test, "125 seconds idle: one look per idle round, four fresh beats, no seat, no busy claim, clock still writes", async (s, w) => {
    const room = s.room();
    const child = room.start();
    await s.beat();
    const read = () => one(w.reader, `select e.life,e.looks::int,l.observed_at::text,v.xmin::text as version
      from os.engines e cross join os.liveness l cross join os_clock.version v
      where l.login='os_engine' and e.principal_id=$1`, [w.service]);
    const changes = async () => (await w.reader.query(`select relname,n_tup_ins,n_tup_upd,n_tup_del
      from pg_stat_user_tables where schemaname='os' and relname not in ('engines','liveness')
      order by relname`)).rows;
    // Flush writes by the setup sessions before taking the baseline.
    await w.owner.query("select pg_stat_force_next_flush()");
    const before = await changes();
    const states = [await read()];
    const start = performance.now();
    for (let n = 2; n <= 5; n++) {
      await until("idle beat " + n, () => !!s.net.calls("liveness_beat")[n-1]?.committed);
      states.push(await read());
      expect(states[n-1].looks, "look at idle beat " + n).toBe(states[n-2].looks + 1);
      expect(s.net.live("clock").length).toBeGreaterThanOrEqual(1);
      expect(s.net.live("clock").length).toBeLessThanOrEqual(3);
      expect(s.net.live("seat")).toHaveLength(0);
    }
    await delay(Math.max(0, start + limit.rest - performance.now()));
    expect(new Set(states.map(r => r.observed_at)).size).toBe(5);
    expect(new Set(states.map(r => r.life)).size).toBe(1);
    expect(new Set(states.map(r => r.version)).size).toBeGreaterThan(1);
    const rounds = s.net.calls("engine_sweep");
    expect(rounds.length).toBeGreaterThanOrEqual(5);
    for (const [i, sweep] of rounds.entries()) {
      if (i) interval("idle look", sweep.at - rounds[i-1].at, limit.idleRound);
      const doors = s.net.asks.filter(a => a.at >= sweep.at && a.at < (rounds[i+1]?.at ?? Infinity)
        && a.line.role === "loop" && !["other", "begin", "commit"].includes(a.door));
      expect(doors.map(a => a.door)).toEqual(["engine_sweep", "needs_sweep", "run_claim", "liveness_beat"]);
      expect(doors[2].answer).toBe("nothing");
    }
    expect(s.net.calls("other").filter(a => a.line.role === "ear").length).toBeGreaterThanOrEqual(rounds.length);
    expect(room.pids("entered")).toHaveLength(1);
    expect(room.seats()).toHaveLength(0);
    expect(s.net.lines.filter(l => l.role === "loop")).toHaveLength(1);
    expect(s.net.lines.filter(l => l.role === "ear")).toHaveLength(1);
    expect((await one(w.reader, "select count(*)::int n from os_clock.schedule")).n).toBe(0);
    await s.stop(child);
    expect(await changes()).toEqual(before);
  });
}

export function startup(test: Step) {
  for (const code of ["28P01", "28000", "3D000"]) {
    scene(test, code + " refused by name, reported, no retry", async s => {
      s.net.refuse = code;
      const child = s.room().start();
      await child.ended(1);
      expect(child.err.length).toBeGreaterThan(0);
      expect(s.net.attempts).toHaveLength(1);
      expect(s.net.asks).toHaveLength(0);
    });
  }

  scene(test, "clock refuses version 35 once, no life, 3, version 36 starts", async (s, w) => {
    const room = s.room();
    await w.owner.query("update os_clock.version set version=35");
    try {
      const bad = room.start();
      await bad.ended(3);
      expect(s.net.calls("listen")).toHaveLength(0);
      expect(s.net.calls("engine_start")).toHaveLength(0);
      expect(s.net.lines.filter(l => l.role === "clock")).toHaveLength(1);
      expect(bad.logs().some(l => /refus|reject|clock/i.test(l))).toBe(true);
      expect((await one(w.reader, "select version from os_clock.version")).version).toBe(35);
    } finally { await w.owner.query("update os_clock.version set version=36"); }
    const good = room.start();
    await s.beat();
    await s.stop(good);
  });

  scene(test, "database goes away during clock start: a fresh clock, only one life", async s => {
    const room = s.room();
    const lost = s.net.trap("other", "lose", "clock");
    const child = room.start();
    const call = await lost();
    await s.beat();
    expect(call.line.closed).toBe(true);
    expect(s.net.live("clock").length).toBeGreaterThan(0);
    expect(s.net.calls("engine_start")).toHaveLength(1);
    await s.stop(child);
  });

  scene(test, "database unavailable before start: retry 1,2,4,8,16,30,30 then start once", async s => {
    const room = s.room();
    s.net.refuse = "53300";
    const child = room.start();
    await until("eighth opening attempt", () => s.net.attempts.length >= 8, limit.long);
    for (const [n, seconds] of [1, 2, 4, 8, 16, 30, 30].entries()) {
      interval("open retry " + seconds, s.net.attempts[n+1] - s.net.attempts[n], seconds * 1000);
    }
    expect(s.net.calls("engine_start")).toHaveLength(0);
    s.net.refuse = "";
    await s.beat();
    expect(s.net.calls("engine_start")).toHaveLength(1);
    await s.stop(child);
  });
}
