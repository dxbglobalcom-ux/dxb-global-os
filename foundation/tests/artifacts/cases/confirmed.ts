import { expect } from "vitest";
import { add, authority, deal, use, type Step } from "../../birth/fixtures/scene.ts";
import { give as restore, revoke, version } from "../../birth/fixtures/work.ts";
import { locations } from "../../halal/fixtures/brief.ts";
import { anAccountMade, signedIn, theAccountRemoved } from "../../identity/fixtures/the-platform.ts";
import { deny, unchanged } from "../../outward/fixtures/authority.ts";
import { call, one, take } from "../../runs/fixtures/stage.ts";
import { approval, failAfter, give } from "../fixtures/answers.ts";
import { confirmed, sentReply } from "../fixtures/confirmed.ts";
import { fault, held, met, pair, sentBack } from "../fixtures/decision.ts";
import { check, gate, rejected, rpc } from "../fixtures/world.ts";

export function confirmedAnswers(test: Step) {
  check(test, "Q A gate without a sending cannot ask, wait or count a reply", async w => {
    const job = await pair(w);
    const g = await gate(w, job, "approval");
    await deny(w, call("artifact_ask", g.run, "approval", "Review", [2]), "22023");
    await deny(w, call("artifact_ask", g.run, "approval", "Review", [2], w.id()), "ask.no_receipt");
    await deny(w, call("job_transition", job, "waiting", w.service, "approval", null), "job.no_ask", w.owner);
    await deny(w, call("job_transition", job, "waiting", w.service, "release", null), "job.no_request", w.owner);
    await met(w, g.part, null);
  });

  for (const approved of [true, false]) check(test, "Q5 The tool is needed again after the reply / " + approved, async w => {
    w.book = await version(w, [w.seat]);
    const { seat, q } = await sentReply(w);
    const { job, run, id } = seat;
    await sentBack(w, run);
    const resume = call("job_transition", job, "working", w.service, null, null);
    await deny(w, resume, "job.approval_open", w.owner);
    await revoke(w);
    try {
      await deny(w, resume, "job.approval_open", w.owner);
      const reply = { ...q, approved, words: approved ? null : "Revise" };
      await failAfter(w, "alerts", () => rejected(w.owner, approval(reply)));
      const expected = [approved ? "approved" : "refused"];
      expect(await give(w, reply)).toEqual(expected);
      expect(await unchanged(w, () => give(w, reply))).toEqual(expected);
      expect(await one(w.reader, `select e.payload from os.events e join os.alerts a on a.event_id=e.id
        where e.job_id=$1 and e.type='approval.answered'`, [job]))
        .toEqual({ payload: { ask: id, approved, lacking: 1 } });
      await deny(w, resume, "job.need_unmet", w.owner);
      await held(w, job, "approval");
    } finally { await restore(w); }
    expect(await one(w.engine, ...call("needs_sweep"))).toEqual({ answer: "resumed", job });
  });

  for (const yes of [true, false]) check(test, "K Only the actual recipient can answer the sent version / " + yes, async w => {
    const sent = await confirmed(w);
    const { ask, job, part, run, artifact, sending } = sent;
    await met(w, part, null);
    await deny(w, ask(null), "22023");
    await deny(w, ask(w.missing), "ask.no_receipt");
    await deny(w, ask(sending, 1), "ask.other_version");
    for (const [table, condition] of [["asks", "true"], ["ask_versions", "new.place=1"],
      ["events", "new.type='approval.asked'"], ["events", "new.type='job.waiting'"], ["jobs", "new.status='waiting'"]]) {
      await fault(w, table, condition, ask());
    }
    const { seat, q } = await sentReply(w, sent);
    const id = seat.id;
    expect(await one(w.reader, "select * from os.asks where id=$1", [id])).toEqual({
      id, number: expect.any(String), job_id: job, part_id: part, run_id: run, sending,
      kind: "approval", about: "Review", asked_by: w.worker, asked_at: expect.any(Date),
    });
    expect(await one(w.reader, "select * from os.ask_versions where ask_id=$1", [id]))
      .toEqual({ ask_id: id, artifact, job_id: job, place: 1 });
    expect((await w.reader.query(`select e.type,e.actor_id,e.payload,a.id as alert from os.events e
      left join os.alerts a on a.event_id=e.id where e.run_id=$1 and e.type in ('approval.asked','job.waiting')
      order by e.id`, [run])).rows).toEqual([
      { type: "approval.asked", actor_id: w.worker, payload: { ask: id }, alert: null },
      { type: "job.waiting", actor_id: w.worker, payload: { from: "working", on: "approval" }, alert: null },
    ]);
    await sentBack(w, run);
    expect(await unchanged(w, () => one(w.engine, ...ask()))).toEqual({ artifact_ask: id });
    await deny(w, ask(w.missing), "ask.already_asked");
    const contact = await add(w, "contacts", { party_id: w.party, name: "Other recipient", email: w.id() + "@example.test" });
    await add(w, "principals", { kind: "external", contact_id: contact });
    // A different authority for the same person was valid at message
    // time. The fixed-column law forbids recording a future end.
    const { cutoff } = await one(w.reader,
      "select clock_timestamp()::text cutoff where clock_timestamp() > $1::timestamptz", [q.said_at]);
    const reply = { ...q, approved: yes, words: yes ? "Zeluna" : "Kalivona" };
    for (const [changes, rule] of [
      [{ authority: await authority(w, { contact_id: contact }) }, "approval.other_recipient"],
      [{ authority: await authority(w, { ends_at: cutoff }) }, "approval.other_recipient"],
      [{ use: await use(w, w.client) }, "approval.other_recipient"],
      [{ sending: w.missing }, "approval.other_sending"], [{ deal: await deal(w) }, "approval.other_deal"],
      [{ artifact: 1 }, "approval.other_version"], [{ said_at: sent.sent }, "approval.other_version"],
      [{ received_at: sent.sent }, "approval.bad_time"], [{ received_at: "infinity" }, "22023"],
      [{ received_at: null }, "22023"], [{ sending: null }, "22023"],
    ] as const) await deny(w, approval({ ...reply, ...changes }), rule, w.owner);
    const door = "fn_approval_give";
    expect(await unchanged(w, () => rpc(door, reply)))
      .toMatchObject({ status: 403, body: { code: "42501", message: "permission denied for function " + door } });
    const account = await anAccountMade("vexa");
    try {
      const other = await signedIn(account);
      expect(await unchanged(w, () => rpc(door, reply, other)))
        .toMatchObject({ status: 403, body: { code: "42501", message: "permission denied for function " + door } });
    } finally { expect(await theAccountRemoved(account.id)).toMatch(/^2\d\d /); }
    expect(await unchanged(w, () => rpc(door, reply, "the anon key")))
      .toMatchObject({ status: 401, body: { code: "42501" } });
    for (const table of ["approvals", "events", "desk_entries"])
      await failAfter(w, table, () => rejected(w.owner, approval(reply)));
    const outcome = [yes ? "approved" : "refused"];
    expect(await give(w, reply)).toEqual(outcome);
    expect(await unchanged(w, () => give(w, reply))).toEqual(outcome);
    for (const changes of [{ sending: w.missing }, { received_at: sent.sent }])
      await deny(w, approval({ ...reply, ...changes }), "approval.message_changed", w.owner);
    expect(await one(w.reader, `select a.*,a.said_at=$2 and a.received_at=$2 and a.given_at>=a.received_at as exact
      from os.approvals a where a.ask_id=$1`, [id, sent.at])).toEqual({
      ask_id: id, kind: "approval", job_id: job, artifact, company_id: w.company, client_id: w.client,
      deal_id: w.deal, source_id: w.source, use_id: w.use, channel_id: w.channel, authority_id: w.authority,
      contact_id: w.contact, party_id: w.party, given_by: w.giver, approved: yes, words: reply.words,
      source_key: reply.source_key, digest: reply.digest, said_at: expect.any(Date), received_at: expect.any(Date),
      given_at: expect.any(Date), exact: true,
    });
    expect(await one(w.reader, `select e.actor_id,e.payload,a.id as alert from os.events e
      left join os.alerts a on a.event_id=e.id where e.job_id=$1 and e.type='approval.answered'`, [job]))
      .toEqual({ actor_id: w.giver, alert: null, payload: { ask: id, approved: yes } });
    const answer = await one(w.owner, ...call("fn_answers", job));
    expect(answer.headline).toBe("Answered by the CEO: 2, by the client: 1");
    expect(JSON.parse(answer.body)).toEqual({ more: 0, answers: [
      { of: "approval", about: "Review", words: null, at: expect.any(String), unread: true, approved: yes, artifact },
      { of: "release", request: sending, artifact, words: null, at: expect.any(String), approved: true },
      { of: "choice", about: "Choose", words: null, at: expect.any(String), picked: 2, offered: [1, 2] },
    ] });
    expect(await one(w.reader, `select headline,body from os.desk_entries where kind='answer' and job_id=$1
      order by number desc limit 1`, [job])).toEqual(answer);
    expect(await locations(w, reply.words)).toEqual([{ location: "os.approvals.words", n: 1 }]);
    await met(w, part, yes ? artifact : null);
    expect(await one(w.engine, ...call("needs_sweep"))).toEqual({ answer: "resumed", job });
    const next = await take(w, part);
    await deny(w, call("artifact_ask", next, "approval", "Again", [artifact], sending), "ask.sending_used");
  });
}
