import { readFileSync } from "node:fs";
import { describe, expect } from "vitest";
import { applyChain } from "@dxb-foundation/chain";
import { end, make } from "../artifacts/fixtures/world.ts";
import { born, type Scene } from "../birth/fixtures/scene.ts";
import { check, clear } from "../birth/fixtures/screened.ts";
import { inSchema } from "../chain/fixtures/chain-on-disk.ts";
import { write } from "../desk/fixtures/desk.ts";
import { one, take } from "../runs/fixtures/stage.ts";
import { byRule, specNumber, verified } from "./fixtures/delivery-site.ts";
import {
  finishBuiltProgram, instructions, internalProgram, program, reviewedProgram,
} from "./fixtures/installation-program.ts";
import { atFile22, refuses } from "./fixtures/installation-upgrade.ts";
import { migration, target } from "./fixtures/installation.ts";

const revision = "Total every order including the final line";

// The maker cannot revise a finished part. All the work up to and
// including its final run uses the installed 0022 functions.
async function standing(w: Scene) {
  const p = await internalProgram(w);
  const job = await born(w, p.order);
  await clear(w, job);
  const owner = await take(w, (await one(w.reader,
    "select id from os.parts where job_id=$1 and origin='own'", [job])).id);
  const part = await byRule(w, job, "program.build");
  const original = await specNumber(w, part);
  const spec = await write(w, owner, { kind: "spec", part, headline: "Program", body: revision,
    replaces: original, inputs: [1], places: [null], reasons: ["Brief"] });
  await end(w, owner);
  const maker = await take(w, part);
  const { manifest, hash } = await verified({ "orders.js": Buffer.from(program) });
  const artifact = await make(w, maker, "orders", 0, "Total units", manifest);
  await end(w, maker);

  const specs = async () => (await w.reader.query(`select number,body,replaces from os.desk_entries
    where job_id=$1 and part_id=$2 and kind='spec' order by number`, [job, part])).rows;
  const before = await specs();
  expect(before).toEqual([{ number: original, body: instructions, replaces: null },
    { number: spec, body: revision, replaces: original }]);
  expect(await one(w.reader, `select j.status,r.outcome,a.hash from os.jobs j
    join os.runs r on r.job_id=j.id join os.artifacts a on a.job_id=j.id and a.run_id=r.id
    where j.id=$1 and r.id=$2 and a.number=$3`, [job, maker, artifact]))
    .toEqual({ status: "working", outcome: "done", hash });
  expect((await w.reader.query(`select rule,status from os.parts where job_id=$1
    and rule like 'program.%' order by rule`, [job])).rows).toEqual([
    { rule: "program.build", status: "done" }, { rule: "program.check", status: "ready" },
    { rule: "program.use", status: "waiting" },
  ]);

  // Both original cases always exist. Vary just one replacement case.
  const active = { ...p, check: w.id(), use: w.id() };
  const entry = (purpose: "check" | "use", id: string, text = revision) => {
    const [recipient, fixture, expected] = purpose === "check" ? ["null", "[2,1,4]", "7"] :
      ["'" + p.recipient + "'", "[1,2,8]", "11"];
    return `insert into os.program_cases(id,profile_id,purpose,instructions,recipient_id,tool_id,fixture,expected)
      values ('${id}','${p.profile}','${purpose}','${text}',${recipient},'${w.tool}','${fixture}'::bytea,'${expected}'::bytea);`;
  };
  function root(purpose?: "check" | "use", fault?: "mismatched" | "ambiguous") {
    const cases = (["check", "use"] as const).map(key => {
      if (key !== purpose) return entry(key, active[key]);
      return fault === "mismatched" ? entry(key, active[key], revision + " twice") :
        entry(key, active[key]) + "\n" + entry(key, w.id());
    });
    return reviewedProgram(w, p, job, undefined, cases.join("\n"));
  }
  return { job, active, spec, artifact, hash, root, before, specs };
}

describe("piece 27 — retain effective 0022 program instructions", () => {
  const test = atFile22();
  for (const purpose of ["check", "use"] as const) {
    for (const fault of ["mismatched", "ambiguous"] as const) {
      check(test, `A L Refuse ${fault} ${purpose} cases even though the original spec has a unique pair`, async w => {
        const old = await standing(w);
        const root = old.root(purpose, fault);
        // Roll back even unexpected success so one broken refusal cannot
        // install 0023 ahead of the other variants or the positive control.
        await w.owner.query("begin");
        try {
          await expect(w.owner.query(readFileSync(inSchema(root, migration), "utf8")).then(() => null))
            .rejects.toMatchObject({ code: "55000", message: "0023: completion mapping" });
        } finally { await w.owner.query("rollback"); }
        await refuses("completion mapping", root);
        expect(await old.specs()).toEqual(old.before);
      });
    }
  }

  check(test, "A L Bind the existing replacement, then check, use and close without repeating the maker", async w => {
    const old = await standing(w);
    const { job, active, spec } = old;
    expect(await applyChain({ root: old.root(), target: target() })).toMatchObject({
      state: "applied", applied: [migration], standing: 23, reference: 6,
    });
    expect(await old.specs()).toEqual(old.before);
    expect((await w.reader.query(`select spec,purpose,case_id from os.program_inputs
      where job_id=$1 order by spec,purpose`, [job])).rows).toEqual([
      { spec, purpose: "check", case_id: active.check }, { spec, purpose: "use", case_id: active.use },
    ]);
    for (const table of ["artifact_checks", "program_executions", "job_completions"]) {
      expect((await w.reader.query("select job_id from os." + table + " where job_id=$1", [job])).rows, table).toEqual([]);
    }
    await finishBuiltProgram(w, active, job, old);
    expect(await old.specs()).toEqual(old.before);
  });
});
