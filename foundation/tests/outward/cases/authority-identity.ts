import { expect } from "vitest";
import { check, rejected, rpc } from "../../artifacts/fixtures/world.ts";
import type { Scene, Step } from "../../birth/fixtures/scene.ts";
import { transaction } from "../../memory/fixtures/doors.ts";
import { call, one, scalar } from "../../runs/fixtures/stage.ts";
import { answer, deny, dispatch, events, unchanged } from "../fixtures/authority.ts";
import { evidence, route, sampleHash } from "../fixtures/authority-hashes.ts";
import { pending } from "../fixtures/authority-release.ts";
import {
  confirmation, decide, delivery, readyDelivery, receipt, request, revise, sweep, type Delivery, type Proposal,
} from "../fixtures/delivery.ts";

const submit = (d: Delivery) => call("action_request", d.run, "probe", d.artifact, d.previous, d.slice);

// Select only the source facts of this known first round. No column from
// the request, classifier or evaluator contributes to any expected digest.
async function expected(w: Scene, d: Delivery) {
  const { spec } = await one(w.reader, "select number spec from os.desk_entries where kind='spec' and part_id=$1", [d.part]);
  const { ask } = await one(w.reader, `select a.id ask from os.asks a join os.choices c on c.ask_id=a.id
    where a.part_id=$1 and c.picked=$2`, [d.choice, d.pick]);
  const maker = await one(w.reader, `select a.run_id,p.status_event_id from os.artifacts a
    join os.parts p on p.id=a.part_id where p.id=$1 and a.number=$2`, [d.producer, d.artifact]);
  const checks = await w.reader.query(`select p.id,c.run_id,p.status_event_id from os.artifact_checks c
    join os.parts p on p.id=c.part_id where p.id=any($1::uuid[]) and c.artifact=$2 and c.passed
    order by p.id,c.run_id`, [d.checks, d.artifact]);
  expect(checks.rows).toHaveLength(6);
  const reading = await one(w.reader, `select s.id,s.ruling_at,p.status_event_id from os.screenings s
    join os.parts p on p.id=s.part_id where p.id=$1 and s.run_id=$2 and s.artifact=$3`, [d.reader, d.readRun, d.artifact]);
  const proof = evidence({ spec, inputs: [], decisions: [], gates: [[d.choice, ask, d.pick, null]],
    work: [[d.producer, maker.run_id, maker.status_event_id]],
    checks: checks.rows.map(row => [row.id, row.run_id, row.status_event_id]),
    reading: [[d.reader, d.readRun, reading.status_event_id, reading.id, reading.ruling_at]] });
  const ends = await one(w.reader, `select h.platform_ref,h.route_generation account,c.email,c.route_generation contact
    from os.channels h cross join os.contacts c where h.id=$1 and c.id=$2`, [w.channel, w.contact]);
  const path = route(ends.platform_ref, ends.account, ends.email, ends.contact);
  const ids = [w.company, d.job, d.part, w.client, w.deal, w.authority, w.contact, w.party, w.channel, w.use];
  return { ...path, evidence_hash: proof, screening_id: reading.id, ruling_at: reading.ruling_at,
    action_hash: sampleHash(ids, path.endpoint_hash, d.artifact, d.hash, reading.id, reading.ruling_at, proof) };
}

async function generation(w: Scene, table: "contacts" | "channels", value: string) {
  const column = table === "contacts" ? "email" : "platform_ref";
  const id = table === "contacts" ? w.contact : w.channel;
  return (await one(w.owner, "update os." + table + " set " + column + "=$2 where id=$1 returning route_generation",
    [id, value])).route_generation;
}

async function replay(w: Scene, d: Delivery, q: Proposal) {
  expect(await unchanged(w, () => scalar(w.engine, "action_request", d.run, "test", d.artifact, d.previous, d.slice)))
    .toBe(q.request);
}

