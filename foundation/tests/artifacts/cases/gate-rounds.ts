import { expect } from "vitest";
import type { Scene, Step } from "../../birth/fixtures/scene.ts";
import { read } from "../../desk/fixtures/slice.ts";
import { resumed } from "../../halal/fixtures/answers.ts";
import { call, move, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { barred, idle, instruct, met, pair, respond, sentBack, spec } from "../fixtures/decision.ts";
import { ask, check, deny, end, gate, open, rules, type Kind } from "../fixtures/world.ts";

const offered = (kind: Kind) => kind === "choice" ? [2, 1] : [2];

async function state(w: Scene, part: string, status: string) {
  expect(await one(w.reader, "select status from os.parts where id=$1", [part])).toEqual({ status });
}

function repair(test: Step, kind: Kind) {
  for (const status of ["failed", "blocked"]) {
    check(test, "A9 The merge keeps the answer through repair / " + status + " / " + kind, async w => {
      const job = await pair(w);
      const g = await gate(w, job, kind);
      const editor = await take(w, await open(w, job));
      const other = status === "blocked" ? await open(w, job) : null;
      const merge = await open(w, job, { needs: other ? [g.part, other] : [g.part] });
      const id = await ask(w, g.run, kind, offered(kind));
      await respond(w, kind, id, 2, true);
      await resumed(w, job);
      const original = await instruct(w, editor, merge, [2]);
      await end(w, g.run);
      await state(w, g.part, "done");
      expect(await scalar(w.engine, "run_end", await take(w, other ?? merge), "failed")).toBe("failed");
      await state(w, merge, status);

      await deny(w, spec(w, editor, merge, [1], original), "desk.answer_left_out");
      const single = await instruct(w, editor, merge, [2], original);
      expect(single).toBe(original + 1);
      const both = await instruct(w, editor, merge, [1, 2], single);
      expect(both).toBe(single + 1);
      await state(w, merge, status);
      await end(w, editor);
      if (other) {
        await move(w, "part", other, "waiting");
        await move(w, "part", other, "ready");
        await end(w, await take(w, other));
      }
      await move(w, "part", merge, "waiting");
      await state(w, merge, "waiting");
      await move(w, "part", merge, "ready");
      await state(w, merge, "ready");
      const run = await take(w, merge);
      const rows = await read(w, { job, part: merge, run }, both);
      expect(rows.filter(x => x.section === "spec").map(x => x.entry)).toEqual([both]);
      expect(rows.filter(x => x.section === "input").map(x => x.artifact)).toEqual([1, 2]);
      await end(w, run);
      await state(w, merge, "done");
      await idle(w);
    });
  }
}

function earlyAnswer(test: Step, kind: Kind) {
  for (const mode of ["missing", "handed on", "no dependent"]) {
    check(test, "A10 Yes before the asking run ends / " + mode + " / " + kind, async w => {
      const job = await pair(w);
      const g = await gate(w, job, kind);
      const child = mode === "no dependent" ? null : await open(w, job, { needs: [g.part] });
      const id = await ask(w, g.run, kind, offered(kind));
      await respond(w, kind, id, 2, true);
      await resumed(w, job);
      await met(w, g.part, 2);
      if (child && mode === "missing") {
        const wrong = await instruct(w, g.run, child, [1]);
        await sentBack(w, g.run);
        await state(w, child, "waiting");
        const hand = await take(w, g.part);
        await barred(w, call("run_end", hand, "done"), "part_transition", "part.answer_not_handed_on");
        await instruct(w, hand, child, [2], wrong);
        await end(w, hand);
      } else {
        if (child) await instruct(w, g.run, child, [2]);
        await end(w, g.run);
      }
      await state(w, g.part, "done");
      if (child) await end(w, await take(w, child));
      await idle(w);
    });
  }
}

export function rounds(test: Step, kinds: readonly Kind[] = ["choice"]) {
  for (const kind of kinds) {
    repair(test, kind);
    earlyAnswer(test, kind);

    check(test, "A11 Only this run's completed prerequisite counts as progress / " + kind, async w => {
      const job = await pair(w);
      // Another part may open work before a waiting gate. Neither that work
      // nor the previous run of this very gate earns credit for the new run.
      const planner = await open(w, job);
      const author = await take(w, planner);
      const part = await open(w, job, { needs: [planner], origin: "class", rule: rules[kind], seat_role: w.seat });
      const first = await open(w, job, { run: author, before: [part], lane: "machine" });
      await end(w, await take(w, first, "machine"));
      await end(w, author);
      const asking = await take(w, part);
      await barred(w, call("run_end", asking, "done"), "fn_run_over", "part.not_asked");
      const id = await ask(w, asking, kind, offered(kind));
      await sentBack(w, asking);
      await respond(w, kind, id, 2, false);
      await resumed(w, job);
      const run = await take(w, part);
      const design = await open(w, job, { run, before: [part], lane: "machine" });
      await end(w, await take(w, design, "machine"));
      await state(w, design, "done");
      await sentBack(w, run);
      const next = await take(w, part);
      await barred(w, call("run_end", next, "done"), "fn_run_over", "part.not_asked");
      await ask(w, next, kind, offered(kind));
      await sentBack(w, next);
    });

    check(test, "A12 Failed cannot swallow a gate's question / " + kind, async w => {
      const job = await pair(w);
      const g = await gate(w, job, kind);
      const child = await open(w, job, { needs: [g.part] });
      const fail = async () => {
        await barred(w, call("run_end", g.run, "failed"), "part_transition", "part.gate_cannot_fail");
        expect(await one(w.reader, "select ended_at,outcome from os.runs where id=$1", [g.run]))
          .toEqual({ ended_at: null, outcome: null });
        await state(w, g.part, "working");
        await state(w, child, "waiting");
      };
      await fail();
      const id = await ask(w, g.run, kind, offered(kind));
      await fail();
      await sentBack(w, g.run);
      await respond(w, kind, id, 2, true);
      await resumed(w, job);
      const next = await take(w, g.part);
      await instruct(w, next, child, [2]);
      await end(w, next);
      await end(w, await take(w, child));
      await idle(w);
    });
  }
}
