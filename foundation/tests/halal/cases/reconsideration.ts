import { expect } from "vitest";
import { asOwner, born, mail, opening, order, own, type Scene, type Step } from "../../birth/fixtures/scene.ts";
import { endings } from "../../desk/fixtures/barrier.ts";
import { transaction } from "../../memory/fixtures/doors.ts";
import { one } from "../../runs/fixtures/stage.ts";
import { clearRun, decide, denied, done, master, seated, worker } from "../fixtures/answers.ts";
import { beforeBrief, hit, links, recorded, retry, stopped } from "../fixtures/brief.ts";
import { blocked, gate, rolledBack } from "../fixtures/gate.ts";
import { writeRuling } from "../fixtures/rulings.ts";
import { still, watch } from "../fixtures/watch.ts";

const roads = { client: mail, commission: order, own };
type Road = keyof typeof roads;
const messageLock = (road: Road) => road === "client" ? "os.message_sources" : "os.principals";

async function waiting(w: Scene, road: Road) {
  // A silent ruling still reaches after the last speaking version leaves.
  await writeRuling(w.owner, "v-" + w.slug);
  const q = { ...roads[road](w), words: "Vrelqun" };
  const rule = await writeRuling(w.owner, w.slug, [[q.words, "word", "ask"]]);
  const terms = [{ ruling_id: rule.id, term: 1 }];
  const id = await hit(w, q, "asked", terms);
  return { q, id, terms };
}

const withdraw = (w: Scene, base = 1) => writeRuling(w.owner, w.slug, [], { base, withdraws: true });
const judgment = (w: Scene, job: string) => one(w.reader,
  "select id,answer,follows,ruling_at from os.screenings where what='brief' and job_id=$1", [job]);

function decisionsAtBirth(test: Step, road: Road) {
  worker(test, "B17 His no survives narrowing, withdrawal, another question and a refusal / " + road, async w => {
    const { q, id } = await waiting(w, road);
    expect(await decide(id, false, "Zevro")).toEqual({ status: 200, body: "refused" });
    await retry(w, q, "refused");
    await writeRuling(w.owner, w.slug, [[q.words + " nuf", "word", "ask"]], { base: 1 });
    await retry(w, q, "refused");
    await withdraw(w, 2);
    await retry(w, q, "refused");
    await writeRuling(w.owner, "v-" + w.slug, [], { base: 1, withdraws: true });
    await stopped(w, q, "birth.no_rulings");
    await writeRuling(w.owner, "q-" + w.slug, [[q.words, "word", "ask"]]);
    await retry(w, q, "refused");
    await writeRuling(w.owner, "r-" + w.slug, [[q.words, "word", "refuse"]]);
    await retry(w, q, "refused");
    const job = await born(w, { ...q, words: "Vralqun" });
    expect(await judgment(w, job)).toMatchObject({ answer: "passed", follows: null });
    expect(await one(w.reader, "select source_key,deal_id from os.job_births where job_id=$1", [job]))
      .toEqual({ source_key: q.source_key, deal_id: q.deal });
  });

  for (const veto of [false, true]) {
    const title = veto ? "B18 An intervening code refusal retires his yes" : "B18 His words survive a silent list";
    worker(test, title + " / " + road, async w => {
      const { q, id, terms } = await waiting(w, road);
      const words = "Qelvu torva";
      expect(await decide(id, true, words)).toEqual({ status: 200, body: "allowed" });
      if (veto) {
        const rule = await writeRuling(w.owner, w.slug, [[q.words, "word", "refuse"]], { base: 1 });
        await hit(w, q, "refused", [{ ruling_id: rule.id, term: 1 }]);
      }
      const latest = await withdraw(w, veto ? 2 : 1);
      const job = await born(w, q);
      const row = await judgment(w, job);
      const answer = veto ? "passed" : "allowed";
      expect(row).toEqual({ id: expect.any(String), answer, follows: veto ? null : id, ruling_at: latest.number });
      await links(w, row.id, answer, veto ? [] : terms);
      const desk = await w.reader.query(`select body::jsonb as body,actor_id,run_id from os.desk_entries
        where job_id=$1 and kind='answer'`, [job]);
      expect(desk.rows).toEqual(veto ? [] : [{ actor_id: w.ceo, run_id: null, body: {
        answers: [{ about: null, rulings: [w.slug], words, at: expect.any(String) }], more: 0,
      } }]);
      await retry(w, q, "again", job);
      // An answer already on record is replayed before the overtaken test.
      expect(await still(w, () => decide(id, true, words))).toEqual({ status: 200, body: "allowed" });
      denied(await still(w, () => decide(id, false, words)), "screen.decided");
    });
  }
}

