import { expect } from "vitest";
import { deal, type Scene, type Step } from "../../birth/fixtures/scene.ts";
import { screening } from "../../birth/fixtures/screened.ts";
import { give, revoke, version } from "../../birth/fixtures/work.ts";
import { withoutWaiting } from "../../desk/fixtures/barrier.ts";
import { beforeLooks, looks, resumed, status } from "../../halal/fixtures/answers.ts";
import { call, move, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { barred, fault, held, idle, pair, pear, missingNumber, respond, sentBack } from "../fixtures/decision.ts";
import { approval, failAfter, give as approve, message, question as clientQuestion } from "../fixtures/answers.ts";
import { foreign } from "../fixtures/versions.ts";
import { ask, check, deny, end, gate, make, open, rejected, risky, rules, start, still, type Kind } from "../fixtures/world.ts";

const question = (run: string | null, versions: unknown = [2, 1], line: string | null = "Choose", kind: string | null = "choice") =>
  call("artifact_ask", run, kind, line, versions);

function shapes(test: Step) {
  check(test, "Q1 Shape before isolation before text before the run, ten places in caller order", async w => {
    const { job, run } = await start(w);
    for (let n = 1; n <= 11; n++) expect(await make(w, run, "leaf-" + n)).toBe(n);
    await deny(w, question(run), "ask.no_gate");
    await deny(w, question(run, [1, 999]), "ask.no_gate");
    await end(w, run);
    const g = await gate(w, job, "choice");
    for (const q of [question(null), question(w.id()), question(g.run, [1, 2], "Zev", null),
      question(g.run, [1, 2], "Zev", "review"), question(g.run, [1, 2], "Zev", "approval"),
      question(g.run, [], "Zev", "approval"), question(g.run, [null], "Zev", "approval"),
      ...[null, "", " ", " Z", "Z ", "A\nB", "A\u{E0020}B", "Ü".repeat(201)].map(line => question(g.run, [1, 2], line)),
      ...[null, [], [1], [1, null], [2, 2], [[1, 2]], "[0:1]={1,2}",
        [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]].map(ids => question(g.run, ids))]) await deny(w, q, "22023");
    for (const [q, rule] of [[question(g.run), "law.read_committed"],
      [question(g.run, [2, 1], risky), "law.read_committed"], [question(g.run, [1]), "22023"]] as const) {
      await w.engine.query("begin isolation level repeatable read");
      try { await deny(w, q, rule); } finally { await w.engine.query("rollback"); }
    }
    for (const n of [0, -1]) await missingNumber(w, question(g.run, [1, n]), "artifact.no_such");
    await deny(w, question(g.run), "42501", w.owner);
    await deny(w, question(g.run, [1, 2], risky), "ask.looks_secret");
    await deny(w, question(w.id(), [1, 2], risky), "ask.looks_secret");
    await deny(w, question(g.run, [1], "One", "approval"), "22023");
    await deny(w, call("artifact_ask", g.run, "approval", "One", [1], w.id()), "ask.no_gate");
    const ids = [8, 3, 9, 4, 7, 5, 1, 10, 6, 2];
    const id = await ask(w, g.run, "choice", ids, "Ü".repeat(200));
    expect((await w.reader.query("select artifact from os.ask_versions where ask_id=$1 order by place", [id])).rows)
      .toEqual(ids.map(artifact => ({ artifact })));
  });

  check(test, "Q2 Absent before stale, broken and superseded refused, another job cannot lend a number", async w => {
    const job = await pair(w);
    const part = await open(w, job);
    const broken = await take(w, part);
    expect(await make(w, broken, "lost")).toBe(3);
    expect(await scalar(w.engine, "run_end", broken, "broken")).toBe("ready");
    const run = await take(w, part);
    expect(await make(w, run, "leaf", 1, "Round", pear)).toBe(4);
    await end(w, run);
    const other = await start(w, { deal: await deal(w), words: "Violet" });
    for (const name of ["leaf", "pear", "lost", "bud", "bloom"]) await make(w, other.run, name, 0, "Violet", pear);
    await end(w, other.run);
    const g = await gate(w, job, "choice");
    for (const ids of [[1, 2], [2, 3]]) await deny(w, question(g.run, ids), "artifact.not_in_force");
    for (const ids of [[1, 5], [5, 3], [2, 5]]) await deny(w, question(g.run, ids), "artifact.no_such");
    await ask(w, g.run, "choice", [2, 4]);
  });

  check(test, "Q3 The run must be current and its agent active", async w => {
    const job = await pair(w);
    const g = await gate(w, job, "choice");
    await w.owner.query("update os.agents set status='suspended' where id=$1", [w.agent]);
    try { await deny(w, question(g.run), "run.agent_not_active"); }
    finally { await w.owner.query("update os.agents set status='active' where id=$1", [w.agent]); }
    expect(await scalar(w.engine, "run_end", g.run, "broken")).toBe("ready");
    await deny(w, question(g.run), "run.not_current");
    const other = await take(w, g.part);
    await move(w, "job", job, "cancelled");
    await deny(w, question(other), "run.job_ended");
  });
}

async function answerAlert(w: Scene, job: string, kind: Kind, payload: object) {
  expect(await one(w.reader, `select e.payload,a.id as alert from os.events e
    left join os.alerts a on a.event_id=e.id where e.type=$2 and e.job_id=$1`, [job, kind + ".answered"]))
    .toEqual({ payload, alert: expect.any(String) });
}

export function waits(test: Step, kinds: readonly Kind[] = ["choice"]) {
  for (const kind of kinds) {
    check(test, "Q4 One wait, exact replay through both ends, unfinished work may finish / " + kind, async w => {
      const job = await pair(w);
      const g = await gate(w, job, kind);
      const next = await gate(w, job, kind);
      const extra = await take(w, await open(w, job));
      for (const lane of ["machine", "studio", "seat"]) await open(w, job, { lane });
      const ids = kind === "choice" ? [2, 1] : [2];
      const before = await beforeLooks(w);
      const id = await ask(w, g.run, kind, ids);
      await looks(w, job, before, 2);
      expect(await one(w.reader, "select * from os.asks where id=$1", [id])).toEqual({
        id, number: expect.any(String), job_id: job, part_id: g.part, run_id: g.run,
        ...(w.outward ? { sending: null } : {}), kind, about: "Choose", asked_by: w.worker, asked_at: expect.any(Date),
      });
      expect((await w.reader.query("select ask_id,job_id,artifact,place::int from os.ask_versions where ask_id=$1 order by place", [id])).rows)
        .toEqual(ids.map((artifact, i) => ({ ask_id: id, artifact, job_id: job, place: i + 1 })));
      const events = await w.reader.query(`select e.type,e.actor_id,e.run_id,e.payload,a.id as alert
        from os.events e left join os.alerts a on a.event_id=e.id where e.job_id=$1 and e.type=any($2)`,
        [job, [kind + ".asked", "job.waiting"]]);
      expect(events.rows).toHaveLength(2);
      expect(events.rows).toContainEqual({ type: kind + ".asked", actor_id: w.worker, run_id: g.run,
        payload: { ask: id }, alert: kind === "choice" ? expect.any(String) : null });
      expect(events.rows).toContainEqual({ type: "job.waiting", actor_id: w.worker, run_id: g.run,
        payload: { from: "working", on: kind }, alert: null });
      const replay = async () => {
        expect(await still(w, () => ask(w, g.run, kind, ids))).toBe(id);
        await deny(w, question(g.run, ids, "Other", kind), "ask.already_asked");
        await deny(w, question(g.run, ids, risky, kind), "ask.looks_secret");
        const other = kind === "choice" ? call("artifact_ask", g.run, "approval", "Choose", [2], w.id()) : question(g.run);
        await deny(w, other, "ask.already_asked");
        await deny(w, question(g.run, kind === "choice" ? [1, 2] : [1], "Choose", kind), "ask.already_asked");
      };
      await replay();
      await held(w, job, kind);
      await barred(w, question(next.run, ids, "Choose", kind), "job_transition", "job.no_such_move");
      expect(await make(w, extra, "late")).toBe(3);
      await end(w, extra);
      await sentBack(w, g.run);
      await replay();
      await move(w, "job", job, "cancelled");
      await replay();
    });

    check(test, "Q5 The question, answer and restored tool are all necessary / " + kind, async w => {
      await version(w, [w.seat]);
      const job = await pair(w);
      const g = await gate(w, job, kind);
      const waiting = call("job_transition", job, "waiting", w.service, kind, null);
      const working = call("job_transition", job, "working", w.service, null, null);
      await deny(w, waiting, "job.no_ask", w.owner);
      const id = await ask(w, g.run, kind, kind === "choice" ? [2, 1] : [2]);
      await sentBack(w, g.run);
      await deny(w, waiting, "job.no_such_move", w.owner);
      await deny(w, working, "job." + kind + "_open", w.owner);
      await held(w, job, kind);
      await revoke(w);
      try {
        await deny(w, working, "job." + kind + "_open", w.owner);
        const { at } = await one(w.reader, "select clock_timestamp()::text as at");
        const reply = { ...message(w, id), said_at: at };
        const answer = kind === "choice" ? () => respond(w, kind, id, 2, true)
          : async () => { expect(await approve(w, reply)).toEqual(["approved"]); };
        const payload = kind === "choice" ? { ask: id, picked: 2, lacking: 1 } : { ask: id, approved: true, lacking: 1 };
        await answer();
        await answerAlert(w, job, kind, payload);
        await still(w, answer);
        await answerAlert(w, job, kind, payload);
        await deny(w, working, "job.need_unmet", w.owner);
        await held(w, job, kind);
      } finally { await give(w); }
      await resumed(w, job);
      await deny(w, working, "job.no_such_move", w.owner);
      await deny(w, waiting, "job.no_ask", w.owner);
      await end(w, await take(w, g.part));
      await idle(w);
    });

    check(test, "Q6 Neither resume path accepts a wait with no question / " + kind, async w => {
      const job = await pair(w);
      await w.owner.query("begin");
      try {
        const event = await scalar(w.owner, "fn_event", "job.waiting", w.service, null, null, job, null, null,
          { from: "working", on: kind }, false);
        await w.owner.query("update os.jobs set status='waiting',waits_on=$2,status_event_id=$3 where id=$1", [job, kind, event]);
        await w.owner.query("commit");
      } finally { await w.owner.query("rollback"); }
      await deny(w, call("job_transition", job, "working", w.service, null, null), "job." + kind + "_open", w.owner);
      await held(w, job, kind);
    });

    check(test, "Q7 A fault after each question write leaves the job at work / " + kind, async w => {
      const job = await pair(w);
      const g = await gate(w, job, kind);
      const ids = kind === "choice" ? [2, 1] : [2];
      const steps = [["asks", "true"], ["ask_versions", "new.place=1"], ["events", "new.type='" + kind + ".asked'"],
        ["events", "new.type='job.waiting'"], ["jobs", "new.status='waiting'"]];
      if (kind === "choice") steps.push(["ask_versions", "new.place=2"], ["alerts", "true"]);
      for (const [table, condition] of steps) await fault(w, table, condition, question(g.run, ids, "Choose", kind));
      await status(w, job, "working");
      await ask(w, g.run, kind, ids);
    });
  }
}

export function questions(test: Step) {
  shapes(test);
  waits(test);
  check(test, "Q9 A taken-back screen waits for the choice before asking again", async w => {
    const job = await pair(w);
    const g = await gate(w, job, "choice");
    const id = await ask(w, g.run, "choice", [2, 1]);
    await sentBack(w, g.run);
    const { part_id } = await one(w.reader, "select part_id from os.artifacts where job_id=$1 and number=1", [job]);
    await move(w, "part", part_id, "waiting");
    const part = await screening(w, job);
    await move(w, "part", part, "waiting");
    await move(w, "part", part, "ready");
    await held(w, job, "choice");
    await respond(w, "choice", id, 2, true);
    await resumed(w, job);
    const run = await take(w, part);
    const { ruling_at } = await one(w.engine, ...call("rulings_read", run));
    expect(await scalar(w.engine, "screen_report", run, "doubt", ruling_at, null, "More", null)).toBe("asked");
    await status(w, job, "waiting", "ruling");
    await idle(w);
  });
}

export function foreignQuestion(test: Step) {
  check(test, "Q8 Another service is refused before waiting on the job", async w => {
    const job = await pair(w);
    const part = await open(w, job, { origin: "class", rule: rules.choice, seat_role: w.seat });
    await foreign(w, part, run => withoutWaiting(w, job, async () => {
      await deny(w, question(run), "run.not_yours");
    }));
  });
}

export function missingToolAt22(test: Step) {
  check(test, "Q5b A missing tool alerts on a client no, including rollback and retry", async w => {
    await version(w, [w.seat]);
    const seat = await clientQuestion(w, "approval");
    const q = { ...message(w, seat.id), approved: false, words: "Revise" };
    await revoke(w);
    try {
      await failAfter(w, "alerts", () => rejected(w.owner, approval(q)));
      expect(await approve(w, q)).toEqual(["refused"]);
      expect(await still(w, () => approve(w, q))).toEqual(["refused"]);
      await answerAlert(w, seat.job, "approval", { ask: seat.id, approved: false, lacking: 1 });
      await held(w, seat.job, "approval");
    } finally { await give(w); }
    await resumed(w, seat.job);
    await sentBack(w, seat.run);
  });
}
