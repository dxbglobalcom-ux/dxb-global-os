import { expect } from "vitest";
import { check, end, open, rpc } from "../../artifacts/fixtures/world.ts";
import type { Scene, Step } from "../../birth/fixtures/scene.ts";
import { write } from "../../desk/fixtures/desk.ts";
import { call, one, take } from "../../runs/fixtures/stage.ts";
import { answerHistory, choice, releaseAnswer } from "../fixtures/answer-history.ts";
import { answer, deny, dispatch, unchanged } from "../fixtures/authority.ts";
import { oneDecision } from "../fixtures/authority-release.ts";
import { decide, passDelivery, readDelivery, request, slice, sweep, type Delivery } from "../fixtures/delivery.ts";
import { specNumber } from "../fixtures/delivery-site.ts";
import { submit } from "./delivery-story.ts";

async function linkedAnswer(w: Scene) {
  // The reader is still working. The owner can change the gate instructions
  // before the gate takes its first run.
  const d = await readDelivery(w);
  const { rows: [original] } = await answerHistory(w, d.job, [choice]);
  const editor = await take(w, await open(w, d.job));
  expect(await one(w.reader, `select j.owner_id,r.opened_by,r.ended_at,p.rule,p.status,
    exists(select from os.runs g where g.part_id=p.id) claimed
    from os.jobs j join os.parts p on p.job_id=j.id join os.runs r on r.job_id=j.id
    join os.principals a on a.agent_id=r.agent_id and a.id=j.owner_id
    where p.id=$1 and r.id=$2`, [d.part, editor])).toEqual({ owner_id: w.worker,
    opened_by: w.service, ended_at: null, rule: "client.approval", status: "waiting", claimed: false });
  expect(await one(w.engine, ...call("desk_open", editor, original.number)))
    .toMatchObject({ kind: "answer", replaced_by: null, closes: false });
  const spec = await write(w, editor, { kind: "spec", part: d.part, replaces: await specNumber(w, d.part),
    headline: "Prepare the sample", body: "Use the selected layout", inputs: [original.number],
    places: [null], reasons: ["Read the selection"] });
  await end(w, editor);
  const gate = await passDelivery(w, d);
  expect(await one(w.engine, ...call("desk_open", gate.run, spec)))
    .toMatchObject({ kind: "spec", part: d.part, inputs: [original.number], replaced_by: null, closes: false });
  return { gate, original };
}

async function verdict(w: Scene, d: Delivery) {
  const level = "praised";
  const words = "Keep the layout";
  expect(await rpc("verdict_write", { request: w.id(), job: d.job, artifact: d.pick, level, words }))
    .toEqual({ status: 200, body: expect.any(Number) });
  return { of: "verdict", about: "Pear", artifact: d.pick, level, words };
}

export function answerInput(test: Step) {
  check(test, "E5 The release may replace its own named answer input exactly once", async w => {
    const { gate, original } = await linkedAnswer(w);
    const q = await request(w, gate);
    const verify = await oneDecision(w, q);
    const words = "Send the chosen layout";
    await decide(q, true, words);
    // Includes one outbox row with this hash and exactly one outbox.queued event.
    await verify(true, words);
    const signed = [choice, releaseAnswer(q, true, words)];
    const { rows: [release] } = await answerHistory(w, q.job, signed);
    expect(release.replaces).toBe(original.number);
    expect(await one(w.reader, "select entry from os.releases where request_id=$1", [q.request]))
      .toEqual({ entry: release.number });
    expect(await dispatch(w, q.job, q.request)).toBe("eligible");
    await unchanged(w, () => decide(q, true, words));
    await sweep(w);
    expect(await dispatch(w, q.job, q.request)).toBe("eligible");
    await unchanged(w, () => decide(q, true, words));

    const later = await verdict(w, q);
    const { rows: [replacement] } = await answerHistory(w, q.job, [...signed, later]);
    expect(replacement.replaces).toBe(release.number);
    expect(await dispatch(w, q.job, q.request)).toBe("desk");
    await sweep(w);
    expect(await one(w.reader, "select reason from os.action_voids where request_id=$1", [q.request]))
      .toEqual({ reason: "desk" });
    expect(await unchanged(w, () => rpc("action_decide", answer(q, true, words))))
      .toEqual({ status: 200, body: "void" });
  });

  check(test, "E6 A fresh slice cannot rescue an answer input replaced before the proposal", async w => {
    const { gate, original } = await linkedAnswer(w);
    const later = await verdict(w, gate);
    const { rows: [replacement] } = await answerHistory(w, gate.job, [choice, later]);
    expect(replacement.replaces).toBe(original.number);
    const fresh = await slice(w, gate.run);
    expect(fresh).not.toBe(gate.slice);
    await deny(w, submit(gate, gate.artifact, fresh), "action.desk_moved");
  });
}
