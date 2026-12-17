import { expect } from "vitest";
import { add, born, mail, type Row, type Scene, type Step } from "../../birth/fixtures/scene.ts";
import { check as screened, clear } from "../../birth/fixtures/screened.ts";
import { open as opening, opened } from "../../birth/fixtures/part-opening.ts";
import { master } from "../../halal/fixtures/answers.ts";
import { watch as prior } from "../../halal/fixtures/watch.ts";
import { call, one, scalar, take, type Stage } from "../../runs/fixtures/stage.ts";
import { refusal, rejected, rpc, signIn } from "../../memory/fixtures/doors.ts";
import { risky } from "../../memory/fixtures/samples.ts";

// Share the sign-in used by the screening and the ruling writer.
export { rpc, signIn, rejected, refusal, risky, opening };
export const open = (w: Scene, job: string, changes: Row = {}) => opened(w, job, changes);
export type Kind = "choice" | "approval";
export const rules = { choice: "ceo.choice", approval: "client.approval" };

export function check(test: Step, title: string, body: (w: Scene) => Promise<void>) {
  screened(test, title, async w => {
    w.giver = await add(w, "principals", { kind: "external", contact_id: w.contact });
    await body(w);
  });
}

export async function start(w: Scene, changes: Row = {}) {
  const job = await born(w, { ...mail(w), ...changes });
  await clear(w, job);
  return master(w, job);
}

// Independent Python hashlib vectors for page.txt containing Leaf (no newline).
export const list = "artifact 1\nb83382a973db8ecae8dcf9e6a712895ab07adb074833dc4b823676c4716f8658 4 page.txt\n";
export const hash = "a2d35c1df8878d3a9f631878791dbdc6884f97508b457cdc22ef3eeb532805ef";

export async function make(w: Scene, run: string, name = "leaf", base = 0, about = "Sheet", files = list) {
  const result = await one(w.engine, ...call("artifact_put", run, name, base, about, files));
  const values = Object.values(result);
  expect(values).toEqual([expect.any(Number)]);
  return values[0] as number;
}

export async function end(w: Scene, run: string) {
  expect(await scalar(w.engine, "run_end", run, "done")).toBe("done");
}

export async function gate(w: Scene, job: string, kind: Kind, cap = 3) {
  const part = await open(w, job, { origin: "class", rule: rules[kind], seat_role: w.seat, cap });
  const run = await take(w, part);
  expect(await one(w.reader, "select agent_id from os.runs where id=$1", [run])).toEqual({ agent_id: w.agent });
  return { job, part, run };
}

export async function ask(w: Scene, run: string, kind: Kind, artifacts: number[], about = "Choose") {
  const id = await scalar(w.engine, "artifact_ask", run, kind, about, artifacts);
  expect(id).toMatch(/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/);
  return id;
}

const tables = ["artifacts", "artifact_checks", "asks", "ask_versions", "choices", "verdicts", "approvals"];
const reading = "select " + tables.map(t =>
  "(select md5(string_agg(h,'' order by h)) from (select md5(to_jsonb(r)::text) h from os." + t + " r) s) as " + t
).join(", ");

export async function watch(w: Stage) {
  const work = await prior(w);
  return { ...work, ...await one(w.reader, reading), wakes: w.wakes.slice() };
}

export async function still<T>(w: Stage, act: () => Promise<T>) {
  const before = await watch(w);
  try { return await act(); }
  finally { expect(await watch(w)).toEqual(before); }
}

export async function deny(w: Stage, query: ReturnType<typeof call>, rule: string, c = w.engine) {
  const door = /os\.(\w+)\(/.exec(query[0])![1];
  const fields = await still(w, () => rejected(c, query));
  expect(JSON.stringify(fields).includes(risky)).toBe(false);
  return refusal(door, rule, fields);
}
