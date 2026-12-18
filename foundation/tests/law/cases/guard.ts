import { question } from "../fixtures/offer.ts";
import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { asTheOwner, stands } from "../../shape/fixtures/the-owners-acts.ts";
import { checkFailure, constraint, numberOf, read, refused, rejection, writer, type Scope } from "../fixtures/evidence.ts";
import { ask, checkMove, move, reachJob, type Family } from "../fixtures/moves.ts";
import { insert, job, newJob, newPart, part, withWork, type Call, type Work } from "../fixtures/work.ts";

const arms = ["update", "upsert", "merge"] as const;
type Arm = typeof arms[number];

async function target(w: Work, family: Family) {
  const birth = newJob(w);
  const parent = await job(w);
  const child = newPart(w, parent);
  const p = await part(w, parent);
  const isJob = family === "job";
  const id = isJob ? parent : p;
  const scope = isJob ? { job: parent } : { part: p };
  const table = family + "s";
  const from = isJob ? "received" : "waiting";
  const to = isJob ? "routed" : "ready";
  const word = family + "." + to;
  const row = isJob ? { ...birth, id } : { ...child, id };
  const event = (where: Scope = scope, type = word, payload: object = { from }) =>
    writer(w, where, type, { ...payload });
  const datedEvent = (offset: string) => numberOf(w.owner, [
    `insert into os.events(type,actor_id,company_id,client_id,job_id,part_id,run_id,payload,happened_at)
     values ($1,$2,$3,$4,$5,$6,null,$7,transaction_timestamp()+$8::interval) returning id as made`,
    [word, w.actor, w.company, w.client, parent, scope.part ?? null, { from }, offset],
  ]);
  async function staged(where: Scope = scope, type = word, payload: object = { from }) {
    const number = await numberOf(w.owner, event(where, type, payload));
    const state = await read(w, w.owner);
    const jobId = where.part ? state.parts.find((r) => r.id === where.part)?.job_id : where.job ?? null;
    const actual = state.events.find((e) => e.id === number);
    expect(actual).toMatchObject({ type, job_id: jobId, part_id: where.part ?? null, run_id: null, actor_id: w.actor });
    expect(actual?.payload).toEqual(payload);
    return number;
  }

  // ON CONFLICT proposes a complete, legal birth and updates the standing row.
  function change(number: number | null, arm: Arm = "update", status = to, on: string | null = null): Call {
    const [opening, values] = insert(table, row);
    const args: unknown[] = arm === "upsert" ? [...values] : [id];
    const param = (value: unknown) => "$" + args.push(value);
    const set = `status = ${param(status)}, status_event_id = ${param(number)}` + (isJob ? ", waits_on = " + param(on) : "");
    if (arm === "upsert") return [opening + " on conflict (id) do update set " + set, args];
    if (arm === "merge") return [
      `merge into os.${table} t using (select $1::uuid id) s on t.id=s.id when matched then update set ${set}`, args,
    ];
    return [`update os.${table} set ${set} where id=$1`, args];
  }
  async function stopped(call: Call, inside = true) {
    const error = await refused(w, call, { code: "23001", prefix: "os.fn_moved:" }, inside);
    expect(error.message).toMatch(new RegExp("\\b" + table + "\\b"));
  }
  return { id, parent, p, table, from, to, scope, word, event, datedEvent, staged, change, stopped, unborn: isJob ? birth : child };
}

type Target = Awaited<ReturnType<typeof target>>;

async function expectSingleChange(w: Work, t: Target, arm: Arm, number: number) {
  const before = await read(w, w.owner);
  const [sql, args] = t.change(number, arm);
  expect((await w.owner.query(sql, args)).rowCount).toBe(1);
  const rows = t.table === "jobs" ? before.jobs : before.parts;
  const row = rows.find((r) => r.id === t.id);
  if (!row) throw new Error("no row to update");
  expect(row.status).toBe(t.from);
  Object.assign(row, { status: t.to, status_event_id: number });
  expect(await read(w, w.owner)).toEqual(before);
}

async function insideBlock(w: Work, t: Target) {
  // A PL/pgSQL block with an exception handler has its own subtransaction.
  const [sql, values] = t.event();
  const statement = sql.replace(/^select /, "perform ").replace(/ as made$/, "")
    .replace(/\$(\d+)/g, (_, n) => {
      const value = values[Number(n) - 1];
      return value === null ? "null" : "'" + String(typeof value === "object" ? JSON.stringify(value) : value).replaceAll("'", "''") + "'";
    });
  await w.owner.query(`do $probe$ begin begin ${statement}; exception when others then raise; end; end $probe$`);
  const event = (await read(w, w.owner)).events.at(-1);
  expect(event).toMatchObject({ type: t.word, run_id: null });
  return Number(event?.id);
}

