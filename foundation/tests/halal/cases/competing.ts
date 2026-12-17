import { expect } from "vitest";
import { deal, type Scene, type Step } from "../../birth/fixtures/scene.ts";
import { give, revoke, version } from "../../birth/fixtures/work.ts";
import { endings, meet, withoutWaiting } from "../../desk/fixtures/barrier.ts";
import { refusal, rejected, transaction } from "../../memory/fixtures/doors.ts";
import { call, engine, one, scalar, take } from "../../runs/fixtures/stage.ts";
import {
  ask, beforeLooks, clear, decide, denied, looks, nothing, readRules, report, resumed, seated,
  speak, status, worker, type Seat,
} from "../fixtures/answers.ts";
import { record } from "../fixtures/record.ts";
import { blocked, gate, rolledBack } from "../fixtures/gate.ts";
import { writeRuling } from "../fixtures/rulings.ts";
import { still, watch } from "../fixtures/watch.ts";

// A committed broken run sends its own look and wake. Account for those,
// check the losing transaction aborted and compare all other tables too.
async function afterEnd(w: Scene, s: Seat, holder: Parameters<typeof meet>[1], door: string, q: ReturnType<typeof call>) {
  const prior = await watch(w);
  const ids = await beforeLooks(w);
  const { events } = await one(w.reader, "select array(select id from os.events) events");
  const { pid } = await one(holder, "select pg_backend_pid() pid");
  await transaction(w.engine, async () => {
    const { xid } = await one(w.engine, "select pg_current_xact_id()::text xid");
    const fields = await meet(w, holder, w.engine, "commit", () => rejected(w.engine, q));
    refusal(door, "run.not_current", fields);
    expect(await one(w.reader, "select pg_xact_status($1::xid8) state", [xid])).toEqual({ state: "aborted" });
    const after = await watch(w);
    for (const [table, value] of Object.entries(prior)) {
      if (!["runs", "parts", "events", "messages", "wakes"].includes(table)) expect(after[table], table).toEqual(value);
    }
    expect(after.wakes.slice(prior.wakes.length)).toEqual([{ pid, payload: "" }]);
    expect(await one(w.reader, "select type,job_id,part_id,run_id from os.events where id<>all($1::bigint[])", [events]))
      .toEqual({ type: "part.ready", job_id: s.job, part_id: s.part, run_id: s.run });
    await looks(w, s.job, ids, 1);
  });
}

async function locked(w: Scene, table: string, id: string) {
  const q = "select id from os." + table + " where id=$1 for ";
  expect((await w.owner.query(q + "share skip locked", [id])).rows).toEqual([]);
  await one(w.owner, q + "key share nowait", [id]);
}

const orderRows = [
  { place: 1, name: "headline", words: "Venoxa" },
  { place: 2, name: "words", words: "Zorv" },
  { place: 3, name: "output", words: "Vora" },
  { place: 4, name: "done", words: "Lexti" },
  { place: 5, name: "measure", words: "Meyru" },
];

async function readingSeat(w: Scene) {
  const commission = await deal(w, { output: "Vora", done: "Lexti", measure: "Meyru" });
  return seated(w, w.slug, { deal: commission });
}

