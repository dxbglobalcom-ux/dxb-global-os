import { expect } from "vitest";
import { readFileSync, realpathSync } from "node:fs";
import { basename } from "node:path";
import { scopes, members } from "../../wall/fixtures/scopes.ts";
import { ready, job, insert, move, one } from "../../runs/fixtures/stage.ts";
import { book, grant, need, inserted } from "../../workers/fixtures/the-workers.ts";
import type { Step } from "../../bench/fixtures/ordered-steps.ts";
import { scene } from "../fixtures/scene.ts";
import { alive, inspect, type Room, type Message } from "../fixtures/process.ts";
import { limit, until, interval } from "../fixtures/time.ts";

function checkSeat(room: Room, first: Message, parent: number) {
  expect(first).toMatchObject({
    argv: true, same: true, actual: parent, parent, name: room.name,
    fields: ["agent", "connection", "job", "name", "parent", "part", "run"],
  });
  const pid = first.pid;
  inspect(pid, room.address());
  expect(realpathSync("/proc/" + pid + "/exe")).toBe(realpathSync("/proc/" + parent + "/exe"));
  const names = readFileSync("/proc/" + pid + "/environ", "utf8").split("\0").filter(Boolean).map(e => e.split("=")[0]);
  expect(names.every(n => ["LANG", "PATH", "NODE_CHANNEL_FD", "NODE_CHANNEL_SERIALIZATION_MODE"].includes(n)),
    "only channel and locale/path variables").toBe(true);
  expect(first.env).toEqual(["LANG", "PATH"]);
  const scope = scopes(room.name).find(path => members(path).includes(pid));
  expect(scope, "seat in the wall slice").toBeDefined();
  expect(basename(scope!)).toMatch(new RegExp("^dxb-seat-" + room.name + "-[a-z0-9]{12}-run\\.scope$"));
  expect(readFileSync(scope + "/memory.max", "utf8").trim()).toBe(String(512 * 1024 ** 2));
  expect(readFileSync(scope + "/memory.swap.max", "utf8").trim()).toBe("0");
}

