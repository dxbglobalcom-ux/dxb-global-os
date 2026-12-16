import { expect } from "vitest";
import { endings, meet, pair, withoutWaiting } from "../../desk/fixtures/barrier.ts";
import { move, one, ready, scalar, stage, take, written } from "../../runs/fixtures/stage.ts";
import {
  accept, decide, deny, fact, offer, open, propose, read, refusal, rejected, state, tables, transaction,
  type Stage, type Step,
} from "../fixtures/doors.ts";
import { beforeAct, delta, event } from "../fixtures/effects.ts";

function questions(w: Stage, run: string) {
  return [offer(w, run, { key: "canary-new" }), read(run, fact, "ink"), read(run)];
}

async function barred(w: Stage, run: string, rule: string) {
  for (const q of questions(w, run)) await deny(w, q, rule);
}

function expiry(test: Step) {
  test("P R Ended, missing, suspended, cancelled and previous-life runs lose both doors", 60_000, () => stage(async w => {
    const s = await open(w);
    const request = w.id();
    await accept(w, s.run, { request });
    await barred(w, w.missing, "22023");
    expect(await scalar(w.engine, "run_end", s.run, "done")).toBe("done");
    await barred(w, s.run, "run.not_current");
    await deny(w, offer(w, s.run, { request }), "run.not_current");
    await deny(w, offer(w, s.run, { key: "" }), "22023");
    await deny(w, read(s.run, null, "ink"), "22023");
    await deny(w, read(s.run, fact, "absent"), "run.not_current");
    const ended = await open(w);
    await move(w, "job", ended.job, "failed");
    await barred(w, ended.run, "run.job_ended");
    const stopped = await open(w);
    await move(w, "job", stopped.job, "cancelled");
    await barred(w, stopped.run, "run.job_ended");
    const old = await open(w);
    const part = await ready(w, old.job, { kind: "check", agent_id: w.agent });
    const check = await take(w, part.part);
    await w.owner.query("update os.agents set status='suspended' where id=$1", [w.agent]);
    try {
      await barred(w, old.run, "run.agent_not_active");
      await deny(w, offer(w, check, { key: "fresh" }), "run.agent_not_active");
      await barred(w, stopped.run, "run.job_ended");
    } finally {
      await w.owner.query("update os.agents set status='active' where id=$1", [w.agent]);
    }
    w.life = await scalar(w.engine, "engine_start");
    await barred(w, old.run, "run.not_current");
    await barred(w, stopped.run, "run.not_current");
    await barred(w, check, "run.not_current");
    expect((await one(w.reader, "select ended_at from os.runs where id=$1", [old.run])).ended_at).toBeNull();
  }));

  test("P R Owner supplies the other service's run, refused before the job lock even when ended", 30_000, () =>
    stage(async w => {
      const s = await open(w);
      await accept(w, s.run);
      const { part } = await ready(w, s.job, { agent_id: w.agent });
      const service = w.id();
      const run = w.id();
      await written(w, "principals", { id: service, kind: "service", agent_id: null, is_ceo: false,
        sign_in: null, login: "other_" + w.slug.replaceAll("-", "_") });
      await w.owner.query(`insert into os.engines(principal_id,life,looks,started_at,looked_at)
        values ($1,$2,0,now(),now())`, [service, w.life]);
      await w.owner.query(`insert into os.runs(id,job_id,part_id,number,agent_id,opened_by,life,claimed_at,renewed_at,
        renewed_look,ended_at,outcome) values ($1,$2,$3,1,$4,$5,$6,now(),now(),0,null,null)`,
      [run, s.job, part, w.agent, service, w.life]);
      try {
        await move(w, "part", part, "working", run);
        await withoutWaiting(w, s.job, () => barred(w, run, "run.not_yours"));
      } finally {
        await move(w, "job", s.job, "cancelled");
        await w.owner.query("update os.runs set outcome='job_ended',ended_at=now() where id=$1", [run]);
      }
      await withoutWaiting(w, s.job, () => barred(w, run, "run.not_yours"));
    }));

  test("P R Shape precedes isolation, then caller, then run lookup", 30_000, () => stage(async w => {
    const s = await open(w);
    await accept(w, s.run);
    const repeat = (q: ReturnType<typeof read>, rule = "law.read_committed") =>
      transaction(w.engine, () => deny(w, q, rule), "begin isolation level repeatable read");
    for (const q of questions(w, s.run)) {
      await repeat(q);
      for (const level of ["serializable", "read uncommitted"]) {
        await transaction(w.engine, () => deny(w, q, "law.read_committed"), "begin isolation level " + level);
      }
    }
    await repeat(offer(w, s.run, { body: "ç".repeat(4001) }), "22023");
    await repeat(read(s.run, null, "ink"), "22023");
    // Hide the principal from the real actor lookup, as in the desk cases.
    const prior = await one(w.reader, "select relrowsecurity, relforcerowsecurity from pg_class where oid='os.principals'::regclass");
    await w.owner.query(`create policy nobody_for_memory_test on os.principals as restrictive for select using (false);
      alter table os.principals enable row level security;
      alter table os.principals force row level security`);
    try {
      expect(await one(w.engine, "select session_user as login,os.fn_actor() as actor"))
        .toEqual({ login: "os_engine", actor: null });
      await barred(w, s.run, "42501");
      await barred(w, w.missing, "42501");
      for (const q of questions(w, s.run)) await repeat(q);
    } finally {
      await w.owner.query(`drop policy nobody_for_memory_test on os.principals;
        alter table os.principals ${prior.relforcerowsecurity ? "" : "no"} force row level security;
        alter table os.principals ${prior.relrowsecurity ? "enable" : "disable"} row level security`);
      expect(await one(w.engine, "select os.fn_actor() as actor")).toEqual({ actor: w.service });
    }
  }));
}

