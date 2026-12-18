import { expect } from "vitest";
import type { Scene } from "../../birth/fixtures/scene.ts";
import { one } from "../../runs/fixtures/stage.ts";
import type { Seat } from "./answers.ts";

export type Finding = {
  answer: "passed" | "asked" | "refused";
  about: string | null;
  quote: string | null;
  links: { ruling_id: string; named: boolean; term: number | null }[];
};

export async function record(w: Scene, s: Seat, finding: Finding) {
  const { answer, about, quote, links } = finding;
  const { id: actor } = await one(w.reader, "select id from os.principals where agent_id=$1", [w.otherAgent]);
  const row = await one(w.reader, "select * from os.screenings where run_id=$1", [s.run]);
  expect(row).toEqual({ id: expect.any(String), number: expect.any(String), job_id: s.job, part_id: s.part,
    ...(w.outward ? { subject: "order", artifact: null, manifest_hash: null, delivery_run: null } : {}),
    run_id: s.run, answer, about, quote, ruling_at: s.at, screened_by: actor, screened_at: expect.any(Date) });
  const related = await w.reader.query("select * from os.screening_rulings where screening_id=$1", [row.id]);
  expect(related.rows).toHaveLength(links.length);
  for (const link of links) expect(related.rows).toContainEqual({ screening_id: row.id, answer, ...link });
  const events = await w.reader.query(`select e.type,e.actor_id,e.run_id,e.job_id,e.payload,e.look_failed,a.id alert
    from os.events e left join os.alerts a on a.event_id=e.id where e.payload->>'screening'=$1`, [row.id]);
  // The new wait names its own screening. Both events carry the same
  // identity, but the alert belongs only to the question.
  const identity = { actor_id: actor, run_id: s.run, job_id: s.job, look_failed: null };
  const bound = w.outward && answer === "asked";
  expect(events.rows).toHaveLength(answer === "passed" ? 0 : bound ? 2 : 1);
  if (answer !== "passed") expect(events.rows).toContainEqual({
    ...identity, type: "screen." + answer, alert: answer === "asked" ? expect.any(String) : null,
    payload: { screening: row.id, rulings: links.length },
  });
  if (bound) expect(events.rows).toContainEqual({
    ...identity, type: "job.waiting", alert: null,
    payload: { from: "working", on: "ruling", screening: row.id, subject: "order" },
  });
  return row.id as string;
}
