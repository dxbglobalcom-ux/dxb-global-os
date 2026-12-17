import { setTimeout as pause } from "node:timers/promises";
import { expect } from "vitest";
import type { Answer } from "../../identity/fixtures/the-platform.ts";
import { transaction } from "../../memory/fixtures/doors.ts";
import { one, type Stage } from "../../runs/fixtures/stage.ts";

// Hold the first real HTTP call after its door returned, before its commit.
// The second call finds the advisory lock free when it reaches the trigger.
export async function gate(w: Stage, table: "rulings" | "screening_answers", rollback: boolean,
  body: (holder: number) => Promise<void>) {
  await w.owner.query(`create function os.screen_pause() returns trigger language plpgsql
    security definer set search_path=pg_catalog,pg_temp as $probe$
    begin
      if not pg_try_advisory_xact_lock(250001::bigint) then
        perform pg_advisory_xact_lock(250001::bigint);
        ${rollback ? "raise exception 'forced screen rollback' using errcode='P0001';" : ""}
      end if;
      return new;
    end $probe$;
    create constraint trigger screen_pause after insert on os.${table}
      deferrable initially deferred for each row execute function os.screen_pause()`);
  try {
    await transaction(w.owner, async () => {
      const row = await one(w.owner, "select pg_backend_pid() pid,pg_advisory_xact_lock(250001::bigint)");
      await body(row.pid);
    });
  } finally {
    await w.owner.query(`drop trigger screen_pause on os.${table}; drop function os.screen_pause()`);
  }
}

export async function blocked(w: Stage, holder: number, relation?: string): Promise<number> {
  const end = performance.now() + 3000;
  do {
    const { rows } = await w.reader.query(`select distinct pid from pg_locks
      where $1=any(pg_blocking_pids(pid)) and
      (case when $2::regclass is null then locktype='advisory' and not granted
       else locktype='tuple' and relation=$2::regclass and granted end)`, [holder, relation ?? null]);
    if (rows.length === 1) return rows[0].pid;
    await pause(2);
  } while (performance.now() < end);
  throw new Error("no observed wait on " + (relation ?? "the test gate"));
}

export function rolledBack(answer: Answer) {
  expect(answer.status).toBeGreaterThanOrEqual(400);
  expect(answer.body).toMatchObject({ code: "P0001", message: "forced screen rollback" });
}