export function rounds(test: Step) {
  scene(test, "alone: trial, committed claim, exact IPC, isolated process, done then failed without a push", async (s, w) => {
    const room = s.room();
    const first = await ready(w);
    const second = await ready(w);
    const held = s.net.trap("run_claim", "hold");
    const child = room.start(2, true);
    const ask = await held();
    await until("claim reply held", () => !!ask.release);
    expect(ask.answer).toBe("taken");
    expect(room.pids("entered"), "only the trial before the claim answers").toHaveLength(1);
    expect(room.messages()[0]).toMatchObject({ run: null, agent: null, part: null, job: null,
      actual: child.pid, parent: child.pid, same: true, name: room.name });
    if (ask.committed) expect((await s.state(first.part)).status).toBe("working");
    ask.release!();
    const work = await room.seat(first.part);
    await s.beat();
    expect(ask.committed, "claim committed before work").toBeDefined();
    inspect(child.pid, room.address());
    const seat = room.seats()[0];
    checkSeat(room, seat, child.pid);
    const run = await one(w.reader, "select id,life,agent_id from os.runs where part_id=$1", [first.part]);
    expect(seat).toMatchObject({ ...first, run: run.id, agent: w.agent });
    expect(run.life).toBe(await s.life());
    expect(work).toMatchObject({ ...first, run: run.id, agent: w.agent, name: room.name, same: true,
      fields: ["agent", "connection", "job", "name", "part", "run"] });
    expect(room.seats()).toHaveLength(1);
    expect((await s.state(second.part)).status).toBe("ready");
    expect(s.net.live("seat")).toHaveLength(1);
    expect(s.net.live("loop")).toHaveLength(1);
    expect(s.net.live("ear")).toHaveLength(1);
    expect(s.net.calls("run_renew")[0].line.role).toBe("seat");
    const order = s.net.asks.filter(a => a.line.role !== "clock" && !["other", "begin", "commit"].includes(a.door)
      && a.line.role !== "seat").map(a => a.door);
    expect(order.slice(0, 6)).toEqual(["listen", "engine_start", "engine_sweep", "needs_sweep", "run_claim", "liveness_beat"]);
    expect(s.net.asks.findIndex(a => a.line.role === "clock")).toBeLessThan(s.net.asks.findIndex(a => a.door === "listen"));
    room.order(work.pid, "done");
    expect(await s.outcome(first.part, "done")).toBe("done");
    const next = await room.seat(second.part);
    expect(alive(work.pid)).toBe(false);
    expect(room.read(work.pid, "exit")).toBe(0);
    room.order(next.pid, "failed");
    expect(await s.outcome(second.part, "failed")).toBe("failed");
    await room.empty();
    await s.stop(child, "SIGINT");
    expect(s.net.calls("run_claim").every(a => a.seatLane)).toBe(true);
    const log = child.logs();
    expect(log.some(l => /beg[au]n|start/i.test(l) && l.includes(run.life))).toBe(true);
    expect(log.some(l => /tak(en|e)|claim/i.test(l) && l.includes(run.id))).toBe(true);
    expect(log.some(l => /end|exit/i.test(l) && /code|status|signal|exit|outcome/i.test(l))).toBe(true);
    expect(/end|stop/i.test(log.at(-1)!)).toBe(true);
  });

  scene(test, "wake during a round is kept, coalesced and spaced from its end", async (s, w) => {
    const room = s.room();
    const wait = s.net.trap("liveness_beat", "hold");
    const child = room.start();
    const beat = await wait();
    await until("beat barrier", () => !!beat.release);
    const ear = s.net.live("ear")[0];
    const wakes = ear.wakes;
    await w.owner.query(Array.from({ length: 100 }, (_, i) => `notify os_wake, '${i}'`).join(";"));
    await until("wake burst delivered during beat", () => ear.wakes >= wakes + 100);
    expect(s.net.calls("engine_sweep")).toHaveLength(1);
    const end = performance.now();
    beat.release!();
    await s.beat(s.net.asks.indexOf(beat) + 1);
    interval("wake floor", s.net.calls("engine_sweep")[1].at - end, 200);
    expect(s.net.calls("engine_sweep")).toHaveLength(2);
    await s.stop(child);
  });

  scene(test, "needs drain to nothing, resume, claim only seat, beat last", async (s, w) => {
    const version = w.id();
    await w.owner.query("begin");
    const signing = inserted("books", book(version, w.type, 2, "law/" + w.slug + "/v2.md"));
    if (typeof signing === "string") throw new Error("expected a signed book statement with parameters");
    await w.owner.query(signing[0], [...signing[1]]);
    await w.owner.query(...insert("book_tools", need(version, w.otherSeat, w.tool)));
    await w.owner.query("commit");
    for (let i = 0; i < 2; i++) {
      const parent = await job(w, { book_id: version });
      await move(w, "job", parent, "routed");
      await ready(w, parent);
    }
    const room = s.room();
    const child = room.start();
    await s.beat();
    expect(s.net.calls("needs_sweep").map(a => a.answer)).toEqual(["waits", "waits", "nothing"]);
    expect(s.net.calls("run_claim").map(a => a.answer)).toEqual(["nothing"]);
    await w.owner.query(...insert("seat_role_tools", grant(w.otherSeat, "walled", w.tool, "door")));
    const start = await s.wake();
    expect(s.net.calls("needs_sweep", start).map(a => a.answer)).toEqual(["resumed", "resumed", "nothing"]);
    expect(s.net.calls("run_claim", start).map(a => a.answer)).toEqual(["taken", "taken"]);
    await until("two resumed workers", () => room.pids("work").length === 2);
    await s.stop(child);
  });

  scene(test, "loop claims the second part and beats while the first has not said begun", async (s, w) => {
    const room = s.room();
    room.mode("starting");
    for (let i = 0; i < 2; i++) await ready(w);
    const child = room.start();
    await s.beat();
    await until("two seats at the pre-begun barrier", () => room.seats().length === 2);
    expect(room.seats().every(m => !room.saw(m.pid, "begun") && alive(m.pid))).toBe(true);
    expect(s.net.calls("run_claim").map(a => a.answer)).toEqual(["taken", "taken"]);
    await s.stop(child);
    expect(s.net.calls("run_end")).toHaveLength(0);
  });

  scene(test, "100 parts in one commit, at most four living processes and one run apiece", async (s, w) => {
    const room = s.room();
    const child = room.start(4);
    await s.beat();
    await w.owner.query("begin");
    const first = await ready(w);
    for (let i = 1; i < 100; i++) await ready(w, first.job);
    await w.owner.query("commit");
    const sent = new Set<number>();
    await until("all hundred workers", async () => {
      const working = room.pids("work");
      const live = room.pids("entered").filter(alive);
      expect(live.length, "simultaneously living seat processes").toBeLessThanOrEqual(4);
      if (sent.size || working.length === 4) {
        for (const pid of working) if (!sent.has(pid)) {
          room.order(pid, "done");
          sent.add(pid);
        }
      }
      if (sent.size > 0 && live.length < 4 && sent.size < 100) await w.owner.query("notify os_wake");
      return sent.size === 100;
    }, limit.burst);
    await room.empty();
    expect(room.seats().map(m => m.part).sort()).toEqual([...w.parts].sort());
    expect(await one(w.reader, `select count(*)::int total,count(distinct part_id)::int parts,
      bool_and(outcome='done' and ended_at is not null) complete from os.runs where job_id=$1`, [first.job]))
      .toEqual({ total: 100, parts: 100, complete: true });
    await s.stop(child);
  });
}
