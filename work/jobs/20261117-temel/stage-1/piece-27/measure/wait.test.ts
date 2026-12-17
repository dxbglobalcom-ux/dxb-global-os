// 0022 only. The real choice caller takes asks, jobs and then KEY SHARE on the CEO.
// This measures the existing path, not the stronger SHARE or new rows in §6.
import { describe, expect } from "vitest";
import { check, rpc, signIn, still, watch } from "@dxb-foundation/tests/artifacts/fixtures/world.ts";
import { pick, question, refused, type Question } from "@dxb-foundation/tests/artifacts/fixtures/answers.ts";
import { checkOrder, hold } from "@dxb-foundation/tests/artifacts/fixtures/answers-locks.ts";
import type { Scene } from "@dxb-foundation/tests/birth/fixtures/scene.ts";
import { plant } from "@dxb-foundation/tests/birth/fixtures/work.ts";
import { blocked } from "@dxb-foundation/tests/halal/fixtures/gate.ts";
import {
  anAccountMade, signedIn, theAccountRemoved, type Answer,
} from "@dxb-foundation/tests/identity/fixtures/the-platform.ts";
import { instance } from "@dxb-foundation/tests/runs/fixtures/instance.ts";
import { one } from "@dxb-foundation/tests/runs/fixtures/stage.ts";

const locks = ["asks", "jobs", "principals"] as const;
const elapsed = (start: number) => Math.round((performance.now() - start) * 100) / 100;
const choose = (seat: Question) => rpc("choice_decide", pick(seat.id));

// Isolated plans of the three row lookups, as owner. Never print filters, arguments or RPC bodies.
async function plans(w: Scene, seat: Question) {
  const keys = { asks: seat.id, jobs: seat.job, principals: w.ceo };
  await w.owner.query("begin");
  try {
    for (const table of locks) {
      const row = await one(w.owner, `explain (analyze, buffers, format json)
        select id${table === "asks" ? ",job_id" : ""} from os.${table}
        where id=$1 ${table === "asks" ? "and kind='choice'" : ""}
        for ${table === "principals" ? "key share" : "no key update"}`, [keys[table]]);
      const result = row["QUERY PLAN"][0];
      const plan = result.Plan;
      expect(plan["Actual Rows"]).toBe(1);
      console.log("0022 lock lookup", table, plan["Node Type"], plan.Plans[0]["Node Type"], {
        execution_ms: result["Execution Time"], hits: plan["Shared Hit Blocks"], reads: plan["Shared Read Blocks"],
      });
    }
  } finally { await w.owner.query("rollback"); }
}

async function stranger(w: Scene, seat: Question) {
  const account = await anAccountMade("wait");
  try {
    const start = performance.now();
    const session = await signedIn(account);
    const login_ms = elapsed(start);
    expect(await rpc("fn_is_ceo", {}, session)).toEqual({ status: 200, body: false });
    const call = performance.now();
    const reply = await rpc("choice_decide", pick(seat.id), session);
    refused("choice_decide", reply, "42501");
    console.log("0022 signed-in non-CEO", { login_ms, refusal_ms: elapsed(call), status: reply.status });
  } finally {
    expect((await theAccountRemoved(account.id)).startsWith("2")).toBe(true);
    expect((await one(w.reader, "select not exists(select from auth.users where id=$1) gone", [account.id])).gone)
      .toBe(true);
  }
}

function interrupted(reply: Answer, reason: "statement timeout" | "user request") {
  expect(reply.status).toBeGreaterThanOrEqual(400);
  const fields = reply.body as Record<string, unknown>;
  expect(fields?.code === "57014").toBe(true);
  expect(fields?.message === "canceling statement due to " + reason).toBe(true);
}

