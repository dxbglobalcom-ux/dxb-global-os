import { expect } from "vitest";
import { aPrivateBroadcast } from "../../broadcast/fixtures/the-door.ts";
import { newPart } from "../../law/fixtures/work.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { grant, tool } from "../../workers/fixtures/the-workers.ts";
import { claim, deny, insert, move, one, ready, refused, scalar, snapshot, stage, sweep, take, tick, type Stage } from "../fixtures/stage.ts";
import { barrier } from "./barrier.ts";
import { anotherServicesRun, nothing } from "./claims.ts";
import { beat, none, working } from "./ends.ts";

export const unknownSpend = [null, null, null, null, null, null];
export const paid = [190, 21, 0, 9, "0.00123", "EUR"];
const blank = { input_tokens: null, output_tokens: null, cache_read_tokens: null, cache_write_tokens: null,
  cost: null, currency: null };
const amounts = { input_tokens: 190, output_tokens: 21, cache_read_tokens: 0, cache_write_tokens: 9,
  cost: 0.00123, currency: "EUR" };

const read = async (w: Stage, table: string, id: string) =>
  (await one(w.reader, `select to_jsonb(t) data from os.${table} t where id=$1`, [id])).data;

// Each accepted act changes just its own table and publishes one private look.
export async function spend(w: Stage, job: string, door: string, ...args: unknown[]) {
  const table = door.startsWith("call") ? "tool_calls" : "run_attempts";
  const before = await snapshot(w);
  const old = await w.reader.query("select id from realtime.messages");
  const reply = await scalar(w.engine, door, ...args);
  const after = await snapshot(w);
  expect(after[table]).not.toBe(before[table]);
  expect(after).toEqual({ ...before, messages: after.messages, [table]: after[table] });
  const { rows } = await w.reader.query("select to_jsonb(m) data from realtime.messages m where not (id=any($1::uuid[]))",
    [old.rows.map((r) => r.id)]);
  expect(rows).toHaveLength(1);
  expect(rows[0].data).toEqual(aPrivateBroadcast("os:job:" + job, "look", { id: rows[0].data.id }));
  return reply;
}

export async function opened(w: Stage, job: string, run: string) {
  const attempt = await spend(w, job, "attempt_start", run, w.model, null);
  const call = await spend(w, job, "call_start", run, w.tool);
  const a = await read(w, "run_attempts", attempt);
  const c = await read(w, "tool_calls", call);
  const open = { run_id: run, started_at: expect.any(String), ended_at: null, outcome: null, failure: null };
  expect(a).toEqual({ ...open, id: attempt, model_id: w.model, replaces_id: null, ...blank });
  expect(c).toEqual({ ...open, id: call, tool_id: w.tool, job_id: null, artifact: null });
  return { attempt, call, a, c };
}

export async function late(w: Stage, job: string, pair: Awaited<ReturnType<typeof opened>>) {
  const { attempt, call, a, c } = pair;
  expect(await read(w, "run_attempts", attempt)).toEqual(a);
  expect(await read(w, "tool_calls", call)).toEqual(c);
  await spend(w, job, "attempt_end", attempt, "answered", null, ...paid);
  await spend(w, job, "call_end", call, "refused", "policy");
  expect(await read(w, "run_attempts", attempt)).toEqual({ ...a, ...amounts, ended_at: expect.any(String), outcome: "answered" });
  expect(await read(w, "tool_calls", call)).toEqual({ ...c, ended_at: expect.any(String), outcome: "refused", failure: "policy" });
}

export async function emptyStartIds(w: Stage, run: string) {
  await deny(w, "attempt_start", [run, null, null], "22023");
  await deny(w, "call_start", [run, null], "22023");
}

async function otherSeatTool(w: Stage) {
  const id = w.id();
  await w.owner.query(...insert("tools", tool(id, w.slug.replaceAll("-", "_") + "_other", "door")));
  await w.owner.query(...insert("seat_role_tools", grant(w.otherSeat, "walled", id, "door")));
  return id;
}

