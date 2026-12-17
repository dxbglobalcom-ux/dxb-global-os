import { expect } from "vitest";
import { clearRun, question } from "../../halal/fixtures/answers.ts";
import { ready } from "../../halal/fixtures/first.ts";
import { call, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { scene as plain, type Scene, type Step } from "./scene.ts";

// The screen's own refusal cases still need a bare type and no rulings.
export function scene(body: (w: Scene) => Promise<void>, start = true) {
  return plain(async w => {
    await ready(w);
    await body(w);
  }, start);
}

export const check = (test: Step, title: string, body: (w: Scene) => Promise<void>) =>
  test(title, 90_000, () => scene(body));

// A second type with the same two places, but no book.
export async function copyPlaces(w: Scene, type: string) {
  expect((await w.owner.query(`insert into os.job_type_parts
    (job_type_id,place,kind,origin,rule,mandatory,lane,cap,seat_role_id,headline,body)
    select $1,place,kind,origin,rule,mandatory,lane,cap,seat_role_id,headline,body
    from os.job_type_parts where job_type_id=$2 and place in (1,2)`, [type, w.type])).rowCount).toBe(2);
}

export async function screening(w: Scene, job: string) {
  const { id } = await one(w.reader, "select id from os.parts where job_id=$1 and rule='halal.screen'", [job]);
  return id as string;
}

export async function clear(w: Scene, job: string) {
  const part = await screening(w, job);
  const run = await take(w, part);
  await clearRun(w, run);
  expect(await scalar(w.engine, "run_end", run, "done")).toBe("done");
  return part;
}

export async function doubt(w: Scene, job: string) {
  const run = await take(w, await screening(w, job));
  const { ruling_at } = await one(w.engine, ...call("rulings_read", run));
  expect(await scalar(w.engine, "screen_report", run, "doubt", ruling_at, null, "Ziv torva")).toBe("asked");
  expect(await scalar(w.engine, "run_end", run, "done")).toBe("done");
  return question(w, run);
}
