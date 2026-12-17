import { expect } from "vitest";
import { sentBack } from "../../artifacts/fixtures/decision.ts";
import { check, end, make, open, rejected } from "../../artifacts/fixtures/world.ts";
import type { Scene, Step } from "../../birth/fixtures/scene.ts";
import { plant } from "../../birth/fixtures/work.ts";
import { write } from "../../desk/fixtures/desk.ts";
import { status } from "../../halal/fixtures/answers.ts";
import { call, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { deny, dispatch, unchanged } from "../fixtures/authority.ts";
import { commissioned, compare, correction, measured, noChoice, report, verdict } from "../fixtures/completion-program.ts";
import { accept, clearReader, decide, question, receipt, slice, sweep, type Sending } from "../fixtures/delivery.ts";
import { verified } from "../fixtures/delivery-site.ts";
import { buildProgram, program } from "../fixtures/installation-program.ts";

type Commission = Awaited<ReturnType<typeof commissioned>>;
type Output = { artifact: number; files: Buffer[]; hash: string };

async function screenAndReview(w: Scene, p: Commission, copy: Output) {
  const readRun = await take(w, p.reader);
  await clearReader(w, { ...copy, readRun });
  const owner = await take(w, p.owner);
  const review = await slice(w, owner);
  return { owner, submit: call("action_request", owner, "sample", copy.artifact, null, review) };
}

async function approve(w: Scene, p: Commission, copy: Output): Promise<Sending> {
  const { submit } = await screenAndReview(w, p, copy);
  const { action_request: request } = await one(w.engine, ...submit);
  const row = await one(w.reader, `select r.job_id,r.part_id,r.client_id,r.deal_id,r.contact_id,r.purpose,r.artifact,
    r.manifest_hash,r.class,r.action_hash,s.subject from os.action_requests r join os.screenings s on s.id=r.screening_id
    where r.id=$1`, [request]);
  expect(row).toEqual({ job_id: p.job, part_id: p.owner, client_id: w.client, deal_id: w.deal, contact_id: w.contact,
    purpose: "sample", artifact: copy.artifact, manifest_hash: copy.hash, class: "gated",
    action_hash: expect.stringMatching(/^[0-9a-f]{64}$/), subject: "delivery" });
  const q = { request, actionHash: row.action_hash, job: p.job, part: p.owner, artifact: copy.artifact, hash: copy.hash };
  await decide(q);
  expect(await dispatch(w, p.job, request)).toBe("eligible");
  await sweep(w);
  await status(w, p.job, "working");
  expect((await w.reader.query("select * from os.job_completions where job_id=$1", [p.job])).rows).toEqual([]);
  return q;
}

async function finish(w: Scene, q: Sending) {
  await receipt(w, q);
  await status(w, q.job, "working");
  const ask = await question(w, q);
  await sweep(w);
  await status(w, q.job, "waiting", "approval");
  await accept(w, q, ask);
  await sweep(w);
  await end(w, await take(w, q.part));
  await deny(w, call("job_transition", q.job, "delivered", w.service, null, null), "job.no_completion", w.owner);
  const move = call("needs_sweep");
  await plant(w, "before insert", "events", `if new.type='job.closed' and exists(
    select from os.job_completions where job_id=new.job_id) and exists(
    select from os.jobs where id=new.job_id and status='delivered') then
    raise exception 'After delivery' using errcode='P0027'; end if;`, async () => {
    expect(await unchanged(w, () => rejected(w.engine, move))).toMatchObject({ code: "P0027", message: "After delivery" });
  });
  await status(w, q.job, "working");
  expect((await one(w.engine, ...move)).answer).toBe("again");
  await status(w, q.job, "closed");
  expect(await unchanged(w, () => one(w.engine, ...move))).toEqual({ answer: "nothing", job: null });
  const history = await w.reader.query(`select e.type,e.actor_id,c.artifact,c.manifest_hash
    from os.events e join os.job_completions c on e.job_id=c.job_id where e.job_id=$1
      and e.type in ('job.delivered','job.closed') order by e.id`, [q.job]);
  expect(history.rows).toEqual(["job.delivered","job.closed"].map(type => ({
    type, actor_id: w.service, artifact: q.artifact, manifest_hash: q.hash,
  })));
  expect((await w.reader.query("select request_id from os.delivery_receipts where job_id=$1", [q.job])).rows)
    .toEqual([{ request_id: q.request }]);
}

// A failed total is successful tool work. The original owner opens a
// new set of prerequisites on this same job and hands over both inputs.
async function repair(w: Scene, p: Commission, run: string, previous: number, finding: number) {
  const { owner, job } = p;
  const before = [owner];
  const common = { run, origin: "class", before };
  await w.owner.query("begin");
  let producer: string, checker: string, reader: string;
  try {
    producer = await open(w, job, { ...common, rule: "program.build", seat_role: w.seat });
    const spec = await scalar(w.owner, "fn_desk_write", job, owner, run, w.worker, w.id(), "spec", producer,
      "Program", correction, null, false, [1,null,finding], [null,null,null], ["Brief","Prior program","Findings"],
      [null,previous,null]);
    expect(await one(w.owner, "select purpose,case_id from os.program_inputs where job_id=$1 and spec=$2", [job,spec]))
      .toEqual({ purpose: "check", case_id: p.repair });
    const inspect = async (rule: string, needs: string[]) => {
      const part = await open(w, job, { ...common, kind: "check", rule, seat_role: w.otherSeat, needs });
      await scalar(w.owner, "fn_desk_write", job, owner, run, w.worker, w.id(), "spec", part, "Verify",
        correction, null, false, null, null, null, null);
      return part;
    };
    checker = await inspect("program.check", [producer]);
    reader = await inspect("delivery.screen", [producer, checker]);
    await w.owner.query("commit");
  } finally { await w.owner.query("rollback"); }
  await sentBack(w, run, "waiting");
  const maker = await take(w, producer);
  const copy = await verified({ "orders.js": Buffer.from(program) });
  const artifact = await make(w, maker, "orders", 1, "Repaired total", copy.manifest);
  await end(w, maker);
  const next = await take(w, checker);
  const id = await measured(w, next, artifact);
  await deny(w, report(next, id, p.check, "13"), "program.wrong_case");
  const stale = await measured(w, next, previous);
  await deny(w, report(next, stale, p.repair, "13"), "program.wrong_version");
  expect(await compare(w, next, id, p.repair, "13", artifact)).toBe(true);
  await verdict(w, next, artifact, true);
  return approve(w, { ...p, reader, checker }, { ...copy, artifact });
}

export function commissionedPrograms(test: Step) {
  check(test, "L9 No design choice for commissioned software. Only its checked and accepted confirmed sample closes it", async w => {
    const p = await commissioned(w);
    await noChoice(w, p.job);
    const copy = await buildProgram(w, p, p.job);
    const run = await take(w, p.checker);
    const id = await measured(w, run, copy.artifact);
    expect(await compare(w, run, id, p.check, "7", copy.artifact)).toBe(true);
    await verdict(w, run, copy.artifact, true);
    await finish(w, await approve(w, p, copy));
  });

  check(test, "L10 Wrong total is a completed negative check. Repair binds the revised instructions and case before use", async w => {
    const p = await commissioned(w);
    const copy = await buildProgram(w, p, p.job, "export const total = rows => rows[0];\n");
    const run = await take(w, p.checker);
    const id = await measured(w, run, copy.artifact);
    expect(await compare(w, run, id, p.check, "3", copy.artifact)).toBe(false);
    const finding = await write(w, run, { kind: "result", headline: "Wrong total", body: "Only the first row counted" });
    await verdict(w, run, copy.artifact, false);
    expect(await one(w.reader, `select p.status,p.attempts,r.outcome,c.passed from os.parts p
      join os.runs r on p.id=r.part_id join os.artifact_checks c on c.run_id=r.id where r.id=$1`, [run]))
      .toEqual({ status: "done", attempts: 0, outcome: "done", passed: false });
    const { owner, submit } = await screenAndReview(w, p, copy);
    await deny(w, submit, "action.quality");
    const q = await repair(w, p, owner, copy.artifact, finding);
    expect(q.artifact).not.toBe(copy.artifact);
    await finish(w, q);
  });
}
