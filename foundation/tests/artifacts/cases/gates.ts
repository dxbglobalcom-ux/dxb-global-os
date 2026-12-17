import { expect } from "vitest";
import { born, first, mail, opening as birth, own, put, type Scene, type Step } from "../../birth/fixtures/scene.ts";
import { clear } from "../../birth/fixtures/screened.ts";
import { plant } from "../../birth/fixtures/work.ts";
import { write } from "../../desk/fixtures/desk.ts";
import { resumed, status } from "../../halal/fixtures/answers.ts";
import { call, move, one, sweep, take, tick } from "../../runs/fixtures/stage.ts";
import { barred, fault, held, idle, instruct, kinds, lanes, met, pair, pear, respond, sentBack } from "../fixtures/decision.ts";
import { ask, check, deny, end, gate, make, open, opening, rules, type Kind } from "../fixtures/world.ts";

async function dependents(w: Scene, job: string, part: string) {
  const ids = [];
  for (const lane of lanes) ids.push(await open(w, job, { needs: [part], lane }));
  return ids;
}

async function waiting(w: Scene, ids: string[]) {
  expect((await w.reader.query("select status from os.parts where id=any($1::uuid[])", [ids])).rows)
    .toEqual(ids.map(() => ({ status: "waiting" })));
  await idle(w);
}

function repeat(test: Step, kind: Kind) {
  check(test, "A1 No dependent on any lane before the answer or after a negative / " + kind, async w => {
    const job = await pair(w);
    const g = await gate(w, job, kind);
    const behind = await dependents(w, job, g.part);
    const id = await ask(w, g.run, kind, kind === "choice" ? [2, 1] : [2]);
    await met(w, g.part, null);
    await sentBack(w, g.run);
    await held(w, job, kind);
    await waiting(w, behind);
    await respond(w, kind, id, 2, false);
    await status(w, job, "waiting", kind);
    await resumed(w, job);
    await met(w, g.part, null);
    const run = await take(w, g.part);
    await waiting(w, behind);
    await barred(w, call("run_end", run, "done"), "fn_run_over", "part.not_asked");
    const a = await open(w, job, { run, before: [g.part], lane: "studio" });
    const b = await open(w, job, { run, before: [g.part], lane: "machine" });
    await sentBack(w, run, "waiting");
    const left = await take(w, a, "studio");
    const right = await take(w, b, "machine");
    await waiting(w, behind);
    expect(await make(w, left, "pear", 1, "Round")).toBe(3);
    await end(w, left);
    await waiting(w, behind);
    expect(await make(w, right, "leaf", 1, "Long", pear)).toBe(4);
    await end(w, right);
    const again = await take(w, g.part);
    const second = await ask(w, again, kind, kind === "choice" ? [4, 3] : [3]);
    expect(second).not.toBe(id);
    await sentBack(w, again);
    await deny(w, call("job_transition", job, "working", w.service, null, null), "job." + kind + "_open", w.owner);
    await held(w, job, kind);
    await met(w, g.part, null);
    await respond(w, kind, second, 3, true);
    await resumed(w, job);
    const hand = await take(w, g.part);
    await met(w, g.part, 3);
    for (const child of behind) {
      await barred(w, call("run_end", hand, "done"), "part_transition", "part.answer_not_handed_on");
      await instruct(w, hand, child, [3]);
    }
    await end(w, hand);
    for (const [i, lane] of lanes.entries()) await end(w, await take(w, behind[i], lane));
    await idle(w);
    const read = await w.owner.query("select number,chosen,approved from os.fn_artifacts($1)", [job]);
    expect(read.rows).toEqual([
      { number: 1, chosen: false, approved: false }, { number: 2, chosen: false, approved: false },
      { number: 3, chosen: kind === "choice", approved: kind === "approval" },
      { number: 4, chosen: false, approved: false },
    ]);
  });
}

