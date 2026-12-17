import { expect } from "vitest";
import { asOwner, born, check, mail, opening, order, type Scene, type Step } from "../../birth/fixtures/scene.ts";
import { plant, version } from "../../birth/fixtures/work.ts";
import { endings, meet } from "../../desk/fixtures/barrier.ts";
import { rejected, rpc, transaction } from "../../memory/fixtures/doors.ts";
import { one } from "../../runs/fixtures/stage.ts";
import { screeningFirst } from "../fixtures/first.ts";
import { decide } from "../fixtures/answers.ts";
import { blocked, gate, rolledBack } from "../fixtures/gate.ts";
import { request, writeRuling } from "../fixtures/rulings.ts";
import { beforeBrief, hit, recorded, retry } from "../fixtures/brief.ts";
import { still } from "../fixtures/watch.ts";

async function isolate(w: Scene) {
  await screeningFirst(w);
  await writeRuling(w.owner, "vexnu");
  // A different invented phrase in each race. Earlier versions and
  // earlier refusals stay in the database on purpose.
  const word = "zuv" + w.id().replaceAll("-", "").replace(/[0-9]/g, digit => "ghjklmnopq"[Number(digit)]);
  const r = await writeRuling(w.owner, w.slug, [[word, "word", "refuse"], ["r" + word, "word", "ask"]]);
  return { word, r };
}

