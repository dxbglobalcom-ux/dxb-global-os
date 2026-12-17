import { expect } from "vitest";
import { asOwner, born, mail, opening, type Scene, type Step } from "../../birth/fixtures/scene.ts";
import { plant, version } from "../../birth/fixtures/work.ts";
import { endings, meet } from "../../desk/fixtures/barrier.ts";
import { rejected, rpc, transaction } from "../../memory/fixtures/doors.ts";
import { one } from "../../runs/fixtures/stage.ts";
import { worker } from "../fixtures/answers.ts";
import { blocked, gate, rolledBack } from "../fixtures/gate.ts";
import { request, writeRuling } from "../fixtures/rulings.ts";
import { retry, stopped } from "../fixtures/brief.ts";
import { still } from "../fixtures/watch.ts";

async function unscreened(w: Scene, job: string) {
  expect((await w.reader.query("select id from os.screenings where job_id=$1", [job])).rows).toEqual([]);
}

export function atomic(test: Step) {
  for (const end of endings) {
    worker(test, "B12 A new ruling commits during the deal wait / holder " + end, async w => {
      for (const r of (await w.owner.query("select key,version from os.fn_rulings_in_force()")).rows) {
        await writeRuling(w.owner, r.key, [], { base: r.version, withdraws: true });
      }
      const q = { ...mail(w), words: "Zuvra" };
      await stopped(w, q, "birth.no_rulings");
      await asOwner(async rival => {
        await w.owner.query("begin");
        await one(w.owner, "select id from os.deals where id=$1 for no key update", [w.deal]);
        const job = await meet(w, w.owner, rival, end, () => born(w, q, rival), async () => {
          await writeRuling(w.reader, w.slug, [["zuvra", "word"]], { refuses: true });
        });
        await unscreened(w, job);
        await retry(w, q, "again", job);
      });
    });

    worker(test, "B13 Client birth finishes beside an uncommitted ruling / " + end, async w => {
      await writeRuling(w.owner, w.slug);
      const q = { ...mail(w), words: "Muvra" };
      await gate(w, "rulings", end === "rollback", async holder => {
        const result = rpc("ruling_write", request(w.slug, [], { base: 1, withdraws: true }));
        try {
          const writer = await blocked(w, holder);
          await asOwner(async caller => {
            await unscreened(w, await born(w, q, caller));
            expect(await blocked(w, holder)).toBe(writer);
          });
        } finally {
          await w.owner.query("rollback");
          const response = await result;
          if (end === "rollback") rolledBack(response);
          else expect(response).toEqual({ status: 200, body: 2 });
        }
      });
    });

    worker(test, "B14 A ruling finishes beside a pending client birth / " + end, async w => {
      await writeRuling(w.owner, w.slug, [["vux", "word"]], { refuses: true });
      const q = { ...mail(w), words: "Vux" };
      await transaction(w.owner, async () => {
        const { xid } = await one(w.owner, "select pg_current_xact_id()::text xid");
        const job = await born(w, q);
        await writeRuling(w.reader, w.slug, [], { base: 1, withdraws: true });
        expect(await one(w.reader, "select pg_xact_status($1::xid8) as state", [xid])).toEqual({ state: "in progress" });
        await w.owner.query(end);
        if (end === "commit") {
          await retry(w, q, "again", job);
          await unscreened(w, job);
        } else await stopped(w, q, "birth.no_rulings");
      });
    });
  }

  worker(test, "B15 Fault after each write of a marked birth", async w => {
    await writeRuling(w.owner, w.slug, [["vrelni", "word"]], { refuses: true });
    const q = { ...mail(w), words: "Vrelni" };
    await version(w, [w.otherSeat]);
    const steps: string[][] = [["principals", "new.kind='external'"], ["jobs", "new.status='received'"], ["job_births", "true"],
      ["parts", "new.kind='check'"], ["parts", "new.kind='work'"], ["part_dependencies", "true"],
      ["parts", "new.status='ready'", "update"], ["jobs", "new.status='routed'", "update"],
      ["jobs", "new.status='waiting'", "update"], ["alerts", "true"]];
    for (const kind of ["work", "check"]) {
      steps.push(["events", "new.type='part.opened' and new.payload->>'kind'='" + kind + "'"]);
    }
    for (const type of ["job.opened", "part.ready", "job.routed", "job.waiting"]) {
      steps.push(["events", "new.type='" + type + "'"]);
    }
    for (const n of [1, 2, 3, 4, 5]) {
      steps.push(["desk_entries", "new.number=" + n]);
    }
    for (const [table, condition, action = "insert"] of steps) {
      await plant(w, "after " + action, table,
        `if ${condition} then raise exception 'Zilven' using errcode='P0025'; end if;`, async () => {
          expect(await still(w, () => rejected(w.owner, opening(q))), table + " / " + condition)
            .toMatchObject({ code: "P0025", message: "Zilven" });
        });
    }
    await unscreened(w, await born(w, q));
  });
}
