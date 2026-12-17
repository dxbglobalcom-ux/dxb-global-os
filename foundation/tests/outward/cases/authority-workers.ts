import { expect } from "vitest";
import { check, end, rejected, rpc } from "../../artifacts/fixtures/world.ts";
import { born, mail, type Scene, type Step } from "../../birth/fixtures/scene.ts";
import { screening } from "../../birth/fixtures/screened.ts";
import { withoutWaiting } from "../../desk/fixtures/barrier.ts";
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { transaction } from "../../memory/fixtures/doors.ts";
import { call, move, one, scalar, sweep, take } from "../../runs/fixtures/stage.ts";
import { deny, unchanged } from "../fixtures/authority.ts";
import { binary, delivery, readDelivery, request, slice } from "../fixtures/delivery.ts";

type Query = ReturnType<typeof call>;
type Subject = "order" | "delivery" | "gate";
type Seat = { job: string; part: string; run: string; calls: (run: string | null) => Query[]; finish: () => Promise<void> };

async function prepare(w: Scene, subject: Subject): Promise<Seat> {
  if (subject === "gate") {
    const d = await delivery(w);
    const key = w.id();
    return { ...d, calls: run => [
      call("action_request", run, "probe", d.artifact, null, d.slice), call("actions_read", run),
      call("program_report", run, key, key, Buffer.from("17")),
    ], finish: async () => {
      expect((await w.engine.query(...call("actions_read", d.run))).rows).toEqual([]);
      await request(w, d, "probe");
    } };
  }
  const d = subject === "order" ? null : await readDelivery(w);
  const job = d?.job ?? await born(w, mail(w));
  const part = d?.reader ?? await screening(w, job);
  const run = d?.readRun ?? await take(w, part);
  const { at } = await one(w.reader, "select max(number) as at from os.rulings");
  const calls = (id: string | null) => [
    d ? binary("rulings_read", [id, d.artifact], d.files) : call("rulings_read", id),
    d ? binary("screen_report", [id, "clear", at, null, null, null, d.artifact], d.files)
      : call("screen_report", id, "clear", at, null, null, null),
    d ? call("delivery_unreadable", id, d.artifact, "missing") : call("order_read", id),
  ];
  return { job, part, run, calls, finish: async () => {
    const [read, report, third] = calls(run);
    expect((await w.engine.query(...read)).rows[0].ruling_at).toBe(at);
    if (d) {
      await transaction(w.engine, async () => {
        expect(Object.values(await one(w.engine, ...third))).toEqual(["unreadable"]);
      });
    } else expect((await w.engine.query(...third)).rows.length).toBeGreaterThan(0);
    expect(Object.values(await one(w.engine, ...report))).toEqual(["passed"]);
    await end(w, run);
  } };
}

async function barred(w: Scene, s: Seat, rule: string, run: string | null = s.run, c = w.engine) {
  for (const q of s.calls(run)) await deny(w, q, rule, c);
}

