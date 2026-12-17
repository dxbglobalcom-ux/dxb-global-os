import { createHash } from "node:crypto";
import { expect } from "vitest";
import { end, opening } from "../../artifacts/fixtures/world.ts";
import { add, born, mail, type Scene } from "../../birth/fixtures/scene.ts";
import { call, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { deny, unchanged } from "./authority.ts";
import { byRule, terms } from "./delivery-site.ts";
import {
  buildProgram, instructions, internalProgram, programDefinition, programPart, programParts,
} from "./installation-program.ts";

export const correction = "Total all units including the last order";
export const digest = (data: Buffer) => createHash("sha256").update(data).digest("hex");
export const report = (run: string, id: string, caseId: string, bytes = "7") =>
  call("program_report", run, id, caseId, Buffer.from(bytes));

export async function internal(w: Scene) {
  const p = await internalProgram(w);
  await w.owner.query(programDefinition(w, p));
  return p;
}

export async function working(w: Scene) {
  const p = await internal(w);
  const job = await born(w, p.order);
  const built = await buildProgram(w, p, job);
  const checker = await byRule(w, job, "program.check");
  return { ...p, ...built, job, checker, run: await take(w, checker) };
}

export async function commissioned(w: Scene) {
  await programParts(w);
  await programPart(w, 5, "delivery.screen", w.otherSeat, [3,4]);
  await programPart(w, 6, "client.approval", w.seat, [4,5]);
  const profile = await add(w, "completion_profiles", {
    company_id: w.company, job_type_id: w.type, book_id: w.book, trial: "client_program",
    required_rules: ["halal.screen","program.build","program.check","delivery.screen","client.approval"],
    check_rules: ["program.check"], choice: false, acceptance: true, final: false, settlement: "acceptance",
  });
  const install = (instructions: string, fixture: string, expected: string) => add(w, "program_cases", {
    profile_id: profile, purpose: "check", instructions, recipient_id: null, tool_id: w.tool,
    fixture: Buffer.from(fixture), expected: Buffer.from(expected),
  });
  const check = await install(instructions, "[3,4]", "7");
  const repair = await install(correction, "[3,4,6]", "13");
  await terms(w, profile, w.deal);
  const job = await born(w, mail(w));
  const owner = await byRule(w, job, "client.approval");
  const checker = await byRule(w, job, "program.check");
  const reader = await byRule(w, job, "delivery.screen");
  return { job, owner, checker, reader, profile, check, repair };
}

export async function noChoice(w: Scene, job: string) {
  await deny(w, opening(w, job, { origin: "class", rule: "ceo.choice", seat_role: w.seat }), "part.no_choice", w.owner);
  expect((await w.reader.query("select id from os.asks where job_id=$1 and kind='choice'", [job])).rows).toEqual([]);
}

export async function measured(w: Scene, run: string, artifact: number, tool = w.tool) {
  const id = await scalar(w.engine, "call_start", run, tool, artifact);
  await scalar(w.engine, "call_end", id, "done", null);
  return id;
}

// The fixture fixes the input and answer before a worker even takes its run.
// Only output is reported through the real engine connection.
export async function compare(w: Scene, run: string, id: string, caseId: string, output: string, artifact: number) {
  const bytes = Buffer.from(output);
  const publish = () => scalar(w.engine, "program_report", run, id, caseId, bytes);
  expect(await publish()).toBe(digest(bytes));
  expect(await unchanged(w, publish)).toBe(digest(bytes));
  const record = await one(w.reader, `select x.job_id,x.part_id,x.run_id,x.case_id,x.artifact,x.manifest_hash,
    x.fixture,x.expected,x.actual,x.matched,x.fixture_hash,x.expected_hash,x.actual_hash,
    a.hash,a.job_id source_job,r.part_id source_part,c.fixture input,c.expected answer
    from os.program_executions x join os.program_cases c on c.id=x.case_id
    join os.runs r on r.id=$1 join os.artifacts a on a.job_id=r.job_id and a.number=$3
    where x.call_id=$2`, [run, id, artifact]);
  const passed = bytes.equals(record.answer);
  expect(record).toMatchObject({
    job_id: record.source_job, part_id: record.source_part, run_id: run, case_id: caseId,
    artifact, manifest_hash: record.hash, fixture: record.input, expected: record.answer, actual: bytes, matched: passed,
    fixture_hash: digest(record.input), expected_hash: digest(record.answer), actual_hash: digest(bytes),
  });
  await deny(w, report(run, id, caseId, output + "0"), "program.report_changed");
  return passed;
}

export async function verdict(w: Scene, run: string, artifact: number, passed: boolean) {
  const check = (v: boolean) => call("artifact_check", run, artifact, v, v ? null : "Wrong total");
  await deny(w, check(!passed), "program.check_disagrees");
  expect(await one(w.engine, ...check(passed))).toEqual({ artifact_check: passed ? "passed" : "failed" });
  await end(w, run);
}