function workerLocks(test: Step) {
  for (const door of ["rulings_read", "order_read", "screen_report"]) {
    const order = door === "order_read";
    const read = door !== "screen_report";
    const query = (s: Seat) => order ? call("order_read", s.run) : read ? readRules(s) : report(s, clear);
    worker(test, "W7 Job before run, no engine row" + (order ? "" : " and a fresh reading") + " / " + door, async w => {
      let s = await readingSeat(w);
      for (const [table, id, base] of [["jobs", s.job, 1], ["runs", s.run, 2]] as const) {
        const q = query(s);
        await w.owner.query("begin");
        await one(w.owner, "select id from os." + table + " where id=$1 for no key update", [id]);
        const covers = base === 1 ? "Tovel" : "Qem";
        let changedState;
        // Write on a separate API session while the worker is known to be
        // blocked. The owner sees this committed version too at READ COMMITTED.
        const value = await meet(w, w.owner, w.engine, "rollback", async () =>
          read ? (await w.engine.query(...q)).rows : rejected(w.engine, q), async () => {
          if (table === "jobs") await one(w.owner, "select id from os.runs where id=$1 for update nowait", [s.run]);
          else await locked(w, "jobs", s.job);
          const changed = await writeRuling(w.owner, s.key, base === 1 ? [["zorv", "word"]] : [], { base, covers });
          s = { ...s, at: changed.number, ruling: changed.id };
          changedState = await watch(w);
        });
        expect(await watch(w)).toEqual(changedState);
        if (order) expect(value).toEqual(orderRows);
        else if (Array.isArray(value)) {
          expect(value).toEqual([{ ruling_at: s.at, key: s.key, version: base + 1, covers, refuses: false, marked: base === 1 }]);
        } else refusal(door, "screen.rulings_moved", value);
      }
      await still(w, () => transaction(w.engine, async () => {
        await w.engine.query(...query(s));
        await transaction(w.owner, async () => {
          await locked(w, "jobs", s.job);
          await locked(w, "runs", s.run);
          await one(w.owner, "select life from os.engines where principal_id=$1 for update nowait", [w.service]);
        });
      }));
    });

    for (const end of endings) for (const actFirst of [true, false]) {
      worker(test, "W8 " + door + " with a broken seat / " + (actFirst ? "worker " : "end ") + end, async w => {
        const s = await readingSeat(w);
        const q = query(s);
        const act = async () => {
          if (!read) return speak(w, s, clear);
          if (order) return expect((await w.engine.query(...q)).rows).toEqual(orderRows);
          expect(await one(w.engine, ...q)).toEqual({ ruling_at: s.at, key: s.key, version: 1, covers: "Zevro", refuses: true, marked: false });
        };
        await engine(async other => {
          const finish = async () => expect(await scalar(other, "run_end", s.run, "broken")).toBe("ready");
          if (actFirst) {
            await w.engine.query("begin");
            await act();
            await meet(w, w.engine, other, end, finish);
          } else {
            await other.query("begin");
            await finish();
            if (end === "rollback") await meet(w, other, w.engine, end, act);
            else await afterEnd(w, s, other, door, q);
          }
        });
        const acted = actFirst ? end === "commit" : end === "rollback";
        expect((await w.reader.query("select answer from os.screenings where run_id=$1", [s.run])).rows)
          .toEqual(acted && !read ? [{ answer: "passed" }] : []);
        expect(await one(w.reader, "select outcome from os.runs where id=$1", [s.run]))
          .toEqual({ outcome: actFirst || end === "commit" ? "broken" : null });
      });
    }
  }
}

