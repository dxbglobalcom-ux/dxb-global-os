import { expect } from "vitest";
import { asOwner, source, type Step, type Scene } from "../../birth/fixtures/scene.ts";
import { endings, meet } from "../../desk/fixtures/barrier.ts";
import { blocked } from "../../halal/fixtures/gate.ts";
import { anAccountMade, theAccountRemoved } from "../../identity/fixtures/the-platform.ts";
import { one } from "../../runs/fixtures/stage.ts";
import { check, refusal, rejected, rpc, still, watch } from "../fixtures/world.ts";
import {
  approval, give, message, neighbour, pick, question, refused, verdict, type His, type Question,
} from "../fixtures/answers.ts";
import { sentReply } from "../fixtures/confirmed.ts";
import { checkOrder, hold, pair, singleEffect, type End, type Lock } from "../fixtures/answers-locks.ts";

async function rebind(w: Scene, seat: Question, door: His, at: Lock, end: End) {
  const choice = door === "choice_decide";
  const { sign_in } = await one(w.owner, "select sign_in from os.principals where is_ceo and sign_in is not null");
  const account = await anAccountMade("vexa");
  try {
    const holder = await hold(w, seat, at);
    const reply = rpc(door, choice ? pick(seat.id) : verdict(w, seat.job));
    const settled = Promise.allSettled([reply]);
    try {
      const pid = await blocked(w, holder, "os." + at);
      await checkOrder(w, seat, choice ? ["asks", "jobs", "principals"] : ["jobs", "principals"], at, pid);
      expect((await w.owner.query("update os.principals set sign_in=$1 where is_ceo and sign_in=$2",
        [account.id, sign_in])).rowCount).toBe(1);
      await w.owner.query(end);
    } finally {
      await w.owner.query("rollback");
      await settled;
    }
    expect(await rpc("fn_is_ceo", {})).toEqual({ status: 200, body: end === "rollback" });
    return await reply;
  } finally {
    await w.owner.query("rollback");
    await w.owner.query("update os.principals set sign_in=$1 where is_ceo and sign_in=$2", [sign_in, account.id]);
    expect(await theAccountRemoved(account.id)).toMatch(/^2\d\d /);
    expect(await rpc("fn_is_ceo", {})).toEqual({ status: 200, body: true });
  }
}

function hisLocks(test: Step) {
  for (const door of ["choice_decide", "verdict_write"] as const) {
    for (const at of ["asks", "jobs", "principals"] as const) for (const end of endings) {
      if (at === "asks" && door === "verdict_write") continue;
      check(test, "H10 Rebind at the observed wait / " + [door, at, end].join(" "), async w => {
        const seat = await question(w);
        const change = () => rebind(w, seat, door, at, end);
        if (end === "commit") return refused(door, await still(w, change), "42501");
        const reply = await change();
        if (door === "choice_decide") {
          expect(reply).toEqual({ status: 200, body: "picked" });
          expect(await one(w.reader, "select picked,decided_by from os.choices where ask_id=$1", [seat.id]))
            .toEqual({ picked: 2, decided_by: w.ceo });
        } else {
          expect(reply).toEqual({ status: 200, body: expect.any(Number) });
          expect(await one(w.reader, "select number,given_by from os.verdicts where job_id=$1", [seat.job]))
            .toEqual({ number: String(reply.body), given_by: w.ceo });
        }
      });
    }
  }
}