function recovery(test: Step, kind: Kind) {
  for (const when of ["before", "after"]) {
    check(test, "A2 Lost " + when + " the answer, one question survives / " + kind, async w => {
      const job = await pair(w);
      const g = await gate(w, job, kind);
      const child = await open(w, job, { needs: [g.part] });
      const id = await ask(w, g.run, kind, kind === "choice" ? [2, 1] : [1]);
      if (when === "after") await respond(w, kind, id, 1, true);
      for (let i = 0; i < 4; i++) {
        await tick(w);
        expect(await sweep(w)).toEqual(i === 3 ? { answer: "ended", run: g.run, became: "ready" }
          : { answer: "none", run: null, became: null });
      }
      expect(await one(w.reader, "select outcome from os.runs where id=$1", [g.run])).toEqual({ outcome: "lost" });
      if (when === "before") {
        await held(w, job, kind);
        await respond(w, kind, id, 1, true);
      }
      await resumed(w, job);
      const next = await take(w, g.part);
      const answer = (await w.engine.query(...call("desk_read", next, 20000))).rows.filter(x => x.section === "answer");
      expect(answer).toHaveLength(1);
      expect(JSON.parse(answer[0].body).answers).toEqual([expect.objectContaining(kind === "choice"
        ? { of: kind, offered: [2, 1], picked: 1 } : { of: kind, approved: true, artifact: 1 })]);
      await met(w, g.part, 1);
      await instruct(w, next, child, [1]);
      await end(w, next);
      await end(w, await take(w, child));
      expect((await w.reader.query("select id from os.asks where job_id=$1", [job])).rows).toEqual([{ id }]);
      await idle(w);
    });
  }
}

function separate(test: Step, kind: Kind) {
  check(test, "A3 Two gates of one kind have independent answers / " + kind, async w => {
    const job = await pair(w);
    const a = await gate(w, job, kind);
    const b = await open(w, job, { needs: [a.part], origin: "class", rule: rules[kind], seat_role: w.seat });
    const first = await ask(w, a.run, kind, kind === "choice" ? [1, 2] : [1]);
    await respond(w, kind, first, 1, true);
    await resumed(w, job);
    await instruct(w, a.run, b, [1]);
    await end(w, a.run);
    const run = await take(w, b);
    await met(w, a.part, 1);
    await met(w, b, null);
    await barred(w, call("run_end", run, "done"), "fn_run_over", "part.not_asked");
    const second = await ask(w, run, kind, kind === "choice" ? [1, 2] : [2]);
    await held(w, job, kind);
    await met(w, b, null);
    await respond(w, kind, second, 2, true);
    await resumed(w, job);
    await met(w, b, 2);
    await met(w, a.part, 1);
    await end(w, run);
    await move(w, "job", job, "delivered");
  });
}

