import { expect } from "vitest";
import type { Scene } from "../../birth/fixtures/scene.ts";
import { call, move, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { end, make, open, start, still } from "./world.ts";

export type Seat = { job: string; part: string; run: string };
export type Query = ReturnType<typeof call>;
export const empty = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";
export const blue = "16477688c0e00699c6cfa4497a3612d7e83c532062b64b250fed8908128ed548";
export const blank = {
  files: "artifact 1\n" + empty + " 0 q\n", hash: "e36b93b6fe1bd990c60721152e68665e153e74cac44160be2d9a9238df85c33e",
};
export const ink = {
  files: "artifact 1\n" + blue + " 4 q\n", hash: "b3fb49c8af0e1ab39603831daefa4c1f3b44e8330129c6df7f309af74229b718",
};
export const send = (run: string | null, base = 0, files = ink.files) =>
  call("artifact_put", run, "page", base, "Page", files);
export const judge = (run: string | null, artifact = 1, passed = true, words: string | null = null) =>
  call("artifact_check", run, artifact, passed, words);

export async function inspect(w: Scene, run: string, number: number, version: typeof blank) {
  const result = await still(w, () => w.engine.query(...call("artifact_open", run, number)));
  expect(result.fields.map(f => f.name)).toEqual(["hash", "files"]);
  expect(result.rows).toEqual([version]);
}

export async function read(w: Scene, { job, run }: Seat) {
  const result = await still(w, () => w.engine.query(...call("artifacts_read", run)));
  const inner = await w.owner.query(...call("fn_artifacts", job));
  for (const reply of [result, inner]) {
    expect(reply.fields.map(f => f.name)).toEqual(["number", "name", "version", "about", "hash", "part", "made_by",
      "in_force", "latest", "checked", "chosen", "approved"]);
  }
  expect(inner.rows).toEqual(result.rows);
  return result.rows;
}

export async function work(w: Scene, job: string, kind = "work", seat = w.seat, lane = "seat"): Promise<Seat> {
  const part = await open(w, job, { kind, lane, seat_role: seat, origin: "class", rule: "paper." + kind });
  return { job, part, run: await take(w, part, lane) };
}

export async function made(w: Scene) {
  const s = await start(w);
  expect(await make(w, s.run, "page", 0, "Page", ink.files)).toBe(1);
  await end(w, s.run);
  return s;
}

export async function retake(w: Scene, s: Seat) {
  await move(w, "part", s.part, "waiting");
  await move(w, "part", s.part, "ready");
  return { ...s, run: await take(w, s.part) };
}

export async function breakRun(w: Scene, run: string) {
  expect(await scalar(w.engine, "run_end", run, "broken")).toBe("ready");
  expect(await one(w.reader, "select outcome from os.runs where id=$1", [run])).toEqual({ outcome: "broken" });
}

// Only for the foreign opener. Give the fixture login a service row on this
// disposable instance. Its owner session can seed through the real claim and
// end without giving another login any right to the doors under test.
export async function foreign(w: Scene, part: string, body: (run: string) => Promise<void>) {
  await w.owner.query(`insert into os.principals(id,kind,login) values($1,'service',session_user)
    on conflict(login) do nothing`, [w.id()]);
  const other = await scalar(w.owner, "fn_actor");
  expect(other).toBeTypeOf("string");
  expect(other).not.toBe(w.service);
  const life = await scalar(w.owner, "engine_start");
  const run = await take({ ...w, life }, part, "seat", w.owner);
  try {
    expect(await one(w.reader, "select opened_by from os.runs where id=$1", [run])).toEqual({ opened_by: other });
    await body(run);
  } finally {
    await w.owner.query("rollback");
    expect(await scalar(w.owner, "run_end", run, "broken")).toBe("ready");
  }
}
