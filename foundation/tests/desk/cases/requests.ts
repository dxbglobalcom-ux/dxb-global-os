import { DatabaseError } from "pg";
import { expect } from "vitest";
import { call, engine, move, one, part, ready, stage, take, type Stage } from "../../runs/fixtures/stage.ts";
import { args, birth, brief, deny, refused, snapshot, start, write, type Entry, type Step } from "../fixtures/desk.ts";
import { meet } from "../fixtures/barrier.ts";

async function announced(w: Stage, parent: string, act: () => Promise<number>) {
  const prior = await one(w.reader, "select array(select id from realtime.messages) as ids");
  const before = await snapshot(w);
  const number = await act();
  const after = await snapshot(w);
  expect(after.desk_entries).not.toEqual(before.desk_entries);
  expect(after).toEqual({ ...before, desk_entries: after.desk_entries, desk_inputs: after.desk_inputs, messages: after.messages });
  const result = await one(w.reader, `select topic,event,private,extension,payload,id from realtime.messages
    where not (id=any($1::uuid[]))`, [prior.ids]);
  expect(result).toEqual({ topic: "os:job:" + parent, event: "look", private: true, extension: "broadcast",
    payload: { id: result.id }, id: expect.any(String) });
  return number;
}

async function replay(w: Stage, run: string, e: Entry, number: number) {
  const before = await snapshot(w);
  expect(await write(w, run, e)).toBe(number);
  expect(await snapshot(w)).toEqual(before);
}

async function changed(w: Stage, run: string, e: Entry, changes: Partial<Entry>[]) {
  for (const change of changes) {
    await deny(w, "desk_write", args(w, run, { ...e, ...change }), "desk.request_reused");
  }
}

function retries(test: Step) {
  test("T One request, one private look, rollback, retry and changed words", 45_000, () => stage(async (w) => {
    const a = await start(w);
    const b = await ready(w, a.job);
    const other = await take(w, b.part);
    const entry = { kind: "decision", request: w.id(), headline: "canary_row", body: "canary_body" };
    const before = await snapshot(w);
    await w.engine.query("begin");
    try {
      expect(await write(w, a.run, entry)).toBe(1);
      expect(await snapshot(w)).toEqual(before);
    } finally {
      await w.engine.query("rollback");
    }
    expect(await snapshot(w)).toEqual(before);
    const { at } = await one(w.reader, "select clock_timestamp()::text as at");
    expect(await announced(w, a.job, () => write(w, a.run, entry))).toBe(1);
    await replay(w, a.run, entry, 1);
    expect(await one(w.reader, `select e.*,written_at between $2 and clock_timestamp() as fresh
      from os.desk_entries e where job_id=$1`, [a.job, at])).toEqual({
      job_id: a.job, number: 1, request_id: entry.request, kind: "decision", part_id: null, run_id: a.run,
      from_part_id: a.part, actor_id: w.worker, replaces: null, closes: false, headline: entry.headline,
      body: entry.body, written_at: expect.any(Date), fresh: true, stands_open: true, replaces_open: null,
    });
    await changed(w, a.run, entry, [
      { headline: "canary_changed" }, { body: "canary_changed" }, { body: null }, { kind: "open_item" },
    ]);
    await changed(w, other, entry, [{}]);
    const replacement = { ...entry, request: w.id(), replaces: 1 };
    expect(await write(w, a.run, replacement)).toBe(2);
    await changed(w, a.run, replacement, [{ closes: true }, { replaces: null }]);
    await replay(w, a.run, entry, 1);
    await replay(w, a.run, replacement, 2);
    expect(await write(w, a.run, { ...replacement, request: w.id(), replaces: 2, closes: true })).toBe(3);
    await replay(w, a.run, replacement, 2);
  }));

  test("T Request equality includes the target and every input in order", 30_000, () => stage(async (w) => {
    const a = await start(w);
    const target = await part(w, a.job);
    const other = await part(w, a.job);
    for (const n of [1, 2, 3]) expect(await write(w, a.run, { kind: "decision" })).toBe(n);
    const e = { kind: "spec", part: target, headline: "canary_head", body: "canary_body", request: w.id(),
      inputs: [2, 1], places: [null, "canary_place"], reasons: ["canary_first", "canary_last"] };
    expect(await announced(w, a.job, () => write(w, a.run, e))).toBe(4);
    await replay(w, a.run, e, 4);
    await changed(w, a.run, e, [
      { part: other }, { inputs: [2, 3] }, { inputs: [1, 2] }, { places: ["canary_new", "canary_place"] },
      { places: [null, null] }, { reasons: ["canary_first", "canary_new"] },
      { inputs: null, places: null, reasons: null },
    ]);
    await write(w, a.run, { kind: "decision", replaces: 1 });
    await move(w, "part", target, "ready");
    await take(w, target);
    await replay(w, a.run, e, 4);
  }));
}

async function specToSend(w: Stage) {
  const { run, job } = await start(w);
  expect(await write(w, run, { kind: "decision" })).toBe(1);
  const entry = { kind: "spec", part: await part(w, job), request: w.id(), body: "read",
    inputs: [1], places: [null], reasons: ["why"] };
  return { run, job, entry };
}

