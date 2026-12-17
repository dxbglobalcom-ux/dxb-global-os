import { expect } from "vitest";
import { one, stage, tick, type Stage } from "../../runs/fixtures/stage.ts";
import type { Step } from "../../bench/fixtures/ordered-steps.ts";
import { Relay } from "./relay.ts";
import { Room, type Child } from "./process.ts";
import { limit, until } from "./time.ts";

export function scene(test: Step, label: string, body: (s: Scene, w: Stage) => Promise<void>) {
  test(label, limit.test, () => stage(async w => {
    const s = new Scene(w);
    await s.net.open();
    try {
      await body(s, w);
      for (const room of s.rooms) {
        await room.empty();
        expect(room.messages().every(m => m.clean && m.same && m.argv), "seat IPC only, private login").toBe(true);
      }
      await until("all engine, clock and seat sockets closed", () => !s.net.live().length, limit.exit);
      expect(s.net.faults, "wire or transaction errors").toEqual([]);
    } finally {
      try { await s.net.close(); }
      finally { await Promise.all(s.rooms.map(room => room.clean())); }
    }
  }, false));
}

export class Scene {
  net = new Relay();
  rooms: Room[] = [];
  w: Stage;
  constructor(w: Stage) { this.w = w; }
  room() {
    const room = new Room(this.net.address());
    this.rooms.push(room);
    return room;
  }
  async beat(from = 0) {
    await until("committed liveness beat", () => this.net.calls("liveness_beat", from).some(a => !!a.committed));
  }
  async wake() {
    const from = this.net.asks.length;
    await this.w.owner.query("notify os_wake");
    await this.beat(from);
    return from;
  }
  async state(part: string) {
    return one(this.w.reader, `select p.status,p.attempts,
      array(select r.outcome from os.runs r where r.part_id=p.id order by r.number) outcomes
      from os.parts p where p.id=$1`, [part]);
  }
  async outcome(part: string, ...expected: (string | null)[]) {
    await until("run history " + part + " " + expected.join(","),
      async () => {
        const { outcomes } = await this.state(part);
        return outcomes.length >= expected.length && (expected.at(-1) === null || outcomes[expected.length - 1] !== null);
      });
    const row = await this.state(part);
    expect(row.outcomes, "run outcomes for " + part).toEqual(expected);
    expect(row.attempts, "counted losses for " + part).toBe(expected.filter(x => x === "broken" || x === "lost").length);
    return row.status as string;
  }
  async life() {
    return (await one(this.w.reader, "select life from os.engines where principal_id=$1", [this.w.service])).life;
  }
  async look(run: string, count: number) {
    const before = this.net.asks.length;
    await tick(this.w);
    await this.w.owner.query("notify os_wake");
    const elapsed = async () => (await one(this.w.reader, `select (e.looks-r.renewed_look)::int n
      from os.runs r join os.engines e on e.principal_id=r.opened_by where r.id=$1`, [run])).n;
    await until("engine look " + count, async () => await elapsed() >= count);
    expect(await elapsed(), "lease age").toBe(count);
    if (count < 4) await this.beat(before);
    if (count < 4) expect((await one(this.w.reader, "select outcome from os.runs where id=$1", [run])).outcome).toBeNull();
  }
  async stop(child: Child, signal: NodeJS.Signals = "SIGUSR2") {
    const from = this.net.asks.length;
    child.kill(signal);
    await child.ended(0);
    expect(this.net.calls("run_claim", from).length, "no claim after stop").toBe(0);
  }
}