async function foreign(w: Scene, s: Seat) {
  const names = s.calls(s.run).map(q => /os\.(\w+)\(/.exec(q[0])![1]);
  const { rows } = await w.reader.query(`select oid::regprocedure::text as signature
    from pg_proc where pronamespace='os'::regnamespace and proname=any($1::text[]) order by proname`, [names]);
  expect(rows).toHaveLength(names.length);
  const signatures = rows.map(r => r.signature).join(",");
  await asItself("os_executor", async c => {
    expect(await scalar(c, "fn_actor")).not.toBe(w.service);
    const noExecute = async () => {
      for (const q of s.calls(s.run)) {
        const name = /os\.(\w+)\(/.exec(q[0])![1];
        expect(await unchanged(w, () => rejected(c, q))).toMatchObject({
          code: "42501", message: "permission denied for function " + name,
        });
      }
    };
    await noExecute();
    // Only the disposable service receives temporary EXECUTE. Its login,
    // principal and run ownership stay as installed. Even the held job is
    // unreachable to the foreign caller, including replay after run end.
    await w.owner.query("grant execute on function " + signatures + " to os_executor");
    try {
      await withoutWaiting({ ...w, engine: c }, s.job, () => barred(w, s, "run.not_yours", s.run, c));
    } finally { await w.owner.query("revoke execute on function " + signatures + " from os_executor"); }
    await noExecute();
  });
}

export function workers(test: Step) {
  for (const subject of ["order", "delivery", "gate"] as const) {
    check(test, "B2 Shape, isolation, unknown service, foreign opener, suspended actor / " + subject, async w => {
      const s = await prepare(w, subject);
      for (const run of [null, w.missing]) await barred(w, s, "22023", run);
      await barred(w, s, "42501", s.run, w.owner);
      for (const q of s.calls(s.run)) {
        await transaction(w.engine, () => deny(w, q, "law.read_committed"), "begin isolation level repeatable read");
      }
      await foreign(w, s);
      const { agent_id } = await one(w.reader, "select agent_id from os.runs where id=$1", [s.run]);
      expect(agent_id).toBe(subject === "gate" ? w.agent : w.otherAgent);
      const change = async (value: string) => {
        expect((await w.owner.query("update os.agents set status=$1 where id=$2", [value, agent_id])).rowCount).toBe(1);
      };
      await change("suspended");
      try { await barred(w, s, "run.agent_not_active"); }
      finally { await change("active"); }
      await s.finish();
      await foreign(w, s);
    });

    check(test, "B3 No new acts after run end, cancellation or engine replacement / " + subject, async w => {
      const s = await prepare(w, subject);
      expect(await scalar(w.engine, "run_end", s.run, "broken")).toBe("ready");
      await barred(w, s, "run.not_current");
      const second = await take(w, s.part);
      expect(second).not.toBe(s.run);
      if (subject === "gate") expect(await slice(w, second)).not.toBeNull();
      w.life = await scalar(w.engine, "engine_start");
      await barred(w, s, "run.not_current", second);
      expect(await sweep(w)).toMatchObject({ answer: "ended", run: second });
      const third = await take(w, s.part);
      await move(w, "job", s.job, "cancelled");
      await barred(w, s, "run.job_ended", third);
    });
  }

  check(test, "B4 Service logins cannot bypass the doors or sign in by setting claims", async w => {
    const q = await request(w, await delivery(w));
    const { sign_in } = await one(w.reader, "select sign_in from os.principals where id=$1", [w.ceo]);
    expect(await rpc("fn_is_ceo", {})).toEqual({ status: 200, body: true });
    // With EXECUTE and a fabricated claim the role still lacks the
    // platform's authenticated session identity. Distinguish both layers.
    await transaction(w.owner, async () => {
      await one(w.owner, "select set_config('request.jwt.claims',$1,true)",
        [JSON.stringify({ role: "authenticated", sub: sign_in })]);
      await w.owner.query("set local role authenticated");
      await deny(w, call("action_decide", q.request, q.actionHash, true, null), "42501", w.owner);
    });
    for (const name of ["os_engine", "os_executor", "os_intake"] as const) {
      await asItself(name, async c => {
        const actor = await scalar(c, "fn_actor");
        expect(actor).toBeTypeOf("string");
        expect(actor).not.toBe(w.ceo);
        await one(c, "select set_config('request.jwt.claims',$1,false)",
          [JSON.stringify({ role: "authenticated", sub: sign_in })]);
        expect(await scalar(c, "fn_actor")).toBe(actor);
        for (const door of [call("action_decide", q.request, q.actionHash, true, null),
          call("fn_action_eligibility", q.request, "dispatch")]) {
          expect(await unchanged(w, () => rejected(c, door))).toMatchObject({
            code: "42501", message: "permission denied for function " + /os\.(\w+)\(/.exec(door[0])![1],
          });
        }
        for (const table of ["action_requests", "releases", "outbox", "action_voids", "delivery_receipts"]) {
          for (const sql of ["select * from os." + table, "insert into os." + table + " default values"]) {
            expect(await unchanged(w, () => rejected(c, [sql, []]))).toMatchObject({
              code: "42501", message: "permission denied for table " + table,
            });
          }
        }
      });
    }
  });
}
