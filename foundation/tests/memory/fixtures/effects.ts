import { expect } from "vitest";
import { one } from "../../runs/fixtures/stage.ts";
import { state, tables, type Seat, type Stage } from "./doors.ts";

async function counts(w: Stage) {
  return one(w.reader, "select " + [...tables, "events", "alerts", "jobs", "desk_entries"].map(t =>
    "(select count(*)::int from os." + t + ") as " + t).join(",") +
    ", (select count(*)::int from realtime.messages) as messages");
}

export async function beforeAct(w: Stage) {
  const prior = await state(w);
  const sizes = await counts(w);
  const { event_ids, message_ids } = await one(w.reader, `select
    array(select id from os.events) event_ids, array(select id from realtime.messages) message_ids`);
  return { prior, sizes, event_ids, message_ids };
}

type Before = Awaited<ReturnType<typeof beforeAct>>;

// A refused racing caller can see the other transaction commit. Compare
// all unchanged tables and account for every added row, across all jobs.
export async function delta(w: Stage, before: Before, changed: string[]) {
  const next = await state(w);
  for (const [name, value] of Object.entries(before.prior)) {
    if (!changed.includes(name)) expect(next[name], name).toEqual(value);
  }
  const expected = { ...before.sizes };
  for (const name of changed) if (name !== "jobs") expected[name]++;
  expect(await counts(w)).toEqual(expected);
}

export async function event(w: Stage, before: Before, s: Seat, type: "proposed" | "accepted" | "refused",
  id: string, version = 1, failed = false) {
  const proposed = type === "proposed";
  const accepted = type === "accepted";
  const actor = proposed ? w.worker : (await one(w.reader, "select id from os.principals where is_ceo")).id;
  await delta(w, before, [
    proposed ? "memory_proposals" : "memory_decisions", ...(accepted ? ["memory_entries"] : []),
    "events", ...(failed ? [] : ["messages"]),
  ]);
  expect(await one(w.reader, `select type,actor_id,job_id,company_id,client_id,part_id,run_id,payload,look_failed
    from os.events where id<>all($1::bigint[])`, [before.event_ids])).toEqual({
    type: "memory." + type, actor_id: actor, job_id: s.job, company_id: s.company, client_id: s.client,
    part_id: null, run_id: proposed ? s.run : null, payload: accepted ? { proposal: id, version } : { proposal: id },
    look_failed: failed ? "55P03" : null,
  });
  if (!failed) {
    const row = await one(w.reader, `select id,topic,event,private,extension,payload
      from realtime.messages where id<>all($1::uuid[])`, [before.message_ids]);
    expect(row).toEqual({ id: expect.any(String), topic: "os:job:" + s.job, event: "look",
      private: true, extension: "broadcast", payload: { id: row.id } });
  }
  const table = proposed ? "memory_proposals" : "memory_decisions";
  const key = proposed ? "id" : "proposal_id";
  await one(w.reader, "select 1 from os." + table + " where " + key + "=$1", [id]);
  if (!proposed) {
    expect((await w.reader.query("select version from os.memory_entries where proposal_id=$1", [id])).rows)
      .toEqual(accepted ? [{ version }] : []);
  }
}
