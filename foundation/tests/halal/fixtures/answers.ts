import { expect } from "vitest";
import type { Client } from "pg";
import { born, mail, scene, type Scene, type Step, type Row } from "../../birth/fixtures/scene.ts";
import { call, claim, move, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { refusal, rejected, rpc } from "../../memory/fixtures/doors.ts";
import { risky } from "../../memory/fixtures/samples.ts";
import type { Answer } from "../../identity/fixtures/the-platform.ts";
import { screeningFirst } from "./first.ts";
import { writeRuling, type Term } from "./rulings.ts";
import { still } from "./watch.ts";

export const decide = (screening: string | null, allow: boolean | null = true, words: string | null = null) =>
  rpc("screen_decide", { screening, allow, words });

export function denied(reply: Answer, rule: string) {
  expect(reply.status).toBe(rule === "42501" ? 403 : 400);
  refusal("screen_decide", rule, reply.body as Row);
  expect(JSON.stringify(reply.body).includes(risky)).toBe(false);
}

export const question = (w: Scene, run: string) =>
  one(w.reader, "select id from os.screenings where run_id=$1 and answer='asked'", [run]).then(row => row.id as string);

export type Seat = { job: string; part: string; run: string; at: string; key: string; ruling: string };
export function worker(test: Step, title: string, body: (w: Scene) => Promise<void>) {
  test(title, 90_000, () => scene(async w => {
    await screeningFirst(w);
    try { await body(w); }
    finally {
      await w.owner.query("rollback");
      await w.engine.query("rollback");
      // Every case begins with no live versions. The next one uses new keys.
      const current = await w.owner.query("select key,version from os.fn_rulings_in_force()");
      for (const { key, version } of current.rows) await writeRuling(w.owner, key, [], { base: version, withdraws: true });
    }
  }));
}

export async function seated(w: Scene, key = w.slug, changes: Row = {}, term: Term = ["quennit", "word"]): Promise<Seat> {
  const { number: at, id: ruling } = await writeRuling(w.owner, key, [term], { covers: "Zevro", refuses: true });
  const job = await born(w, { ...mail(w), headline: "Venoxa", words: "Zorv", ...changes });
  const { id: part } = await one(w.reader, "select id from os.parts where job_id=$1 and rule='halal.screen'", [job]);
  return { job, part, run: await take(w, part), key, at, ruling };
}

export const report = (s: Seat, change: Row = {}) => {
  const p = { run: s.run, answer: "doubt", ruling_at: s.at, ruling: s.key, about: "Ziv torva", quote: null, ...change };
  return call("screen_report", p.run, p.answer, p.ruling_at, p.ruling, p.about, p.quote);
};
export const clear = { answer: "clear", ruling: null, about: null };
export const readRules = (s: Seat) => call("rulings_read", s.run);

export async function deny(w: Scene, q: ReturnType<typeof call>, rule: string, c: Client = w.engine) {
  const fields = await still(w, () => rejected(c, q));
  const door = /os\.(\w+)\(/.exec(q[0])![1];
  expect(JSON.stringify(fields).includes(risky)).toBe(false);
  return refusal(door, rule, fields);
}

export async function speak(w: Scene, s: Seat, change: Row = {}) {
  const result = await one(w.engine, ...report(s, change));
  expect(Object.values(result)).toEqual([change.answer === "clear" ? "passed" : "asked"]);
}
export async function ask(w: Scene, s: Seat, change: Row = {}) {
  await speak(w, s, change);
  return question(w, s.run);
}

export async function status(w: Scene, job: string, state: string, wait: string | null = null) {
  expect(await one(w.reader, "select status,waits_on from os.jobs where id=$1", [job]))
    .toEqual({ status: state, waits_on: wait });
}
export async function nothing(w: Scene) {
  await still(w, async () => {
    expect(await one(w.engine, ...call("needs_sweep"))).toEqual({ answer: "nothing", job: null });
    expect(await claim(w)).toEqual({ answer: "nothing", run: null, job: null, part: null, agent: null });
  });
}
export async function resumed(w: Scene, job: string) {
  expect(await one(w.engine, ...call("needs_sweep"))).toEqual({ answer: "resumed", job });
  await status(w, job, "working");
}
export async function clearRun(w: Scene, run: string) {
  const reading = await w.engine.query(...call("rulings_read", run));
  expect(reading.rows.length).toBeGreaterThan(0);
  expect(await scalar(w.engine, "screen_report", run, "clear", reading.rows[0].ruling_at, null, null, null)).toBe("passed");
}

export async function done(w: Scene, s: Seat) {
  expect(await scalar(w.engine, "run_end", s.run, "done")).toBe("done");
  expect(await one(w.reader, "select status from os.parts where id=$1", [s.part])).toEqual({ status: "done" });
}
export async function again(w: Scene, s: Seat) {
  await move(w, "part", s.part, "waiting");
  await move(w, "part", s.part, "ready");
  return { ...s, run: await take(w, s.part) };
}
export async function master(w: Scene, job: string) {
  const { id: part } = await one(w.reader, "select id from os.parts where job_id=$1 and kind='work'", [job]);
  return { part, run: await take(w, part), job };
}

export const beforeLooks = async (w: Scene) => (await one(w.reader,
  "select array(select id from realtime.messages) ids")).ids as string[];
export async function looks(w: Scene, job: string, ids: string[], n: number) {
  const { rows } = await w.reader.query("select id,topic,event,private,extension,payload from realtime.messages where id<>all($1::uuid[])", [ids]);
  expect(rows).toHaveLength(n);
  for (const row of rows) expect(row).toEqual({ id: expect.any(String), payload: { id: row.id },
    topic: "os:job:" + job, event: "look", private: true, extension: "broadcast" });
}
