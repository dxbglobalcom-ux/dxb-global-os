import { describe, expect } from "vitest";
import { applyChain } from "@dxb-foundation/chain";
import { end, open } from "../artifacts/fixtures/world.ts";
import { add, born, put } from "../birth/fixtures/scene.ts";
import { check } from "../birth/fixtures/screened.ts";
import { call, one, take } from "../runs/fixtures/stage.ts";
import { buildProgram, internalProgram, reviewedProgram, runProgram } from "./fixtures/installation-program.ts";
import { atFile22 } from "./fixtures/installation-upgrade.ts";
import { migration, target } from "./fixtures/installation.ts";

describe("piece 27 — use by the reviewed recipient after upgrade", () => {
  const test = atFile22();
  check(test, "A L An ordinary seat claim chooses the other worker, program.use claims the named recipient", async w => {
    const p = await internalProgram(w);
    // Strictly below every v4 UUID, including a recipient starting with twelve zeroes.
    const other = "00000000-0000-3" + w.id().slice(15);
    await put(w, "agents", { id: other, slug: w.id(), name: "Other accountant", seat_role_id: p.seat,
      home_department_id: w.home, status: "active" });
    const colleague = await add(w, "principals", { kind: "agent", agent_id: other });
    const job = await born(w, p.order);
    const before = await one(w.reader, `select id,seat_role_id,agent_id from os.parts
      where job_id=$1 and rule='program.use'`, [job]);
    expect(before).toEqual({ id: expect.any(String), seat_role_id: p.seat, agent_id: null });
    expect(await applyChain({ root: reviewedProgram(w, p, job), target: target() })).toMatchObject({
      state: "applied", applied: [migration], standing: 23, reference: 6,
    });
    expect(await one(w.reader, `select f.recipient_id,f.seat_role_id from os.job_completion_terms t
      join os.completion_profiles f on f.id=t.profile_id where t.job_id=$1`, [job]))
      .toEqual({ recipient_id: p.recipient, seat_role_id: p.seat });

    // A real owner revision on 0023 gives this test its own bindings even
    // when the migration of an already built program is broken.
    const { artifact } = await buildProgram(w, p, job);
    const ordinary = await open(w, job, { kind: "check", origin: "class", rule: "accounts.review", seat_role: p.seat });
    const pass = await runProgram(w, p, job, artifact, "check");
    const free = await take(w, ordinary);
    expect(await one(w.reader, "select agent_id from os.runs where id=$1", [free])).toEqual({ agent_id: other });
    await end(w, free);
    expect((await w.reader.query(`select a.id,s.id as principal from os.agents a
      join os.principals s on s.agent_id=a.id where a.seat_role_id=$1 and a.status='active'
      and not exists (select from os.runs r where r.agent_id=a.id and r.ended_at is null) order by a.id`,
    [p.seat])).rows).toEqual([{ id: other, principal: colleague }, { id: p.agent, principal: p.recipient }]);

    const use = await runProgram(w, p, job, artifact, "use");
    expect(await one(w.reader, `select part_id,actor_id,case_id from os.program_executions where call_id=$1`, [use.call]))
      .toEqual({ part_id: before.id, actor_id: p.recipient, case_id: p.use });
    expect(await one(w.engine, ...call("needs_sweep"))).toEqual({ answer: "again", job });
    expect(await one(w.reader, `select j.status,c.check_call,c.use_call from os.jobs j
      join os.job_completions c on c.job_id=j.id where j.id=$1`, [job]))
      .toEqual({ status: "closed", check_call: pass.call, use_call: use.call });
  });
});
