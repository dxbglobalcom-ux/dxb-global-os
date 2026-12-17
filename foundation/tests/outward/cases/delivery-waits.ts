import { expect } from "vitest";
import { check, opening, rejected } from "../../artifacts/fixtures/world.ts";
import { born, mail, type Scene, type Step } from "../../birth/fixtures/scene.ts";
import { give, revoke, version } from "../../birth/fixtures/work.ts";
import { withoutWaiting } from "../../desk/fixtures/barrier.ts";
import { status } from "../../halal/fixtures/answers.ts";
import { transaction } from "../../memory/fixtures/doors.ts";
import { call, claim, move, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { deny, dispatch, unchanged } from "../fixtures/authority.ts";
import { decide, delivery, receipt, request, result, revise, slice, sweep } from "../fixtures/delivery.ts";
import { accepted, submit, waiting } from "./delivery-story.ts";

async function tools(w: Scene) {
  w.book = await version(w, [w.seat]);
}

export function waits(test: Step) {
  check(test, "H2 A routed job and a working job without a delivery question cannot wait for release", async w => {
    const job = await born(w, mail(w));
    const wait = call("job_transition", job, "waiting", w.actor, "release", null);
    await deny(w, wait, "job.no_such_move", w.owner);
    await move(w, "job", job, "working");
    await deny(w, wait, "job.no_request", w.owner);
  });

  check(test, "H3 A pause at cap minus one survives later accounting and cannot be bypassed", async w => {
    let d = await delivery(w);
    for (let i = 0; i < 2; i++) {
      expect(await scalar(w.engine, "run_end", d.run, "broken")).toBe("ready");
      const run = await take(w, d.part);
      d = { ...d, run, slice: await slice(w, run) };
    }
    const used = await scalar(w.engine, "call_start", d.run, w.tool, d.artifact);
    const q = await request(w, d);
    await scalar(w.engine, "call_end", used, "done", null);
    await deny(w, call("run_end", d.run, "done"), "run.not_current");
    await deny(w, call("run_end", d.run, "paused"), "22023");
    await waiting(w, q);
    expect(await one(w.reader, `select p.attempts,p.cap,r.outcome,c.outcome counted,e.payload->>'request' witness
      from os.parts p join os.jobs j on j.id=p.job_id join os.events e on e.id=j.status_event_id
      join os.runs r on r.part_id=p.id join os.tool_calls c on c.run_id=r.id where c.id=$1`, [used]))
      .toEqual({ attempts: 2, cap: 3, outcome: "paused", counted: "done", witness: q.request });
    await deny(w, call("job_transition", d.job, "working", w.service, null, null), "job.release_open", w.owner);
    await deny(w, call("part_transition", d.part, "ready", w.actor, null), "part.request_open", w.owner);
    await deny(w, opening(w, d.job, { before: [d.part] }), "part.request_open", w.owner);
    await unchanged(w, async () => {
      expect(await one(w.engine, ...call("needs_sweep"))).toEqual({ answer: "nothing", job: null });
      expect((await claim(w)).answer).toBe("nothing");
    });
    await decide(q);
    await sweep(w);
    await waiting(w, q);
    expect((await claim(w)).answer).toBe("nothing");
    await receipt(w, q);
    await sweep(w);
    await take(w, d.part);
  });

  for (const before of [true, false]) {
    check(test, "H4 A missing tool delays resumption only / removed " + (before ? "before" : "after") + " decision", async w => {
      await tools(w);
      const q = await request(w, await delivery(w));
      if (before) await revoke(w);
      await decide(q);
      if (!before) await revoke(w);
      await sweep(w);
      await status(w, q.job, "waiting", "release");
      expect(await dispatch(w, q.job, q.request)).toBe("eligible");
      await give(w);
      await sweep(w);
      await status(w, q.job, "working");
      await waiting(w, q);
    });
  }

  check(test, "H5 A finished final needs no tool to resume. A rejected one must regain it", async w => {
    await tools(w);
    const d = await accepted(w);
    await result(w, d);
    const first = await request(w, d);
    await revoke(w);
    await decide(first, false);
    await sweep(w);
    expect(await one(w.reader, "select status from os.parts where id=$1", [d.part])).toEqual({ status: "ready" });
    expect((await claim(w)).answer).toBe("nothing");
    await give(w);
    const revision = await revise(w, first);
    await deny(w, submit(revision), "action.no_result");
    const number = await result(w, revision);
    expect(await one(w.engine, ...call("desk_open", revision.run, number))).toMatchObject({ stands: false });
    const q = await request(w, revision);
    expect(await one(w.reader, `select r.outcome,p.status,e.run_id from os.runs r join os.parts p on p.id=r.part_id
      join os.desk_entries e on e.run_id=r.id and e.kind='result' where r.id=$1`, [q.run]))
      .toEqual({ outcome: "done", status: "done", run_id: q.run });
    await revoke(w);
    await decide(q);
    await sweep(w);
    await status(w, q.job, "working");
    await receipt(w, q);
    await sweep(w);
    await status(w, q.job, "closed");
  });

  check(test, "H6 A held job is skipped and its decision is applied only once after release", async w => {
    const q = await request(w, await delivery(w));
    await decide(q, false);
    await withoutWaiting(w, q.job, async () => {
      expect((await one(w.engine, ...call("needs_sweep"))).answer).toBe("again");
      await waiting(w, q);
    });
    await sweep(w);
    await status(w, q.job, "working");
    expect(await one(w.reader, `select count(*)::int n from os.events where part_id=$1
      and type='part.ready' and payload->>'request'=$2`, [q.part, q.request])).toEqual({ n: 1 });
  });

  check(test, "H6b A prior rejected request on the same gate cannot replace the live wait", async w => {
    const first = await request(w, await delivery(w));
    await decide(first, false);
    const q = await request(w, await revise(w, first));
    await transaction(w.owner, async () => {
      const bad = await rejected(w.owner, [
        "update os.parts set request_id=$1 where id=$2", [first.request, q.part],
      ]);
      expect(bad).toMatchObject({ code: "23001", message: expect.stringMatching(/^os\.fn_moved:/) });
    });
    await unchanged(w, () => decide(first, false));
    await deny(w, call("job_transition", q.job, "working", w.service, null, null), "job.release_open", w.owner);
    await waiting(w, q);
    await decide(q);
  });

  check(test, "H7 The request pointer and its event must move together, including inside a savepoint", async w => {
    const d = await delivery(w);
    await transaction(w.engine, async () => {
      await w.engine.query("savepoint asking");
      const row = await one(w.engine, ...submit(d));
      expect(row.action_request).toEqual(expect.any(String));
      await w.engine.query("release asking");
    });
    const q = await request(w, d);
    await waiting(w, q);
    // An event from a completed transaction cannot authorize a later update.
    const event = await scalar(w.owner, "fn_event", "part.ready", w.actor, null, null, null, q.part,
      null, { from: "waiting", request: q.request }, false);
    for (const [sql, args] of [
      ["update os.parts set request_id=null where id=$1", [q.part]],
      ["update os.parts set status='ready',request_id=null,status_event_id=$2 where id=$1", [q.part, event]],
    ] as const) {
      await transaction(w.owner, async () => {
        await w.owner.query("savepoint changing");
        expect(await rejected(w.owner, [sql, [...args]])).toMatchObject({ code: "23001", message: expect.stringMatching(/^os\.fn_moved:/) });
        await w.owner.query("rollback to changing");
      });
    }
    await waiting(w, q);
  });
}
