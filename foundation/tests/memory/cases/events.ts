import { setTimeout as pause } from "node:timers/promises";
import { expect } from "vitest";
import { endings } from "../../desk/fixtures/barrier.ts";
import { one, stage } from "../../runs/fixtures/stage.ts";
import {
  decide, deniedDecision, deny, fact, open, own, propose, read, state, transaction, unchanged, type Stage, type Step,
} from "../fixtures/doors.ts";
import { beforeAct, event } from "../fixtures/effects.ts";
import { item, named } from "../fixtures/reading.ts";

// The first HTTP request has executed the door when its deferred trigger
// reaches the gate. The connection belongs to PostgREST throughout.
async function gate(w: Stage, id: string, rollback: boolean, body: (holder: number) => Promise<void>) {
  await w.owner.query(`create function os.memory_pause() returns trigger language plpgsql
    security definer set search_path=pg_catalog,pg_temp as $probe$
    begin
      if not pg_try_advisory_xact_lock(230001::bigint) then
        perform pg_advisory_xact_lock(230001::bigint);
        ${rollback ? "raise exception 'forced memory rollback' using errcode='P0001';" : ""}
      end if;
      return new;
    end $probe$;
    create constraint trigger memory_pause after insert on os.memory_decisions
      deferrable initially deferred for each row when (new.proposal_id='${id}'::uuid)
      execute function os.memory_pause()`);
  try {
    await transaction(w.owner, async () => {
      const row = await one(w.owner, "select pg_backend_pid() pid,pg_advisory_xact_lock(230001::bigint)");
      await body(row.pid);
    });
  } finally {
    await w.owner.query("drop trigger memory_pause on os.memory_decisions; drop function os.memory_pause()");
  }
}

async function blocked(w: Stage, holder: number, relation?: string): Promise<number> {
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

function rolledBack(answer: Awaited<ReturnType<typeof decide>>) {
  expect(answer.status).toBeGreaterThanOrEqual(400);
  expect(answer.body).toMatchObject({ code: "P0001", message: "forced memory rollback" });
}

function races(test: Step) {
  for (const scope of ["client", "company"]) for (const order of ["left", "right"]) for (const end of endings) {
    test("A Same base in " + scope + ", " + order + " leads " + end, 30_000, () => stage(async w => {
      const client = scope === "client" ? w.client : null;
      const kind = client ? fact : own;
      const left = await open(w, client);
      const right = await open(w, client);
      const a = await propose(w, left.run, { kind, headline: "Left" });
      const b = await propose(w, right.run, { kind, headline: "Right" });
      const [first, second] = order === "left" ? [a, b] : [b, a];
      const before = await beforeAct(w);
      await gate(w, first, end === "rollback", async holder => {
        const calls = [decide(first)];
        try {
          const leader = await blocked(w, holder);
          calls.push(decide(second));
          await blocked(w, leader, client ? "os.clients" : "os.companies");
          // The second already holds its own proposal, exactly NO KEY UPDATE.
          expect((await w.owner.query("select id from os.memory_proposals where id=$1 for share skip locked",
            [second])).rows).toEqual([]);
          await one(w.owner, "select id from os.memory_proposals where id=$1 for key share nowait", [second]);
          expect(await state(w)).toEqual(before.prior);
        } finally {
          await w.owner.query("rollback");
          await Promise.allSettled(calls);
        }
        const [oneAnswer, twoAnswer] = await Promise.all(calls);
        if (end === "commit") {
          expect(oneAnswer).toEqual({ status: 200, body: 1 });
          deniedDecision(twoAnswer, "memory.moved_on");
        } else {
          rolledBack(oneAnswer);
          expect(twoAnswer).toEqual({ status: 200, body: 1 });
        }
      });
      const winner = end === "commit" ? first : second;
      await event(w, before, winner === a ? left : right, "accepted", winner);
      expect((await w.reader.query("select proposal_id,accepted from os.memory_decisions where proposal_id in ($1,$2)",
        [a, b])).rows).toEqual([{ proposal_id: winner, accepted: true }]);
      await named(w, left, item(winner, "ink", winner === a ? "Left" : "Right", null, 1, kind), winner === a ? 4 : 5);
    }));
  }

  for (const end of endings) for (const first of [true, false]) for (const same of [true, false]) {
    test("A One proposal, " + (first ? "yes" : "no") + " then " + (same ? "same" : "opposite") + ", first " + end, 30_000, () =>
      stage(async w => {
        const s = await open(w);
        const id = await propose(w, s.run);
        const before = await beforeAct(w);
        const second = same ? first : !first;
        await gate(w, id, end === "rollback", async holder => {
          const calls = [decide(id, first, "Read")];
          try {
            const leader = await blocked(w, holder);
            calls.push(decide(id, second, "Read"));
            await blocked(w, leader, "os.memory_proposals");
          } finally {
            await w.owner.query("rollback");
            await Promise.allSettled(calls);
          }
          const [a, b] = await Promise.all(calls);
          if (end === "rollback") {
            rolledBack(a);
            expect(b).toEqual({ status: 200, body: second ? 1 : null });
          } else {
            expect(a).toEqual({ status: 200, body: first ? 1 : null });
            if (same) expect(b).toEqual(a);
            else deniedDecision(b, "memory.decided");
          }
        });
        const yes = end === "commit" ? first : second;
        await event(w, before, s, yes ? "accepted" : "refused", id);
      }));
  }
}

async function send<T>(w: Stage, fail: boolean, act: () => Promise<T>) {
  if (!fail) return act();
  return transaction(w.owner, async () => {
    await w.owner.query("set local role none");
    await w.owner.query("set local lock_timeout='5s'");
    await w.owner.query("lock table realtime.messages in access exclusive mode");
    return act();
  });
}

export function events(test: Step) {
  races(test);
  for (const fail of [false, true]) {
    test("E All three events with " + (fail ? "a failed send" : "one private look each"), 40_000, () => stage(async w => {
      for (const client of [w.client, null]) {
        const s = await open(w, client);
        const kind = client ? fact : own;
        for (const yes of [false, true]) {
          const before = await beforeAct(w);
          const id = await send(w, fail, () => propose(w, s.run, { kind, headline: "canary", body: "canary text" }));
          await event(w, before, s, "proposed", id, 1, fail);
          const next = await beforeAct(w);
          const reply = await send(w, fail, () => decide(id, yes, "canary reason"));
          expect(reply).toEqual({ status: 200, body: yes ? 1 : null });
          await event(w, next, s, yes ? "accepted" : "refused", id, 1, fail);
          if (yes) await named(w, s, item(id, "ink", "canary", "canary text", 1, kind), 17);
        }
        await deny(w, read(s.run, kind, "canary"), "memory.no_such_entry");
      }
    }));
  }

  test("E Proposal, acceptance and refusal roll back with their events and sends", 30_000, () => stage(async w => {
    const s = await open(w);
    await unchanged(w, () => transaction(w.engine, () => propose(w, s.run)));
    const id = await propose(w, s.run);
    for (const yes of [true, false]) {
      await unchanged(w, () => gate(w, id, true, async holder => {
        const result = decide(id, yes, "Read");
        try { await blocked(w, holder); }
        finally {
          await w.owner.query("rollback");
          await Promise.allSettled([result]);
        }
        rolledBack(await result);
      }));
    }
  }));
}