function guardFor(test: Step, family: Family) {
  const title = "L5 " + family + " ";
  test(title + "birth, direct status, number alone, unrelated update and replica", LOOK_MS, () => withWork(async (w) => {
    const t = await target(w, family);
    await t.stopped(insert(t.table, { ...t.unborn, status: t.to }), false);
    await w.owner.query("begin");
    const number = await t.staged();
    await t.stopped(insert(t.table, { ...t.unborn, status_event_id: number }));
    for (const arm of arms) await t.stopped(t.change(null, arm));
    await t.stopped([`update os.${t.table} set status_event_id=$2 where id=$1`, [t.id, number]]);
    if (family === "part") {
      const same = await t.staged(t.scope, "part.waiting", { from: "waiting" });
      await t.stopped(["update os.parts set status_event_id=$2 where id=$1", [t.id, same]]);
    }
    const before = await read(w, w.owner);
    const col = family === "job" ? "priority" : "agent_id";
    const value = family === "job" ? 9 : w.agent;
    expect((await w.owner.query(`update os.${t.table} set ${col}=$2 where id=$1`, [t.id, value])).rowCount).toBe(1);
    const row = (family === "job" ? before.jobs : before.parts).find((r) => r.id === t.id);
    if (!row) throw new Error("no guarded row");
    row[col] = value;
    expect(await read(w, w.owner)).toEqual(before);
    await w.owner.query("reset role");
    try {
      await w.owner.query("set local session_replication_role = replica");
    } finally {
      await w.owner.query("set role os_owner");
    }
    expect((await w.owner.query("show session_replication_role")).rows[0].session_replication_role).toBe("replica");
    await t.stopped(t.change(null));
  }));

  test(title + "word, row, family and from each bind the event", LOOK_MS, () => withWork(async (w) => {
    const t = await target(w, family);
    const other = family === "job" ? { job: await job(w) } : { part: await part(w, t.parent) };
    const crossed = family === "job" ? { part: t.p } : { job: t.parent };
    await w.owner.query("begin");
    const variants: [Scope, string?, object?][] = [
      [t.scope, family + ".working"], [other], [crossed], [{}],
      [t.scope, t.word, { from: "working" }], [t.scope, t.word, {}],
      [t.scope, t.word, { from: null }],
      [crossed, family === "job" ? "part.ready" : "job.routed"],
    ];
    for (const variant of variants) {
      const number = await t.staged(...variant);
      for (const arm of arms) await t.stopped(t.change(number, arm));
    }
  }));

  test(title + "current event also mismatches word and from, smaller number fails alone", LOOK_MS, () => withWork(async (w) => {
    const t = await target(w, family);
    if (family === "part") await reachJob(w, t.parent, "routed");
    await w.owner.query("begin");
    // The current event describes the preceding move, so its word and from
    // are wrong too. Only the smaller number isolates the ordering rule:
    // that event describes the next move and belongs to this transaction.
    const older = await t.staged(t.scope, family + ".working", { from: t.to });
    const before = await read(w, w.owner);
    const current = await numberOf(w.owner, ask(family, t.id, t.to, w.actor));
    checkMove(before, await read(w, w.owner), w.actor, current, family, move(t.id, t.from, t.to));
    expect(older).toBeLessThan(current);
    for (const arm of arms) {
      await t.stopped(t.change(current, arm, "working"));
      await t.stopped(t.change(older, arm, "working"));
    }
  }));

  test(title + "earlier, concurrent and future-dated committed events", LOOK_MS, () => withWork(async (w) => {
    const t = await target(w, family);
    const earlier = await t.staged();
    const forged = await t.datedEvent("1 day");
    await w.owner.query("begin");
    await w.owner.query("select pg_current_xact_id()");
    await w.reader.query("set role os_owner");
    let concurrent: number;
    try {
      concurrent = await numberOf(w.reader, t.event());
    } finally {
      await w.reader.query("reset role");
    }
    const visible = await read(w, w.owner);
    expect(visible.events.map((e) => e.id)).toEqual([earlier, forged, concurrent]);
    for (const number of [earlier, concurrent, forged]) {
      for (const arm of arms) await t.stopped(t.change(number, arm));
    }
  }));

  test(title + "this transaction's event dated two days back is too old", LOOK_MS, () => withWork(async (w) => {
    const t = await target(w, family);
    await w.owner.query("begin");
    const old = await t.datedEvent("-2 days");
    const before = await read(w, w.owner);
    for (const arm of arms) await t.stopped(t.change(old, arm));
    expect(await read(w, w.owner)).toEqual(before);
    // Same owner, transaction, direct insert and move, within the day's allowance.
    await expectSingleChange(w, t, "update", await t.datedEvent("-1 hour"));
  }));

  test(title + "missing and rolled-back events fail at the status key", LOOK_MS, () => withWork(async (w) => {
    const t = await target(w, family);
    const before = await read(w);
    await w.owner.query("begin");
    await w.owner.query("savepoint writing");
    const discarded = await t.staged();
    await w.owner.query("rollback to writing");
    await w.owner.query("commit");
    expect(await read(w)).toEqual(before);
    // Each attempt runs in autocommit. The other session checks the whole
    // row and its history after each refusal, independently of our rollback.
    for (const number of [Number.MAX_SAFE_INTEGER, discarded]) {
      expect((await w.reader.query("select id from os.events where id=$1", [number])).rows).toEqual([]);
      for (const arm of arms) {
        await refused(w, t.change(number, arm), constraint("23503", t.table + "_status_event_id_fkey"));
      }
    }
  }));

  test(title + "owner limit, same transaction including savepoint and nested block", LOOK_MS, () => withWork(async (w) => {
    for (const arm of arms) for (const how of ["plain", "savepoint", "block"]) {
      const t = await target(w, family);
      await w.owner.query("begin");
      try {
        if (how === "savepoint") await w.owner.query("savepoint writing");
        const number = how === "block" ? await insideBlock(w, t) : await t.staged();
        if (how === "savepoint") await w.owner.query("release writing");
        await expectSingleChange(w, t, arm, number);
      } finally {
        await w.owner.query("rollback");
      }
    }
  }));
}