function answerRaces(test: Step) {
  for (const end of endings) for (const yes of [true, false]) for (const same of [true, false]) {
    const title = "A9 Answer twice / " + (yes ? "allow" : "refuse") + (same ? " repeated " : " reversed ") + end;
    worker(test, title, async w => {
      const s = await seated(w);
      const id = await ask(w, s);
      const before = await watch(w), ids = await beforeLooks(w);
      const second = same ? yes : !yes;
      const winner = end === "commit" ? yes : second;
      const reply = { status: 200, body: winner ? "allowed" : "refused" };
      await gate(w, "screening_answers", end === "rollback", async holder => {
        const calls = [decide(id, yes, "Qeva")];
        try {
          const leader = await blocked(w, holder);
          calls.push(decide(id, second, "Qeva"));
          await blocked(w, leader, "os.screenings");
          expect(await watch(w)).toEqual(before);
        } finally {
          await w.owner.query("rollback");
          await Promise.allSettled(calls);
        }
        const [a, b] = await Promise.all(calls);
        if (end === "commit") {
          expect(a).toEqual(reply);
          if (same) expect(b).toEqual(reply);
          else denied(b, "screen.decided");
        } else {
          rolledBack(a);
          expect(b).toEqual(reply);
        }
      });
      const after = await watch(w);
      const changes = ["screening_answers", "events", "messages", "wakes", winner ? "desk_entries" : "jobs"];
      for (const [name, value] of Object.entries(before)) if (!changes.includes(name)) expect(after[name], name).toEqual(value);
      expect(after.wakes.slice(before.wakes.length)).toEqual([{ pid: expect.any(Number), payload: "" }]);
      await looks(w, s.job, ids, 2);
      expect(await one(w.reader, "select allowed from os.screening_answers where screening_id=$1", [id])).toEqual({ allowed: winner });
      expect(await one(w.reader, "select payload->'allowed' yes from os.events where type='screen.answered' and job_id=$1",
        [s.job])).toEqual({ yes: winner });
      expect((await w.reader.query("select kind from os.desk_entries where kind='answer' and job_id=$1", [s.job])).rows)
        .toEqual(winner ? [{ kind: "answer" }] : []);
      if (winner) await resumed(w, s.job);
      else await status(w, s.job, "cancelled");
    });
  }

  for (const end of endings) for (const answerFirst of [false, true]) {
    const title = "A10 Refusal beside run end / " + (answerFirst ? "answer " : "run ") + end;
    worker(test, title, async w => {
      const s = await seated(w);
      const id = await ask(w, s);
      const answer = () => decide(id, false, "Quell");
      const finish = () => scalar(w.engine, "run_end", s.run, "done");
      if (answerFirst) {
        await gate(w, "screening_answers", end === "rollback", async holder => {
          const first = answer();
          let second: Promise<string> | undefined;
          try {
            const leader = await blocked(w, holder);
            second = finish();
            await blocked(w, leader, "os.jobs");
            await status(w, s.job, "waiting", "ruling");
          } finally {
            await w.owner.query("rollback");
            await Promise.allSettled([first, second]);
          }
          if (end === "commit") expect(await first).toEqual({ status: 200, body: "refused" });
          else rolledBack(await first);
          expect(await second).toBe(end === "commit" ? "job_ended" : "done");
        });
      } else {
        await w.engine.query("begin");
        const { pid } = await one(w.engine, "select pg_backend_pid() pid");
        expect(await finish()).toBe("done");
        const second = answer();
        try {
          await blocked(w, pid, "os.jobs");
          await transaction(w.owner, () => locked(w, "screenings", id));
          await w.engine.query(end);
        } finally {
          await w.engine.query("rollback");
          await Promise.allSettled([second]);
        }
        expect(await second).toEqual({ status: 200, body: "refused" });
        if (end === "rollback") expect(await finish()).toBe("job_ended");
      }
      if (answerFirst && end === "rollback") {
        await status(w, s.job, "waiting", "ruling");
        await nothing(w);
      } else await status(w, s.job, "cancelled");
    });
  }
}

function racingReports(test: Step) {
  for (const end of endings) for (const same of [true, false]) for (const reverse of [false, true]) {
    const title = "W27 A refusal meets " + (same ? "the same report" : "another quotation") +
      " / " + (reverse ? "right " : "left ") + end;
    worker(test, title, async w => {
      const s = await seated(w, w.slug, { words: "Quennit Tiv" });
      const before = await watch(w);
      const messages = await beforeLooks(w);
      const [left, right] = reverse ? ["Quennit Tiv", "Quennit"] : ["Quennit", "Quennit Tiv"];
      const first = report(s, { answer: "refuse", quote: left });
      const second = report(s, { answer: "refuse", quote: same ? left : right });
      await engine(async other => transaction(w.engine, async () => {
        expect(Object.values(await one(w.engine, ...first))).toEqual(["refused"]);
        const { pid } = await one(w.engine, "select pg_backend_pid() pid");
        await meet(w, w.engine, other, end, async () => {
          if (!same && end === "commit") {
            refusal("screen_report", "screen.reported", await rejected(other, second));
          } else expect(Object.values(await one(other, ...second))).toEqual(["refused"]);
        }, async () => {
          await blocked(w, pid, "os.jobs");
          expect(await watch(w)).toEqual(before);
        });
      }));
      const after = await watch(w);
      for (const [table, previous] of Object.entries(before)) {
        if (!["jobs", "events", "messages", "screenings", "screening_rulings"].includes(table)) {
          expect(after[table], table).toEqual(previous);
        }
      }
      await record(w, s, { answer: "refused", about: "Ziv torva", quote: same || end === "commit" ? left : right,
        links: [{ ruling_id: s.ruling, named: true, term: 1 }] });
      await status(w, s.job, "cancelled");
      await looks(w, s.job, messages, 2);
      expect((await w.reader.query("select type from os.events where run_id=$1 and type in ('screen.refused','job.cancelled') order by type",
        [s.run])).rows).toEqual([{ type: "job.cancelled" }, { type: "screen.refused" }]);
    });
  }
}

