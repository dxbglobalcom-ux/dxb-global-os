import { expect } from "vitest";
import { move, one, ready, sweep, take, type Stage } from "../../runs/fixtures/stage.ts";
import { endings, meet, pair, refusedAfterWait, whileHeld } from "../fixtures/barrier.ts";
import { snapshot, start, write, type Entry, type Step } from "../fixtures/desk.ts";
import { fourthDue } from "./expired.ts";
import { claimRaces } from "./races-claim.ts";
import { readRaces } from "./races-read.ts";

async function looks(w: Stage, job: string) {
  return (await one(w.reader, `select count(*)::int as n from realtime.messages
    where topic=$1 and event='look'`, ["os:job:" + job])).n as number;
}

// Except for retries, let different runs propose the two writes.
// In particular they cannot have queued behind one shared run lock.
function twoWriters(test: Step) {
  for (const [race, refusal] of [
    ["one plan", "desk.not_in_force"],
    ["decision forty", "desk.too_many_decisions"],
    ["first number", null],
    ["same request", null],
    ["same request with new words", "desk.request_reused"],
  ] as const) {
    for (const reverse of [false, true]) for (const end of endings) {
      const firstName = reverse ? "beta" : "alpha";
      pair(test, `C Two writers, ${race}, ${firstName} first, ${end}`, async (w, other) => {
        const { job, run } = await start(w);
        const retry = race === "same request" || race === "same request with new words";
        const next = retry ? run : await take(w, (await ready(w, job, { agent_id: w.agent })).part);
        const proposal = (writer: string, word: string) => ({
          run: writer,
          entry: {
            kind: race === "one plan" ? "plan" : race === "decision forty" ? "decision" : "open_item",
            headline: "rival_" + word, body: "private_attempt", request: w.id(),
            replaces: race === "one plan" ? 1 : null,
          },
        });
        const alpha = proposal(run, "alpha");
        const beta = retry
          ? { run, entry: { ...alpha.entry, headline: refusal ? "rival_beta" : "rival_alpha" } }
          : proposal(next, "beta");
        const [first, second] = reverse ? [beta, alpha] : [alpha, beta];
        const [holder, waiter] = reverse ? [other, w.engine] : [w.engine, other];
        const number = race === "one plan" ? 2 : race === "decision forty" ? 40 : 1;
        if (race === "one plan") expect(await write(w, run, { kind: "plan", body: "private_original" })).toBe(1);
        if (race === "decision forty") {
          for (let i = 1; i <= 39; i++) expect(await write(w, run, { kind: "decision", headline: "item " + i })).toBe(i);
        }

        const before = await snapshot(w);
        const prior = await looks(w, job);
        await holder.query("begin");
        expect(await write(w, first.run, first.entry, holder)).toBe(number);
        expect(await snapshot(w)).toEqual(before);
        const competing = () => write(w, second.run, second.entry, waiter);
        const kept = end === "commit";
        const both = kept && !refusal && !retry;
        if (kept && refusal) {
          await refusedAfterWait(w, holder, waiter, end, "desk", "desk_write", refusal, competing);
        } else {
          expect(await meet(w, holder, waiter, end, competing)).toBe(both ? 2 : number);
        }
        const records = await w.reader.query(`select number,run_id,request_id,kind,headline,body,replaces
          from os.desk_entries where job_id=$1 and number >= $2 order by number`, [job, number]);
        const winners = both ? [first, second] : [kept ? first : second];
        expect(records.rows).toEqual(winners.map(({ run, entry }, i) => ({
          number: number + i, run_id: run, request_id: entry.request, kind: entry.kind,
          headline: entry.headline, body: entry.body, replaces: entry.replaces,
        })));
        expect(await looks(w, job)).toBe(prior + winners.length);
        const after = await snapshot(w);
        expect(after).toEqual({ ...before, desk_entries: after.desk_entries, messages: after.messages });
      });
    }
  }
}

async function changeOwner(w: Stage, job: string) {
  expect((await w.owner.query("update os.jobs set owner_id=$1 where id=$2", [w.holder, job])).rowCount).toBe(1);
}

function changes(test: Step) {
  for (const [action, winner, rule] of [
    ["cancellation", "cancel", "run.job_ended"],
    ["owner change", "owner", "desk.not_the_owner"],
    ["fourth sweep", "sweep", "run.not_current"],
  ] as const) {
    for (const writerFirst of [true, false]) for (const end of endings) {
      const order = writerFirst ? "write before " + action : action + " before write";
      pair(test, `C ${order}, first ${end}`, async (w, other) => {
        const { job, run } = await start(w);
        const entry: Entry = { kind: "decision", headline: "private_attempt", request: w.id() };
        const actor = winner === "sweep" ? other : w.owner;
        const change = async () => {
          if (winner === "owner") await changeOwner(w, job);
          if (winner === "cancel") await move(w, "job", job, "cancelled");
          if (winner === "sweep") expect(await sweep(w, other)).toEqual({ answer: "ended", run, became: "ready" });
        };
        if (winner === "sweep") await fourthDue(w);
        const prior = await looks(w, job);
        const first = writerFirst ? w.engine : actor;
        const kept = end === "commit";
        const before = await snapshot(w);
        await first.query("begin");
        const attempt = () => write(w, run, entry);
        if (writerFirst) {
          expect(await attempt()).toBe(1);
          expect(await snapshot(w)).toEqual(before);
          if (winner === "sweep") {
            // The sweep must SKIP, so make the owner's simultaneous row
            // probe demonstrate the conflict throughout the sweep instead.
            await whileHeld(w, job, end, async () => {
              expect(await sweep(w, other)).toEqual({ answer: "again", run: null, became: null });
              expect(await one(w.reader, "select ended_at from os.runs where id=$1", [run])).toEqual({ ended_at: null });
            });
            await change();
          } else await meet(w, first, actor, end, change);
        } else {
          await change();
          expect(await snapshot(w)).toEqual(before);
          if (kept) await refusedAfterWait(w, actor, w.engine, end, winner, "desk_write", rule, attempt);
          else expect(await meet(w, actor, w.engine, end, attempt)).toBe(1);
        }
        const changed = writerFirst || kept;
        const wrote = writerFirst === kept;
        const state = await one(w.reader, `select j.status,j.owner_id,r.outcome
          from os.jobs j join os.runs r on r.job_id=j.id where r.id=$1`, [run]);
        expect(state).toEqual({
          status: changed && winner === "cancel" ? "cancelled" : "working",
          owner_id: changed && winner === "owner" ? w.holder : w.worker,
          outcome: changed && winner === "sweep" ? "lost" : null,
        });
        const rows = await w.reader.query("select number,request_id,actor_id from os.desk_entries where job_id=$1", [job]);
        expect(rows.rows).toEqual(wrote ? [{ number: 1, request_id: entry.request, actor_id: w.worker }] : []);
        expect(await looks(w, job)).toBe(prior + Number(changed && winner !== "owner") + Number(wrote));
      });
    }
  }
}

export function races(test: Step) {
  twoWriters(test);
  changes(test);
  readRaces(test);
  claimRaces(test);
}
