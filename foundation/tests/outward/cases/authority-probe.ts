import { expect } from "vitest";
import { check, end } from "../../artifacts/fixtures/world.ts";
import type { Step } from "../../birth/fixtures/scene.ts";
import { beforeLooks, looks, status } from "../../halal/fixtures/answers.ts";
import { call, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { answer, decline, deny, dispatch, events, unchanged } from "../fixtures/authority.ts";
import { probeHash } from "../fixtures/authority-hashes.ts";
import { probe } from "../fixtures/authority-probe.ts";

export function autonomous(test: Step) {
  check(test, "B1 G1 No file, no recipient and no release, one fixed machine effect survives worker end", async w => {
    const { job, part, run, slice } = await probe(w);
    const submit = () => scalar(w.engine, "action_request", run, "probe", null, null, slice);
    for (const label of [null, "", "test", "reply", "delivery", "probe/route", "x".repeat(65)]) {
      await deny(w, call("action_request", run, label, null, null, slice), "22023");
    }
    await deny(w, call("action_request", run, "probe", 0, null, slice), "22023");
    await deny(w, call("action_request", run, "probe", 1, null, slice), "action.not_owner");
    const seen = await beforeLooks(w);
    const request = await submit();
    await looks(w, job, seen, 2);
    const actionHash = probeHash(w.company, job, part);
    expect(await one(w.reader, `select r.id,r.job_id,r.company_id,r.requested_by,r.run_id,r.part_id,r.effect,
      r.line,r.previous,r.rule_revision,r.class,r.handler,r.action_hash,r.purpose,r.artifact,r.manifest_hash,
      r.client_id,r.deal_id,r.authority_id,r.party_id,r.contact_id,r.channel_id,r.use_id,r.screening_id,
      r.ruling_at,r.endpoint_hash,r.destination_hash,r.evidence_hash,
      o.action_hash queued_hash,o.handler queued_handler,o.class queued_class,o.release_id,o.approved,
      d.request_id decision from os.action_requests r left join os.outbox o on o.request_id=r.id
      left join os.releases d on d.request_id=r.id where r.job_id=$1`, [job])).toEqual({
      id: request, job_id: job, company_id: w.company, requested_by: w.service, run_id: run, part_id: part,
      effect: "probe", line: part, previous: null, rule_revision: 1, class: "autonomous", handler: "test",
      action_hash: actionHash, purpose: null, artifact: null, manifest_hash: null, client_id: null, deal_id: null,
      authority_id: null, party_id: null, contact_id: null, channel_id: null, use_id: null, screening_id: null,
      ruling_at: null, endpoint_hash: null, destination_hash: null, evidence_hash: null,
      queued_hash: actionHash, queued_handler: "test", queued_class: "autonomous", release_id: null, approved: null,
      decision: null,
    });
    expect(await events(w, job)).toEqual(["action.requested", "outbox.queued"].map(type =>
      ({ type, actor_id: w.service, request, alert: false })));
    await status(w, job, "working");
    await decline(w, answer({ request, actionHash }), "action.not_gated");
    expect(await unchanged(w, submit)).toBe(request);
    const read = await unchanged(w, () => one(w.engine, ...call("actions_read", run)));
    expect(Object.values(read)).toEqual([request, part, "probe", null, null, null, actionHash, null, "queued", null, null]);
    await end(w, run);
    expect(await unchanged(w, submit)).toBe(request);
    expect(await dispatch(w, job, request)).toBe("eligible");
    await deny(w, call("actions_read", run), "run.not_current");
    const { id } = await one(w.reader, "select id from os.parts where job_id=$1 and origin='own'", [job]);
    const other = await take(w, id);
    const { rows } = await w.engine.query(...call("desk_read", other, 20_000));
    await deny(w, call("action_request", other, "probe", null, null, rows[0].slice_key), "action.not_probe");
    expect(await unchanged(w, () => one(w.engine, ...call("actions_read", other)))).toEqual(read);
  });
}