async function waiting(w: Scene, seat: Question, at: typeof locks[number]) {
  const { sign_in } = await one(w.owner, "select sign_in from os.principals where id=$1 and is_ceo", [w.ceo]);
  const holder = await hold(w, seat, at);
  const start = performance.now();
  const reply = choose(seat);
  const finished = Promise.allSettled([reply]);
  try {
    const pid = await blocked(w, holder, "os." + at);
    const barrier_ms = elapsed(start);
    await checkOrder(w, seat, locks, at, pid);
    if (at === "asks") {
      // Cancel only the observed API call while it is still waiting for this transaction.
      expect(await one(w.reader, `select pg_cancel_backend(pid) sent from pg_stat_activity
        where datname=current_database() and usename='authenticator' and pid=$1
          and $2=any(pg_blocking_pids(pid))`, [pid, holder])).toEqual({ sent: true });
    } else if (at === "principals") {
      expect((await w.owner.query("update os.principals set sign_in=null where id=$1 and sign_in=$2",
        [w.ceo, sign_in])).rowCount).toBe(1);
      await w.owner.query("commit");
    }
    // At jobs, keep holding the row until the bench's unmodified statement limit fires.
    const response = await reply;
    const http_ms = elapsed(start);
    if (at === "principals") {
      refused("choice_decide", response, "42501");
      expect(await rpc("fn_is_ceo", {})).toEqual({ status: 200, body: false });
    } else interrupted(response, at === "jobs" ? "statement timeout" : "user request");
    console.log("0022 choice wait", at, { barrier_ms, http_ms, status: response.status });
  } finally {
    await w.owner.query("rollback");
    await finished;
    if (at === "principals") {
      await w.owner.query("update os.principals set sign_in=$1 where id=$2 and sign_in is null", [sign_in, w.ceo]);
      expect(await rpc("fn_is_ceo", {})).toEqual({ status: 200, body: true });
    }
  }
}

async function nested(w: Scene, seat: Question) {
  // A test trigger re-enters the real verdict writer on the same job. Fail only after
  // its event and protected answer exist, then repeat with just the fault removed.
  const body = `
    perform os.verdict_write(new.ask_id, (select job_id from os.asks where id=new.ask_id),
      new.picked, 'praised', 'Zelvi');
    if not exists (select from os.verdicts v join os.events e on e.job_id=v.job_id
      join os.desk_entries d on d.job_id=v.job_id where v.request_id=new.ask_id
        and v.given_by=new.decided_by and e.type='verdict.given' and e.payload->>'verdict'=v.number::text
        and d.kind='answer' and d.body::jsonb->'answers'->0->>'of'='verdict') then
      raise exception 'nested effect missing';
    end if;`;
  const prior = await watch(w);
  for (const rollback of [true, false]) {
    const fault = rollback ? "raise exception 'nested rollback' using errcode='P0027';" : "";
    await plant(w, "after insert", "choices", body + fault, async () => {
      const start = performance.now();
      const reply = await choose(seat);
      const http_ms = elapsed(start);
      if (rollback) {
        expect(reply.status).toBeGreaterThanOrEqual(400);
        expect((reply.body as Record<string, unknown>)?.code === "P0027").toBe(true);
        expect(await watch(w)).toEqual(prior);
      } else {
        expect(reply).toEqual({ status: 200, body: "picked" });
        expect(await one(w.reader, `select c.picked, c.decided_by=$2 and v.given_by=$2 as his
          from os.choices c join os.verdicts v on v.request_id=c.ask_id and v.artifact=c.picked
          where c.ask_id=$1 and v.job_id=$3`, [seat.id, w.ceo, seat.job])).toEqual({ picked: 2, his: true });
        expect((await w.reader.query(`select type from os.events where job_id=$1
          and type in ('choice.answered','verdict.given') order by id`, [seat.job])).rows)
          .toEqual([{ type: "verdict.given" }, { type: "choice.answered" }]);
        expect((await w.reader.query(`select body::jsonb->'answers'->0->>'of' as newest
          from os.desk_entries where job_id=$1 and kind='answer' order by number`, [seat.job])).rows)
          .toEqual([{ newest: "verdict" }, { newest: "choice" }]);
        expect(w.wakes.slice(prior.wakes.length)).toEqual([{ pid: expect.any(Number), payload: "" }]);
      }
      console.log("0022 nested verdict", rollback ? "rollback" : "commit", { http_ms, status: reply.status });
    });
  }
  await still(w, async () => expect(await choose(seat)).toEqual({ status: 200, body: "picked" }));
}

describe("piece 27 measurement on 0022", () => instance((test, sysid) => {
  signIn(test, sysid);
  check(test, "real sign-in, lock order, timeout, interruption, nested write and rollback", async w => {
    const seat = await question(w);
    await plans(w, seat);
    await still(w, () => stranger(w, seat));
    for (const at of locks) await still(w, () => waiting(w, seat, at));
    await nested(w, seat);
  });
}));
