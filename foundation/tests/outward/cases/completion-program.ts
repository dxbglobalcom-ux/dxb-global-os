import { expect } from "vitest";
import { check, end, make, open, rejected } from "../../artifacts/fixtures/world.ts";
import { add, asOwner, born, mail, opening, put, type Scene, type Step } from "../../birth/fixtures/scene.ts";
import { give, plant, revoke } from "../../birth/fixtures/work.ts";
import { write } from "../../desk/fixtures/desk.ts";
import { meet, withoutWaiting } from "../../desk/fixtures/barrier.ts";
import { status } from "../../halal/fixtures/answers.ts";
import { transaction } from "../../memory/fixtures/doors.ts";
import { call, engine, move, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { deny, unchanged } from "../fixtures/authority.ts";
import { compare, internal, measured, noChoice, report, verdict, working } from "../fixtures/completion-program.ts";
import { byRule } from "../fixtures/delivery-site.ts";
import { decide, delivery, receipt, request, slice, sweep as settleWaits } from "../fixtures/delivery.ts";
import { withReceiver } from "./delivery-voids.ts";
import { buildProgram, finishProgram, runProgram } from "../fixtures/installation-program.ts";

async function liveUse(w: Scene) {
  const p = await working(w);
  const check = await measured(w, p.run, p.artifact);
  expect(await compare(w, p.run, check, p.check, "7", p.artifact)).toBe(true);
  await verdict(w, p.run, p.artifact, true);
  const part = await byRule(w, p.job, "program.use");
  const use = await take(w, part);
  const id = await measured(w, use, p.artifact);
  return { ...p, checkCall: check, useRun: use, useCall: id };
}

async function bare(w: Scene, job: string) {
  for (const to of ["delivered","closed"]) {
    await deny(w, call("job_transition", job, to, w.service, null, null), "job.no_completion", w.owner);
  }
  await status(w, job, "working");
}

export function programReports(test: Step) {
  check(test, "L1 Internal terms require the active assigned recipient. A client job and a choice are forbidden", async w => {
    const p = await internal(w);
    await deny(w, opening(mail(w)), "birth.terms_mismatch", w.owner);
    await w.owner.query("update os.agents set status='suspended' where id=$1", [p.agent]);
    try { await deny(w, opening(p.order), "birth.terms_mismatch", w.owner); }
    finally { await w.owner.query("update os.agents set status='active' where id=$1", [p.agent]); }
    const job = await born(w, p.order);
    await noChoice(w, job);
    await finishProgram(w, p, job);
  });

  check(test, "L2 Invalid call, failed call, tool and grant substitution, report replay and comparison", async w => {
    const p = await working(w);
    const start = () => scalar(w.engine, "call_start", p.run, w.tool, p.artifact);
    const failed = await start();
    await deny(w, report(p.run, failed, p.check), "program.call_incomplete");
    await scalar(w.engine, "call_end", failed, "failed", "tool_failure");
    await deny(w, report(p.run, failed, p.check), "program.call_incomplete");
    const alt = await add(w, "tools", { slug: "tool_" + w.id().replaceAll("-", "_"), reach: "door" });
    await put(w, "seat_role_tools", { seat_role_id: w.otherSeat, seat_role_wall: "walled", tool_id: alt, tool_reach: "door" });
    const changed = await measured(w, p.run, p.artifact, alt);
    await deny(w, report(p.run, changed, p.check), "program.wrong_tool");
    const id = await measured(w, p.run, p.artifact);
    const publish = report(p.run, id, p.check);
    for (let i = 0; i < 4; i++) {
      const args = [...publish[1]];
      args[i] = null;
      await deny(w, call("program_report", ...args), "22023");
    }
    await deny(w, report(p.run, id, w.missing), "program.no_case");
    await deny(w, report(p.run, id, p.use), "program.wrong_case");
    await deny(w, report(p.run, w.missing, p.check), "program.wrong_call");
    await deny(w, call("artifact_check", p.run, p.artifact, true, null), "program.no_report");
    await revoke(w, w.otherSeat);
    try { await deny(w, publish, "program.wrong_tool"); }
    finally { await give(w, w.otherSeat); }
    expect(await compare(w, p.run, id, p.check, "7", p.artifact)).toBe(true);
    await verdict(w, p.run, p.artifact, true);
  });

  check(test, "L3 Identical programs on two live jobs cannot exchange a run, call or checker", async w => {
    const p = await working(w);
    const other = await born(w, { ...p.order, source_key: w.id() });
    const twin = await buildProgram(w, p, other);
    expect([twin.artifact, twin.hash]).toEqual([p.artifact,p.hash]);
    const second = await take(w, await byRule(w, other, "program.check"));
    const firstCall = await measured(w, p.run, p.artifact);
    const secondCall = await measured(w, second, twin.artifact);
    await deny(w, report(p.run, secondCall, p.check), "program.wrong_call");
    await deny(w, report(second, firstCall, p.check), "program.wrong_call");
    for (const [run, id] of [[p.run, firstCall], [second, secondCall]]) {
      expect(await compare(w, run, id, p.check, "7", p.artifact)).toBe(true);
      await verdict(w, run, p.artifact, true);
    }
  });

  check(test, "L4 The installed case and actual bytes bind all three digests even if a row is corrupted before insert", async w => {
    const p = await working(w);
    const id = await measured(w, p.run, p.artifact);
    for (const field of ["fixture","expected","actual"]) {
      await plant(w, "before insert", "program_executions", "new." + field + " := '99'::bytea;", () =>
        unchanged(w, () => transaction(w.engine, async () => {
          await expect(w.engine.query(...report(p.run, id, p.check)), field)
            .rejects.toMatchObject({ code: "23514", table: "program_executions" });
        })));
    }
    expect(await compare(w, p.run, id, p.check, "7", p.artifact)).toBe(true);
  });

  check(test, "L5 A broken checker does not reject the program. Its late report and its call cannot survive retry", async w => {
    const p = await working(w);
    const broken = await measured(w, p.run, p.artifact);
    expect(await scalar(w.engine, "run_end", p.run, "broken")).toBe("ready");
    expect(await one(w.reader, "select attempts from os.parts where id=$1", [p.checker])).toEqual({ attempts: 1 });
    await deny(w, report(p.run, broken, p.check), "run.not_current");
    const next = await take(w, p.checker);
    await deny(w, report(next, broken, p.check), "program.wrong_call");
    expect((await w.reader.query("select number from os.artifact_checks where job_id=$1", [p.job])).rows).toEqual([]);
    const id = await measured(w, next, p.artifact);
    expect(await compare(w, next, id, p.check, "7", p.artifact)).toBe(true);
    await verdict(w, next, p.artifact, true);
  });

  check(test, "L6 The check cannot double as use. A wrong use total and a stale proof cannot close a job", async w => {
    const p = await liveUse(w);
    await deny(w, report(p.useRun, p.checkCall, p.use, "11"), "program.wrong_call");
    await deny(w, report(p.useRun, p.useCall, p.check), "program.wrong_case");
    expect(await compare(w, p.useRun, p.useCall, p.use, "10", p.artifact)).toBe(false);
    await end(w, p.useRun);
    const idle = async () => {
      expect(await unchanged(w, () => one(w.engine, ...call("needs_sweep")))).toEqual({ answer: "nothing", job: null });
      await status(w, p.job, "working");
    };
    await idle();
    const part = await byRule(w, p.job, "program.use");
    await move(w, "part", part, "waiting");
    await move(w, "part", part, "ready");
    await runProgram(w, p, p.job, p.artifact, "use");
    const change = await open(w, p.job);
    const writer = await take(w, change);
    expect(await make(w, writer, "orders", 1, "Duplicate bytes", p.manifest)).toBe(p.artifact + 1);
    await end(w, writer);
    await idle();
    await move(w, "part", change, "waiting");
    await move(w, "part", change, "ready");
    await end(w, await take(w, change));
    expect((await one(w.engine, ...call("needs_sweep"))).answer).toBe("again");
    await status(w, p.job, "closed");
  });

  check(test, "L7 Revocation during publication is observed after the job lock, with the original use as control", async w => {
    const p = await liveUse(w);
    const publish = report(p.useRun, p.useCall, p.use, "11");
    await w.owner.query("begin");
    await one(w.owner, "select id from os.jobs where id=$1 for no key update", [p.job]);
    const result = await meet(w, w.owner, w.engine, "commit", () => rejected(w.engine, publish), async () => {
      await one(w.owner, "update os.agents set status='suspended' where id=$1 returning id", [p.agent]);
    });
    expect(result).toMatchObject({ code: "OS001", message: expect.stringMatching(/^os.program_report: run.agent_not_active:/) });
    expect((await w.reader.query("select call_id from os.program_executions where call_id=$1", [p.useCall])).rows).toEqual([]);
    await w.owner.query("update os.agents set status='active' where id=$1", [p.agent]);
    expect(await compare(w, p.useRun, p.useCall, p.use, "11", p.artifact)).toBe(true);
  });

  check(test, "L8 Only a sweep can close. Failure after proof rolls back, restart and two contenders close exactly once", async w => {
    const p = await liveUse(w);
    expect(await compare(w, p.useRun, p.useCall, p.use, "11", p.artifact)).toBe(true);
    await end(w, p.useRun);
    await bare(w, p.job);
    const sweep = call("needs_sweep");
    await plant(w, "before insert", "events", `if new.type='job.closed' and exists(
      select from os.job_completions where job_id=new.job_id) then
      raise exception 'After proof' using errcode='P0027'; end if;`, async () => {
      expect(await unchanged(w, () => rejected(w.engine, sweep))).toMatchObject({ code: "P0027", message: "After proof" });
    });
    w.life = await scalar(w.engine, "engine_start");
    await withoutWaiting(w, p.job, async () => {
      expect((await one(w.engine, ...sweep)).answer).toBe("again");
    });
    await engine(async other => {
      // The first sweep has succeeded but its writes are not yet visible.
      await w.engine.query("begin");
      try {
        expect((await one(w.engine, ...sweep)).answer).toBe("again");
        await withoutSecondClosure(w, other, p.job);
        await w.engine.query("commit");
      } finally { await w.engine.query("rollback"); }
      expect(await one(other, ...sweep)).toEqual({ answer: "nothing", job: null });
    });
    expect(await one(w.reader, `select c.artifact,c.manifest_hash,e.type,e.actor_id from os.job_completions c
      join os.events e on e.job_id=c.job_id and e.type in ('job.delivered','job.closed') where c.job_id=$1`, [p.job]))
      .toEqual({ artifact: p.artifact, manifest_hash: p.hash, type: "job.closed", actor_id: w.service });
  });
  check(test, "L11 An ordinary checker cannot perform the recipient's use even with a valid tool grant", async w => {
    const p = await working(w);
    const id = await measured(w, p.run, p.artifact);
    expect(await compare(w, p.run, id, p.check, "7", p.artifact)).toBe(true);
    await verdict(w, p.run, p.artifact, true);
    const use = await byRule(w, p.job, "program.use");
    // Perturb only the claim's principal, leaving the correct part,
    // successful call and use case. Roll back the entire synthetic claim.
    await plant(w, "before insert", "runs", "new.agent_id := '" + w.otherAgent + "'::uuid;", async () => {
      await unchanged(w, () => transaction(w.engine, async () => {
        const run = await take(w, use);
        const useCall = await measured(w, run, p.artifact);
        await deny(w, report(run, useCall, p.use, "11"), "program.not_assigned");
      }));
    });
    const good = await runProgram(w, p, p.job, p.artifact, "use");
    expect(good.call).not.toBe(id);
  });
  for (const outcome of ["not_sent", "sent"]) {
    const title = "L12 An unrelated autonomous operation blocks internal closure only while unresolved";
    check(test, outcome === "not_sent" ? title : title + " / sent", async w => {
      const p = await liveUse(w);
      expect(await compare(w, p.useRun, p.useCall, p.use, "11", p.artifact)).toBe(true);
      await end(w, p.useRun);
      const manager = await take(w, await open(w, p.job));
      const machine = await open(w, p.job, {
        run: manager, lane: "machine", seat_role: w.seat, rule: "test.probe", origin: "class",
      });
      await write(w, manager, { kind: "spec", part: machine, headline: "Probe", body: "Test the receiver" });
      await end(w, manager);
      const run = await take(w, machine, "machine");
      const request = await scalar(w.engine, "action_request", run, "probe", null, null, await slice(w, run));
      await end(w, run);
      expect(await one(w.reader, "select class,release_id from os.outbox where request_id=$1", [request]))
        .toEqual({ class: "autonomous", release_id: null });
      const sweep = () => one(w.engine, ...call("needs_sweep"));
      await withReceiver(w, { request }, async fact => {
        for (const stage of ["queued","executing","unknown"]) {
          if (stage !== "queued") await fact(stage);
          expect(await unchanged(w, sweep), stage).toEqual({ answer: "nothing", job: null });
          await status(w, p.job, "working");
        }
        await fact(outcome);
        expect(await sweep()).toEqual({ answer: "again", job: p.job });
        expect(await scalar(w.owner, "fn_action_status", request)).toBe(outcome);
        await status(w, p.job, "closed");
        expect(await one(w.reader, "select artifact from os.job_completions where job_id=$1", [p.job]))
          .toEqual({ artifact: p.artifact });
        for (const table of ["delivery_receipts", "releases"]) {
          expect((await w.reader.query("select request_id from os." + table + " where job_id=$1", [p.job])).rows).toEqual([]);
        }
      });
      // Restoring the receiver removes its temporary fact. Drain the stale
      // probe here so the next case's first sweep observes only its own job.
      await settleWaits(w);
    });
  }

  check(test, "L16 A sent dispatch fact cannot replace the receipt for a gated sample", async w => {
    const q = await request(w, await delivery(w));
    await decide(q);
    await settleWaits(w);
    await withReceiver(w, q, async fact => {
      await fact("sent");
      const outcome = () => scalar(w.owner, "fn_action_status", q.request);
      const part = () => one(w.reader, "select status,request_id from os.parts where id=$1", [q.part]);
      const sweep = () => one(w.engine, ...call("needs_sweep"));
      expect(await outcome()).toBe("unknown");
      expect(await unchanged(w, sweep)).toEqual({ answer: "nothing", job: null });
      expect(await part()).toEqual({ status: "waiting", request_id: q.request });
      await status(w, q.job, "working");
      await receipt(w, q);
      expect(await outcome()).toBe("sent");
      expect(await sweep()).toEqual({ answer: "again", job: q.job });
      expect(await part()).toEqual({ status: "ready", request_id: null });
    });
  });

  check(test, "L13 A sweep with two failed use totals releases both jobs before commit", async w => {
    const jobs = await candidates(w, ["10", "10"]);
    await unchanged(w, () => sweepLocks(w, jobs, "nothing", null));
    for (const job of jobs) await status(w, job, "working");
  });

  check(test, "L14 A sweep closes the matching job and keeps only that job locked", async w => {
    const jobs = await candidates(w, ["10", "10", "11"]);
    const winner = jobs[2];
    await sweepLocks(w, jobs, "again", winner);
    for (const job of jobs) await status(w, job, job === winner ? "closed" : "working");
    expect((await w.reader.query(`select c.job_id,e.actor_id from os.job_completions c
      join os.events e on e.job_id=c.job_id and e.type='job.closed' where c.job_id=any($1::uuid[])`,
      [jobs])).rows).toEqual([{ job_id: winner, actor_id: w.service }]);
    await unchanged(w, () => sweepLocks(w, jobs, "nothing", null));
  });

  check(test, "L15 A busy part leaves its job unlocked until the receipt can advance that part", async w => {
    const q = await request(w, await delivery(w));
    await decide(q);
    await settleWaits(w);
    await status(w, q.job, "working");
    await receipt(w, q);
    const part = () => one(w.reader, "select status,request_id from os.parts where id=$1", [q.part]);
    expect(await part()).toEqual({ status: "waiting", request_id: q.request });
    await asOwner(holder => transaction(holder, async () => {
      await one(holder, "select id from os.parts where id=$1 for no key update", [q.part]);
      await unchanged(w, () => sweepLocks(w, [q.job], "again", null));
    }));
    await sweepLocks(w, [q.job], "again", q.job);
    expect(await part()).toEqual({ status: "ready", request_id: null });
  });
}

// Finish each graph through its own claims before introducing another ready part.
// The assigned recipient's total is the only difference between the outcomes.
async function candidates(w: Scene, totals: string[]) {
  const p = await internal(w);
  const jobs: string[] = [];
  for (const total of totals) {
    const job = await born(w, { ...p.order, source_key: w.id() });
    const { artifact } = await buildProgram(w, p, job);
    await runProgram(w, p, job, artifact, "check");
    const run = await take(w, await byRule(w, job, "program.use"));
    const id = await measured(w, run, artifact);
    expect(await compare(w, run, id, p.use, total, artifact)).toBe(total === "11");
    await end(w, run);
    await status(w, job, "working");
    expect(await one(w.reader, "select bool_and(status='done') finished from os.parts where job_id=$1",
      [job])).toEqual({ finished: true });
    jobs.push(job);
  }
  return jobs;
}

// Each probe runs in its own autocommit statement on the second connection.
// A conflict on one row cannot abort the next probe or hide a second leaked lock.
async function lockedJobs(w: Scene, jobs: string[]) {
  const locked: string[] = [];
  for (const job of jobs) {
    try {
      await one(w.owner, "select id from os.jobs where id=$1 for no key update nowait", [job]);
    } catch (error) {
      expect(error).toMatchObject({ code: "55P03" });
      locked.push(job);
    }
  }
  return locked;
}

async function sweepLocks(w: Scene, jobs: string[], answer: "nothing" | "again", job: string | null) {
  expect(await lockedJobs(w, jobs)).toEqual([]);
  await w.engine.query("begin");
  try {
    await w.engine.query("set local lock_timeout='2s'");
    expect(await one(w.engine, ...call("needs_sweep"))).toEqual({ answer, job });
    expect(await lockedJobs(w, jobs)).toEqual(job ? [job] : []);
    await w.engine.query("commit");
  } finally { await w.engine.query("rollback"); }
  expect(await lockedJobs(w, jobs)).toEqual([]);
}

async function withoutSecondClosure(w: Scene, other: Scene["engine"], job: string) {
  await transaction(other, async () => {
    await other.query("set local lock_timeout='2s'");
    expect((await one(other, ...call("needs_sweep"))).answer).toBe("again");
    await status(w, job, "working");
  });
}