export function guard(test: Step) {
  guardFor(test, "job");
  guardFor(test, "part");

  test("L5 Wait alone, wrong or missing on, and on outside waiting", LOOK_MS, () => withWork(async (w) => {
    const t = await target(w, "job");
    await reachJob(w, t.id, "working");
    await question(w, t.id, "choice");
    await t.stopped(["update os.jobs set waits_on='release' where id=$1", [t.id]], false);
    await w.owner.query("begin");
    const same = await t.staged(t.scope, "job.waiting", { from: "waiting", on: "choice" });
    await t.stopped(["update os.jobs set status_event_id=$2 where id=$1", [t.id, same]]);
    for (const on of ["choice", null]) {
      const n = await t.staged(t.scope, "job.working", { from: "waiting", on });
      for (const arm of arms) await t.stopped(t.change(n, arm, "working"));
    }
    await w.owner.query("rollback");
    const second = await target(w, "job");
    await reachJob(w, second.id, "working");
    await w.owner.query("begin");
    for (const payload of [{ from: "working", on: "need" }, { from: "working" }, { from: "working", on: null }]) {
      const n = await second.staged(second.scope, "job.waiting", payload);
      for (const arm of arms) await second.stopped(second.change(n, arm, "waiting", "choice"));
    }
  }));

  test("L5 A fresh event alone cannot establish release, screening or completion", LOOK_MS, () => withWork(async w => {
    const t = await target(w, "job");
    await reachJob(w, t.id, "working");
    const before = await read(w);
    await w.owner.query("begin");
    try {
      for (const [status, on, evidence] of [
        ["waiting", "release", { request: w.missing }],
        ["waiting", "ruling", { screening: w.missing, subject: "order" }],
        ["delivered", null, {}],
        ["closed", null, {}],
      ] as const) {
        const payload = { from: "working", ...(on ? { on } : {}), ...evidence };
        const event = await t.staged(t.scope, "job." + status, payload);
        const planted = await read(w, w.owner);
        for (const arm of arms) {
          await t.stopped(t.change(event, arm, status, on));
          expect(await read(w, w.owner)).toEqual(planted);
        }
      }
      // A need wait is legal with a fresh matching event and no other proof.
      const need = await t.staged(t.scope, "job.waiting", { from: "working", on: "need" });
      expect((await w.owner.query(...t.change(need, "update", "waiting", "need"))).rowCount).toBe(1);
      expect((await read(w, w.owner)).jobs).toContainEqual(expect.objectContaining({
        id: t.id, status: "waiting", status_event_id: need, waits_on: "need",
      }));
    } finally { await w.owner.query("rollback"); }
    expect(await read(w)).toEqual(before);
  }));

  test("L5 Misplaced guard refuses timing, level, operation and arity", LOOK_MS, async () => {
    const table = "os.law_probe";
    await asTheOwner(async (owner) => {
      await owner.query(`create table ${table} (id uuid, status text, status_event_id bigint, waits_on text)`);
      await owner.query(`insert into ${table} values (gen_random_uuid(),'received',null,null)`);
      const args = "'job','received'";
      for (const [when, level, parameters] of [
        ["before update", "row", args], ["after update", "statement", args],
        ["after update", "row", "'job'"], ["after update", "row", args + ",'extra'"], ["after delete", "row", args],
      ]) {
        await owner.query("savepoint probe");
        try {
          await owner.query(`create trigger probe ${when} on ${table} for each ${level} execute function os.fn_moved(${parameters})`);
          const sql = when === "after delete" ? "delete from " + table : "update " + table + " set status='routed'";
          checkFailure(await rejection(owner, [sql, []]), { code: "39P01" });
        } finally {
          await owner.query("rollback to probe");
          await owner.query("release probe");
        }
      }
    });
    expect(await stands(table)).toBe(false);
  });
}