export function atomic(test: Step) {
  for (const end of endings) {
    for (const road of ["client", "ceo"]) for (const answer of ["asked", "refused"] as const) {
      check(test, "B11 Concurrent " + answer + " / " + road + " / " + end, async w => {
        const { word, r } = await isolate(w);
        const q = { ...(road === "client" ? mail(w) : order(w)), words: answer === "asked" ? "r" + word : word };
        const before = await beforeBrief(w);
        const reply = { answer, job: null };
        await asOwner(async rival => {
          await transaction(w.owner, async () => {
            expect(await one(w.owner, ...opening(q))).toEqual(reply);
            const second = await meet(w, w.owner, rival, end, () => one(rival, ...opening(q)), async () => {
              expect(await beforeBrief(w)).toEqual(before);
              // The duplicate waits on the numbering row before the deal.
              const table = road === "client" ? "message_sources" : "principals";
              const { pid } = await one(w.owner, "select pg_backend_pid() pid");
              expect(await blocked(w, pid, "os." + table)).toBeTypeOf("number");
            });
            expect(second).toEqual(reply);
          });
        });
        await recorded(w, before, q, answer, [{ ruling_id: r.id, term: answer === "asked" ? 2 : 1 }], r.number);
        await retry(w, q, answer);
      });
    }

    check(test, "B12 A new ruling commits during the deal wait / holder " + end, async w => {
      const { word } = await isolate(w);
      const q = { ...mail(w), words: "n" + word };
      await asOwner(async rival => {
        await w.owner.query("begin");
        await one(w.owner, "select id from os.deals where id=$1 for no key update", [w.deal]);
        const key = "r-" + w.slug;
        const response = await meet(w, w.owner, rival, end, () => one(rival, ...opening(q)), async () => {
          await writeRuling(w.reader, key, [[q.words, "word", "refuse"]]);
        });
        expect(response).toEqual({ answer: "refused", job: null });
        expect(await one(w.reader, `select r.key,s.ruling_at=r.number as current,t.term from os.screenings s
          join os.screening_rulings t on t.screening_id=s.id join os.rulings r on r.id=t.ruling_id
          where s.source_key=$1`, [q.source_key])).toEqual({ key, current: true, term: 1 });
        await retry(w, q, "refused");
      });
    });

    check(test, "B13 Client birth finishes beside an uncommitted ruling / " + end, async w => {
      const { word, r } = await isolate(w);
      const q = { ...mail(w), words: "m" + word };
      await gate(w, "rulings", end === "rollback", async holder => {
        const result = rpc("ruling_write", request("p-" + w.slug, [[q.words, "word", "refuse"]]));
        try {
          const writer = await blocked(w, holder);
          await asOwner(async caller => {
            const job = await born(w, q, caller);
            expect(await one(w.reader, "select answer,ruling_at from os.screenings where job_id=$1", [job]))
              .toEqual({ answer: "passed", ruling_at: r.number });
            expect(await blocked(w, holder)).toBe(writer);
          });
        } finally {
          await w.owner.query("rollback");
          const response = await result;
          if (end === "rollback") rolledBack(response);
          else expect(response).toEqual({ status: 200, body: 1 });
        }
      });
    });

    check(test, "B14 A ruling finishes beside a pending client judgement / " + end, async w => {
      const { word, r } = await isolate(w);
      const q = { ...mail(w), words: word };
      await transaction(w.owner, async () => {
        const { xid } = await one(w.owner, "select pg_current_xact_id()::text xid");
        expect(await one(w.owner, ...opening(q))).toEqual({ answer: "refused", job: null });
        await writeRuling(w.reader, w.slug, [], { base: 1, withdraws: true });
        expect(await one(w.reader, "select pg_xact_status($1::xid8) as state", [xid])).toEqual({ state: "in progress" });
        await w.owner.query(end);
      });
      const job = await born(w, q);
      const rows = await w.reader.query("select answer,job_id,ruling_at from os.screenings where source_key=$1", [q.source_key]);
      expect(rows.rows).toHaveLength(end === "commit" ? 2 : 1);
      expect(rows.rows).toContainEqual({ answer: "passed", job_id: job, ruling_at: expect.any(String) });
      if (end === "commit") expect(rows.rows).toContainEqual({ answer: "refused", job_id: null, ruling_at: r.number });
    });
  }

  for (const answer of ["asked", "refused", "allowed", "passed"] as const) {
    check(test, "B15 Fault after each write / " + answer, async w => {
      const { word, r } = await isolate(w);
      const q = { ...mail(w), words: answer === "passed" ? "Vrelni" : answer === "refused" ? word : "r" + word };
      const steps: string[][] = [["screenings", "new.answer='" + answer + "'"]];
      if (answer !== "passed") steps.push(["screening_rulings", "new.answer='" + answer + "'"]);
      if (answer === "asked" || answer === "refused") {
        steps.push(["events", "new.type='screen." + answer + "'"]);
        if (answer === "asked") steps.push(["alerts", "true"]);
      } else {
        if (answer === "allowed") {
          const question = await hit(w, q, "asked", [{ ruling_id: r.id, term: 2 }]);
          expect(await decide(question)).toEqual({ status: 200, body: "allowed" });
        }
        await version(w, [w.otherSeat]);
        steps.push(["principals", "new.kind='external'"], ["jobs", "new.status='received'"], ["job_births", "true"],
          ["parts", "new.kind='check'"], ["parts", "new.kind='work'"], ["part_dependencies", "true"],
          ["parts", "new.status='ready'", "update"], ["jobs", "new.status='routed'", "update"],
          ["jobs", "new.status='waiting'", "update"], ["alerts", "true"]);
        for (const kind of ["work", "check"]) {
          steps.push(["events", "new.type='part.opened' and new.payload->>'kind'='" + kind + "'"]);
        }
        for (const type of ["job.opened", "part.ready", "job.routed", "job.waiting"]) {
          steps.push(["events", "new.type='" + type + "'"]);
        }
        for (const n of answer === "allowed" ? [1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5]) {
          steps.push(["desk_entries", "new.number=" + n]);
        }
      }
      for (const [table, condition, action = "insert"] of steps) {
        await plant(w, "after " + action, table,
          `if ${condition} then raise exception 'Zilven' using errcode='P0025'; end if;`, async () => {
            expect(await still(w, () => rejected(w.owner, opening(q))), table + " / " + condition)
              .toMatchObject({ code: "P0025", message: "Zilven" });
          });
      }
      if (answer === "asked" || answer === "refused") {
        await hit(w, q, answer, [{ ruling_id: r.id, term: answer === "asked" ? 2 : 1 }]);
      } else {
        const job = await born(w, q);
        expect(await one(w.reader, "select answer from os.screenings where job_id=$1", [job])).toEqual({ answer });
      }
    });
  }
}
