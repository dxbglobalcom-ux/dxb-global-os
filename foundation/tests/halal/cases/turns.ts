import { expect } from "vitest";
import { mailbox } from "../../birth/cases/givers.ts";
import {
  asOwner, born, deal, first as typePart, mail, opening, order, pending, snapshot, type Row, type Scene, type Step,
} from "../../birth/fixtures/scene.ts";
import { plant } from "../../birth/fixtures/work.ts";
import { endings, meet } from "../../desk/fixtures/barrier.ts";
import { refusal, rejected, transaction } from "../../memory/fixtures/doors.ts";
import { move, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { again, ask, clear, decide, done, master, report, speak, worker, type Seat } from "../fixtures/answers.ts";
import { retry, stopped } from "../fixtures/brief.ts";
import { blocked } from "../fixtures/gate.ts";
import { writeRuling } from "../fixtures/rulings.ts";
import { watch } from "../fixtures/watch.ts";

export const first = (w: Scene) => ({ ...mail(w), headline: "Venoxa", words: "Quennit ziv" });
export const corrected = (w: Scene) => ({ ...mail(w), headline: "Venoxa", words: "Vora", digest: "ab".repeat(31) + "ac" });
const refuse = { answer: "refuse", about: "Zevro", quote: "Quennit" };
export const taken = "birth.deal_has_a_job";

export async function observe(w: Scene, expected: [number, string, string][]) {
  const { rows } = await w.reader.query(`select b.turn,j.id,j.status from os.job_births b
    join os.jobs j on j.id=b.job_id where b.deal_id=$1 order by b.turn`, [w.deal]);
  expect(rows.map(r => [r.turn, r.id, r.status])).toEqual(expected);
  expect(rows.filter(r => ["received", "routed", "working", "waiting"].includes(r.status)).length).toBeLessThanOrEqual(1);
}

async function start(w: Scene, q: Row = first(w)): Promise<Seat> {
  const key = w.slug;
  const r = await writeRuling(w.owner, key, [["quennit", "word"]], { refuses: true });
  const job = await born(w, q);
  await observe(w, [[1, job, "routed"]]);
  return nextSeat(w, { key, at: r.number, ruling: r.id }, job);
}

async function turnDown(w: Scene, s: Seat) {
  expect(Object.values(await one(w.engine, ...report(s, refuse)))).toEqual(["refused"]);
}

async function finish(w: Scene, s: Seat, his: boolean) {
  if (his) {
    const question = await ask(w, s);
    expect(await decide(question, false, "Lovri")).toEqual({ status: 200, body: "refused" });
  } else await turnDown(w, s);
  expect(await scalar(w.engine, "run_end", s.run, "done")).toBe("job_ended");
}

async function nextSeat(w: Scene, prior: Pick<Seat, "key" | "at" | "ruling">, job: string) {
  const { id: part } = await one(w.reader, "select id from os.parts where job_id=$1 and rule='halal.screen'", [job]);
  return { ...prior, job, part, run: await take(w, part) };
}

function history(test: Step) {
  for (const his of [false, true]) {
    worker(test, "B17 Three turns, three refusals, one job per message / " + (his ? "his no" : "worker"), async w => {
      const q = first(w);
      const a = await start(w, q);
      await finish(w, a, his);
      await observe(w, [[1, a.job, "cancelled"]]);
      await retry(w, q, "again", a.job);
      const second = { ...order(w), headline: "Venoxa", words: "Quennit lun" };
      await stopped(w, { ...q, words: second.words }, "birth.source_reused");
      const b = await born(w, second);
      await observe(w, [[1, a.job, "cancelled"], [2, b, "routed"]]);
      await stopped(w, corrected(w), taken);
      await finish(w, await nextSeat(w, a, b), his);
      await retry(w, second, "again", b);
      await observe(w, [[1, a.job, "cancelled"], [2, b, "cancelled"]]);
      const third = { ...corrected(w), words: "Quennit vel" };
      const c = await born(w, third);
      await observe(w, [[1, a.job, "cancelled"], [2, b, "cancelled"], [3, c, "routed"]]);
      await finish(w, await nextSeat(w, a, c), his);
      await writeRuling(w.owner, a.key, [], { base: 1, withdraws: true });
      await retry(w, q, "again", a.job);
      await retry(w, second, "again", b);
      await retry(w, third, "again", c);
      await observe(w, [[1, a.job, "cancelled"], [2, b, "cancelled"], [3, c, "cancelled"]]);
    });
  }

  otherStates(test);

  for (const allow of [false, true]) {
    worker(test, "B18 Cancellation after a question / " + (allow ? "allowed" : "unanswered"), async w => {
      const s = await start(w);
      const id = await ask(w, s);
      if (allow) expect(await decide(id)).toEqual({ status: 200, body: "allowed" });
      await move(w, "job", s.job, "cancelled");
      await observe(w, [[1, s.job, "cancelled"]]);
      await stopped(w, corrected(w), taken);
    });
  }

  worker(test, "B19 His no after another seat ran leaves the deal taken", async w => {
    const s = await start(w);
    await speak(w, s, { ...clear, about: "Vun" });
    await done(w, s);
    const work = await master(w, s.job);
    expect(await scalar(w.engine, "run_end", work.run, "broken")).toBe("ready");
    const fresh = await again(w, s);
    const id = await ask(w, fresh, refuse);
    expect(await decide(id, false, "Pez")).toEqual({ status: 200, body: "refused" });
    await observe(w, [[1, s.job, "cancelled"]]);
    await stopped(w, corrected(w), taken);
  });

  worker(test, "B20 An earlier cancellation still counts behind a later screen refusal", async w => {
    const s = await start(w);
    await move(w, "job", s.job, "cancelled");
    expect(await scalar(w.engine, "run_end", s.run, "done")).toBe("job_ended");
    // The historical second turn must name one deal in both kept records.
    // First prove that the birth alone cannot change it under the new law.
    const extra = await deal(w);
    const later = { ...first(w), deal: extra };
    await plant(w, "before insert", "job_births",
      `new.deal_id := '${w.deal}'; if tg_table_name = 'job_births' then new.turn := 2; end if;`, async () => {
        if (!w.outward) {
          await born(w, later);
          return;
        }
        expect(await rejected(w.owner, opening(later))).toMatchObject({
          code: "23503", constraint: "job_completion_terms_job_id_deal_id_fkey",
        });
        await w.owner.query(`create trigger terms_probe before insert on os.job_completion_terms
          for each row execute function os.birth_probe()`);
        try {
          const current = await born(w, later);
          expect(await one(w.reader, "select deal_id from os.job_completion_terms where job_id=$1", [current]))
            .toEqual({ deal_id: w.deal });
        } finally {
          await w.owner.query("drop trigger terms_probe on os.job_completion_terms");
        }
      });
    const { job_id: b } = await one(w.reader, "select job_id from os.job_births where deal_id=$1 and turn=2", [w.deal]);
    await finish(w, await nextSeat(w, s, b), false);
    await observe(w, [[1, s.job, "cancelled"], [2, b, "cancelled"]]);
    await stopped(w, corrected(w), taken);
  });
}

function concurrentCorrections(test: Step) {
  for (const end of endings) for (const reverse of [false, true]) {
    worker(test, "B21 Two corrections through two sources / " + (reverse ? "right " : "left ") + end, async w => {
      const s = await start(w);
      await finish(w, s, false);
      const left = { ...corrected(w), source_key: "42" };
      const right = { ...corrected(w), ...await mailbox(w), source_key: "42", words: "Tiv" };
      expect(left.source).not.toBe(right.source);
      const [a, b] = reverse ? [right, left] : [left, right];
      await asOwner(async rival => transaction(w.owner, async () => {
        const winner = await born(w, a);
        const { pid } = await one(w.owner, "select pg_backend_pid() pid");
        const expected = await pending(w);
        const reply = await meet(w, w.owner, rival, end, async () => {
          if (end === "rollback") return born(w, b, rival);
          refusal("job_open", taken, await rejected(rival, opening(b)));
          return winner;
        }, async () => {
          await blocked(w, pid, "os.deals");
          await observe(w, [[1, s.job, "cancelled"]]);
        });
        if (end === "commit") {
          expect(await snapshot(w)).toEqual({ ...expected, wakes: [...expected.wakes, { pid, payload: "" }] });
        } else expect(reply).not.toBe(winner);
        await observe(w, [[1, s.job, "cancelled"], [2, reply, "routed"]]);
        await retry(w, end === "commit" ? a : b, "again", reply);
        await stopped(w, end === "commit" ? b : a, taken);
      }));
    });
  }
}

function concurrentRefusal(test: Step) {
  for (const end of endings) {
    worker(test, "B22 A correction cannot spend a pending refusal / " + end, async w => {
      const s = await start(w);
      const q = corrected(w);
      const prior = await watch(w);
      await transaction(w.engine, async () => {
        await turnDown(w, s);
        const { xid } = await one(w.engine, "select pg_current_xact_id()::text xid");
        await stopped(w, q, taken);
        expect(await one(w.reader, "select pg_xact_status($1::xid8) state", [xid])).toEqual({ state: "in progress" });
        await observe(w, [[1, s.job, "working"]]);
        await w.engine.query(end);
      });
      if (end === "rollback") {
        expect(await watch(w)).toEqual(prior);
        await stopped(w, q, taken);
        await turnDown(w, s);
      }
      await observe(w, [[1, s.job, "cancelled"]]);
      const b = await born(w, q);
      await observe(w, [[1, s.job, "cancelled"], [2, b, "routed"]]);
    });

    worker(test, "B23 An earlier correction reads a refusal after the deal wait / " + end, async w => {
      const s = await start(w);
      await afterDealWait(w, s, end, () => turnDown(w, s));
    });
  }
}

export async function afterDealWait(w: Scene, s: Seat, end: typeof endings[number],
  refuseWhileBlocked: () => Promise<void>) {
  const q = corrected(w);
  await asOwner(async rival => transaction(w.owner, async () => {
    const { pid } = await one(w.owner, "select pg_backend_pid() pid");
    await one(w.owner, "select id from os.deals where id=$1 for no key update", [w.deal]);
    await transaction(rival, async () => {
      const b = await meet(w, w.owner, rival, "rollback", () => born(w, q, rival), async () => {
        const waiter = await blocked(w, pid, "os.deals");
        await refuseWhileBlocked();
        expect(await blocked(w, pid, "os.deals")).toBe(waiter);
        await observe(w, [[1, s.job, "cancelled"]]);
      });
      await observe(w, [[1, s.job, "cancelled"]]);
      await observe({ ...w, reader: rival }, [[1, s.job, "cancelled"], [2, b, "routed"]]);
      await rival.query(end);
      if (end === "commit") {
        await observe(w, [[1, s.job, "cancelled"], [2, b, "routed"]]);
        await retry(w, q, "again", b);
      } else {
        await observe(w, [[1, s.job, "cancelled"]]);
        const retryJob = await born(w, q);
        await observe(w, [[1, s.job, "cancelled"], [2, retryJob, "routed"]]);
      }
    });
  }));
}

export function turns(test: Step) {
  history(test);
  concurrentCorrections(test);
  concurrentRefusal(test);
}

export function otherStates(test: Step, terminal = false) {
  for (const state of terminal ? ["delivered", "closed"] : ["routed", "working", "waiting", "cancelled", "failed"]) {
    worker(test, "B18 No return for another state / " + state, async w => {
      if (state === "routed") {
        await writeRuling(w.owner, w.slug);
        const job = await born(w, first(w));
        await stopped(w, corrected(w), taken);
        await observe(w, [[1, job, state]]);
        return;
      }
      // Even a delivered job has no other run here. The reason for
      // keeping this deal cannot be a run of the master's.
      const delivered = state === "delivered" || state === "closed";
      if (delivered) {
        await one(w.owner, "delete from os.job_type_parts where job_type_id=$1 and place=2 returning place", [w.type]);
      }
      try {
        const s = await start(w);
        if (state === "waiting") await ask(w, s);
        if (state === "cancelled" || state === "failed") await move(w, "job", s.job, state);
        if (delivered) {
          await speak(w, s, { ...clear, about: "Vun" });
          await done(w, s);
          await move(w, "job", s.job, "delivered");
          if (state === "closed") await move(w, "job", s.job, "closed");
        }
        await observe(w, [[1, s.job, state]]);
        await stopped(w, corrected(w), taken);
      } finally {
        if (delivered) await typePart(w, { place: 2 });
      }
    });
  }
}
