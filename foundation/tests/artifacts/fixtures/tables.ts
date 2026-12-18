import { DatabaseError, type Client } from "pg";
import { expect } from "vitest";
import { born, mail, type Scene } from "../../birth/fixtures/scene.ts";
import { screeningFirst } from "../../halal/fixtures/first.ts";
import { writeRuling } from "../../halal/fixtures/rulings.ts";
import { watch } from "./world.ts";

export const columns = {
  artifacts: "job_id:uuid number:int4 name:text base:int4 version:int4 before:int4* about:text files:text hash:text " +
    "part_id:uuid run_id:uuid made_by:uuid made_at:timestamptz",
  artifact_checks: "job_id:uuid artifact:int4 number:int8! part_id:uuid run_id:uuid passed:bool words:text? " +
    "checked_by:uuid checked_at:timestamptz",
  asks: "id:uuid kind:text number:int8! job_id:uuid part_id:uuid run_id:uuid about:text asked_by:uuid asked_at:timestamptz sending:uuid?",
  ask_versions: "ask_id:uuid artifact:int4 job_id:uuid place:integer",
  choices: "ask_id:uuid kind:text picked:int4? words:text? decided_by:uuid decided_at:timestamptz",
  approvals: "ask_id:uuid kind:text job_id:uuid artifact:int4 company_id:uuid client_id:uuid deal_id:uuid " +
    "source_id:uuid use_id:uuid channel_id:uuid authority_id:uuid contact_id:uuid party_id:uuid given_by:uuid " +
    "approved:bool words:text? source_key:text digest:text said_at:timestamptz given_at:timestamptz received_at:timestamptz",
  verdicts: "number:int8! request_id:uuid job_id:uuid artifact:int4 level:text? words:text given_by:uuid given_at:timestamptz",
};
export const tables = Object.keys(columns);
export const changed = ["desk_inputs", "tool_calls"];
export async function denied(w: Scene, query: readonly [string, unknown[]], code: string, c: Client = w.owner) {
  const prior = await watch(w);
  let error;
  try { await c.query(...query); }
  catch (e) { error = e; }
  expect(await watch(w), query[0]).toEqual(prior);
  if (!(error instanceof DatabaseError)) throw error ?? new Error("accepted: " + query[0]);
  expect(error.code, query[0] + " " + error.message).toBe(code);
  return error;
}

// The same call on a clean chain and after 0022, with no supplied list
// of versions from either job_open or fn_first_parts.
export async function birth(w: Scene) {
  await screeningFirst(w);
  await writeRuling(w.owner, w.slug, [], { inTransaction: true });
  const job = await born(w, mail(w));
  const entries = await w.reader.query(`select number,kind,headline from os.desk_entries
    where job_id=$1 order by number`, [job]);
  expect(entries.rows).toEqual([
    { number: 1, kind: "brief", headline: "Commission" },
    { number: 2, kind: "terms", headline: "What is owed, and when it is done" },
    { number: 3, kind: "card", headline: "Kept of this client: 0" },
    { number: 4, kind: "spec", headline: "Vellun" }, { number: 5, kind: "spec", headline: "First" },
  ]);
  expect((await w.reader.query(`select p.kind,p.rule,p.status from os.parts p join os.desk_entries e
    on p.id=e.part_id and p.job_id=e.job_id where p.job_id=$1 order by e.number`, [job])).rows).toEqual([
    { kind: "check", rule: "halal.screen", status: "ready" }, { kind: "work", rule: null, status: "waiting" },
  ]);
  return job;
}
