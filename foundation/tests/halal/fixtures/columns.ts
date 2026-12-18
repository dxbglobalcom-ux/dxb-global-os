import { expect } from "vitest";
import type { Client } from "pg";
import { still } from "./watch.ts";
import { type Scene } from "../../birth/fixtures/scene.ts";
import { rejected } from "../../memory/fixtures/doors.ts";

export const columns = {
  rulings: "id:uuid number:int8! key:text base:int4 version:int4 before:int4* withdraws:bool covers:text? reach:text? refuses:bool? " +
    "written_by:uuid written_at:timestamptz signed_in:xid8",
  ruling_terms: "ruling_id:uuid number:integer phrase:text match:text",
  screenings: "id:uuid number:int8! answer:text ruling_at:int8 job_id:uuid part_id:uuid run_id:uuid " +
    "about:text? quote:text? screened_by:uuid screened_at:timestamptz subject:text artifact:int4? manifest_hash:text? delivery_run:uuid*",
  screening_rulings: "screening_id:uuid ruling_id:uuid answer:text named:bool term:int4?",
  screening_answers: "screening_id:uuid asked:text allowed:bool words:text? decided_by:uuid decided_at:timestamptz",
};
export const tables = Object.keys(columns);

export async function denied(w: Scene, query: readonly [string, unknown[]], code: string,
  name?: string, c: Client = w.owner) {
  const error = await still(w, () => rejected(c, query));
  expect(error.code, query[0] + " " + error.message).toBe(code);
  if (name) expect(error.constraint, query[0] + " " + error.message).toBe(name);
  return error;
}

export async function seedFree(w: Scene) {
  for (const t of tables) expect((await w.reader.query("select * from os." + t)).rowCount, t).toBe(0);
}