// Pause only inside the actual send, after the spec and its input exist.
// fn_look bounds ordinary lock waits. Remove that bound only in the trigger.
async function cancelSend(w: Stage, run: string, entry: Entry) {
  const { pid } = await one(w.engine, "select pg_backend_pid() as pid");
  await w.owner.query(`create function os.wait_in_desk_send_for_test() returns trigger
    language plpgsql set lock_timeout = 0 as $$
    begin
      if exists (select 1 from os.desk_entries e join os.desk_inputs i
          on i.job_id=e.job_id and i.spec=e.number
          where new.topic='os:job:' || e.job_id and e.kind='spec' and e.number=2 and i.entry=1) then
        perform pg_advisory_xact_lock(pg_backend_pid()::bigint);
      end if;
      return new;
    end $$;
    create trigger wait_in_desk_send_for_test instead of insert on os.realtime_messages
      for each row execute function os.wait_in_desk_send_for_test()`);
  try {
    await w.engine.query("set statement_timeout = 0; set lock_timeout = 0");
    await w.owner.query("begin");
    await w.owner.query("select pg_advisory_xact_lock($1::bigint)", [pid]);
    const cancel = async () => {
      expect(await one(w.reader, `select pg_cancel_backend($1) as sent
        where exists (select from pg_locks where pid=$1 and locktype='advisory' and not granted)`, [pid]))
        .toEqual({ sent: true });
    };
    const error = await meet(w, w.owner, w.engine, "rollback", async () => {
      try {
        await write(w, run, entry);
      } catch (caught) {
        if (caught instanceof DatabaseError) return caught;
        throw caught;
      }
      throw new Error("the cancelled write returned a number");
    }, cancel, "cancel");
    expect(error.code, error.message).toBe("57014");
  } finally {
    await w.owner.query("rollback");
    await w.owner.query(`drop trigger wait_in_desk_send_for_test on os.realtime_messages;
      drop function os.wait_in_desk_send_for_test()`);
    await w.engine.query("set statement_timeout = '12s'; reset lock_timeout");
  }
}

function delivery(test: Step) {
  test("T Cancellation during the send undoes the spec and inputs", 30_000, () => stage(async (w) => {
    const { run, job, entry } = await specToSend(w);
    const before = await snapshot(w);
    await cancelSend(w, run, entry);
    expect(await snapshot(w)).toEqual(before);
    expect(await announced(w, job, () => write(w, run, entry))).toBe(2);
  }));

  test("T A blocked send times out without losing the spec or inputs", 30_000, () => stage(async (w) => {
    const { run, job, entry } = await specToSend(w);
    const before = await snapshot(w);
    await w.owner.query("begin");
    try {
      await w.owner.query("set local role none");
      await w.owner.query("set local lock_timeout = '5s'");
      await w.owner.query("lock table realtime.messages in access exclusive mode");
      expect(await meet(w, w.owner, w.engine, "rollback", () => write(w, run, entry), undefined, true)).toBe(2);
    } finally {
      await w.owner.query("rollback");
    }
    const after = await snapshot(w);
    expect(after).toEqual({ ...before, desk_entries: after.desk_entries, desk_inputs: after.desk_inputs });
    expect(await one(w.reader, `select e.number,e.request_id,e.body,i.entry,i.why from os.desk_entries e
      join os.desk_inputs i on i.job_id=e.job_id and i.spec=e.number where e.job_id=$1`, [job]))
      .toEqual({ number: 2, request_id: entry.request, body: "read", entry: 1, why: "why" });
    await replay(w, run, entry, 2);
  }));

  test("T Inner writer refuses a second first brief with desk.one_stands", 30_000, () => stage(async (w) => {
    const { job } = await start(w);
    expect(await announced(w, job, () => brief(w, job, "given", "unabridged"))).toBe(1);
    await birth(w, async (name) => {
      const second = call(name, job, null, null, w.giver, w.id(), "brief", null,
        "canary_second", "canary_body", null, false, null, null, null);
      await refused(w, w.engine, second, { code: "OS001", prefix: "os.fn_desk_write: desk.one_stands:" });
    });
  }));

  test("T Inner writer waits on the job and numbers a birth after the committed write", 30_000, () => stage(async (w) => {
    const a = await start(w);
    await birth(w, (name) => engine(async (other) => {
      // Only desk_write holds the job. The birth wrapper takes no lock itself.
      await w.engine.query("begin");
      try {
        expect(await write(w, a.run, { kind: "decision" })).toBe(1);
        const values = [a.job, null, null, w.giver, w.id(), "brief", null, "given", "unabridged", null, false, null, null, null];
        const answer = await meet(w, w.engine, other, "commit", () => one(other, ...call(name, ...values)));
        expect(Object.values(answer)).toEqual([2]);
      } finally {
        await w.engine.query("rollback");
      }
    }));
  }));
}

export function requests(test: Step) {
  retries(test);
  delivery(test);
}