function hisRaces(test: Step) {
  for (const end of endings) for (const same of [true, false]) for (const positive of [true, false]) {
    const label = [positive ? "pick" : "none", same ? "again" : "opposite", end].join(" ");
    check(test, "H11 Two answers to one choice / " + label, async w => {
      const seat = await question(w);
      const effect = await singleEffect(w, seat, "choices");
      const left = positive ? pick(seat.id) : pick(seat.id, null, "Vora");
      const right = same ? left : positive ? pick(seat.id, null, "Vora") : pick(seat.id);
      const winner = end === "commit" ? left : right;
      const result = { status: 200, body: winner.picked ? "picked" : "none" };
      const { first, second } = await pair(w, "choice_decide", [left, right], end);
      if (end === "commit") expect(first).toEqual(result);
      if (end === "commit" && !same) refused("choice_decide", second, "choice.decided");
      else expect(second).toEqual(result);
      await effect({ ask: seat.id, picked: winner.picked });
      expect(await one(w.reader, "select picked,words from os.choices where ask_id=$1", [seat.id]))
        .toEqual({ picked: winner.picked, words: winner.words });
    });
  }

  for (const end of endings) for (const mode of ["same", "reuse", "new"]) for (const reverse of [false, true]) {
    const label = [reverse ? "right" : "left", mode, end].join(" ");
    check(test, "H12 Two verdicts at once / " + label, async w => {
      const seat = await question(w);
      const a = verdict(w, seat.job);
      const b = mode === "same" ? a : { ...a, words: "Vox", request: mode === "reuse" ? a.request : w.id() };
      const [left, right] = reverse ? [b, a] : [a, b];
      const effect = await singleEffect(w, seat, "verdicts");
      const { first, second } = await pair(w, "verdict_write", [left, right], end);
      if (mode === "reuse" && end === "commit") refused("verdict_write", second, "verdict.request_reused");
      else expect(second).toEqual({ status: 200, body: expect.any(Number) });
      if (end === "commit" && mode === "same") expect(first).toEqual(second);
      const both = end === "commit" && mode === "new";
      const winner = end === "rollback" ? right : left;
      const n = end === "rollback" ? second.body : first.body;
      const rows = [{ request_id: winner.request, number: String(n), words: winner.words }];
      if (both) rows.push({ request_id: right.request, number: String(second.body), words: right.words });
      else await effect({ verdict: n, artifact: 2, level: "praised" });
      expect((await w.reader.query("select request_id,number,words from os.verdicts where job_id=$1 order by number",
        [seat.job])).rows).toEqual(rows);
      expect(await one(w.reader, `select body::jsonb->'answers'->0->>'words' newest from os.desk_entries
        where job_id=$1 and kind='answer' order by number desc limit 1`, [seat.job]))
        .toEqual({ newest: both ? right.words : winner.words });
    });
  }
}

function clientLocks(test: Step) {
  const locks = ["message_sources", "asks", "jobs"] as const;
  for (const at of locks) for (const end of endings) for (const field of ["authority", "use"] as const) {
    const table = field === "authority" ? "contact_authorities" : "channel_uses";
    const rule = field === "authority" ? "approval.not_authorised" : "approval.channel_not_theirs";
    check(test, "K9 Recheck after the observed wait / " + [field, at, end].join(" "), async w => {
      const { seat, q } = await sentReply(w);
      await asOwner(async rival => {
        const holder = await hold(w, seat, at);
        const act = () => meet(w, w.owner, rival, end,
          () => end === "commit" ? rejected(rival, approval(q)) : one(rival, ...approval(q)), async () => {
            const pid = await blocked(w, holder, "os." + at);
            await checkOrder(w, seat, locks, at, pid);
            await one(w.owner, "update os." + table + " set ends_at=$2 where id=$1 returning id",
              [q[field], q.said_at]);
          });
        if (end === "commit") refusal("fn_approval_give", rule, await still(w, act));
        else expect(Object.values(await act())).toEqual(["approved"]);
      });
    });
  }
}

