import { expect } from "vitest";
import { born, check, first, mail, own, put, type Scene, type Step } from "../../birth/fixtures/scene.ts";
import { called, open, opened } from "../../birth/fixtures/part-opening.ts";
import { call, claim, move, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { refusal, rejected, transaction } from "../../memory/fixtures/doors.ts";
import { ready, screen } from "../fixtures/first.ts";
import { clearRun, deny } from "../fixtures/answers.ts";
import { stopped } from "../fixtures/brief.ts";
import { still } from "../fixtures/watch.ts";
import { writeRuling } from "../fixtures/rulings.ts";

async function onlyScreen(w: Scene, job: string) {
  const part = await one(w.reader, `select id,kind,origin,lane,status,seat_role_id from os.parts
    where job_id=$1 and rule='halal.screen'`, [job]);
  expect(part).toEqual({ id: expect.any(String), kind: "check", origin: "class",
    lane: "seat", status: "ready", seat_role_id: w.otherSeat });
  return part.id as string;
}

async function barredEnd(w: Scene, run: string, outcome: "done" | "failed", rule: string) {
  // The law's refusal propagates through the unchanged run_end and fn_run_over.
  refusal("part_transition", rule, await still(w, () => rejected(w.engine, call("run_end", run, outcome))));
}

async function idle(w: Scene) {
  await still(w, async () => {
    for (const lane of ["machine", "studio", "seat"]) {
      expect(await claim(w, w.engine, lane)).toEqual({ answer: "nothing", job: null, part: null, run: null, agent: null });
    }
  });
}

async function behind(w: Scene, job: string, screenId: string, total: number, status: string) {
  const { rows } = await w.reader.query(`select p.status,d.needs_id from os.parts p
    left join os.part_dependencies d on p.id=d.part_id and p.job_id=d.job_id
    where p.job_id=$1 and p.id<>$2`, [job, screenId]);
  expect(rows).toEqual(Array(total).fill({ status, needs_id: screenId }));
}

// The owner models the single intermediate state inside fn_run_over:
// the current run is closed but the part has not yet been moved. No
// invented run, no committed state that a worker could never reach.
async function namedRun(w: Scene, part: string, current: string, named: string | null) {
  await transaction(w.owner, async () => {
    await one(w.owner, `update os.runs set ended_at=clock_timestamp(),outcome='done'
      where id=$1 and ended_at is null returning id`, [current]);
    await deny(w, call("part_transition", part, "done", w.worker, named), "part.not_screened", w.owner);
  });
}

export function parts(test: Step) {
  for (const variation of ["absent", "second", "twice", "owner", "studio", "machine", "plan", "work", "walk", "origin"]) {
    check(test, "P1 Invalid first screen / " + variation, async w => {
      await writeRuling(w.owner, "vabro");
      const row = { ...screen, seat_role_id: w.otherSeat };
      const q = mail(w);
      if (variation === "absent") {
        await stopped(w, q, "birth.no_screening");
        return;
      }
      if (variation === "second") {
        await first(w, { ...row, place: 2 });
      } else {
        await one(w.owner, "update os.job_type_parts set place=10 where job_type_id=$1 returning place", [w.type]);
        if (variation === "origin") {
          // 0020 requires class with any rule and a seat with class.
          // Keep the seat and rule intact. Vary only the origin locally.
          await transaction(w.owner, async () => {
            await w.owner.query(`alter table os.job_type_parts drop constraint job_type_parts_rule_check,
              drop constraint job_type_parts_seat_check`);
            await first(w, { ...row, origin: "own" });
            await stopped(w, q, "birth.no_screening");
          });
          return;
        }
        await first(w, { ...row,
          seat_role_id: variation === "owner" ? w.seat : w.otherSeat,
          lane: ["studio", "machine"].includes(variation) ? variation : "seat",
          kind: ["plan", "work", "walk"].includes(variation) ? variation : "check" });
        if (variation === "twice") await first(w, { ...row, place: 20 });
      }
      await stopped(w, q, "birth.no_screening");
    });
  }

  check(test, "P2 Implicit, explicit and late needs survive taking back the screen", async w => {
    await ready(w);
    await first(w, { place: 5, lane: "machine" });
    await put(w, "job_type_part_needs", { job_type_id: w.type, place: 5, needs_place: 1 });
    await first(w, { place: 9, lane: "studio" });
    const job = await born(w, mail(w));
    const part = await onlyScreen(w, job);
    await behind(w, job, part, 3, "waiting");
    await opened(w, job, called(w));
    await opened(w, job, { needs: [part] });
    await behind(w, job, part, 5, "waiting");
    await deny(w, open(w, job, { before: [part] }), "part.not_waiting", w.owner);
    const run = await take(w, part);
    await idle(w);
    await clearRun(w, run);
    await idle(w);
    expect(await scalar(w.engine, "run_end", run, "done")).toBe("done");
    await behind(w, job, part, 5, "ready");
    await opened(w, job, {});
    await opened(w, job, { ...called(w), needs: [part] });
    await behind(w, job, part, 7, "ready");
    await move(w, "part", part, "waiting");
    await behind(w, job, part, 7, "waiting");
    await idle(w);
    await deny(w, open(w, job, { before: [part] }), "part.circle", w.owner);
    await move(w, "part", part, "ready");
    const fresh = await take(w, part);
    await idle(w);
    await clearRun(w, fresh);
    expect(await scalar(w.engine, "run_end", fresh, "done")).toBe("done");
    await behind(w, job, part, 7, "ready");
    for (const lane of ["machine", "studio", "seat"]) {
      expect(await claim(w, w.engine, lane)).toMatchObject({ answer: "taken", job });
    }
  });

  check(test, "P2 A different explicit need keeps both edges at birth and later", async w => {
    await ready(w);
    await first(w, { place: 3, lane: "studio", headline: "Venlu", body: "Dovra" });
    await put(w, "job_type_part_needs", { job_type_id: w.type, place: 3, needs_place: 2 });
    const job = await born(w, mail(w));
    const screenId = await onlyScreen(w, job);
    const { id: work } = await one(w.reader, "select id from os.parts where job_id=$1 and kind='work' and lane='seat'", [job]);
    const { id: studio } = await one(w.reader, "select id from os.parts where job_id=$1 and lane='studio'", [job]);
    const later = await opened(w, job, { needs: [work] });
    for (const id of [studio, later]) {
      const edges = await w.reader.query("select needs_id from os.part_dependencies where job_id=$1 and part_id=$2", [job, id]);
      expect(edges.rows.map(row => row.needs_id).sort()).toEqual([work, screenId].sort());
    }
    const run = await take(w, screenId);
    await idle(w);
    await clearRun(w, run);
    expect(await scalar(w.engine, "run_end", run, "done")).toBe("done");
    const waiting = await w.reader.query("select status from os.parts where id in ($1,$2)", [studio, later]);
    expect(waiting.rows).toEqual([{ status: "waiting" }, { status: "waiting" }]);
  });

  check(test, "P2 A withdrawn fixture ruling is written again on its last version", async w => {
    const { version } = await one(w.owner, "select max(version) as version from os.rulings where key='zunex'");
    const live = await writeRuling(w.owner, "zunex", [], { base: version ?? 0 });
    const withdrawn = await writeRuling(w.owner, "zunex", [], { base: live.version, withdraws: true });
    const restored = await ready(w);
    expect(restored.version).toBe(withdrawn.version + 1);
    expect(await one(w.owner, "select id from os.fn_rulings_in_force() where key='zunex'")).toEqual({ id: restored.id });
    await born(w, own(w));
  });

  check(test, "P3 Bad kind, origin and lane precede a second screen, a valid duplicate cannot stand", async w => {
    await ready(w);
    const job = await born(w, own(w));
    const valid = { ...screen, seat_role: w.otherSeat };
    const again = open(w, job, valid);
    await deny(w, again, "part.screen_stands", w.owner);
    for (const change of [{ kind: "plan" }, { kind: "work" }, { kind: "walk" }, { origin: "own", seat_role: null },
      { lane: "machine" }, { lane: "studio" }]) {
      const bad = open(w, job, { ...valid, ...change });
      await deny(w, bad, "22023", w.owner);
      await transaction(w.owner, async () => { await deny(w, bad, "22023", w.owner); },
        "begin isolation level repeatable read");
    }
    await transaction(w.owner, async () => { await deny(w, again, "law.read_committed", w.owner); },
      "begin isolation level repeatable read");
  });

  check(test, "P4 Silence, another part, stale runs and failed cannot finish a screen", async w => {
    await ready(w);
    const other = await born(w, own(w));
    const foreign = await take(w, await onlyScreen(w, other));
    await clearRun(w, foreign);
    expect(await scalar(w.engine, "run_end", foreign, "done")).toBe("done");
    await move(w, "job", other, "cancelled");
    const job = await born(w, mail(w));
    const part = await onlyScreen(w, job);
    const old = await take(w, part);
    await namedRun(w, part, old, foreign);
    await barredEnd(w, old, "done", "part.not_screened");
    await barredEnd(w, old, "failed", "part.screen_cannot_fail");
    await clearRun(w, old);
    expect(await scalar(w.engine, "run_end", old, "broken")).toBe("ready");
    const fresh = await take(w, part);
    await namedRun(w, part, fresh, old);
    await barredEnd(w, fresh, "done", "part.not_screened");
    await clearRun(w, fresh);
    for (const named of [null, old, foreign]) await namedRun(w, part, fresh, named);
    await barredEnd(w, fresh, "failed", "part.screen_cannot_fail");
    await idle(w);
    expect(await scalar(w.engine, "run_end", fresh, "done")).toBe("done");
    await behind(w, job, part, 1, "ready");
  });

  check(test, "P5 Broken at cap blocks the screen and its dependents with one alert", async w => {
    await ready(w);
    const job = await born(w, own(w));
    const part = await onlyScreen(w, job);
    for (const end of ["ready", "ready", "blocked"]) {
      const run = await take(w, part);
      await idle(w);
      expect(await scalar(w.engine, "run_end", run, "broken")).toBe(end);
    }
    await behind(w, job, part, 1, "blocked");
    expect(await one(w.reader, `select p.status,p.attempts,e.type,e.part_id from os.parts p
      join os.events e on e.job_id=p.job_id join os.alerts a on a.event_id=e.id where p.id=$1`, [part]))
      .toEqual({ status: "blocked", attempts: 3, type: "part.blocked", part_id: part });
    await idle(w);
    await deny(w, open(w, job), "part.dependency_broken", w.owner);
  });
}
