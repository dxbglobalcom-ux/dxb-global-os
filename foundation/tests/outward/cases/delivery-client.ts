import { expect } from "vitest";
import { met, sentBack } from "../../artifacts/fixtures/decision.ts";
import { check, end, open } from "../../artifacts/fixtures/world.ts";
import { add, authority, deal, put, use, type Scene, type Step } from "../../birth/fixtures/scene.ts";
import { transaction } from "../../memory/fixtures/doors.ts";
import { call, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { deny, unchanged } from "../fixtures/authority.ts";
import { accept, answer, clearReader, decide, delivery, question, receipt, request, revise, slice, sweep,
  type Proposal } from "../fixtures/delivery.ts";
import { replace } from "./delivery-story.ts";

async function queued(w: Scene, twin = false) {
  const d = await delivery(w, { twin });
  const q = await request(w, d);
  await decide(q);
  return q;
}

async function recipient(w: Scene) {
  const contact = await add(w, "contacts", { party_id: w.party, name: "Other recipient", email: w.id() + "@example.test" });
  await add(w, "principals", { kind: "external", contact_id: contact });
  return authority(w, { contact_id: contact });
}

// No normal door can create a second confirmed sample after an unchallenged
// yes. Supply the future history in one rolled-back transaction. Keep all FKs,
// guards, receipt proof, job, gate and verdict rows. Do not plant a correction.
async function future(w: Scene, q: Proposal, run: string) {
  const artifact = q.twin!;
  const reader = await open(w, q.job, { kind: "check", origin: "class", rule: "delivery.screen",
    seat_role: w.otherSeat, needs: [q.producer] });
  const readRun = await take(w, reader);
  await clearReader(w, { ...q, reader, readRun, artifact });
  const { id: screening_id } = await one(w.reader, "select id from os.screenings where run_id=$1", [readRun]);
  const key = await slice(w, run);
  const { id: slice_id, event_at } = await one(w.reader, "select id,event_at from os.desk_reads where slice_key=$1", [key]);
  const id = w.id();
  const action_hash = "ef".repeat(32);
  await met(w, q.part, q.artifact);
  await transaction(w.owner, async () => {
    await one(w.owner, "select id from os.jobs where id=$1 for no key update", [q.job]);
    const old = await one(w.owner, "select * from os.action_requests where id=$1", [q.request]);
    delete old.number;
    await put(w, "action_requests", { ...old, id, previous: q.request, artifact, action_hash, screening_id,
      slice_id, event_at, run_id: run });
    const event_id = await scalar(w.owner, "fn_event", "release.answered", w.ceo, null, null, q.job, null,
      null, { request: id, approved: true }, false);
    const { entry } = await one(w.owner, "select max(number)+1 entry from os.desk_entries where job_id=$1", [q.job]);
    const prior = await one(w.owner, "select * from os.releases where request_id=$1", [q.request]);
    await put(w, "releases", { ...prior, request_id: id, artifact, action_hash, event_id, entry, outbox_id: id });
    await scalar(w.owner, "fn_answers_write", q.job, w.ceo);
    const item = await one(w.owner, "select * from os.outbox where request_id=$1", [q.request]);
    delete item.number;
    await put(w, "outbox", { ...item, request_id: id, release_id: id, action_hash });
    await receipt(w, { ...q, artifact, request: id, actionHash: action_hash });
    await w.owner.query("set constraints all immediate");
    expect(await one(w.owner, `select array_agg(r.artifact order by a.number) versions,
      (select count(*)::int from os.asks where part_id=$1) questions,
      (select count(*)::int from os.job_corrections where job_id=$2) corrections
      from os.delivery_receipts r join os.action_requests a on a.id=r.request_id where r.part_id=$1`,
    [q.part, q.job])).toEqual({ versions: [q.artifact, artifact], questions: 1, corrections: 0 });
    await met(w, q.part, null);
  });
  await met(w, q.part, q.artifact);
}

export function client(test: Step) {
  check(test, "J2 A fast reply before the question is valid after actual dispatch, even with a newer unsent file", async w => {
    const q = await queued(w);
    const sent = await receipt(w, q);
    const { at } = await one(w.reader, "select clock_timestamp()::text at");
    await sweep(w);
    const run = await take(w, q.part);
    await replace(w, q);
    const ask = (version: number, sending: string | null) => call("artifact_ask", run, "approval", "Review", [version], sending);
    await deny(w, ask(q.artifact, null), "22023");
    await deny(w, ask(q.artifact, w.missing), "ask.no_receipt");
    await deny(w, ask(q.pick, q.request), "ask.other_version");
    const query = ask(q.artifact, q.request);
    const { artifact_ask: id } = await one(w.engine, ...query);
    await sentBack(w, run);
    expect(await unchanged(w, () => one(w.engine, ...query))).toEqual({ artifact_ask: id });
    await deny(w, ask(q.artifact, w.missing), "ask.already_asked");
    const [sql, args] = await answer(w, q, id);
    args[10] = at;
    const mutations = [
      [1, q.pick, "approval.other_version"], [2, await deal(w), "approval.other_deal"],
      [6, await use(w, w.client), "approval.other_recipient"], [7, await recipient(w), "approval.other_recipient"],
      [10, sent, "approval.other_version"], [11, w.missing, "approval.other_sending"],
      [12, sent, "approval.bad_time"],
    ] as const;
    for (const [index, value, reason] of mutations) await deny(w, [sql, args.with(index, value)], reason, w.owner);
    expect(await one(w.owner, sql, args)).toEqual({ fn_approval_give: "approved" });
    expect(await unchanged(w, () => one(w.owner, sql, args))).toEqual({ fn_approval_give: "approved" });
    for (const [i, value] of [[11, w.missing], [12, at]] as const) {
      await deny(w, [sql, args.with(i, value)], "approval.message_changed", w.owner);
    }
    await met(w, q.part, q.artifact);
    await sweep(w);
    const next = await take(w, q.part);
    await deny(w, call("artifact_ask", next, "approval", "Repeat", [q.artifact], q.request), "ask.sending_used");
    await end(w, next);
  });

  check(test, "J3 A second confirmed sample eclipses the earlier yes before its own question", async w => {
    const q = await queued(w, true);
    await receipt(w, q);
    await accept(w, q, await question(w, q));
    await sweep(w);
    const run = await take(w, q.part);
    await future(w, q, run);
    await end(w, run);
  });

  check(test, "J4 A client no remains on this job and only the revised sample can be accepted", async w => {
    const first = await queued(w);
    await receipt(w, first);
    const asked = await question(w, first);
    await accept(w, first, asked, false);
    await deny(w, await answer(w, first, asked), "approval.answered", w.owner);
    await met(w, first.part, null);
    const d = await revise(w, first);
    expect(d.job).toBe(first.job);
    const q = await request(w, d);
    await decide(q);
    await receipt(w, q);
    const second = await question(w, q);
    await met(w, q.part, null);
    const [sql, values] = await answer(w, q, second);
    await deny(w, [sql, values.with(11, first.request)], "approval.other_sending", w.owner);
    await deny(w, [sql, values.with(1, first.artifact)], "approval.other_version", w.owner);
    await deny(w, [sql, values.with(0, asked)], "approval.answered", w.owner);
    await accept(w, q, second);
    await met(w, q.part, q.artifact);
  });
}
