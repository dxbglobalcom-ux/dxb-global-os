import { expect } from "vitest";
import { asOwner, born, type Scene, type Step } from "../../birth/fixtures/scene.ts";
import { endings } from "../../desk/fixtures/barrier.ts";
import { move, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { again, ask, clear, decide, done, master, seated, speak, worker } from "../fixtures/answers.ts";
import { retry, stopped } from "../fixtures/brief.ts";
import { blocked, gate, rolledBack } from "../fixtures/gate.ts";
import { watch } from "../fixtures/watch.ts";
import { afterDealWait, corrected, first, observe, taken } from "./turns.ts";
import { quoted } from "./witnesses.ts";

async function original(w: Scene) {
  const message = first(w);
  const seat = await seated(w, w.slug, message);
  await observe(w, [[1, seat.job, "working"]]);
  return { message, seat };
}

const no = (id: string) => decide(id, false, "Lovri");
const refused = { status: 200, body: "refused" };

function besideHisNo(test: Step) {
  for (const end of endings) {
    worker(test, "B22 A correction cannot spend his pending no / " + end, async w => {
      const { message, seat } = await original(w);
      const id = await ask(w, seat);
      const q = corrected(w);
      const before = await watch(w);

      // His HTTP backend waits at the deferred trigger after cancelling
      // the job. Keep the gate on its own connection so a rejected birth
      // cannot abort the holder and release his transaction early.
      await asOwner(holder => gate({ ...w, owner: holder }, "screening_answers", end === "rollback", async pid => {
        const answer = no(id);
        const settled = Promise.allSettled([answer]);
        try {
          const pending = await blocked(w, pid);
          await stopped(w, q, taken);
          await observe(w, [[1, seat.job, "waiting"]]);
          expect(await blocked(w, pid)).toBe(pending);
        } finally {
          await holder.query("rollback");
          await settled;
        }
        if (end === "rollback") rolledBack(await answer);
        else expect(await answer).toEqual(refused);
      }));

      if (end === "rollback") {
        expect(await watch(w)).toEqual(before);
        await stopped(w, q, taken);
        await retry(w, message, "again", seat.job);
        expect(await no(id)).toEqual(refused);
      }
      await observe(w, [[1, seat.job, "cancelled"]]);
      const next = await born(w, q);
      await observe(w, [[1, seat.job, "cancelled"], [2, next, "routed"]]);
      await retry(w, message, "again", seat.job);
      await retry(w, q, "again", next);
    });

    worker(test, "B23 An earlier correction reads his no after the deal wait / " + end, async w => {
      const { message, seat } = await original(w);
      const id = await ask(w, seat);
      await afterDealWait(w, seat, end, async () => {
        expect(await no(id)).toEqual(refused);
      });
      await retry(w, message, "again", seat.job);
    });
  }
}

export function returns(test: Step) {
  worker(test, "B24 A broken screening run still permits refusal and turn two", async w => {
    const { message, seat } = await original(w);
    expect(await scalar(w.engine, "run_end", seat.run, "broken")).toBe("ready");
    const run = await take(w, seat.part);
    expect(run).not.toBe(seat.run);
    await quoted(w, { ...seat, run }, "refused");
    const next = await born(w, corrected(w));
    await observe(w, [[1, seat.job, "cancelled"], [2, next, "routed"]]);
    await retry(w, message, "again", seat.job);
  });

  worker(test, "B25 Completed work taken back still prevents refusal and a new turn", async w => {
    const { message, seat } = await original(w);
    await speak(w, seat, { ...clear, about: "Vun" });
    await done(w, seat);
    const work = await master(w, seat.job);
    expect(await scalar(w.engine, "run_end", work.run, "done")).toBe("done");
    await move(w, "part", work.part, "waiting");
    const fresh = await again(w, seat);
    expect(await one(w.reader, "select status,attempts from os.parts where id=$1", [work.part]))
      .toEqual({ status: "waiting", attempts: 0 });
    const id = await quoted(w, fresh, "asked");
    expect(await no(id)).toEqual(refused);
    await stopped(w, corrected(w), taken);
    await observe(w, [[1, seat.job, "cancelled"]]);
    await retry(w, message, "again", seat.job);
  });

  besideHisNo(test);
}
