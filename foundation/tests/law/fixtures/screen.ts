import { expect } from "vitest";
import { reportOrder } from "../../birth/fixtures/screened.ts";
import { writeRuling } from "../../halal/fixtures/rulings.ts";
import { rpc } from "../../memory/fixtures/doors.ts";
import { engine, one, scalar } from "../../runs/fixtures/stage.ts";
import { jobTopic, lookResult, looks, read, type RecordOfWork } from "./evidence.ts";
import { jobDenied, partMove, reachPart } from "./moves.ts";
import { part, type Work } from "./work.ts";

// A doubt writes the question and its alert before the waiting event.
// Compare the whole observation just as for a single move of the law.
async function waiting(w: Work, before: RecordOfWork, job: string, part: string, run: string, actor: string) {
  const { id } = await one(w.reader,
    "select id from os.screenings where job_id=$1 and run_id=$2 and answer='asked'", [job, run]);
  const after = await read(w);
  const added = after.events.slice(before.events.length);
  expect(added).toHaveLength(2);
  const [asked, held] = added;
  expect(held.id).toBeGreaterThan(asked.id);
  const common = { actor_id: actor, company_id: w.company, client_id: w.client, own: false,
    job_id: job, run_id: run, happened_at: expect.any(String), look_failed: lookResult };
  looks(before, after, jobTopic(job), 2);
  expect(after).toStrictEqual({
    ...before, looks: after.looks,
    jobs: before.jobs.map(j => j.id === job
      ? { ...j, status: "waiting", status_event_id: held.id, waits_on: "ruling" } : j),
    events: [...before.events,
      { ...common, id: asked.id, type: "screen.asked", part_id: part, payload: { screening: id, rulings: 0 } },
      { ...common, id: held.id, type: "job.waiting", part_id: null, payload: { from: "working", on: "ruling" } }],
    alerts: [{ id: expect.any(String), event_id: asked.id }],
  });
  return id;
}

// Use the law's staged run so another case's ready part cannot take the claim.
// The actual engine reads and reports, and only his signed-in answer lifts the hold.
export async function screen(w: Work, job: string, answer: "clear" | "doubt") {
  await writeRuling(w.owner, w.slug);
  // Staged jobs bypass birth. Give the worker its two original entries through the same desk door.
  const terms = { output: "Vora", done: "Luma", measure: "Quen" };
  for (const [kind, body] of [["brief", "Ziv torva"], ["terms", JSON.stringify(terms)]]) {
    await scalar(w.owner, "fn_desk_write", job, null, null, w.giver, w.id(), kind, null,
      "Ziv", body, null, false, null, null, null);
  }
  const check = await part(w, job, { kind: "check", origin: "class", rule: "halal.screen",
    seat_role_id: w.otherSeat, agent_id: w.otherAgent });
  await reachPart(w, check, "working");
  const { run, actor } = await one(w.reader, `
    select r.id as run, p.id as actor from os.runs r join os.principals p on p.agent_id = r.agent_id
     where r.job_id=$1 and r.part_id=$2 and r.ended_at is null`, [job, check]);
  const before = await read(w);
  await engine(async c => {
    const { rows } = await c.query("select * from os.rulings_read($1) where key=$2", [run, w.slug]);
    expect(rows).toHaveLength(1);
    const doubt = answer === "doubt";
    expect(await reportOrder(c, run, answer, rows[0].ruling_at))
      .toBe(doubt ? "asked" : "passed");
  });
  const id = answer === "doubt" ? await waiting(w, before, job, check, run, actor) : null;
  await partMove(w, check, "working", "done");
  if (answer === "doubt") {
    await jobDenied(w, job, "working", "job.ruling_open");
    expect(await rpc("screen_decide", { screening: id, allow: true, words: null }))
      .toEqual({ status: 200, body: "allowed" });
  }
  return check;
}