function clientRaces(test: Step) {
  for (const end of endings) for (const yes of [true, false]) {
    for (const mode of ["repeat", "change", "second", "other source"]) {
      const label = [yes ? "yes" : "no", mode, end].join(" ");
      check(test, "K10 Two messages for one question / " + label, async w => {
        const { seat, q: original } = await sentReply(w);
        const q = { ...original, words: "Zelu", approved: yes };
        const other = mode === "repeat" ? q : {
          ...q, approved: !yes, words: "Vox", digest: "dc".repeat(32),
          source: mode === "other source" ? await source(w, w.channel, w.party) : q.source,
          source_key: mode === "second" ? w.id() : q.source_key,
        };
        const effect = await singleEffect(w, seat, "approvals");
        const prior = await watch(w);
        const winner = end === "commit" ? q : other;
        await asOwner(async rival => {
          await w.owner.query("begin");
          const { pid } = await one(w.owner, "select pg_backend_pid() pid");
          expect(await give(w, q)).toEqual([yes ? "approved" : "refused"]);
          const loses = end === "commit" && mode !== "repeat";
          const reply = await meet(w, w.owner, rival, end,
            () => loses ? rejected(rival, approval(other)) : one(rival, ...approval(other)), async () => {
              await blocked(w, pid, mode === "other source" ? "os.asks" : "os.message_sources");
              expect(await watch(w)).toEqual(prior);
            });
          if (loses) refusal("fn_approval_give", mode === "change" ? "approval.message_changed" : "approval.answered", reply);
          else expect(Object.values(reply)).toEqual([winner.approved ? "approved" : "refused"]);
        });
        await effect({ ask: seat.id, approved: winner.approved });
        expect(await one(w.reader, "select source_id,approved,words from os.approvals where ask_id=$1", [seat.id]))
          .toEqual({ source_id: winner.source, approved: winner.approved, words: winner.words });
      });
    }
  }
}

function acrossJobs(test: Step) {
  for (const end of endings) for (const reverse of [true, false]) {
    const label = [reverse ? "right" : "left", end].join(" ");
    check(test, "H13 One verdict request across two jobs / " + label, async w => {
      const a = await question(w);
      const b = await question(await neighbour(w), "choice", true);
      const [left, right] = reverse ? [b, a] : [a, b];
      const q = verdict(w, left.job);
      const winner = end === "commit" ? left : right;
      const effect = await singleEffect(w, winner, "verdicts");
      const { first, second } = await pair(w, "verdict_write", [q, { ...q, job: right.job }], end, true);
      if (end === "commit") refused("verdict_write", second, "verdict.request_reused");
      else expect(second).toEqual({ status: 200, body: expect.any(Number) });
      const n = end === "commit" ? first.body : second.body;
      await effect({ verdict: n, artifact: 2, level: "praised" });
      expect(await one(w.reader, "select job_id,number from os.verdicts where request_id=$1", [q.request]))
        .toEqual({ job_id: winner.job, number: String(n) });
    });

  }
}

export function crossClientAt22(test: Step) {
  for (const end of endings) for (const reverse of [true, false]) {
    const label = [reverse ? "right" : "left", end].join(" ");
    check(test, "K12 One message key across two clients / " + label, async w => {
      const other = await neighbour(w);
      const a = await question(w, "approval");
      const b = await question(other, "approval", true);
      const left = reverse ? b : a;
      const right = reverse ? a : b;
      const q = message(reverse ? other : w, left.id);
      const second = { ...message(reverse ? w : other, right.id), source_key: q.source_key, digest: "dc".repeat(32) };
      const winner = end === "commit" ? left : right;
      const effect = await singleEffect(w, winner, "approvals");
      await asOwner(async rival => {
        await w.owner.query("begin");
        const { pid } = await one(w.owner, "select pg_backend_pid() pid");
        expect(await give(w, q)).toEqual(["approved"]);
        const reply = await meet(w, w.owner, rival, end,
          () => end === "commit" ? rejected(rival, approval(second)) : one(rival, ...approval(second)), async () => {
            await blocked(w, pid, "os.message_sources");
          });
        if (end === "commit") refusal("fn_approval_give", "approval.message_changed", reply);
        else expect(Object.values(reply)).toEqual(["approved"]);
      });
      await effect({ ask: winner.id, approved: true });
      expect(await one(w.reader, "select ask_id,given_by from os.approvals where source_id=$1 and source_key=$2",
        [w.source, q.source_key])).toEqual({ ask_id: winner.id, given_by: winner === a ? w.giver : other.giver });
    });
  }
}

export function answerRaces(test: Step) {
  acrossJobs(test);
  hisLocks(test);
  hisRaces(test);
  clientLocks(test);
  clientRaces(test);
}