function overtaken(test: Step, road: Road) {
  for (const outcome of ["passed", "asked", "refused", "allowed", "other subject"]) {
    worker(test, "A20 Both answers are too late / " + road + " / " + outcome, async w => {
      const { q, id } = await waiting(w, road);
      if (outcome === "passed" || outcome === "other subject") {
        await withdraw(w);
        const job = await born(w, outcome === "passed" ? q : { ...q, words: "Zetru" });
        expect(await judgment(w, job)).toMatchObject({ answer: "passed", follows: null });
      } else {
        const veto = outcome === "refused";
        const rule = await writeRuling(w.owner, w.slug, [[q.words, "word", veto ? "refuse" : "ask"]], { base: 1 });
        const next = await hit(w, q, veto ? "refused" : "asked", [{ ruling_id: rule.id, term: 1 }]);
        expect(next).not.toBe(id);
        if (outcome === "allowed") {
          expect(await decide(next)).toEqual({ status: 200, body: "allowed" });
          expect(await judgment(w, await born(w, q))).toMatchObject({ answer: "allowed", follows: next });
        }
      }
      for (const yes of [true, false]) {
        denied(await still(w, () => decide(id, yes, "Zevro")), "screen.overtaken");
      }
    });
  }

  worker(test, "A21 A different pending subject leaves the first question live / " + road, async w => {
    const { q, id, terms } = await waiting(w, road);
    await hit(w, { ...q, words: q.words + " zalvu" }, "asked", terms);
    const no = () => decide(id, false, "Vun");
    const reply = { status: 200, body: "refused" };
    expect(await no()).toEqual(reply);
    expect(await still(w, no)).toEqual(reply);
    await retry(w, q, "refused");
  });
}

function races(test: Step, road: Road) {
  for (const end of endings) {
    worker(test, "A22 Birth holds the message while he answers / " + road + " / " + end, async w => {
      const { q, id } = await waiting(w, road);
      await withdraw(w);
      const before = await watch(w);
      await transaction(w.owner, async () => {
        const { pid } = await one(w.owner, "select pg_backend_pid() pid");
        const job = await born(w, q);
        const reply = decide(id, false, "Vun");
        try {
          await blocked(w, pid, messageLock(road));
          // He has the question, but its foreign key remains available.
          expect((await w.owner.query("select id from os.screenings where id=$1 for share skip locked", [id])).rows)
            .toEqual([]);
          await one(w.owner, "select id from os.screenings where id=$1 for key share nowait", [id]);
          expect(await watch(w)).toEqual(before);
          await w.owner.query(end);
        } finally {
          await w.owner.query("rollback");
          await Promise.allSettled([reply]);
        }
        const after = await watch(w);
        const { events, answers } = await one(w.reader, `select
          (select count(*)::int from os.events where type='screen.answered' and payload->>'screening'=$1::text) events,
          (select count(*)::int from os.screening_answers where screening_id=$1::text::uuid) answers`, [id]);
        if (end === "commit") {
          denied(await reply, "screen.overtaken");
          expect([events, answers]).toEqual([0, 0]);
          expect(after.wakes.slice(before.wakes.length)).toEqual([{ pid, payload: "" }]);
          await retry(w, q, "again", job);
        } else {
          expect(await reply).toEqual({ status: 200, body: "refused" });
          expect([events, answers]).toEqual([1, 1]);
          expect(after.wakes.slice(before.wakes.length)).toEqual([{ pid: expect.any(Number), payload: "" }]);
          await retry(w, q, "refused");
        }
      });
    });

    for (const yes of [true, false]) {
      const title = "A23 His answer holds the message through redelivery / " + road + " / " + (yes ? "yes " : "no ") + end;
      worker(test, title, async w => {
        const { q, id } = await waiting(w, road);
        // On the no path redelivery would ask a new question unless the no stands.
        const changed = yes ? null : await writeRuling(w.owner, w.slug, [[q.words, "word", "ask"]], { base: 1 });
        const before = await beforeBrief(w);
        await asOwner(async rival => gate(w, "screening_answers", end === "rollback", async holder => {
          const reply = decide(id, yes, "Vun");
          let delivery: ReturnType<typeof one>;
          let settled;
          try {
            const leader = await blocked(w, holder);
            delivery = one(rival, ...opening(q));
            settled = Promise.allSettled([delivery]);
            await blocked(w, leader, messageLock(road));
            expect(await watch(w)).toEqual(before.prior);
          } finally {
            await w.owner.query("rollback");
            await Promise.allSettled([reply, settled]);
          }
          const result = await delivery;
          if (end === "commit") {
            expect(await reply).toEqual({ status: 200, body: yes ? "allowed" : "refused" });
            if (yes) {
              expect(result).toEqual({ answer: "born", job: expect.any(String) });
              expect(await judgment(w, result.job)).toMatchObject({ answer: "allowed", follows: id });
            } else {
              expect(result).toEqual({ answer: "refused", job: null });
              expect((await w.reader.query("select id from os.screenings where source_key=$1", [q.source_key])).rows)
                .toEqual([{ id }]);
              await retry(w, q, "refused");
            }
          } else {
            rolledBack(await reply);
            expect(result).toEqual({ answer: "asked", job: null });
            if (changed) await recorded(w, before, q, "asked", [{ ruling_id: changed.id, term: 1 }], changed.number);
            else expect(await watch(w)).toEqual(before.prior);
          }
        }));
      });
    }
  }
}

