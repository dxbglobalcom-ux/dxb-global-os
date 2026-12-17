import { expect } from "vitest";
import { born, first, own, type Scene } from "../../birth/fixtures/scene.ts";
import { clear } from "../../birth/fixtures/screened.ts";
import { call, one, take } from "../../runs/fixtures/stage.ts";

// An internal job with no client, deal, route or files. Use the actual birth
// instructions and machine claim so the worker is the opening service itself.
export async function probe(w: Scene) {
  await first(w, { place: 3, origin: "class", rule: "test.probe", lane: "machine", seat_role_id: w.seat });
  const job = await born(w, own(w));
  await clear(w, job);
  const { id: part } = await one(w.reader, "select id from os.parts where job_id=$1 and rule='test.probe'", [job]);
  const run = await take(w, part, "machine");
  expect(await one(w.reader, "select agent_id,opened_by from os.runs where id=$1", [run]))
    .toEqual({ agent_id: null, opened_by: w.service });
  const { rows } = await w.engine.query(...call("desk_read", run, 20_000));
  expect(rows.some(row => row.section === "spec" && row.whole)).toBe(true);
  const slice: string = rows[0].slice_key;
  expect(slice, "desk_read returns a slice_key for every row")
    .toEqual(expect.stringMatching(/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/));
  expect(rows.every(row => row.slice_key === slice)).toBe(true);
  return { job, part: part as string, run, slice };
}
