import { expect } from "vitest";
import { instruct, met } from "../../artifacts/fixtures/decision.ts";
import { check, end, open, rejected } from "../../artifacts/fixtures/world.ts";
import { add, authority, deal, use, type Scene, type Step } from "../../birth/fixtures/scene.ts";
import { plant } from "../../birth/fixtures/work.ts";
import { status } from "../../halal/fixtures/answers.ts";
import { call, claim, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { answerHistory, choice, clientAnswer, releaseAnswer } from "../fixtures/answer-history.ts";
import { answer, decline, deny, dispatch, unchanged } from "../fixtures/authority.ts";
import { agreed, atomic, change, closed, corrected, dispose, offer, receive, reviseFor,
  type Incoming, type Offered } from "../fixtures/completion-site.ts";
import { holds } from "./completion-site-holds.ts";
import { submit } from "./delivery-story.ts";
import { accept, decide, request, sweep } from "../fixtures/delivery.ts";

async function counts(w: Scene, q: Offered, answers: boolean[], corrections: number) {
  expect(await one(w.reader, `select
    array(select a.approved from os.approvals a join os.asks k on k.id=a.ask_id
      where a.job_id=$1 order by k.number) answers,
    (select count(*)::int from os.job_corrections where job_id=$1) corrections,
    (select count(*)::int from os.reply_dispositions d join os.reply_holds h using(source_id,source_key)
      where h.job_id=$1 and d.kind='correction') resolved`, [q.job]))
    .toEqual({ answers, corrections, resolved: corrections });
}

async function substitutions(w: Scene, h: Incoming) {
  const [sql, args] = change(w, h);
  const contact = await add(w, "contacts", { party_id: w.party, name: "Other recipient", email: w.id() + "@example.test" });
  await add(w, "principals", { kind: "external", contact_id: contact });
  const { sent } = await one(w.reader, "select sent_at::text sent from os.delivery_receipts where request_id=$1",
    [h.q.request]);
  for (const [index, value, reason] of [
    [1, h.q.pick, "approval.other_version"], [2, await deal(w), "approval.other_deal"],
    [5, await use(w, w.client), "approval.other_recipient"],
    [6, await authority(w, { contact_id: contact }), "approval.other_recipient"],
    [6, await authority(w, { starts_at: "2020-01-01T00:00:00Z", ends_at: "2020-02-01T00:00:00Z" }), "approval.not_authorised"],
    [7, w.id(), "correction.no_hold"], [8, "ad".repeat(32), "correction.message_changed"],
    [9, sent, "approval.other_version"], [10, w.id(), "approval.other_sending"],
    [11, sent, "approval.bad_time"],
  ] as const) {
    await deny(w, [sql, args.with(index, value)], reason, w.owner);
  }
  expect(await unchanged(w, () => rejected(w.engine, change(w, h))))
    .toMatchObject({ code: "42501", message: "permission denied for function fn_correction_write" });
}

export function corrections(test: Step) {
  check(test, "L30 Verified correction and first no are atomic and replay together", async w => {
    const q = await offer(w);
    const sent = [choice, releaseAnswer(q)];
    const before = await answerHistory(w, q.job, sent);
    const h = await receive(w, q, q.ask);
    expect(await answerHistory(w, q.job, sent)).toStrictEqual(before);
    await substitutions(w, h);
    await counts(w, q, [], 0);
    await plant(w, "before insert", "reply_dispositions", `if exists(
      select from os.job_corrections where source_id=new.source_id and source_key=new.source_key)
      then raise exception 'After correction' using errcode='P0027'; end if;`, async () => {
      await unchanged(w, async () => {
        await expect(atomic(w, async () => {
          await one(w.owner, ...change(w, h));
          await dispose(w, h, "correction");
        })).rejects.toMatchObject({ code: "P0027", message: "After correction" });
      });
    });
    await counts(w, q, [], 0);
    await status(w, q.job, "waiting", "approval");
    expect(await answerHistory(w, q.job, sent)).toStrictEqual(before);
    const id = await corrected(w, h);
    await counts(w, q, [false], 1);
    const firstNo = [...sent, clientAnswer(q, false)];
    const refused = await answerHistory(w, q.job, firstNo);
    expect(JSON.stringify(refused.rows)).not.toContain("Replace the title");
    const [sql, args] = change(w, h);
    await deny(w, [sql, args.with(3, "Changed")], "correction.message_changed", w.owner);
    await counts(w, q, [false], 1);
    expect(await answerHistory(w, q.job, firstNo)).toStrictEqual(refused);
    const revision = await reviseFor(w, q, [id]);
    const second = await offer(w, revision);
    const more = await corrected(w, await receive(w, second, second.ask));
    await counts(w, q, [false, false], 2);
    const secondNo = [...firstNo, releaseAnswer(second), clientAnswer(second, false)];
    await answerHistory(w, q.job, secondNo);
    const third = await offer(w, await reviseFor(w, second, [id, more]));
    await end(w, await agreed(w, third));
    await answerHistory(w, q.job, [...secondNo, releaseAnswer(third), clientAnswer(third, true)]);
    await sweep(w);
    await counts(w, q, [false, false, true], 2);
    await closed(w, third);
  });

  check(test, "L31 A late correction stops a live dependent, returns work in reverse order and requires rebind", async w => {
    const q = await offer(w);
    const owner = await agreed(w, q);
    const first = await open(w, q.job, { needs: [q.part] });
    const spec = await instruct(w, owner, first, [q.artifact]);
    const second = await open(w, q.job, { needs: [first] });
    const last = await open(w, q.job, { needs: [second] });
    await end(w, owner);
    for (const part of [first, second]) await end(w, await take(w, part));
    const active = await take(w, last);
    const history = [choice, releaseAnswer(q), clientAnswer(q, true)];
    const before = await answerHistory(w, q.job, history);
    const h = await receive(w, q, q.ask);
    expect(await answerHistory(w, q.job, history)).toStrictEqual(before);
    await met(w, q.part, null);
    const id = await corrected(w, h);
    await counts(w, q, [true], 1);
    expect(await answerHistory(w, q.job, history)).toStrictEqual(before);
    await deny(w, call("artifact_put", active, "stale", 0, "Too late", q.manifest), "run.correction");
    expect(await scalar(w.engine, "run_end", active, "broken")).toBe("ready");
    await sweep(w);
    const moves = await w.reader.query(`select part_id from os.events where job_id=$1 and type='part.waiting'
      and payload->>'from'='done' and part_id=any($2::uuid[]) order by id`, [q.job, [q.part, first, second]]);
    expect(moves.rows.map(r => r.part_id)).toEqual([second, first, q.part]);
    const next = await offer(w, await reviseFor(w, q, [id]));
    const handoff = await agreed(w, next);
    const error = await unchanged(w, () => rejected(w.engine, call("run_end", handoff, "done")));
    expect(error).toMatchObject({ code: "OS001", message: expect.stringMatching(/^os\.part_transition: part\.answer_not_handed_on:/) });
    await instruct(w, handoff, first, [next.artifact], spec);
    await end(w, handoff);
    for (const part of [first, second, last]) await end(w, await take(w, part));
    await sweep(w);
    await closed(w, next);
  });

  check(test, "L32 A second correction between release and dispatch supersedes the first covered set", async w => {
    const q = await offer(w);
    await accept(w, q, q.ask);
    await sweep(w);
    const first = await corrected(w, await receive(w, q, q.ask));
    const next = await request(w, await reviseFor(w, q, [first]));
    await decide(next);
    await sweep(w);
    expect(await dispatch(w, q.job, next.request)).toBe("eligible");
    const h = await receive(w, q, q.ask);
    expect(await dispatch(w, q.job, next.request)).toBe("defer");
    const second = await corrected(w, h);
    expect(await dispatch(w, q.job, next.request)).toBe("desk");
    await sweep(w);
    expect(await one(w.reader, "select reason from os.action_voids where request_id=$1", [next.request]))
      .toEqual({ reason: "desk" });
    const third = await offer(w, await reviseFor(w, next, [first, second]));
    await end(w, await agreed(w, third));
    await sweep(w);
    await counts(w, q, [true, true], 2);
    await closed(w, third);
  });

  check(test, "L33 The hold alone blocks dependent claims and a clarification restores them", async w => {
    const q = await offer(w);
    const owner = await agreed(w, q);
    const child = await open(w, q.job, { needs: [q.part] });
    await instruct(w, owner, child, [q.artifact]);
    await end(w, owner);
    const history = [choice, releaseAnswer(q), clientAnswer(q, true)];
    const before = await answerHistory(w, q.job, history);
    const h = await receive(w, q, q.ask);
    await met(w, q.part, null);
    expect((await claim(w)).answer).toBe("nothing");
    expect(await answerHistory(w, q.job, history)).toStrictEqual(before);
    await dispose(w, h, "unrelated");
    expect(await answerHistory(w, q.job, history)).toStrictEqual(before);
    await met(w, q.part, q.artifact);
    await end(w, await take(w, child));
    await sweep(w);
    await closed(w, q);
  });

  check(test, "L35 An unresolved new message suspends a proposal and then a release without consuming either", async w => {
    const q = await offer(w);
    const id = await corrected(w, await receive(w, q, q.ask));
    const d = await reviseFor(w, q, [id]);
    const hold = await receive(w, q, q.ask);
    await deny(w, submit(d), "action.reply_held");
    await dispose(w, hold, "unrelated");
    const next = await request(w, d);
    const second = await receive(w, q, q.ask);
    await decline(w, answer(next), "action.reply_held");
    await dispose(w, second, "unrelated");
    await decide(next);
    expect(await dispatch(w, next.job, next.request)).toBe("eligible");
  });

  check(test, "L36 New instructions must cover a correction received after the producer finished", async w => {
    const q = await offer(w);
    const first = await corrected(w, await receive(w, q, q.ask));
    const d = await reviseFor(w, q, [first]);
    const second = await corrected(w, await receive(w, q, q.ask));
    await deny(w, submit(d), "action.corrections");
    expect(await scalar(w.engine, "run_end", d.run, "broken")).toBe("ready");
    const next = await reviseFor(w, q, [first, second]);
    await request(w, next);
  });
  holds(test);
}