export function reconsideration(test: Step) {
  worker(test, "B20 A later question of the same subject cannot bury his no", async w => {
    const { q, id } = await waiting(w, "client");
    expect(await decide(id, false, "Zevro")).toEqual({ status: 200, body: "refused" });
    const next = await writeRuling(w.owner, w.slug, [[q.words, "word", "ask"]], { base: 1 });
    // Supply the history the old door could leave. The corrected door
    // cannot itself create this second question after his refusal.
    const later = await one(w.owner, `with added as (
      insert into os.screenings(id,what,answer,ruling_at,company_id,client_id,came_through,
        source_id,source_key,digest,screened_by,screened_at)
      select gen_random_uuid(),what,answer,$2,company_id,client_id,came_through,
        source_id,source_key,digest,screened_by,clock_timestamp() from os.screenings where id=$1
      returning id,what,answer
    ) insert into os.screening_rulings(screening_id,ruling_id,what,answer,term)
      select id,$3,what,answer,1 from added returning screening_id`, [id, next.number, next.id]);
    expect(later.screening_id).not.toBe(id);
    await retry(w, q, "refused");
    await withdraw(w, 2);
    await retry(w, q, "refused");
  });

  worker(test, "A24 A refused, passed or allowed brief cannot take an answer", async w => {
    const { q, id } = await waiting(w, "own");
    const rule = await writeRuling(w.owner, "r-" + w.slug, [["Vilnax", "word", "refuse"]]);
    const refused = await hit(w, { ...own(w), words: "Vilnax" }, "refused", [{ ruling_id: rule.id, term: 1 }]);
    const passed = await judgment(w, await born(w, own(w)));
    expect(await decide(id)).toEqual({ status: 200, body: "allowed" });
    const allowed = await judgment(w, await born(w, q));
    expect(passed.answer).toBe("passed");
    expect(allowed).toMatchObject({ answer: "allowed", follows: id });
    for (const row of [refused, passed.id, allowed.id]) for (const yes of [true, false]) {
      denied(await still(w, () => decide(row, yes, "Vun")), "22023");
    }
  });
  for (const road of ["client", "commission", "own"] as const) {
    decisionsAtBirth(test, road);
    overtaken(test, road);
    if (road !== "commission") races(test, road);
  }
  for (const answer of ["asked", "refused"] as const) {
    worker(test, "B19 Only the event names the ordering run / " + answer, async w => {
      const s = await seated(w);
      await clearRun(w, s.run);
      await done(w, s);
      const { run } = await master(w, s.job);
      const rule = await writeRuling(w.owner, "r-" + w.slug, [["Vilnax", "word", answer === "asked" ? "ask" : "refuse"]]);
      await hit(w, { ...own(w), run, words: "Vilnax" }, answer, [{ ruling_id: rule.id, term: 1 }]);
    });
  }
}
