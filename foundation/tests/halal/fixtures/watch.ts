import { expect } from "vitest";
import { snapshot } from "../../birth/fixtures/scene.ts";
import { one, type Stage } from "../../runs/fixtures/stage.ts";

const records = ["deals", "message_sources", "rulings", "ruling_terms", "screenings", "screening_rulings", "screening_answers"];
const reading = "select " + records.map(table =>
  "(select md5(string_agg(h,'' order by h)) from (select md5(to_jsonb(r)::text) h from os." + table +
  " r) s) as " + table).join(", ");

export async function watch(w: Stage) {
  const birth = await snapshot(w);
  return { ...birth, ...await one(w.reader, reading), wakes: w.wakes.slice() };
}

export async function still<T>(w: Stage, act: () => Promise<T>) {
  const prior = await watch(w);
  try { return await act(); }
  finally { expect(await watch(w)).toEqual(prior); }
}
