import { expect } from "vitest";
import { born, mail, type Scene, type Step } from "../../birth/fixtures/scene.ts";
import { readAndReport, screening } from "../../birth/fixtures/screened.ts";
import { master } from "../../halal/fixtures/answers.ts";
import { plant } from "../../birth/fixtures/work.ts";
import { withoutWaiting } from "../../desk/fixtures/barrier.ts";
import { call, move, scalar, take } from "../../runs/fixtures/stage.ts";
import { check, deny, end, make, open, rejected, risky, start, still } from "../fixtures/world.ts";
import { missingNumber } from "../fixtures/decision.ts";
import { foreign, ink, judge, made, read, send, work, type Query } from "../fixtures/versions.ts";

const doors = (run: string | null) => [
  call("artifact_put", run, "untouched", 0, "Paper", ink.files), call("artifact_open", run, 1), call("artifacts_read", run), judge(run),
];

async function barred(w: Scene, run: string | null, rule: string) {
  for (const q of [...doors(run), call("call_start", run, w.tool, 1)]) await deny(w, q, rule);
}

async function fault(w: Scene, q: Query, table: string) {
  await plant(w, "after insert", table, "raise exception 'Fold' using errcode='P0026';", async () => {
    expect(await still(w, () => rejected(w.engine, q)), table).toMatchObject({ code: "P0026", message: "Fold" });
  });
}

export function workers(test: Step) {
  check(test, "V9 The worker doors require a principal and READ COMMITTED, after shape", async w => {
    const { run } = await start(w);
    await barred(w, null, "22023");
    await barred(w, w.missing, "22023");
    await deny(w, call("artifact_open", run, null), "22023");
    for (const q of doors(run)) await deny(w, q, "42501", w.owner);
    for (const isolation of ["repeatable read", "serializable", "read uncommitted"]) {
      const probe = async (q: Query, rule: string) => {
        await w.engine.query("begin isolation level " + isolation);
        try { await deny(w, q, rule); }
        finally { await w.engine.query("rollback"); }
      };
      for (const q of [...doors(run), call("call_start", run, w.tool, 1), judge(run, 1, true, risky),
        call("artifact_put", run, "page", 0, risky, ink.files)]) await probe(q, "law.read_committed");
      for (const q of doors(null)) await probe(q, "22023");
    }
  });

  check(test, "V10 A suspended, ended or previous-life run cannot read or act", async w => {
    const s = await made(w);
    await barred(w, s.run, "run.not_current");
    const c = await work(w, s.job);
    await w.owner.query("update os.agents set status='suspended' where id=$1", [w.agent]);
    try { await barred(w, c.run, "run.agent_not_active"); }
    finally { await w.owner.query("update os.agents set status='active' where id=$1", [w.agent]); }
    const reader = await work(w, s.job, "check", w.otherSeat);
    await w.owner.query("update os.agents set status='suspended' where id=$1", [w.otherAgent]);
    try { await deny(w, judge(reader.run), "run.agent_not_active"); }
    finally { await w.owner.query("update os.agents set status='active' where id=$1", [w.otherAgent]); }
    w.life = await scalar(w.engine, "engine_start");
    await barred(w, c.run, "run.not_current");
    await barred(w, reader.run, "run.not_current");
  });

  check(test, "V11 A cancelled job closes every worker door to the still open run", async w => {
    const { job } = await made(w);
    const { run } = await work(w, job);
    await move(w, "job", job, "cancelled");
    await barred(w, run, "run.job_ended");
  });

  check(test, "V12 Screening, planning, checking, walking and making have distinct rights", async w => {
    const job = await born(w, mail(w));
    const first = await take(w, await screening(w, job));
    await deny(w, send(first), "artifact.not_a_maker");
    await deny(w, judge(first), "check.not_a_checker");
    await readAndReport(w, first, "clear");
    await end(w, first);
    const s = await master(w, job);
    await make(w, s.run, "card");
    await end(w, s.run);
    for (const kind of ["plan", "check", "walk"]) {
      const c = await work(w, job, kind, w.otherSeat);
      await deny(w, send(c.run), "artifact.not_a_maker");
      await deny(w, send(c.run, 2), "artifact.not_a_maker");
      if (kind === "plan") await deny(w, judge(c.run), "check.not_a_checker");
    }
    const editor = await work(w, job, "work", w.otherSeat);
    await deny(w, judge(editor.run), "check.not_a_checker");
    const machine = await work(w, job, "work", w.otherSeat, "machine");
    expect(await make(w, machine.run, "sheet")).toBe(2);
    expect((await read(w, editor))[1]).toMatchObject({ made_by: w.service, part: machine.part });
  });

  check(test, "V13 A fault after each new row or event leaves no hand-in, check or call", async w => {
    const s = await start(w);
    for (const table of ["artifacts", "events"]) await fault(w, send(s.run), table);
    expect(await make(w, s.run, "page")).toBe(1);
    await fault(w, call("call_start", s.run, w.tool, 1), "tool_calls");
    await end(w, s.run);
    const c = await work(w, s.job, "check", w.otherSeat);
    for (const table of ["artifact_checks", "events"]) await fault(w, judge(c.run), table);
    expect(await scalar(w.engine, "artifact_check", c.run, 1, true, null)).toBe("passed");
  });

  check(test, "V21 Nonpositive version numbers never select a row", async w => {
    const { job } = await made(w);
    const c = await work(w, job, "check", w.otherSeat);
    const editor = await work(w, job);
    // The contract does not put nonpositive numbers on one particular
    // side of the line between bad shape and a missing version.
    for (const n of [0, -1]) {
      for (const q of [judge(c.run, n), call("artifact_open", c.run, n), call("call_start", editor.run, w.tool, n)]) {
        await missingNumber(w, q, "artifact.no_such");
      }
    }
  });
}

export function foreignWorker(test: Step) {
  check(test, "V14 Another opener is refused before the held job and after the privacy check", async w => {
    const { job } = await made(w);
    const part = await open(w, job);
    await foreign(w, part, async run => {
      await withoutWaiting(w, job, async () => {
        await barred(w, run, "run.not_yours");
        await deny(w, judge(run, 1, true, risky), "check.looks_secret");
        await deny(w, call("artifact_put", run, "page", 0, risky, ink.files), "artifact.looks_secret");
      });
    });
  });
}
