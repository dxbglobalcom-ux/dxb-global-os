import type { Client } from "pg";
import { expect } from "vitest";
import type { Scene, Step } from "../../birth/fixtures/scene.ts";
import { endings, meet } from "../../desk/fixtures/barrier.ts";
import { beforeLooks, looks } from "../../halal/fixtures/answers.ts";
import { call, engine, one } from "../../runs/fixtures/stage.ts";
import { check, end, make, start, still, watch } from "../fixtures/world.ts";
import { blank, ink, judge, made, read, send, work, type Query, type Seat } from "../fixtures/versions.ts";
import { answer, losing } from "./versions-racing.ts";

const actions = ["put", "check", "list", "open", "tool"] as const;
type Action = typeof actions[number];

async function prepare(w: Scene, action: Action) {
  const { job } = await made(w);
  const s = action === "check" ? await work(w, job, "check", w.otherSeat) : await work(w, job);
  const q = {
    put: send(s.run, 1, blank.files), check: judge(s.run), list: call("artifacts_read", s.run),
    open: call("artifact_open", s.run, 1), tool: call("call_start", s.run, w.tool, 1),
  }[action];
  return { ...s, action, q };
}

type Act = Seat & { action: Action; q: Query };
async function act(c: Client, s: Act) {
  switch (s.action) {
    case "put": return answer(c, s.q, 2);
    case "check": return answer(c, s.q, "passed");
    case "open": expect(await one(c, ...s.q)).toEqual(ink); break;
    case "list": expect(await one(c, ...s.q)).toMatchObject({ number: 1, in_force: true, hash: ink.hash }); break;
    case "tool": expect(Object.values(await one(c, ...s.q))).toEqual([expect.any(String)]); break;
  }
}

async function held(w: Scene, table: string, id: string) {
  const row = "select id from os." + table + " where id=$1 for ";
  expect((await w.owner.query(row + "share skip locked", [id])).rows).toEqual([]);
  await one(w.owner, row + "key share nowait", [id]);
}

function order(test: Step, action: Action) {
  const tables = action === "tool" ? ["runs"] : ["jobs", "runs"];
  check(test, "V18 Worker locks and fresh authority after each wait / " + action, async w => {
    const s = await prepare(w, action);
    const agent = action === "check" ? w.otherAgent : w.agent;
    for (const table of tables) {
      // The competing edit is to the worker, not a row written by any
      // worker door. The observer separately checks the agent's new status.
      await w.owner.query("begin");
      const id = table === "jobs" ? s.job : s.run;
      await one(w.owner, "select id from os." + table + " where id=$1 for no key update", [id]);
      try {
        await still(w, () => meet(w, w.owner, w.engine, "commit",
          () => losing(w, w.engine, s.q, "run.agent_not_active"), async () => {
            if (table === "jobs") await one(w.owner, "select id from os.runs where id=$1 for update nowait", [s.run]);
            else if (action !== "tool") await held(w, "jobs", s.job);
            await one(w.owner, "update os.agents set status='suspended' where id=$1 returning id", [agent]);
          }));
        expect(await one(w.reader, "select status from os.agents where id=$1", [agent])).toEqual({ status: "suspended" });
      } finally {
        await w.owner.query("rollback");
        await one(w.owner, "update os.agents set status='active' where id=$1 returning id", [agent]);
      }
    }
    await still(w, async () => {
      await w.engine.query("begin");
      try {
        await act(w.engine, s);
        if (action !== "tool") await held(w, "jobs", s.job);
        await held(w, "runs", s.run);
      } finally { await w.engine.query("rollback"); }
    });
  });
}

function crossing(test: Step, action: Action) {
  for (const finishFirst of [true, false]) for (const end of endings) {
    const title = "V19 Run end meets " + action + " / " + (finishFirst ? "end " : "worker ") + end;
    check(test, title, async w => {
      const s = await prepare(w, action);
      const prior = await watch(w);
      const ids = await beforeLooks(w);
      await engine(async other => {
        const finish = () => answer(other, call("run_end", s.run, "broken"), "ready");
        const [holder, waiter] = finishFirst ? [other, w.engine] : [w.engine, other];
        await holder.query("begin");
        if (finishFirst) await finish();
        else await act(w.engine, s);
        await meet(w, holder, waiter, end, async () => {
          if (!finishFirst) await finish();
          else if (end === "rollback") await act(w.engine, s);
          else await losing(w, w.engine, s.q, "run.not_current");
        }, async () => { expect(await watch(w)).toEqual(prior); });
      });
      const broken = !finishFirst || end === "commit";
      const acted = finishFirst ? end === "rollback" : end === "commit";
      const wrote = acted && ["put", "check", "tool"].includes(action);
      await looks(w, s.job, ids, Number(broken) + Number(wrote));
      expect(await one(w.reader, "select outcome from os.runs where id=$1", [s.run])).toEqual({
        outcome: broken ? "broken" : null,
      });
      for (const [table, kind] of [["artifacts", "put"], ["artifact_checks", "check"], ["tool_calls", "tool"]]) {
        const result = await w.reader.query("select run_id from os." + table + " where run_id=$1", [s.run]);
        expect(result.rows).toEqual(acted && action === kind ? [{ run_id: s.run }] : []);
      }
      const after = await watch(w);
      expect(after.wakes.slice(prior.wakes.length)).toEqual(broken ? [{ pid: expect.any(Number), payload: "" }] : []);
    });
  }
}

export function locks(test: Step) {
  for (const action of actions) {
    order(test, action);
    crossing(test, action);
  }

  for (const endTransaction of endings) for (const list of [true, false]) {
    const title = "V20 Reading a concurrent hand-in / " + (list ? "list " : "open ") + endTransaction;
    check(test, title, async w => {
      const s = await start(w);
      const other = await work(w, s.job);
      const ids = await beforeLooks(w);
      await engine(async reader => {
        await w.engine.query("begin");
        expect(await make(w, s.run, "page", 0, "Page", ink.files)).toBe(1);
        await meet(w, w.engine, reader, endTransaction, async () => {
          if (list) {
            const result = await reader.query(...call("artifacts_read", other.run));
            expect(result.rows).toEqual(endTransaction === "commit" ? [{
              number: 1, name: "page", about: "Page", version: 1, hash: ink.hash, part: s.part, made_by: w.worker,
              in_force: false, latest: null, checked: null, chosen: false, approved: false,
            }] : []);
          } else {
            const q = call("artifact_open", other.run, 1);
            if (endTransaction === "commit") expect(await one(reader, ...q)).toEqual(ink);
            else await losing(w, reader, q, "artifact.no_such");
          }
        });
      });
      await looks(w, s.job, ids, endTransaction === "commit" ? 1 : 0);
      await end(w, s.run);
      expect((await read(w, other)).map(r => r.in_force)).toEqual(endTransaction === "commit" ? [true] : []);
    });
  }
}