export function identity(test: Step) {
  check(test, "F4 B6 Multibyte route, real evidence and a misleading label still require the one exact release", async w => {
    const email = "öz/-@example.test";
    expect(await generation(w, "contacts", email)).toBe("1");
    expect(await generation(w, "channels", "東京/β-@example.test")).toBe("1");
    const d = await delivery(w);
    const hashes = await expected(w, d);
    for (const label of ["", "A", "test.", "_reply", "x".repeat(65)]) {
      await deny(w, call("action_request", d.run, label, d.artifact, null, d.slice), "22023");
    }
    const q = await request(w, d, "probe");
    await pending(w, q);
    expect(await one(w.reader, `select r.class,r.handler,r.effect,r.rule_revision,r.line,r.action_hash,r.endpoint_hash,
      r.destination_hash,r.evidence_hash,r.screening_id,r.ruling_at from os.action_requests r where r.id=$1`,
    [q.request])).toEqual({ class: "gated", handler: "test", effect: "delivery", rule_revision: 1, line: d.job, ...hashes });
    await replay(w, d, q);
    for (const changed of [{ slice: w.id() }, { previous: w.id() }, { artifact: d.pick }]) {
      await deny(w, submit({ ...d, ...changed }), "action.already_asked");
    }
    await decide(q);
    await replay(w, d, q);
    expect(await dispatch(w, q.job, q.request)).toBe("eligible");
    expect(await generation(w, "contacts", email)).toBe("1");
    expect(await generation(w, "contacts", "other@example.test")).toBe("2");
    expect(await generation(w, "contacts", email)).toBe("3");
    expect(await generation(w, "channels", "other@example.test")).toBe("2");
    expect(await generation(w, "channels", "東京/β-@example.test")).toBe("3");
    expect(await dispatch(w, q.job, q.request)).toBe("authority");
    await sweep(w);
    expect(await unchanged(w, () => rpc("action_decide", answer(q)))).toEqual({ status: 200, body: "void" });
    const retry = await readyDelivery(w, d);
    await replay(w, retry, q);
    const next = await request(w, { ...retry, previous: q.request });
    expect(next.request).not.toBe(q.request);
    expect(next.actionHash).not.toBe(q.actionHash);
    expect(await one(w.reader, "select endpoint_hash,destination_hash from os.action_requests where id=$1",
      [next.request])).toEqual(route("東京/β-@example.test", "3", email, "3"));
    expect(await one(w.reader, "select reason from os.action_voids where request_id=$1", [q.request]))
      .toEqual({ reason: "authority" });
    await decide(next);
    expect(await dispatch(w, next.job, next.request)).toBe("eligible");
    expect((await events(w, q.job)).map(e => [e.type, e.request])).toEqual([
      ["action.requested", q.request], ["release.answered", q.request], ["outbox.queued", q.request],
      ["action.voided", q.request], ["action.requested", next.request], ["release.answered", next.request],
      ["outbox.queued", next.request],
    ]);
  });

  check(test, "F5 The head survives a stale base, another label, a prior answer and duplicate receipt", async w => {
    const first = await request(w, await delivery(w));
    await decide(first, false);
    const d = await revise(w, first);
    expect(d.hash).toBe(first.hash);
    expect(d.artifact).not.toBe(first.artifact);
    await deny(w, submit({ ...d, previous: null }), "action.conflict");
    await deny(w, submit({ ...d, previous: w.id() }), "action.conflict");
    const second = await request(w, d, "reply");
    await replay(w, first, first);
    await replay(w, d, second);
    await unchanged(w, () => decide(first, false));
    await decide(second);
    await receipt(w, second);
    await transaction(w.owner, async () => {
      expect(await unchanged(w, () => rejected(w.owner, confirmation(w, second))))
        .toMatchObject({ code: "23505", table: "delivery_receipts" });
    });
    await replay(w, d, second);
    await sweep(w);
    const after = await readyDelivery(w, d);
    await replay(w, after, second);
    await deny(w, submit({ ...after, previous: second.request }), "action.sent");
    expect((await w.reader.query(`select r.id,o.request_id queued,c.request_id sent from os.action_requests r
      left join os.outbox o on o.request_id=r.id left join os.delivery_receipts c on c.request_id=r.id
      where r.job_id=$1 order by r.number`, [d.job])).rows).toEqual([
      { id: first.request, queued: null, sent: null }, { id: second.request, queued: second.request, sent: second.request },
    ]);
  });
}
