import { expect } from "vitest";
import type { Scene, Step } from "../../birth/fixtures/scene.ts";
import { endings, meet } from "../../desk/fixtures/barrier.ts";
import { beforeLooks, looks, resumed, status } from "../../halal/fixtures/answers.ts";
import { call, engine, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { barred, instruct, pair, respond, sentBack, spec } from "../fixtures/decision.ts";
import { ask, check, deny, gate, make, open, rejected, refusal, still, watch, type Kind } from "../fixtures/world.ts";

const q = (run: string, ids = [2, 1]) => call("artifact_ask", run, "choice", "Choose", ids);

// The holder can see its own tentative writes, including broadcasts after
// resetting role. Compare those with the observer's view after commit.
async function pending(w: Scene) {
  await w.owner.query("reset role");
  try { return await watch({ ...w, reader: w.owner }); }
  finally { await w.owner.query("set role os_owner"); }
}

function locking(test: Step) {
  check(test, "R1 The job precedes the run, the agent is read after either wait", async w => {
    const job = await pair(w);
    const { run } = await gate(w, job, "choice");
    for (const [table, id] of [["jobs", job], ["runs", run]]) {
      await w.owner.query("begin");
      await one(w.owner, "select id from os." + table + " where id=$1 for no key update", [id]);
      try {
        await still(w, async () => {
          const fields = await meet(w, w.owner, w.engine, "rollback", () => rejected(w.engine, q(run)), async () => {
            if (table === "jobs") await one(w.owner, "select id from os.runs where id=$1 for update nowait", [run]);
            else {
              expect((await w.owner.query("select id from os.jobs where id=$1 for share skip locked", [job])).rows).toEqual([]);
              await one(w.owner, "select id from os.jobs where id=$1 for key share nowait", [job]);
            }
            await one(w.owner, "select life from os.engines where principal_id=$1 for update nowait", [w.service]);
            await w.reader.query("set role os_owner");
            try { await one(w.reader, "update os.agents set status='suspended' where id=$1 returning id", [w.agent]); }
            finally { await w.reader.query("reset role"); }
          });
          refusal("artifact_ask", "run.agent_not_active", fields);
        });
      } finally {
        await w.owner.query("rollback");
        await w.owner.query("update os.agents set status='active' where id=$1", [w.agent]);
      }
    }
    await still(w, async () => {
      await w.engine.query("begin");
      try {
        await w.engine.query(...q(run));
        for (const [table, id] of [["jobs", job], ["runs", run]]) {
          const sql = "select id from os." + table + " where id=$1 for ";
          expect((await w.owner.query(sql + "share skip locked", [id])).rows).toEqual([]);
          await one(w.owner, sql + "key share nowait", [id]);
        }
      } finally { await w.engine.query("rollback"); }
    });
  });
}

function contests(test: Step) {
  for (const end of endings) for (const reverse of [false, true]) {
    for (const mode of ["same", "order", "gate"] as const) {
      check(test, "R2 Questions compete / " + mode + " / " + end + " / reverse " + reverse, async w => {
        const job = await pair(w);
        const first = await gate(w, job, "choice");
        const second = mode === "gate" ? await gate(w, job, "choice") : first;
        const calls = [q(first.run), q(second.run, mode === "same" ? [2, 1] : [1, 2])];
        if (reverse) calls.reverse();
        await engine(async other => {
          const ids = await beforeLooks(w);
          await w.engine.query("begin");
          const original = (await one(w.engine, ...calls[0])).artifact_ask;
          const before = await watch(w);
          const denied = end === "commit" && mode !== "same";
          const reply = await meet(w, w.engine, other, end, () => denied
            ? rejected(other, calls[1]) : one(other, ...calls[1]));
          if (denied) {
            if (mode === "order") refusal("artifact_ask", "ask.already_asked", reply);
            else refusal("job_transition", "job.no_such_move", reply);
          }
          const winning = end === "commit" ? calls[0] : calls[1];
          const row = await one(w.reader, `select a.id,a.run_id,array_agg(v.artifact order by v.place) ids
            from os.asks a join os.ask_versions v on v.ask_id=a.id where a.job_id=$1 group by a.id`, [job]);
          expect(row).toEqual({ run_id: winning[1][0], id: end === "commit" ? original : reply.artifact_ask, ids: winning[1][3] });
          if (!denied) expect(reply.artifact_ask).toBe(row.id);
          expect(await one(w.reader, `select e.payload from os.events e join os.alerts a on a.event_id=e.id
            where e.job_id=$1 and e.type='choice.asked'`, [job])).toEqual({ payload: { ask: row.id } });
          await status(w, job, "waiting", "choice");
          await looks(w, job, ids, 2);
          const after = await watch(w);
          for (const key of Object.keys(before)) {
            if (!["asks", "ask_versions", "events", "alerts", "messages", "jobs"].includes(key))
              expect(Reflect.get(after, key), key).toEqual(Reflect.get(before, key));
          }
        });
      });
    }

    check(test, "R3 End and question / " + end + " / end first " + reverse, async w => {
      const job = await pair(w);
      const { run } = await gate(w, job, "choice");
      await engine(async other => {
        const ids = await beforeLooks(w);
        const before = await watch(w);
        await w.engine.query("begin");
        if (reverse) expect(await scalar(w.engine, "run_end", run, "broken")).toBe("ready");
        else await one(w.engine, ...q(run));
        const fail = reverse && end === "commit";
        const reply = await meet(w, w.engine, other, end, async () => {
          if (fail) return rejected(other, q(run));
          return one(other, ...(reverse ? q(run) : call("run_end", run, "broken")));
        });
        if (fail) refusal("artifact_ask", "run.not_current", reply);
        if (!reverse) expect(reply.run_end).toBe("ready");
        const asked = reverse ? end === "rollback" : end === "commit";
        const ended = !reverse || end === "commit";
        await status(w, job, asked ? "waiting" : "working", asked ? "choice" : null);
        expect(await one(w.reader, "select outcome from os.runs where id=$1", [run])).toEqual({ outcome: ended ? "broken" : null });
        expect((await w.reader.query("select id from os.asks where job_id=$1", [job])).rows).toHaveLength(asked ? 1 : 0);
        await looks(w, job, ids, (asked ? 2 : 0) + Number(ended));
        if (fail) {
          const after = await watch(w);
          for (const key of Object.keys(before)) {
            if (!["runs", "parts", "events", "messages", "wakes"].includes(key))
              expect(Reflect.get(after, key), key).toEqual(Reflect.get(before, key));
          }
          expect(after.wakes.slice(before.wakes.length)).toEqual([{ pid: expect.any(Number), payload: "" }]);
        }
      });
    });

    check(test, "R4 A version retaken while asking / " + end + " / change first " + reverse, async w => {
      const job = await pair(w);
      const g = await gate(w, job, "choice");
      const { part_id } = await one(w.reader, "select part_id from os.artifacts where job_id=$1 and number=1", [job]);
      const change = call("part_transition", part_id, "waiting", w.worker, null);
      const holder = reverse ? w.owner : w.engine;
      const waiter = reverse ? w.engine : w.owner;
      await holder.query("begin");
      await one(holder, ...(reverse ? change : q(g.run)));
      const fail = reverse && end === "commit";
      const expected = fail ? await pending(w) : null;
      const reply = await meet(w, holder, waiter, end, async () => {
        if (fail) return rejected(waiter, q(g.run));
        return one(waiter, ...(reverse ? q(g.run) : change));
      });
      if (fail) {
        refusal("artifact_ask", "artifact.not_in_force", reply);
        expect(await watch(w)).toEqual(expected);
      }
      const asked = reverse ? end === "rollback" : end === "commit";
      await status(w, job, asked ? "waiting" : "working", asked ? "choice" : null);
      expect((await w.reader.query("select id from os.asks where job_id=$1", [job])).rows).toHaveLength(asked ? 1 : 0);
    });
  }
}

export function races(test: Step) {
  locking(test);
  contests(test);
  handoff(test);
}

export function handoff(test: Step, kinds: readonly Kind[] = ["choice"]) {
  for (const kind of kinds) for (const end of endings) for (const editFirst of [true, false]) {
    const order = editFirst ? "edit before finish" : "edit after finish";
    check(test, "R5 The merge must keep the answered version / " + kind + " / " + order + " / " + end, async w => {
      const job = await pair(w);
      const g = await gate(w, job, kind);
      const editor = await open(w, job);
      const run = await take(w, editor);
      const child = await open(w, job, { needs: [g.part] });
      const id = await ask(w, g.run, kind, kind === "choice" ? [2, 1] : [1]);
      await respond(w, kind, id, 1, true);
      await sentBack(w, g.run);
      await resumed(w, job);
      const hand = await take(w, g.part);
      const initial = await instruct(w, run, child, [1]);
      const finish = call("run_end", hand, "done");
      const edit = spec(w, run, child, [2], initial);
      const [first, second] = editFirst ? [edit, finish] : [finish, edit];
      await engine(async other => {
        await w.engine.query("begin");
        const winner = await one(w.engine, ...first);
        expect(winner).toEqual(editFirst ? { desk_write: initial + 1 } : { run_end: "done" });
        const ids = await beforeLooks(w);
        const prior = await watch(w);
        const result = await meet(w, w.engine, other, end, async () => {
          if (end === "commit") return rejected(other, second);
          return one(other, ...second);
        });
        if (end === "rollback") {
          expect(result).toEqual(editFirst ? { run_end: "done" } : { desk_write: initial + 1 });
        } else {
          if (editFirst) refusal("part_transition", "part.answer_not_handed_on", result);
          else refusal("desk_write", "desk.answer_left_out", result);
          const after = await watch(w);
          const changed = editFirst ? ["desk_entries", "desk_inputs", "messages"]
            : ["runs", "parts", "events", "messages", "wakes"];
          for (const key of Object.keys(prior)) {
            if (!changed.includes(key)) expect(Reflect.get(after, key), key).toEqual(Reflect.get(prior, key));
          }
          await looks(w, job, ids, editFirst ? 1 : 2);
          if (!editFirst) expect(after.wakes.slice(prior.wakes.length)).toEqual([{ pid: expect.any(Number), payload: "" }]);
        }
      });

      const finished = editFirst ? end === "rollback" : end === "commit";
      expect(await one(w.reader, `select g.status gate,c.status child,r.outcome from os.parts g
        join os.parts c on c.job_id=g.job_id join os.runs r on r.part_id=g.id
        where r.id=$1 and c.id=$2`, [hand, child])).toEqual(finished
        ? { gate: "done", child: "ready", outcome: "done" }
        : { gate: "working", child: "waiting", outcome: null });
      const current = async () => one(w.reader, `select d.number,array_agg(i.artifact order by i.number) inputs
        from os.desk_entries d join os.desk_inputs i on i.job_id=d.job_id and i.spec=d.number
        where d.job_id=$1 and d.part_id=$2 and d.kind='spec' and not exists
          (select from os.desk_entries n where n.job_id=d.job_id and n.replaces=d.number)
        group by d.number`, [job, child]);
      if (!finished) {
        expect(await current()).toEqual({ number: initial + 1, inputs: [2] });
        await barred(w, finish, "part_transition", "part.answer_not_handed_on");
        return;
      }
      expect(await current()).toEqual({ number: initial, inputs: [1] });
      // Same live editor, same ready target, same predecessor and in-force alternative.
      await deny(w, edit, "desk.answer_left_out");
      expect(await instruct(w, run, child, [2, 1], initial)).toBe(initial + 1);
      expect(await current()).toEqual({ number: initial + 1, inputs: [2, 1] });

      // The guard also covers a waiting part. A version from the still
      // open run must fail the earlier force check first.
      const waiting = await open(w, job, { needs: [g.part, editor] });
      expect(await one(w.reader, "select status from os.parts where id=$1", [waiting])).toEqual({ status: "waiting" });
      const pendingVersion = await make(w, run, "draft");
      await deny(w, spec(w, run, waiting, [pendingVersion]), "desk.not_in_force");
      await deny(w, spec(w, run, waiting, [2]), "desk.answer_left_out");
      expect(await instruct(w, run, waiting, [2, 1])).toBe(initial + 2);
    });
  }
}
