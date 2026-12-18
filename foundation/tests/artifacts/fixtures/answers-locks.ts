import { setTimeout as pause } from "node:timers/promises";
import { expect } from "vitest";
import type { Scene } from "../../birth/fixtures/scene.ts";
import { blocked } from "../../halal/fixtures/gate.ts";
import { beforeLooks, looks } from "../../halal/fixtures/answers.ts";
import type { Answer } from "../../identity/fixtures/the-platform.ts";
import { one } from "../../runs/fixtures/stage.ts";
import { rpc, watch } from "./world.ts";
import type { His, Question } from "./answers.ts";

export type End = "commit" | "rollback";
export type Lock = "asks" | "jobs" | "principals" | "message_sources";
type Identifier = { id: string; job: string };

function order(w: Scene, seat: Identifier) {
  return { asks: seat.id, jobs: seat.job, principals: w.ceo, message_sources: w.source };
}

export async function hold(w: Scene, seat: Identifier, table: Lock) {
  await w.owner.query("begin");
  return (await one(w.owner, "select pg_backend_pid() pid from os." + table + " where id=$1 for update",
    [order(w, seat)[table]])).pid as number;
}

// The holder can still take every later row outright. A predecessor
// must exclude SHARE, while allowing KEY SHARE, exactly NO KEY UPDATE.
export async function checkOrder(w: Scene, seat: Identifier, locks: readonly Lock[], at: Lock, pid: number) {
  const keys = order(w, seat);
  for (const [i, table] of locks.entries()) {
    if (table === at) continue;
    const sql = "select id from os." + table + " where id=$1 for ";
    if (i < locks.indexOf(at)) {
      expect((await w.owner.query(sql + "share skip locked", [keys[table]])).rows, table).toEqual([]);
      await one(w.owner, sql + "key share nowait", [keys[table]]);
    } else await one(w.owner, sql + "update nowait", [keys[table]]);
  }
  expect((await w.reader.query(`select relation::regclass from pg_locks where pid=$1
    and mode='RowExclusiveLock' and relation in ('os.choices'::regclass,'os.verdicts'::regclass,'os.approvals'::regclass)`,
    [pid])).rows).toEqual([]);
}

// A deferred trigger lets both requests cross the real HTTP boundary.
// The first reaches pre-commit, and the second has to wait on its row.
export async function pair(w: Scene, door: His, args: object[], end: End, separateJobs = false) {
  const table = door === "choice_decide" ? "choices" : "verdicts";
  const barrier = door === "choice_decide" ? "os.asks" : "os.jobs";
  await w.owner.query(`create function os.zen_pause() returns trigger language plpgsql
    security definer set search_path=pg_catalog,pg_temp as $probe$
    begin
      if not pg_try_advisory_xact_lock(260013::bigint) then
        perform pg_advisory_xact_lock(260013::bigint);
        ${end === "rollback" ? "raise exception 'Voxa' using errcode='P0026';" : ""}
      end if;
      return new;
    end $probe$;
    create constraint trigger zen_pause after insert on os.${table}
      deferrable initially deferred for each row execute function os.zen_pause()`);
  const requests: Promise<Answer>[] = [];
  try {
    await w.owner.query("begin");
    const { pid } = await one(w.owner, "select pg_backend_pid() pid,pg_advisory_xact_lock(260013::bigint)");
    const before = await watch(w);
    requests.push(rpc(door, args[0]));
    const caller = await blocked(w, pid);
    // A KEY SHARE on the principal still admits NO KEY UPDATE.
    await one(w.owner, "select id from os.principals where id=$1 for no key update nowait", [w.ceo]);
    requests.push(rpc(door, args[1]));
    if (separateJobs) {
      // The contract leaves how to serialize one request across
      // different jobs open. Observe the actual blocker by its pid.
      const until = performance.now() + 3000;
      while (!(await one(w.reader, `select exists(select from pg_stat_activity
        where $1=any(pg_blocking_pids(pid))) queued`, [caller])).queued) {
        if (performance.now() > until) throw new Error("No wait behind first verdict");
        await pause(2);
      }
    } else await blocked(w, caller, barrier);
    expect(await watch(w)).toEqual(before);
  } finally {
    await w.owner.query("rollback");
    await Promise.allSettled(requests);
    await w.owner.query(`drop trigger zen_pause on os.${table}; drop function os.zen_pause()`);
  }
  const [first, second] = await Promise.all(requests);
  if (end === "rollback") expect(first).toMatchObject({ body: { code: "P0026", message: "Voxa" } });
  else expect(first.status).toBe(200);
  return { first, second };
}

// A refusal follows a simultaneous success. Account for the winner's
// sends, desk row, event and answer, and compare the other tables.
export async function singleEffect(w: Scene, seat: Question, table: "choices" | "approvals" | "verdicts") {
  const prior = await watch(w);
  const ids = await beforeLooks(w);
  const { entries } = await one(w.reader, "select count(*)::int entries from os.desk_entries where kind='answer' and job_id=$1", [seat.job]);
  expect(entries).toBe(table === "approvals" && w.outward ? 2 : 0);
  const { events } = await one(w.reader, "select array(select id from os.events) events");
  return async (payload: object) => {
    const after = await watch(w);
    for (const [name, value] of Object.entries(prior)) {
      if (![table, "events", "messages", "desk_entries", "wakes"].includes(name)) expect(after[name], name).toEqual(value);
    }
    await looks(w, seat.job, ids, 2);
    if (table !== "verdicts") expect(w.wakes.slice(prior.wakes.length)).toEqual([{ pid: expect.any(Number), payload: "" }]);
    expect(await one(w.reader, "select payload,job_id from os.events where id<>all($1::bigint[])", [events]))
      .toMatchObject({ job_id: seat.job, payload });
    expect((await w.reader.query("select number from os.desk_entries where kind='answer' and job_id=$1", [seat.job])).rows)
      .toHaveLength(entries + 1);
  };
}
