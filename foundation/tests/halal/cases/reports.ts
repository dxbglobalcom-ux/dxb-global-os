import { expect } from "vitest";
import { call, move, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { own, put, type Scene, type Step } from "../../birth/fixtures/scene.ts";
import { opened } from "../../birth/fixtures/part-opening.ts";
import { plant } from "../../birth/fixtures/work.ts";
import { withoutWaiting } from "../../desk/fixtures/barrier.ts";
import { refusal, rejected, transaction } from "../../memory/fixtures/doors.ts";
import { badLines, risky, tagged } from "../../memory/fixtures/samples.ts";
import {
  again, ask, beforeLooks, clear, decide, deny, done, looks, master, nothing, readRules, report,
  resumed, seated, speak, status, worker, type Seat,
} from "../fixtures/answers.ts";
import { writeRuling } from "../fixtures/rulings.ts";
import { still } from "../fixtures/watch.ts";
import { locations } from "../fixtures/brief.ts";

async function barred(w: Scene, s: Seat, rule: string) {
  for (const q of [readRules(s), report(s), report(s, clear)]) await deny(w, q, rule);
}

async function record(w: Scene, s: Seat, about: string | null, ruling: string | null, own = false) {
  const { id: actor } = await one(w.reader, "select id from os.principals where agent_id=$1", [w.otherAgent]);
  const answer = about === null ? "passed" : "asked";
  const row = await one(w.reader, "select * from os.screenings where run_id=$1", [s.run]);
  expect(row).toEqual({ id: expect.any(String), number: expect.any(String), job_id: s.job, part_id: s.part, run_id: s.run, what: "part",
    company_id: w.company, client_id: own ? null : w.client, own, answer, about, ruling_at: s.at,
    came_through: null, source_id: null, source_key: null, digest: null, asked: null, follows: null,
    screened_by: actor, screened_at: expect.any(Date) });
  expect((await w.reader.query("select * from os.screening_rulings where screening_id=$1", [row.id])).rows)
    .toEqual(ruling ? [{ screening_id: row.id, ruling_id: ruling, what: "part", answer, term: null }] : []);
  const events = await w.reader.query(`select e.type,e.actor_id,e.job_id,e.payload,e.look_failed,a.id alert
    from os.events e left join os.alerts a on a.event_id=e.id where e.payload->>'screening'=$1`, [row.id]);
  expect(events.rows).toEqual(about === null ? [] : [{
    type: "screen.asked", actor_id: actor, job_id: s.job, look_failed: null, alert: expect.any(String),
    payload: { screening: row.id, rulings: ruling ? 1 : 0 },
  }]);
}

function reading(test: Step) {
  worker(test, "W1 Only key, version, words and global number, in byte order after replacement and withdrawal", async w => {
    const s = await seated(w, "zo0");
    const another = await writeRuling(w.owner, "zo-a", [], { reach: "client", covers: "Zevro" });
    const irrelevant = await writeRuling(w.owner, "mox", [], { reach: "own" });
    const read = async (at: string, rows: [string, number, string][]) => {
      const result = await still(w, () => w.engine.query(...readRules(s)));
      expect(result.fields.map(f => f.name)).toEqual(["ruling_at", "key", "version", "covers"]);
      expect(result.rows).toEqual(rows.map(([key, version, covers]) => ({ ruling_at: at, key, version, covers })));
    };
    await read(irrelevant.number, [["zo-a", 1, "Zevro"], ["zo0", 1, "Zevro"]]);
    await deny(w, report(s, { ruling: "vox" }), "screen.rulings_moved");
    for (const ruling of ["vox", "mox"]) {
      await deny(w, report(s, { ruling, ruling_at: irrelevant.number }), "screen.no_such_ruling");
    }
    const moved = await writeRuling(w.owner, "zo0", [], { base: 1, covers: "Flenox" });
    await read(moved.number, [["zo-a", 1, "Zevro"], ["zo0", 2, "Flenox"]]);
    await deny(w, report(s, { ruling_at: irrelevant.number }), "screen.rulings_moved");
    await deny(w, report(s, { ruling: null, ruling_at: irrelevant.number }), "screen.rulings_moved");
    const withdrawn = await writeRuling(w.owner, "zo-a", [], { base: another.version, withdraws: true });
    await read(withdrawn.number, [["zo0", 2, "Flenox"]]);
    await deny(w, report(s, { ruling: "zo-a", ruling_at: withdrawn.number }), "screen.no_such_ruling");
    await deny(w, report(s, { ...clear, ruling_at: moved.number }), "screen.rulings_moved");
    await writeRuling(w.owner, "zo0", [], { base: 2, reach: "own" });
    await barred(w, s, "screen.no_rulings");
    await deny(w, report(s, { about: risky }), "screen.looks_secret");
    await writeRuling(w.owner, "zo0", [], { base: 3, withdraws: true });
    await writeRuling(w.owner, "mox", [], { base: 1, withdraws: true });
    await barred(w, s, "screen.no_rulings");
  });

  worker(test, "W2 Shape, isolation, lookup, authority and a private line", async w => {
    const s = await seated(w);
    const repeat = (q: ReturnType<typeof call>, rule: string) =>
      transaction(w.engine, () => deny(w, q, rule), "begin isolation level repeatable read");
    for (const q of [readRules(s), report(s)]) await repeat(q, "law.read_committed");
    await repeat(call("rulings_read", null), "22023");
    await repeat(report(s, { answer: "refused" }), "22023");
    await repeat(report(s, { run: w.missing }), "law.read_committed");
    await barred(w, { ...s, run: w.missing }, "22023");
    await deny(w, call("rulings_read", null), "22023");
    for (const change of [{ run: null }, { ruling_at: null }, { answer: null }, { answer: "refuse" },
      { answer: "refused" }, { answer: "passed" }, { ...clear, about: "Vora" }, { ...clear, ruling: s.key },
      { about: null }, { about: "ü".repeat(301) }, { about: " " + risky },
      ...[...badLines, ...tagged].map(about => ({ about }))]) {
      await deny(w, report(s, change), "22023");
    }
    // The contract leaves the boundary between shape and lookup open
    // for malformed keys and numbers outside the identity's range.
    for (const [change, lookup] of [
      [{ ruling: "" }, "screen.no_such_ruling"], [{ ruling: "Z!" }, "screen.no_such_ruling"],
      [{ ruling: "z".repeat(65) }, "screen.no_such_ruling"], [{ ruling_at: "0" }, "screen.rulings_moved"],
      [{ ruling_at: "-1" }, "screen.rulings_moved"],
    ] as const) {
      const fields = await still(w, () => rejected(w.engine, report(s, change)));
      refusal("screen_report", fields.code === "22023" ? "22023" : lookup, fields);
    }
    await deny(w, report(s, { about: risky }), "screen.looks_secret");
    await deny(w, report(s, { about: risky, ruling: "xel", ruling_at: "782" }), "screen.looks_secret");
    const about = "🌐".repeat(300);
    await speak(w, s, { about });
    await record(w, s, about, s.ruling);
    await deny(w, report(s, { about: risky }), "screen.reported");
  });

  worker(test, "W3 A clear stands once, another part, stale life, suspended and ended runs lose both doors", async w => {
    const s = await seated(w);
    const seen = await locations(w, "quennit");
    expect(seen.map(r => r.location)).toEqual(["os.ruling_terms.phrase"]);
    await w.owner.query("update os.agents set status='suspended' where id=$1", [w.otherAgent]);
    try { await barred(w, s, "run.agent_not_active"); }
    finally { await w.owner.query("update os.agents set status='active' where id=$1", [w.otherAgent]); }
    const before = await beforeLooks(w);
    await speak(w, s, clear);
    await record(w, s, null, null);
    await looks(w, s.job, before, 0);
    await status(w, s.job, "working");
    await still(w, () => speak(w, s, clear));
    await deny(w, report(s), "screen.reported");
    await done(w, s);
    await barred(w, s, "run.not_current");
    const other = { ...s, ...await master(w, s.job) };
    await barred(w, other, "screen.other_part");
    await deny(w, report(other, { about: risky }), "screen.other_part");
    const part = await opened(w, s.job, { kind: "check", origin: "class", rule: "vezo.nuv", seat_role: w.otherSeat });
    const check = { ...s, part, run: await take(w, part) };
    await barred(w, check, "screen.other_part");
    await move(w, "job", s.job, "cancelled");
    await barred(w, other, "run.job_ended");
    w.life = await scalar(w.engine, "engine_start");
    await barred(w, other, "run.not_current");
    expect(await locations(w, "quennit")).toEqual(seen);
  });

  worker(test, "W4 Owner supplies another service's run, refused while its job is locked", async w => {
    const s = await seated(w);
    expect(await scalar(w.engine, "run_end", s.run, "broken")).toBe("ready");
    const service = w.id(), run = w.id();
    await put(w, "principals", { id: service, kind: "service", login: "other_" + w.slug.replaceAll("-", "_") });
    await w.owner.query(`insert into os.engines(principal_id,life,looks,started_at,looked_at)
      values ($1,$2,0,now(),now())`, [service, w.life]);
    await w.owner.query(`insert into os.runs(id,job_id,part_id,number,agent_id,opened_by,life,claimed_at,renewed_at,
      renewed_look) values ($1,$2,$3,2,$4,$5,$6,now(),now(),0)`, [run, s.job, s.part, w.otherAgent, service, w.life]);
    try {
      await move(w, "part", s.part, "working", run);
      await withoutWaiting(w, s.job, () => barred(w, { ...s, run }, "run.not_yours"));
    } finally {
      await move(w, "job", s.job, "cancelled");
      await w.owner.query("update os.runs set outcome='job_ended',ended_at=now() where id=$1", [run]);
    }
    await withoutWaiting(w, s.job, () => barred(w, { ...s, run }, "run.not_yours"));
  });
}

export function reports(test: Step) {
  reading(test);
  for (const named of [true, false]) {
    worker(test, "W5 An allowed doubt stays answered only for the same question / " + (named ? "named" : "unnamed"), async w => {
      const s = await seated(w);
      const ruling = named ? s.key : null;
      const seen = await locations(w, "quennit");
      expect(seen.map(r => r.location)).toEqual(["os.ruling_terms.phrase"]);
      const before = await beforeLooks(w);
      const id = await ask(w, s, { ruling });
      await record(w, s, "Ziv torva", named ? s.ruling : null);
      await looks(w, s.job, before, 2);
      await still(w, () => speak(w, s, { ruling }));
      await deny(w, report(s, { ruling: named ? null : s.key }), "screen.reported");
      await deny(w, report(s, { ruling, about: "Ziv ta" }), "screen.reported");
      const next = await writeRuling(w.owner, w.id(), [], { covers: "Blivar" });
      await still(w, () => speak(w, s, { ruling }));
      await deny(w, report(s, { ruling, ruling_at: next.number }), "screen.reported");
      await status(w, s.job, "waiting", "ruling");
      await nothing(w);
      await done(w, s);
      await nothing(w);
      expect(await decide(id)).toEqual({ status: 200, body: "allowed" });
      await resumed(w, s.job);
      const other = { ...await again(w, s), at: next.number };
      await deny(w, report(other, { ruling }), "screen.answered_already");
      const different = await ask(w, other, { ruling, about: "Ziv ta" });
      await done(w, other);
      await nothing(w);
      await deny(w, call("job_transition", s.job, "working", w.service, null, null), "job.ruling_open", w.owner);
      expect(await decide(different)).toEqual({ status: 200, body: "allowed" });
      await resumed(w, s.job);
      const retry = await again(w, other);
      const moved = await writeRuling(w.owner, s.key, [], { base: 1, covers: "Nexa" });
      if (!named) await deny(w, report(retry, { ruling, ruling_at: moved.number }), "screen.answered_already");
      await ask(w, retry, { ruling: s.key, ruling_at: moved.number });
      await record(w, { ...retry, at: moved.number }, "Ziv torva", moved.id);
      expect(await locations(w, "quennit")).toEqual(seen);
    });
  }

  worker(test, "W5 A named allowance leaves the same line without a ruling open", async w => {
    const s = await seated(w);
    const id = await ask(w, s);
    await done(w, s);
    expect(await decide(id)).toEqual({ status: 200, body: "allowed" });
    await resumed(w, s.job);
    const retry = await again(w, s);
    await deny(w, report(retry), "screen.answered_already");
    await ask(w, retry, { ruling: null });
    await record(w, retry, "Ziv torva", null);
    await status(w, s.job, "waiting", "ruling");
  });

  worker(test, "W11 A choice wait refuses a doubt through the job law without a write", async w => {
    const s = await seated(w);
    await move(w, "job", s.job, "waiting");
    await status(w, s.job, "waiting", "choice");
    const error = await still(w, () => rejected(w.engine, report(s)));
    refusal("job_transition", "job.no_such_move", error);
    await status(w, s.job, "waiting", "choice");
    await move(w, "job", s.job, "working");
    await ask(w, s);
    await record(w, s, "Ziv torva", s.ruling);
  });

  worker(test, "W6 A fault after any doubt write rolls back its record, alert, move and sends", async w => {
    const s = await seated(w);
    for (const [table, condition] of [["screenings", "true"], ["screening_rulings", "true"],
      ["events", "new.type='screen.asked'"], ["alerts", "true"], ["events", "new.type='job.waiting'"], ["jobs", "true"]]) {
      await plant(w, table === "jobs" ? "after update" : "after insert", table,
        `if ${condition} then raise exception 'Zenum' using errcode='P0025'; end if;`, async () => {
          expect(await still(w, () => rejected(w.engine, report(s)))).toMatchObject({ code: "P0025", message: "Zenum" });
        });
    }
    await ask(w, s);
  });

  worker(test, "W9 A company run sees its own scope, and the same words under another ruling are new", async w => {
    const s = await seated(w, "neru", { ...own(w), headline: "Venoxa", words: "Zorv" });
    const second = await writeRuling(w.owner, "nite", [], { reach: "own", covers: "Zin" });
    const excluded = await writeRuling(w.owner, "nilva", [], { reach: "client" });
    const current = { ...s, at: excluded.number };
    expect((await still(w, () => w.engine.query(...readRules(current)))).rows).toEqual([
      { ruling_at: excluded.number, key: "neru", version: 1, covers: "Zevro" },
      { ruling_at: excluded.number, key: "nite", version: 1, covers: "Zin" },
    ]);
    await deny(w, report(current, { ruling: "nilva" }), "screen.no_such_ruling");
    expect(await decide(await ask(w, current))).toEqual({ status: 200, body: "allowed" });
    await done(w, current);
    await resumed(w, current.job);
    const next = await again(w, current);
    await ask(w, next, { ruling: "nite" });
    await record(w, next, "Ziv torva", second.id, true);
  });

  worker(test, "W10 A service missing its principal is refused before lookup", async w => {
    const s = await seated(w);
    const prior = await one(w.reader, "select relrowsecurity,relforcerowsecurity from pg_class where oid='os.principals'::regclass");
    await w.owner.query(`create policy nobody_for_screen on os.principals as restrictive for select using (false);
      alter table os.principals enable row level security;
      alter table os.principals force row level security`);
    try {
      expect(await one(w.engine, "select os.fn_actor() actor")).toEqual({ actor: null });
      await barred(w, s, "42501");
      await barred(w, { ...s, run: w.missing }, "42501");
      for (const q of [report(s), readRules(s)]) {
        await transaction(w.engine, () => deny(w, q, "law.read_committed"), "begin isolation level repeatable read");
      }
    } finally {
      await w.owner.query(`drop policy nobody_for_screen on os.principals;
        alter table os.principals ${prior.relforcerowsecurity ? "" : "no"} force row level security;
        alter table os.principals ${prior.relrowsecurity ? "enable" : "disable"} row level security`);
      expect(await one(w.engine, "select os.fn_actor() actor")).toEqual({ actor: w.service });
    }
  });
}