export function spending(test: Step) {
  test("S Overlap, replacement, failed spend and unknown spend, one look per act", LOOK_MS, () => stage(async (w) => {
    const { run, job } = await working(w);
    const original = await beat(w, run);
    const { attempt, call, a, c } = await opened(w, job, run);
    const overlap = await spend(w, job, "attempt_start", run, w.model, null);
    await deny(w, "attempt_start", [run, w.model, attempt], "22023");
    await spend(w, job, "attempt_end", attempt, "failed", "busy", ...paid);
    const first = await read(w, "run_attempts", attempt);
    expect(first).toEqual({ ...a, ...amounts, ended_at: expect.any(String), outcome: "failed", failure: "busy" });
    const replaced = await spend(w, job, "attempt_start", run, w.model, attempt);
    expect(await read(w, "run_attempts", replaced)).toEqual({ ...a, started_at: expect.any(String), id: replaced, replaces_id: attempt });
    expect(await read(w, "run_attempts", overlap)).toEqual({ ...a, started_at: expect.any(String), id: overlap });
    await spend(w, job, "attempt_end", replaced, "answered", null, ...unknownSpend);
    expect(await read(w, "run_attempts", replaced)).toEqual({ ...a, started_at: expect.any(String), id: replaced,
      replaces_id: attempt, ended_at: expect.any(String), outcome: "answered" });
    expect(await read(w, "run_attempts", attempt)).toEqual(first);
    await spend(w, job, "call_end", call, "done", null);
    expect(await read(w, "tool_calls", call)).toEqual({ ...c, ended_at: expect.any(String), outcome: "done" });
    for (const [outcome, failure] of [["failed", "busy"], ["answered", null]]) {
      await deny(w, "attempt_end", [attempt, outcome, failure, ...paid], "run.attempt_over");
    }
    for (const [outcome, failure] of [["done", null], ["failed", "busy"]]) {
      await deny(w, "call_end", [call, outcome, failure], "run.call_over");
    }
    expect(await beat(w, run)).toEqual(original);
    const other = await working(w);
    await deny(w, "attempt_start", [other.run, w.model, attempt], "22023");
  }));

  test("S Four model statuses, only this seat's tool, model before replacement", LOOK_MS, () => stage(async (w) => {
    const { run, job } = await working(w);
    const open = await spend(w, job, "attempt_start", run, w.model, null);
    for (const state of ["testing", "retired", "banned"]) {
      await w.owner.query("update os.models set status=$1 where id=$2", [state, w.model]);
      await deny(w, "attempt_start", [run, w.model, null], "run.model_not_active");
      await deny(w, "attempt_start", [run, w.model, open], "run.model_not_active");
      await deny(w, "attempt_start", [run, w.model, w.missing], "run.model_not_active");
    }
    const other = await otherSeatTool(w);
    await deny(w, "call_start", [run, other], "run.tool_not_given");
    await scalar(w.engine, "run_end", run, "done");
    await deny(w, "attempt_start", [run, w.model, null], "run.not_current");
    await deny(w, "call_start", [run, other], "run.not_current");
  }));

  test("S Machine and studio reject a mismatched agent and use the part's role without one", LOOK_MS, () => stage(async (w) => {
    const granted = await otherSeatTool(w);
    for (const lane of ["machine", "studio"]) {
      const row = await ready(w, undefined, { lane, seat_role_id: w.otherSeat });
      const invalid = newPart(w, row.job, { lane, seat_role_id: w.otherSeat, agent_id: w.agent });
      await refused(w, w.owner, insert("parts", invalid), { code: "23503", constraint: "parts_agent_fkey" });
      const run = await take(w, row.part, lane);
      expect(await one(w.reader, "select agent_id from os.runs where id=$1", [run])).toEqual({ agent_id: null });
      await deny(w, "call_start", [run, w.tool], "run.tool_not_given");
      const call = await spend(w, row.job, "call_start", run, granted);
      expect(await read(w, "tool_calls", call)).toMatchObject({ run_id: run, tool_id: granted });
    }
  }));

  test("S End shapes, finite positive spend, each counter and the failure code", LOOK_MS, () => stage(async (w) => {
    const { run, job } = await working(w);
    const { call, attempt } = await opened(w, job, run);
    for (const values of [
      [null, null], ["no", null], ["failed", null], ["failed", "_bad"], ["failed", "a".repeat(65)],
    ]) {
      await deny(w, "attempt_end", [attempt, ...values, ...unknownSpend], "22023");
      await deny(w, "call_end", [call, ...values], "22023");
    }
    await deny(w, "call_end", [call, "done", "bad"], "22023");
    await deny(w, "call_end", [call, "refused", null], "22023");
    await deny(w, "attempt_end", [attempt, "answered", "bad", ...unknownSpend], "22023");
    for (const [cost, currency] of [[0, "USD"], [-1, "USD"], ["NaN", "USD"], ["Infinity", "USD"],
      ["-Infinity", "USD"], [1, null], [null, "USD"], [1, "eUR"], [1, "US"], [1, "US1"]]) {
      await deny(w, "attempt_end", [attempt, "answered", null, null, null, null, null, cost, currency], "22023");
    }
    for (const counts of [[-1, 0, 0, 0], [0, -1, 0, 0], [0, 0, -1, 0], [0, 0, 0, -1]]) {
      await deny(w, "attempt_end", [attempt, "answered", null, ...counts, null, null], "22023");
    }
    await spend(w, job, "attempt_end", attempt, "answered", null, "9007199254740993", 0, null, null, "0.000000000001", "USD");
    expect(await one(w.reader, "select input_tokens,output_tokens,cache_read_tokens,cache_write_tokens,cost,currency from os.run_attempts where id=$1",
      [attempt])).toEqual({ input_tokens: "9007199254740993", output_tokens: "0", cache_read_tokens: null,
      cache_write_tokens: null, cost: "0.000000000001", currency: "USD" });
    await spend(w, job, "call_end", call, "failed", "a0_".padEnd(64, "_"));
    await deny(w, "attempt_end", [attempt, "bad", null, ...unknownSpend], "22023");
    await deny(w, "call_end", [call, null, null], "22023");
  }));

  for (const door of ["attempt_end", "call_end"]) {
    test("S " + door + " keeps its record when realtime.messages is locked", LOOK_MS, () => stage(async (w) => {
      const { run, job } = await working(w);
      const { attempt, call, a, c } = await opened(w, job, run);
      const { table, id, args, expected } = door === "attempt_end" ? {
        table: "run_attempts", id: attempt, args: ["failed", "busy", ...paid],
        expected: { ...a, ...amounts, ended_at: expect.any(String), outcome: "failed", failure: "busy" },
      } : {
        table: "tool_calls", id: call, args: ["refused", "policy"],
        expected: { ...c, ended_at: expect.any(String), outcome: "refused", failure: "policy" },
      };
      const before = await snapshot(w);
      // As in tells/cases/a-send-that-fails.ts, the installer holds the table.
      // Observe the blocked send and keep the lock until the door returns.
      await w.owner.query("begin");
      await w.owner.query("set local role none");
      await w.owner.query("set local lock_timeout = '5s'");
      await w.owner.query("lock table realtime.messages in access exclusive mode");
      await barrier(w, w.owner, w.engine, "rollback", "timeout", () => scalar(w.engine, door, id, ...args));
      const after = await snapshot(w);
      expect(after).toEqual({ ...before, [table]: after[table] });
      expect(await read(w, table, id)).toEqual(expected);
    }));
  }

  test("S Owner writes another service's run, no act, spend or sweep crosses services", LOOK_MS, () => stage(async (w) => {
    const { run, job } = await anotherServicesRun(w, "other_engine");
    const attempt = w.id();
    const call = w.id();
    await w.owner.query("insert into os.run_attempts(id,run_id,model_id,started_at) values($1,$2,$3,now())", [attempt, run, w.model]);
    await w.owner.query("insert into os.tool_calls(id,run_id,tool_id,started_at) values($1,$2,$3,now())", [call, run, w.tool]);
    async function barred() {
      await emptyStartIds(w, run);
      await deny(w, "run_renew", [run], "run.not_yours");
      await deny(w, "run_end", [run, "done"], "run.not_yours");
      await deny(w, "attempt_start", [run, w.model, null], "run.not_yours");
      await deny(w, "call_start", [run, w.tool], "run.not_yours");
      await deny(w, "attempt_end", [attempt, "answered", null, ...paid], "run.not_yours");
      await deny(w, "call_end", [call, "done", null], "run.not_yours");
    }
    await barred();
    await move(w, "job", job, "cancelled");
    await barred();
    await tick(w);
    expect(await sweep(w)).toEqual(none);
    expect((await beat(w, run)).outcome).toBeNull();
    expect(await claim(w)).toEqual(nothing);
    await w.owner.query("update os.runs set outcome='job_ended',ended_at=now() where id=$1", [run]);
    await barred();
  }));
}