export function competing(test: Step) {
  workerLocks(test);
  racingReports(test);
  answerRaces(test);
  for (const end of endings) {
    worker(test, "A16 The next question appears between the sweep's two readings / " + end, async w => {
      const s = await seated(w);
      const id = await ask(w, s);
      expect(await scalar(w.engine, "run_end", s.run, "broken")).toBe("ready");
      expect(await decide(id)).toEqual({ status: 200, body: "allowed" });
      // Let the other engine see the old answered wait but stop its row
      // lock. The holder issues all three acts as its actual service login.
      await w.owner.query(`create function os.zen_hold() returns void security definer language plpgsql
        set search_path=pg_catalog,pg_temp as $$begin lock table os.jobs in exclusive mode; end;$$;
        revoke all on function os.zen_hold() from public;
        grant execute on function os.zen_hold() to os_engine`);
      try {
        await w.engine.query("begin");
        await w.engine.query("select os.zen_hold()");
        expect(await one(w.engine, ...call("needs_sweep"))).toEqual({ answer: "resumed", job: s.job });
        const run = await take(w, s.part);
        await speak(w, { ...s, run }, { about: "Vora" });
        const answer = await engine(other => meet(w, w.engine, other, end, () => one(other, ...call("needs_sweep")),
          async () => {
            expect((await w.reader.query("select id from os.screenings where run_id=$1", [run])).rows).toEqual([]);
          }));
        if (end === "rollback") {
          expect(answer).toEqual({ answer: "resumed", job: s.job });
          await status(w, s.job, "working");
        } else {
          expect(["nothing", "again"]).toContain(answer.answer);
          await status(w, s.job, "waiting", "ruling");
          await nothing(w);
        }
      } finally {
        await w.engine.query("rollback");
        await w.owner.query("drop function os.zen_hold()");
      }
    });

    worker(test, "A11 Sweep skips an open question and rechecks the grant under the lock / " + end, async w => {
      await version(w, [w.seat]);
      const s = await seated(w);
      const id = await ask(w, s);
      const sweep = () => one(w.engine, ...call("needs_sweep"));
      await withoutWaiting(w, s.job, async () => {
        expect(await still(w, sweep)).toEqual({ answer: "nothing", job: null });
      });
      expect(await decide(id)).toEqual({ status: 200, body: "allowed" });
      await withoutWaiting(w, s.job, async () => {
        expect(await still(w, sweep)).toEqual({ answer: "again", job: null });
      });
      await w.owner.query("begin");
      await w.owner.query("lock table os.jobs in exclusive mode");
      const answer = await meet(w, w.owner, w.engine, end, sweep, () => revoke(w).then(() => undefined));
      if (end === "commit") {
        try {
          expect(["nothing", "again"]).toContain(answer.answer);
          await nothing(w);
          await status(w, s.job, "waiting", "ruling");
        } finally { await give(w); }
        await resumed(w, s.job);
      } else expect(answer).toEqual({ answer: "resumed", job: s.job });
    });
  }
}