export function gates(test: Step) {
  for (const kind of kinds) {
    fromType(test, kind);
    repeat(test, kind);
    recovery(test, kind);
    separate(test, kind);
    check(test, "A8 A fault after each write sending the gate back to ready or waiting / " + kind, async w => {
      const job = await pair(w);
      const g = await gate(w, job, kind);
      const id = await ask(w, g.run, kind, kind === "choice" ? [2, 1] : [2]);
      const retry = async (run: string, state: "ready" | "waiting") => {
        const finish = call("run_end", run, "done");
        await fault(w, "runs", "new.outcome='done'", finish);
        await fault(w, "events", "new.type='part." + state + "'", finish);
        await fault(w, "parts", "new.status='" + state + "'", finish);
        await sentBack(w, run, state);
      };
      await retry(g.run, "ready");
      await held(w, job, kind);
      await respond(w, kind, id, 2, false);
      await resumed(w, job);
      const run = await take(w, g.part);
      await open(w, job, { run, before: [g.part] });
      await retry(run, "waiting");
    });

    check(test, "A4 Only the owner seat and work kind, no silent end / " + kind, async w => {
      const job = await pair(w);
      const base = { origin: "class", rule: rules[kind], seat_role: w.seat };
      for (const change of [{ kind: "check" }, { kind: "plan" }, { kind: "walk" },
        { lane: "studio" }, { lane: "machine" }, { seat_role: w.otherSeat }]) {
        await deny(w, opening(w, job, { ...base, ...change }), "22023", w.owner);
      }
      const g = await gate(w, job, kind);
      expect(await one(w.reader, "select agent_id,mandatory,seat_role_id from os.parts where id=$1", [g.part]))
        .toEqual({ agent_id: w.agent, mandatory: true, seat_role_id: w.seat });
      await deny(w, call("job_transition", job, "delivered", w.worker, null, null), "job.mandatory_part_not_done", w.owner);
      await barred(w, call("run_end", g.run, "done"), "fn_run_over", "part.not_asked");
      // Exercise the law when the run has closed and the part is still working.
      await plantTransition(w, g.run);
      const part = await open(w, job);
      const run = await take(w, part);
      for (const change of [{ run, before: [g.part] }, { run, before: [part] }, { run: null, before: [g.part] }]) {
        await deny(w, opening(w, job, change), "part.not_waiting", w.owner);
      }
    });
  }

  check(test, "A5 An internal job cannot be born with a client gate", async w => {
    await first(w, { origin: "class", rule: rules.approval, seat_role_id: w.seat, place: 3 });
    await barred(w, birth(own(w)), "fn_part_open", "part.no_client", w.owner);
  });

  for (const selected of [[2], [1, 2]]) {
    check(test, "A6 Only the current merge instructions count / " + selected.join(","), async w => {
      const job = await pair(w);
      const g = await gate(w, job, "choice");
      const merge = await open(w, job, { needs: [g.part] });
      const id = await ask(w, g.run, "choice", [2, 1]);
      await respond(w, "choice", id, 2, true);
      await resumed(w, job);
      const finish = call("run_end", g.run, "done");
      const refuse = () => barred(w, finish, "part_transition", "part.answer_not_handed_on");
      await refuse();
      const plain = await write(w, g.run, { kind: "spec", part: merge, body: "Join" });
      await refuse();
      const old = await instruct(w, g.run, merge, [2], plain);
      const wrong = await instruct(w, g.run, merge, [1], old);
      await refuse();
      await instruct(w, g.run, merge, selected, wrong);
      for (const [table, condition] of [["runs", "new.outcome='done'"], ["parts", "new.status='done'"],
        ["events", "new.type='part.ready'"], ["parts", "new.status='ready'"]]) await fault(w, table, condition, finish);
      await end(w, g.run);
      await end(w, await take(w, merge));
      await idle(w);
    });
  }
}

// Probe the law at the actual transition inside run_end. A wrong law that lets
// done through must get a different error, even if the outer move then fails.
async function plantTransition(w: Scene, run: string) {
  await plant(w, "after update", "runs", `
    if new.ended_at is not null then
      perform os.part_transition(new.part_id,'done',new.opened_by,new.id);
      raise exception 'gate admitted';
    end if;`, async () => {
    await barred(w, call("run_end", run, "broken"), "part_transition", "part.gate_open");
  });
}

function fromType(test: Step, kind: Kind) {
  check(test, "A7 A gate born with its type, a new question replaces its earlier yes / " + kind, async w => {
    await first(w, { origin: "class", rule: rules[kind], seat_role_id: w.seat, place: 3 });
    await put(w, "job_type_part_needs", { job_type_id: w.type, place: 3, needs_place: 2 });
    const job = await born(w, mail(w));
    await clear(w, job);
    const { id: maker } = await one(w.reader, "select id from os.parts where job_id=$1 and origin='own'", [job]);
    const { id: part } = await one(w.reader, "select id from os.parts where job_id=$1 and rule=$2", [job, rules[kind]]);
    const run = await take(w, maker);
    await idle(w);
    await make(w, run);
    await make(w, run, "pear", 0, "Pear", pear);
    await end(w, run);
    const firstRun = await take(w, part);
    const ids = kind === "choice" ? [1, 2] : [1];
    const id = await ask(w, firstRun, kind, ids);
    await respond(w, kind, id, 1, true);
    await resumed(w, job);
    await met(w, part, 1);
    await end(w, firstRun);
    await move(w, "part", part, "waiting");
    await move(w, "part", part, "ready");
    const second = await take(w, part);
    const newId = await ask(w, second, kind, ids);
    await met(w, part, null);
    await held(w, job, kind);
    await respond(w, kind, newId, 1, false);
    await resumed(w, job);
    await met(w, part, null);
    await sentBack(w, second);
    expect((await w.owner.query("select number from os.fn_artifacts($1) where chosen or approved", [job])).rows)
      .toEqual([]);
    await take(w, part);
    await idle(w);
  });
}
