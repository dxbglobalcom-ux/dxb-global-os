import { expect } from "vitest";
import type { Scene } from "../../birth/fixtures/scene.ts";
import { beforeLooks, looks, status } from "../../halal/fixtures/answers.ts";
import { one } from "../../runs/fixtures/stage.ts";
import { events, observed } from "./authority.ts";
import type { Proposal } from "./delivery.ts";

export async function pending(w: Scene, q: Proposal) {
  await status(w, q.job, "waiting", "release");
  expect(await one(w.reader, `select r.outcome,p.status,
    exists(select from os.releases where request_id=$1) decided,
    exists(select from os.outbox where request_id=$1) queued,
    exists(select from os.action_voids where request_id=$1) voided
    from os.runs r join os.parts p on p.id=r.part_id where r.id=$2 and r.ended_at is not null`, [q.request, q.run]))
    .toEqual({ outcome: "paused", status: "waiting", decided: false, queued: false, voided: false });
  expect(await events(w, q.job)).toEqual([
    { type: "action.requested", actor_id: w.worker, request: q.request, alert: true },
  ]);
}

// Compare the complete delta even when many concurrent HTTP calls return 200.
export async function oneDecision(w: Scene, q: Proposal) {
  await pending(w, q);
  const prior = await observed(w);
  const ids = await beforeLooks(w);
  const { entry } = await one(w.reader, "select max(number)+1 entry from os.desk_entries where job_id=$1", [q.job]);
  return async (approved = true, words: string | null = null) => {
    const after = await observed(w);
    for (const [table, hash] of Object.entries(prior)) {
      if (!["events", "messages", "desk_entries", "releases", "outbox", "wakes"].includes(table))
        expect(after[table], table).toEqual(hash);
    }
    await looks(w, q.job, ids, approved ? 3 : 2);
    expect(w.wakes.slice(prior.wakes.length)).toEqual([{ pid: expect.any(Number), payload: "" }]);
    expect(await one(w.reader, `select r.decided_by,r.approved,r.words,r.entry,r.artifact,r.manifest_hash,
      r.action_hash,r.class,r.outbox_id,r.decided_at,e.actor_id,e.type,e.payload->>'request' request,
      d.body::jsonb->'answers'->0->>'of' newest from os.releases r
      join os.events e on e.id=r.event_id and e.job_id=r.job_id
      join os.desk_entries d on d.job_id=r.job_id and d.number=r.entry and d.kind='answer'
      where r.request_id=$1 and r.job_id=$2`, [q.request, q.job])).toEqual({
      decided_by: w.ceo, approved, words, entry, artifact: q.artifact, manifest_hash: q.hash,
      action_hash: q.actionHash, class: "gated", outbox_id: approved ? q.request : null, decided_at: expect.any(Date),
      actor_id: w.ceo, type: "release.answered", request: q.request, newest: "release",
    });
    expect((await w.reader.query(`select request_id,action_hash,class,handler,release_id,approved from os.outbox
      where request_id=$1`, [q.request])).rows).toEqual(approved ? [{
      request_id: q.request, action_hash: q.actionHash, class: "gated", handler: "test", release_id: q.request, approved: true,
    }] : []);
    const order = ["action.requested", "release.answered"];
    if (approved) order.push("outbox.queued");
    expect(await events(w, q.job)).toEqual(order.map((type, i) => ({
      type, actor_id: i ? w.ceo : w.worker, request: q.request, alert: i === 0,
    })));
    await status(w, q.job, "waiting", "release");
  };
}
