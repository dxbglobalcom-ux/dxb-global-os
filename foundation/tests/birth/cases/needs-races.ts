import { clearRun } from "../../halal/fixtures/answers.ts";
import { check, clear, screening } from "../fixtures/screened.ts";
import { DatabaseError } from "pg";
import { expect } from "vitest";
import { meet } from "../../desk/fixtures/barrier.ts";
import { rejected } from "../../memory/fixtures/doors.ts";
import { call, claim, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { born, first, mail, own, snapshot, type Scene, type Step } from "../fixtures/scene.ts";
import { give, onlyPart, revoke, version } from "../fixtures/work.ts";
import { idle, jobState, onlyGrantChanged, skipped, sweep, waiting } from "./needs.ts";

// The ordinary event insert comes AFTER the move reads the shortage. For
// the two sweep races take that same lock at the call boundary instead.
// Keep the original routine intact, including its name (PL/pgSQL label),
// owner, grants and oid. Install and remove the probe atomically, on this
// file's disposable instance, with no other test running.
async function atMove<T>(w: Scene, act: () => Promise<T>) {
  const signature = "job_transition(uuid,text,uuid,text,uuid)";
  const identity = () => one(w.reader, "select $1::regprocedure::oid as id", ["os." + signature]);
  const original = await identity();
  await w.owner.query(`
    reset role;
    create schema birth_barrier authorization os_owner;
    set role os_owner;
    alter function os.${signature} set schema birth_barrier;
    create function os.job_transition(job uuid,status text,actor uuid,waits_on text,run uuid)
      returns bigint language plpgsql security definer set search_path = pg_catalog, pg_temp as $$
      begin
        lock table os.events in row exclusive mode;
        return birth_barrier.job_transition($1,$2,$3,$4,$5);
      end $$;
    revoke all on function os.${signature} from public`);
  try { return await act(); }
  finally {
    await w.owner.query("rollback");
    await w.owner.query(`
      drop function os.${signature};
      alter function birth_barrier.${signature} set schema os;
      drop schema birth_barrier`);
    expect(await identity()).toEqual(original);
  }
}

// Wait for PostgreSQL to identify the holder and the exact lock, never
// release on a timer. Claims use the real event insert without a probe.
async function duringMove<T>(w: Scene, act: () => Promise<T>, change: () => Promise<unknown>) {
  const { pid } = await one(w.engine, "select pg_backend_pid() pid");
  await w.owner.query("begin; lock table os.events in share mode");
  return meet(w, w.owner, w.engine, "commit", act, async () => {
    expect(await one(w.reader, `select mode from pg_locks where pid=$1 and not granted
      and locktype='relation' and relation='os.events'::regclass`, [pid]))
      .toEqual({ mode: "RowExclusiveLock" });
    await change();
  });
}

export function lastInstant(test: Step) {
  check(test, "N24 Grant between sweep and wait leaves zero lacking, then resumes", async w => {
    const book = await version(w, [w.seat]);
    const job = await born(w, own(w));
    await revoke(w);
    const reply = await atMove(w, () => duringMove(w,
      () => one(w.engine, ...call("needs_sweep")), () => give(w)));
    expect(reply).toEqual({ answer: "waits", job });
    await waiting(w, job, null, "routed", 0);
    await sweep(w, "resumed", job);
    await jobState(w, job, book, "working");
    // Same grant withdrawn and left missing: zero is no longer possible.
    await revoke(w);
    await sweep(w, "waits", job);
    await waiting(w, job, w.seat, "working", 1, 2);
  });

  check(test, "N25 Withdrawal between sweep and resume loses only the grant", async w => {
    const book = await version(w, [w.seat]);
    await revoke(w);
    const job = await born(w, mail(w));
    await waiting(w, job, w.seat);
    await give(w);
    const prior = await snapshot(w);
    const error = await atMove(w, () => duringMove(w,
      () => rejected(w.engine, call("needs_sweep")), () => revoke(w)));
    expect(error).toMatchObject({ code: "OS001",
      message: expect.stringMatching(/^os\.(?:job_transition|needs_sweep): job\.need_unmet: \S/) });
    await onlyGrantChanged(w, prior);
    await jobState(w, job, book, "waiting");
    await idle(w);
    await give(w);
    await sweep(w, "resumed", job);
    await clear(w, job);
    await take(w, await onlyPart(w, job));
  });

  for (const status of ["routed", "working"]) {
    check(test, "N26 Withdrawal at the claim event bars the next part / " + status, async w => {
      const book = await version(w, [w.seat]);
      await first(w, { place: 3, headline: "Independent" });
      const job = await born(w, own(w));
      // Routed: only the screen is ready. Working: the same lock race
      // between the two independent work parts, after it has passed.
      const routed = status === "routed";
      const screen = await screening(w, job);
      if (!routed) await clear(w, job);
      await jobState(w, job, book, status);
      const ready = async () => (await w.reader.query(
        "select id from os.parts where job_id=$1 and status='ready' order by id", [job])).rows.map(r => r.id);
      const parts = await ready();
      if (routed) expect(parts).toEqual([screen]);
      else expect(parts).toHaveLength(2);
      const prior = await snapshot(w);
      const result = await duringMove(w, async () => {
        try { return await claim(w); }
        catch (error) {
          if (!(error instanceof DatabaseError)) throw error;
          expect(error).toMatchObject({ code: "OS001",
            message: expect.stringMatching(/^os\.(?:job_transition|run_claim): job\.need_unmet: \S/) });
          return null;
        }
      }, () => revoke(w));
      if (result === null) {
        await onlyGrantChanged(w, prior);
      } else {
        expect(result).toEqual({ answer: "taken", job, part: expect.any(String), agent: routed ? w.otherAgent : w.agent, run: expect.any(String) });
        expect(parts).toContain(result.part);
        await jobState(w, job, book, "working");
        expect(await ready()).toEqual(parts.filter(id => id !== result.part));
        await skipped(w);
        if (routed) await clearRun(w, result.run);
        expect(await scalar(w.engine, "run_end", result.run, "done")).toBe("done");
      }
      await skipped(w);
      await sweep(w, "waits", job);
      await waiting(w, job, w.seat, result === null ? status : "working");
      await give(w);
      await sweep(w, "resumed", job);
      const remaining = await ready();
      if (routed && result === null) expect(remaining).toEqual([screen]);
      else expect(remaining).toHaveLength(routed || result === null ? 2 : 1);
      const restored = await claim(w);
      expect(restored).toMatchObject({ answer: "taken", job, run: expect.any(String) });
      expect(remaining).toContain(restored.part);
      if (restored.part === screen) {
        await clearRun(w, restored.run);
        expect(await scalar(w.engine, "run_end", restored.run, "done")).toBe("done");
        expect(await ready()).toHaveLength(2);
        expect(await claim(w)).toMatchObject({ answer: "taken", job, agent: w.agent });
      }
    });
  }
}