function locks(test: Step) {
  for (const [i, name] of ["propose", "entry", "list"].entries()) {
    pair(test, "P R Job before run, run before memory for " + name, async (w, other) => {
      const s = await open(w);
      await accept(w, s.run);
      const { pid } = await one(other, "select pg_backend_pid() pid");
      for (const table of ["jobs", "runs"]) {
        await w.owner.query("begin");
        await one(w.owner, "select id from os." + table + " where id=$1 for no key update",
          [table === "jobs" ? s.job : s.run]);
        const before = await beforeAct(w);
        await meet(w, w.owner, other, "rollback", () => other.query(...questions(w, s.run)[i]), async () => {
          if (table === "jobs") {
            await one(w.owner, "select id from os.runs where id=$1 for update nowait", [s.run]);
          } else {
            expect((await w.owner.query("select id from os.jobs where id=$1 for share skip locked", [s.job])).rows).toEqual([]);
            await one(w.owner, "select id from os.jobs where id=$1 for key share nowait", [s.job]);
          }
          expect((await w.reader.query(`select relation::regclass from pg_locks where pid=$1 and granted
            and relation=any($2::regclass[])`, [pid, tables.map(t => "os." + t)])).rows).toEqual([]);
        });
        await delta(w, before, i === 0 ? ["memory_proposals", "events", "messages"] : ["memory_reads"]);
      }
    });

    pair(test, "P R " + name + " sees the acceptance committed during its job wait", async (w, other) => {
      const s = await open(w);
      const pending = await propose(w, s.run, { headline: "İş", body: "New" });
      const q = i === 0 ? offer(w, s.run) : questions(w, s.run)[i];
      await w.owner.query("begin");
      await one(w.owner, "select id from os.jobs where id=$1 for no key update", [s.job]);
      const before = await beforeAct(w);
      let afterDecision = before;
      const during = async () => {
        expect(await decide(pending)).toEqual({ status: 200, body: 1 });
        await event(w, before, s, "accepted", pending);
        afterDecision = await beforeAct(w);
      };
      if (i === 0) {
        const error = await meet(w, w.owner, other, "rollback", () => rejected(other, q), during);
        refusal("memory_propose", "memory.moved_on", error);
        expect(await state(w)).toEqual(afterDecision.prior);
      } else {
        const result = await meet(w, w.owner, other, "rollback", () => other.query(...q), during);
        expect(result.rows).toMatchObject([{ headline: "İş", body: i === 1 ? "New" : null, version: 1 }]);
        await delta(w, afterDecision, ["memory_reads"]);
        expect(await one(w.reader, "select what,proposal_id,entries,characters from os.memory_reads where run_id=$1",
          [s.run])).toEqual({ what: i === 1 ? "entry" : "list", proposal_id: i === 1 ? pending : null,
          entries: 1, characters: i === 1 ? 5 : 2 });
      }
    });

    for (const end of endings) for (const first of ["cancel", "worker"]) {
      pair(test, "P R " + name + " with cancellation, " + first + " first " + end, async (w, other) => {
        const s = await open(w);
        await accept(w, s.run);
        const q = questions(w, s.run)[i];
        const before = await beforeAct(w);
        const cancel = () => move(w, "job", s.job, "cancelled");
        const act = async () => {
          const result = await other.query(...q);
          if (i) expect(result.rows).toMatchObject([{ headline: "Blue", version: 1 }]);
          else expect(result.rows).toHaveLength(1);
        };
        if (first === "cancel") {
          await w.owner.query("begin");
          await cancel();
          if (end === "commit") {
            const error = await meet(w, w.owner, other, end, () => rejected(other, q));
            refusal(i ? "memory_recall" : "memory_propose", "run.job_ended", error);
          } else await meet(w, w.owner, other, end, act);
        } else {
          await other.query("begin");
          await act();
          await meet(w, other, w.owner, end, cancel);
        }
        const cancelled = first === "worker" || end === "commit";
        const acted = first === "cancel" ? end === "rollback" : end === "commit";
        await delta(w, before, [
          ...(cancelled ? ["jobs", "events", "messages"] : []),
          ...(acted ? i ? ["memory_reads"] : ["memory_proposals", "events", "messages"] : []),
        ]);
        if (cancelled) expect((await one(w.reader, "select status from os.jobs where id=$1", [s.job])).status).toBe("cancelled");
      });
    }
  }
}

