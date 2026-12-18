import { createHash } from "node:crypto";
import { expect } from "vitest";
import { end, make } from "../../artifacts/fixtures/world.ts";
import { add, first, own, put, type Scene } from "../../birth/fixtures/scene.ts";
import { clear } from "../../birth/fixtures/screened.ts";
import { give } from "../../birth/fixtures/work.ts";
import { write } from "../../desk/fixtures/desk.ts";
import { call, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { byRule, specNumber, verified } from "./delivery-site.ts";
import { reviewedRoot } from "./installation-upgrade.ts";

const purpose = "Reconcile trial orders";
export const instructions = "Total the units in the order file";
export const program = "export const total = rows => rows.reduce((a,b) => a+b, 0);\n";

export async function programPart(w: Scene, place: number, rule: string, seat: string, needs: number[]) {
  const kind = ["program.build", "client.approval"].includes(rule) ? "work" : "check";
  await first(w, { place, kind, origin: "class", rule, seat_role_id: seat, headline: rule, body: instructions });
  for (const needs_place of needs) await put(w, "job_type_part_needs", { job_type_id: w.type, place, needs_place });
}

export async function programParts(w: Scene) {
  await give(w, w.otherSeat);
  await programPart(w, 3, "program.build", w.seat, [2]);
  await programPart(w, 4, "program.check", w.otherSeat, [3]);
}

// The 0022 worker type, book, graph, tool grants and named recipient
// predate the mapping. Only the producer and its owner share a seat.
export async function internalProgram(w: Scene) {
  const seat = await add(w, "seat_roles", { slug: w.id(), wall: "walled", name: "Accounts", does: "Reconcile" });
  const agent = await add(w, "agents", { slug: w.id(), name: "Recipient", seat_role_id: seat,
    home_department_id: w.home, status: "active" });
  const recipient = await add(w, "principals", { kind: "agent", agent_id: agent });
  await give(w, seat);
  await programParts(w);
  await programPart(w, 5, "program.use", seat, [3,4]);
  return {
    seat, agent, recipient, profile: w.id(), check: w.id(), use: w.id(),
    order: { ...own(w), output: purpose, done: "Use by accounts", measure: "Checked and used", words: instructions },
  };
}

export type InternalProgram = Awaited<ReturnType<typeof internalProgram>>;

// All substitutions here are generated UUIDs and the invented constants above.
// The database proof stops at the trusted caller's report, before piece 31's runner.
export function programDefinition(w: Scene, p: InternalProgram, company = w.company) {
  return `insert into os.completion_profiles(id,company_id,job_type_id,book_id,trial,required_rules,check_rules,
    choice,acceptance,final,settlement,recipient_id,seat_role_id,purpose)
    values ('${p.profile}','${company}','${w.type}','${w.book}','internal_program',
      array['halal.screen','program.build','program.check','program.use'],array['program.check'],
      false,false,false,'use','${p.recipient}','${p.seat}','${purpose}');
    insert into os.program_cases(id,profile_id,purpose,instructions,recipient_id,tool_id,fixture,expected)
    values ('${p.check}','${p.profile}','check','${instructions}',null,'${w.tool}','[3,4]'::bytea,'7'::bytea),
           ('${p.use}','${p.profile}','use','${instructions}','${p.recipient}','${w.tool}','[5,6]'::bytea,'11'::bytea);`;
}

export function reviewedProgram(w: Scene, p: InternalProgram, job: string, fault?: "company" | "duplicate", extraCases = "") {
  const assignment = `reviewed_mappings := reviewed_mappings || jsonb_build_array(jsonb_build_object('job_id','${job}','profile_id','${p.profile}'));`;
  return reviewedRoot(programDefinition(w, p, fault === "company" ? w.otherCompany : w.company) +
    "\n" + extraCases + "\n" + assignment + (fault === "duplicate" ? "\n" + assignment : ""));
}

export async function buildProgram(w: Scene, p: { check: string; use?: string }, job: string, source = program) {
  await clear(w, job);
  const { id } = await one(w.reader, "select id from os.parts where job_id=$1 and origin='own'", [job]);
  const owner = await take(w, id);
  const part = await byRule(w, job, "program.build");
  const spec = await write(w, owner, { kind: "spec", part, headline: "Program", body: instructions,
    replaces: await specNumber(w, part), inputs: [1], places: [null], reasons: ["Brief"] });
  const cases = [{ purpose: "check", case_id: p.check }];
  if (p.use) cases.push({ purpose: "use", case_id: p.use });
  expect((await w.reader.query("select purpose,case_id from os.program_inputs where job_id=$1 and spec=$2 order by purpose",
    [job, spec])).rows).toEqual(cases);
  await end(w, owner);
  const maker = await take(w, part);
  const copy = await verified({ "orders.js": Buffer.from(source) });
  const artifact = await make(w, maker, "orders", 0, "Total units", copy.manifest);
  await end(w, maker);
  return { ...copy, artifact, spec, part, maker };
}

export async function runProgram(w: Scene, p: InternalProgram, job: string, artifact: number, purpose: "check" | "use") {
  const run = await take(w, await byRule(w, job, "program." + purpose));
  expect(await one(w.reader, "select agent_id from os.runs where id=$1", [run]))
    .toEqual({ agent_id: purpose === "check" ? w.otherAgent : p.agent });
  const id = await scalar(w.engine, "call_start", run, w.tool, artifact);
  await scalar(w.engine, "call_end", id, "done", null);
  const output = Buffer.from(purpose === "check" ? "7" : "11");
  const digest = createHash("sha256").update(output).digest("hex");
  expect(await scalar(w.engine, "program_report", run, id, p[purpose], output)).toBe(digest);
  if (purpose === "check") expect(await scalar(w.engine, "artifact_check", run, artifact, true, null)).toBe("passed");
  await end(w, run);
  return { run, call: id, output, digest };
}

export async function finishProgram(w: Scene, p: InternalProgram, job: string) {
  await finishBuiltProgram(w, p, job, await buildProgram(w, p, job));
}

export async function finishBuiltProgram(w: Scene, p: InternalProgram, job: string,
  { artifact, hash, spec }: { artifact: number; hash: string; spec: number }) {
  const check = await runProgram(w, p, job, artifact, "check");
  const sweep = () => one(w.engine, ...call("needs_sweep"));
  expect(await sweep()).toEqual({ answer: "nothing", job: null });
  const use = await runProgram(w, p, job, artifact, "use");
  expect(use.call).not.toBe(check.call);
  expect(await one(w.reader, "select status from os.jobs where id=$1", [job])).toEqual({ status: "working" });
  expect((await w.reader.query(`select purpose,case_id,spec,run_id,call_id,artifact,manifest_hash,matched
    from os.program_executions where job_id=$1 order by purpose`, [job])).rows).toEqual([
    { purpose: "check", case_id: p.check, spec, run_id: check.run, call_id: check.call, artifact, manifest_hash: hash, matched: true },
    { purpose: "use", case_id: p.use, spec, run_id: use.run, call_id: use.call, artifact, manifest_hash: hash, matched: true },
  ]);
  expect(await sweep()).toEqual({ answer: "again", job });
  expect(await one(w.reader, `select j.status,c.company_id,c.artifact,c.manifest_hash,
    c.kind,c.check_call,c.use_call,c.actor_id from os.jobs j
    join os.job_completions c on c.job_id=j.id where j.id=$1`, [job]))
    .toEqual({ status: "closed", company_id: w.company, artifact, manifest_hash: hash,
      kind: "use", check_call: check.call, use_call: use.call, actor_id: w.service });
  expect(await sweep()).toEqual({ answer: "nothing", job: null });
  expect((await w.reader.query(`select type,actor_id from os.events where job_id=$1
    and type in ('job.delivered','job.closed') order by id`, [job])).rows)
    .toEqual([{ type: "job.closed", actor_id: w.service }]);
  for (const table of ["action_requests", "delivery_receipts", "releases"]) {
    expect((await w.reader.query("select job_id from os." + table + " where job_id=$1", [job])).rows).toEqual([]);
  }
}
