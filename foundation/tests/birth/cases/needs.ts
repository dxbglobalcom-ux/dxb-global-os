import { offer } from "../fixtures/offer.ts";
import { decide } from "../../halal/fixtures/answers.ts";
import { check, clear, copyPlaces, doubt, scene } from "../fixtures/screened.ts";
import { expect } from "vitest";
import { call, claim, move, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { rejected, transaction } from "../../memory/fixtures/doors.ts";
import { endings, meet, withoutWaiting } from "../../desk/fixtures/barrier.ts";
import {
  bookRow, born, deny, first, mail, own, put, snapshot, typeRow, unchanged,
  type Scene, type Step,
} from "../fixtures/scene.ts";
import { give, need, onlyPart, revoke, version } from "../fixtures/work.ts";

export const sweep = async (w: Scene, answer: string, job: string | null = null) =>
  expect(await one(w.engine, ...call("needs_sweep"))).toEqual({ answer, job });
export const idle = (w: Scene, answer = "nothing") => unchanged(w, () => sweep(w, answer));
export const skipped = (w: Scene) => unchanged(w, async () => {
  expect(await claim(w)).toEqual({ answer: "nothing", job: null, run: null, part: null, agent: null });
});

export async function jobState(w: Scene, id: string, book: string | null, status: string) {
  expect(await one(w.reader, "select book_id,status,waits_on from os.jobs where id=$1", [id]))
    .toEqual({ book_id: book, status, waits_on: status === "waiting" ? "need" : null });
}

export async function waiting(w: Scene, id: string, seat: string | null, from = "routed", lacking = 1, alerts = 1) {
  expect(await one(w.reader, `select e.payload,e.actor_id,e.type,
    (select count(*)::int from os.alerts a join os.events h on h.id=a.event_id where h.job_id=j.id) alerts
    from os.jobs j join os.events e on e.id=j.status_event_id and j.id=e.job_id
    join os.alerts a on a.event_id=e.id where j.id=$1 and j.status='waiting' and j.waits_on='need'`, [id]))
    .toEqual({ type: "job.waiting", actor_id: w.service, alerts,
      payload: { from, on: "need", seat_role: seat, tool: seat === null ? null : w.tool, lacking } });
}

async function unmet(w: Scene, book: string, seats: string[]) {
  const expected = seats.map(seat_role => ({ book, seat_role, tool: w.tool }));
  for (const arg of [book, null]) {
    const rows = await w.owner.query(...call("fn_needs_unmet", arg));
    expect(rows.fields.map(f => f.name)).toEqual(["book", "seat_role", "tool"]);
    const selected = arg ? rows.rows : rows.rows.filter(r => r.book === book);
    expect(selected).toHaveLength(seats.length);
    expect(selected).toEqual(expect.arrayContaining(expected));
  }
}

async function unbooked(w: Scene) {
  const id = w.id();
  await typeRow(w, id);
  await copyPlaces(w, id);
  const job = await born(w, { ...own(w), job_type: id });
  await jobState(w, job, null, "routed");
  return job;
}

async function takeUnbooked(w: Scene, job: string) {
  await clear(w, job);
  await take(w, await onlyPart(w, job));
}

export function needs(test: Step) {
  // Before the service's first life or any of its events, so the one
  // principal can be removed without disabling a foreign key.
  test("N1 Sweep needs a principal but no engine life", 30_000, () => scene(async w => {
    const removed = await one(w.owner, "delete from os.principals where id=$1 returning *", [w.service]);
    try {
      await transaction(w.engine, async () => { await deny(w, call("needs_sweep"), "law.read_committed", w.engine); },
        "begin isolation level repeatable read");
      await deny(w, call("needs_sweep"), "42501", w.engine);
    } finally { await put(w, "principals", removed); }
    await version(w, [w.seat]);
    const job = await born(w, own(w));
    await revoke(w);
    await sweep(w, "waits", job);
    await waiting(w, job, w.seat);
    await transaction(w.engine, async () => { await deny(w, call("needs_sweep"), "law.read_committed", w.engine); },
      "begin isolation level repeatable read");
  }, false));

  check(test, "N2 The named role lacks one of two", async w => {
    const book = await version(w, [w.seat, w.otherSeat]);
    await unmet(w, book, [w.otherSeat]);
    const id = await born(w, mail(w));
    await jobState(w, id, book, "waiting");
    await waiting(w, id, w.otherSeat);
    expect(await one(w.reader, "select deal_id from os.job_births where job_id=$1", [id])).toEqual({ deal_id: w.deal });
    expect(await one(w.reader, "select body from os.desk_entries where job_id=$1 and number=1", [id]))
      .toEqual({ body: "Please begin" });
    await skipped(w);
    await idle(w);
    await takeUnbooked(w, await unbooked(w));
    await give(w, w.otherSeat);
    await unmet(w, book, []);
    await sweep(w, "resumed", id);
    await jobState(w, id, book, "working");
    await clear(w, id);
    await take(w, await onlyPart(w, id));
  });

  check(test, "N3 Checker equipped, master missing", async w => {
    await revoke(w);
    await give(w, w.otherSeat);
    const checker = await version(w, [w.otherSeat]);
    await unmet(w, checker, []);
    const job = await born(w, own(w));
    await jobState(w, job, checker, "routed");
    const master = await version(w, [w.seat, w.otherSeat], 3);
    await unmet(w, master, [w.seat]);
    const waitingJob = await born(w, mail(w));
    await waiting(w, waitingJob, w.seat);
    await clear(w, job);
    await take(w, await onlyPart(w, job));
    await skipped(w);
  });

  check(test, "N4 Nobody equipped, first by id and total", async w => {
    await revoke(w);
    const a = w.seat, b = w.otherSeat;
    expect(a < b).toBe(true);
    const book = await version(w, [b, a]);
    await unmet(w, book, [a, b]);
    await waiting(w, await born(w, mail(w)), a, "routed", 2);
    await give(w, b);
    await unmet(w, book, [a]);
    await idle(w);
  });

  async function twoTools(w: Scene, secondSeat: string) {
    const low = "1" + w.id().slice(1), high = w.tool;
    expect(low < high).toBe(true);
    await put(w, "tools", { id: low, slug: "second_" + w.slug.replaceAll("-", "_"), reach: "door" });
    await revoke(w);
    const book = w.id();
    await w.owner.query("begin");
    try {
      await bookRow(w, book, 2);
      const lower = need(w, book, secondSeat, low);
      const higher = need(w, book, w.seat, high);
      // Insert the expected winner last in both orderings.
      for (const q of secondSeat === w.seat ? [higher, lower] : [lower, higher]) await w.owner.query(...q);
      await w.owner.query("commit");
    } finally { await w.owner.query("rollback"); }
    return low;
  }

  check(test, "N4b The lower tool id breaks a seat tie", async w => {
    const low = await twoTools(w, w.seat);
    const job = await born(w, mail(w));
    await waiting({ ...w, tool: low }, job, w.seat, "routed", 2);
  });

  check(test, "N4c The lower seat id wins even with the higher tool id", async w => {
    expect(w.seat < w.otherSeat).toBe(true);
    await twoTools(w, w.otherSeat);
    await waiting(w, await born(w, mail(w)), w.seat, "routed", 2);
  });

  toolWaits(test);

  for (const point of ["routed", "resumed", "between parts", "open run"]) {
    check(test, "N6 Tool withdrawn / " + point, async w => {
      await version(w, [w.seat]);
      const resumed = point === "resumed";
      if (resumed) await revoke(w);
      if (point === "between parts" || point === "open run") {
        await first(w, { place: 3, headline: "Next" });
        await put(w, "job_type_part_needs", { job_type_id: w.type, place: 3, needs_place: 2 });
      }
      const job = await born(w, mail(w));
      if (resumed) {
        await waiting(w, job, w.seat);
        await give(w);
        await sweep(w, "resumed", job);
      }
      const working = point === "between parts" || point === "open run";
      if (working) await clear(w, job);
      const part = (await one(w.reader, "select id from os.parts where job_id=$1 and status='ready'", [job])).id;
      const run = working ? await take(w, part) : null;
      if (point === "between parts") expect(await scalar(w.engine, "run_end", run, "done")).toBe("done");
      await revoke(w);
      if (point === "open run") {
        await idle(w);
        expect(await scalar(w.engine, "run_end", run, "done")).toBe("done");
      }
      await skipped(w);
      await takeUnbooked(w, await unbooked(w));
      await sweep(w, "waits", job);
      await waiting(w, job, w.seat, point === "routed" ? "routed" : "working", 1, resumed ? 2 : 1);
      await idle(w);
    });
  }

  check(test, "N7 One move, skip the held job and say again", async w => {
    const book = await version(w, [w.seat]);
    const a = await born(w, own(w)), b = await born(w, own(w));
    await revoke(w);
    await withoutWaiting(w, a, async () => {
      await sweep(w, "waits", b);
      await jobState(w, a, book, "routed");
      await waiting(w, b, w.seat);
      await idle(w, "again");
    });
    await sweep(w, "waits", a);
    await waiting(w, a, w.seat);
    await give(w);
    const first = await one(w.engine, ...call("needs_sweep"));
    expect([a, b]).toContain(first.job);
    expect(first.answer).toBe("resumed");
    await jobState(w, first.job, book, "working");
    const second = first.job === a ? b : a;
    await jobState(w, second, book, "waiting");
    await withoutWaiting(w, second, () => idle(w, "again"));
    await sweep(w, "resumed", second);
    await idle(w);
    await revoke(w);
    const moved = await one(w.engine, ...call("needs_sweep"));
    expect(moved.answer).toBe("waits");
    expect([a, b]).toContain(moved.job);
    await waiting(w, moved.job, w.seat, "working", 1, 2);
    await jobState(w, moved.job === a ? b : a, book, "working");
  });

  for (const end of endings) {
    check(test, "N8 A claim rereads after the job lock / " + end, async w => {
      await version(w, [w.seat]);
      const id = await born(w, own(w));
      await clear(w, id);
      await w.owner.query("begin");
      await one(w.owner, "select id from os.jobs where id=$1 for no key update", [id]);
      // Invisible to the claimant until commit. Release as soon as the wait is observed.
      await revoke(w);
      const prior = await snapshot(w);
      const result = await meet(w, w.owner, w.engine, end, () => claim(w));
      if (end === "commit") {
        expect(result).toEqual({ answer: "again", job: null, run: null, part: null, agent: null });
        await onlyGrantChanged(w, prior);
      } else expect(result).toMatchObject({ answer: "taken", job: id });
    });

    check(test, "N9 Tool lost at the claim's insert / " + end, async w => {
      await version(w, [w.seat]);
      const id = await born(w, own(w));
      const next = await unbooked(w);
      // A SHARE table lock lets both candidate reads through, then
      // conflicts with the RowExclusiveLock of the real run insert.
      await w.owner.query("begin");
      await w.owner.query("lock table os.runs in share mode");
      // Invisible to the claimant until commit. Release as soon as the wait is observed.
      await revoke(w);
      const prior = await snapshot(w);
      const q = call("run_claim", "seat", w.life);
      const result = await meet(w, w.owner, w.engine, end,
        () => end === "commit" ? rejected(w.engine, q) : one(w.engine, ...q));
      if (end === "commit") {
        expect(result).toMatchObject({ code: "OS001",
          message: expect.stringMatching(/^os\.(?:job_transition|run_claim): job\.need_unmet: \S/) });
        await onlyGrantChanged(w, prior);
        await takeUnbooked(w, next);
      } else expect(result).toMatchObject({ answer: "taken", job: id });
    });

    check(test, "N10 Sweep rechecks the locked candidate / " + end, async w => {
      const book = await version(w, [w.seat]);
      const job = await born(w, own(w));
      await revoke(w);
      await w.owner.query("begin");
      await w.owner.query("lock table os.jobs in exclusive mode");
      const reply = await meet(w, w.owner, w.engine, end, () => one(w.engine, ...call("needs_sweep")),
        () => give(w));
      if (end === "commit") {
        expect(["nothing", "again"]).toContain(reply.answer);
        await jobState(w, job, book, "routed");
        await idle(w);
      } else {
        expect(reply).toEqual({ answer: "waits", job });
        await waiting(w, job, w.seat);
      }
    });
  }
}

export async function onlyGrantChanged(w: Scene, prior: Awaited<ReturnType<typeof snapshot>>) {
  const after = await snapshot(w);
  expect(after.seat_role_tools).not.toEqual(prior.seat_role_tools);
  expect(after).toEqual({ ...prior, seat_role_tools: after.seat_role_tools });
}

export function toolWaits(test: Step, beforeRelease = false) {
  async function deniedMoves(w: Scene, allow: boolean) {
    const book = await version(w, [w.seat]);
    const held = [];
    const unanswered = new Map<string, string>();
    // The screening worker must get the first claim. Keep a real question
    // pending for N5b, and let N5 reach the tool check after his answer.
    const waits = beforeRelease ? ["ruling", "approval", "choice", "release"] as const : ["ruling", "choice"] as const;
    for (const wait of waits) {
      const gate = wait === "choice" || wait === "approval" ? await offer(w, wait) : null;
      const job = gate?.job ?? await born(w, own(w));
      if (gate) {
        expect(await scalar(w.engine, "run_end", gate.run, "done")).toBe("ready");
        const rule = "job." + wait + "_open";
        await deny(w, call("job_transition", job, "working", w.service, null, null), rule);
        if (allow) await gate.answer();
        else unanswered.set(job, rule);
      } else if (wait === "ruling") {
        await deny(w, call("job_transition", job, "waiting", w.service, wait, null), "job.no_question");
        const question = await doubt(w, job);
        await deny(w, call("job_transition", job, "working", w.service, null, null), "job.ruling_open");
        if (allow) expect(await decide(question)).toEqual({ status: 200, body: "allowed" });
        else unanswered.set(job, "job.ruling_open");
      } else await scalar(w.owner, "job_transition", job, "waiting", w.service, wait, null);
      const event = await one(w.reader, `select j.status,j.waits_on,j.status_event_id,a.event_id
        from os.jobs j left join os.alerts a on a.event_id=j.status_event_id where j.id=$1`, [job]);
      expect(event).toEqual({ status: "waiting", waits_on: wait, status_event_id: expect.any(String), event_id: null });
      held.push({ job, wait, event: event.status_event_id });
    }
    const routed = await born(w, own(w));
    await jobState(w, routed, book, "routed");
    const needJob = await born(w, own(w));
    await revoke(w);
    await scalar(w.owner, "job_transition", needJob, "waiting", w.service, "need", null);
    await jobState(w, needJob, book, "waiting");
    for (const job of [routed, ...held.map(h => h.job), needJob]) {
      const rule = unanswered.get(job) ?? "job.need_unmet";
      await deny(w, call("job_transition", job, "working", w.service, null, null), rule);
    }
    await move(w, "job", routed, "cancelled");
    await deny(w, call("job_transition", routed, "working", w.service, null, null), "job.no_such_move");
    await idle(w);
    return { book, held, needJob };
  }

  check(test, beforeRelease ? "N5 Working from routed and every wait" : "N5 Routed, ruling, choice and need waits", async w => {
    await deniedMoves(w, true);
  });

  check(test, "N5b Restoring a tool resumes need and leaves an unanswered ruling and the other waits alone", async w => {
    const { book, held, needJob } = await deniedMoves(w, false);
    await give(w);
    await sweep(w, "resumed", needJob);
    await jobState(w, needJob, book, "working");
    await idle(w);
    for (const { job, wait, event } of held) {
      expect(await one(w.reader, "select status,waits_on,status_event_id from os.jobs where id=$1", [job]))
        .toEqual({ status: "waiting", waits_on: wait, status_event_id: event });
    }
  });
}