function racingRequests(test: Step) {
  for (const end of endings) for (const same of [true, false]) {
    pair(test, "P Concurrent retry with " + (same ? "same" : "changed") + " words, first " + end, async (w, other) => {
      const s = await open(w);
      const request = w.id();
      const change = { request, headline: same ? "Blue" : "Green" };
      const before = await beforeAct(w);
      await w.engine.query("begin");
      const first = await propose(w, s.run, { request });
      let winner = first;
      if (end === "commit" && !same) {
        const error = await meet(w, w.engine, other, end, () => rejected(other, offer(w, s.run, change)));
        refusal("memory_propose", "memory.request_reused", error);
      } else {
        const again = await meet(w, w.engine, other, end, () => propose(w, s.run, change, other));
        if (end === "commit") expect(again).toBe(first);
        winner = again;
      }
      await event(w, before, s, "proposed", winner);
      expect(await one(w.reader, "select id,headline from os.memory_proposals where job_id=$1 and request_id=$2",
        [s.job, request])).toEqual({ id: winner, headline: end === "commit" ? "Blue" : change.headline });
    });
  }
}

function limit(test: Step) {
  test("P Twenty pending per job, a decision frees one place", 30_000, () => stage(async w => {
    const s = await open(w);
    const request = w.id();
    const id = await propose(w, s.run, { request });
    for (let i = 1; i < 20; i++) await propose(w, s.run);
    const before = await state(w);
    expect(await propose(w, s.run, { request })).toBe(id);
    expect(await state(w)).toEqual(before);
    await deny(w, offer(w, s.run), "memory.too_many_waiting");
    await deny(w, offer(w, s.run, { replaces: 1 }), "memory.moved_on");
    const next = await ready(w, s.job, { agent_id: w.agent });
    await deny(w, offer(w, await take(w, next.part)), "memory.too_many_waiting");
    await propose(w, (await open(w)).run);
    expect(await decide(id, false, "No")).toEqual({ status: 200, body: null });
    await propose(w, s.run);
    await deny(w, offer(w, s.run), "memory.too_many_waiting");
  }));

  for (const end of endings) for (const reverse of [false, true]) {
    pair(test, "P Twentieth place, " + (reverse ? "second" : "first") + " run leads " + end, async (w, other) => {
      const s = await open(w);
      for (let i = 0; i < 19; i++) await propose(w, s.run);
      const child = await ready(w, s.job, { agent_id: w.agent });
      const next = { ...s, ...child, run: await take(w, child.part) };
      const [a, b] = reverse ? [next, s] : [s, next];
      const before = await beforeAct(w);
      await w.engine.query("begin");
      const first = await propose(w, a.run, { key: "first" });
      if (end === "commit") {
        const error = await meet(w, w.engine, other, end, () => rejected(other, offer(w, b.run, { key: "second" })));
        refusal("memory_propose", "memory.too_many_waiting", error);
        await event(w, before, a, "proposed", first);
      } else {
        const id = await meet(w, w.engine, other, end, () => propose(w, b.run, { key: "second" }, other));
        await event(w, before, b, "proposed", id);
      }
      expect(await one(w.reader, "select count(*)::int n from os.memory_proposals where job_id=$1", [s.job])).toEqual({ n: 20 });
    });
  }
}

export function workers(test: Step) {
  expiry(test);
  locks(test);
  racingRequests(test);
  limit(test);
}
