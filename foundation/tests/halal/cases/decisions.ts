import { offer } from "../../birth/fixtures/offer.ts";
import { setTimeout as pause } from "node:timers/promises";
import { expect } from "vitest";
import { born, deal, installer, own, type Scene, type Step } from "../../birth/fixtures/scene.ts";
import { give, plant, revoke, version } from "../../birth/fixtures/work.ts";
import { anAccountMade, signedIn, theAccountRemoved } from "../../identity/fixtures/the-platform.ts";
import { rejected, rpc, transaction } from "../../memory/fixtures/doors.ts";
import { controls, edge, risky, tagged } from "../../memory/fixtures/samples.ts";
import { call, move, one, scalar } from "../../runs/fixtures/stage.ts";
import {
  again, ask, beforeLooks, clear, decide, denied, deny, done, looks, nothing, resumed, seated, speak, status, worker,
} from "../fixtures/answers.ts";
import { still } from "../fixtures/watch.ts";

async function rejectedAnswer(w: Scene, id: string | null, yes: boolean | null, words: string | null, rule: string) {
  denied(await still(w, () => decide(id, yes, words)), rule);
}

function permission(test: Step) {
  worker(test, "A1 Other account, nobody, installer, service and forged claims cannot answer", async w => {
    const s = await seated(w);
    const id = await ask(w, s);
    const account = await anAccountMade("vexu");
    try {
      const other = await signedIn(account);
      const body = { screening: id, allow: true, words: null };
      const missing = await still(w, () => rpc("screen_decide", { ...body, screening: w.missing }, other));
      denied(missing, "42501");
      await transaction(w.owner, async () => {
        await one(w.owner, "select id from os.screenings where id=$1 for update", [id]);
        for (const q of [body, { ...body, words: risky }, { screening: null, allow: null, words: null }]) {
          expect(await still(w, () => rpc("screen_decide", q, other))).toStrictEqual(missing);
        }
        expect(await still(w, () => rpc("screen_decide", body, "the anon key")))
          .toMatchObject({ status: 401, body: { code: "42501" } });
        expect((await one(w.owner, "select pg_current_xact_id_if_assigned() is not null held")).held).toBe(true);
      });
    } finally { expect(await theAccountRemoved(account.id)).toMatch(/^2\d\d /); }
    const q = call("screen_decide", id, true, null);
    expect(await still(w, () => rejected(w.engine, q))).toMatchObject({ code: "42501" });
    await installer(c => deny(w, q, "42501", c));
    for (const role of ["os_owner", "authenticated"]) {
      await transaction(w.owner, async () => {
        await w.owner.query(`select set_config('request.jwt.claims',json_build_object(
          'sub',sign_in,'role','authenticated')::text,true) from os.principals where is_ceo`);
        await w.owner.query("set local role " + role);
        expect(await one(w.owner, "select os.fn_is_ceo() yes")).toEqual({ yes: false });
        await deny(w, q, "42501", w.owner);
      });
    }
  });

  worker(test, "A2 His shape before isolation, isolation before privacy, privacy before lookup or replay", async w => {
    const s = await seated(w);
    const id = await ask(w, s, { ruling: null });
    await rejectedAnswer(w, null, true, null, "22023");
    await rejectedAnswer(w, id, null, "Zex", "22023");
    await rejectedAnswer(w, id, false, null, "22023");
    for (const words of ["", " ", controls + edge, "ç".repeat(1_001), ...tagged, risky + "\u{E007F}"]) {
      await rejectedAnswer(w, id, true, words, "22023");
    }
    await rejectedAnswer(w, w.missing, true, null, "22023");
    await rejectedAnswer(w, w.missing, true, risky, "screen.looks_secret");
    await rejectedAnswer(w, id, true, risky, "screen.looks_secret");
    // The API starts a repeatable read transaction for this test-only invoker.
    await w.owner.query(`create function os.zen_repeat(p uuid,r text) returns text
      language plpgsql security invoker set default_transaction_isolation='repeatable read'
      set search_path=pg_catalog,pg_temp as $probe$
      begin
        if current_setting('transaction_isolation') <> 'repeatable read' then
          raise exception 'expected repeatable read';
        end if;
        return os.screen_decide(p,true,r);
      end $probe$;
      revoke all on function os.zen_repeat(uuid,text) from public;
      grant execute on function os.zen_repeat(uuid,text) to authenticated`);
    try {
      const repeat = (r: string | null) => still(w, () => rpc("zen_repeat", { p: id, r }));
      const until = performance.now() + 15_000;
      let first = await repeat(null);
      while (first.status === 404 && performance.now() < until) {
        await pause(100);
        first = await repeat(null);
      }
      denied(first, "law.read_committed");
      denied(await repeat(""), "22023");
      denied(await repeat(risky), "law.read_committed");
    } finally { await w.owner.query("drop function os.zen_repeat(uuid,text)"); }
    const words = " \n" + "🌐".repeat(997) + " ";
    expect(await decide(id, true, words)).toEqual({ status: 200, body: "allowed" });
    expect(await one(w.reader, "select words from os.screening_answers where screening_id=$1", [id])).toEqual({ words });
    await rejectedAnswer(w, id, true, risky, "screen.looks_secret");
    await rejectedAnswer(w, id, true, null, "screen.decided");
  });

  worker(test, "A3 A pass has no answer through his door or at the key, an ended job takes none", async w => {
    const s = await seated(w);
    await speak(w, s, clear);
    const rows = await w.reader.query("select id from os.screenings where job_id=$1 and answer='passed'", [s.job]);
    expect(rows.rows).toHaveLength(1);
    for (const { id } of rows.rows) {
      await rejectedAnswer(w, id, true, null, "22023");
      expect(await still(w, () => rejected(w.owner, [
        `insert into os.screening_answers(screening_id,asked,allowed,words,decided_by,decided_at)
         values($1,'asked',true,null,$2,now())`, [id, w.ceo],
      ]))).toMatchObject({ code: "23503", constraint: "screening_answers_screening_fkey" });
    }
    const next = await seated(w, w.id(), { deal: await deal(w) });
    const id = await ask(w, next);
    await move(w, "job", next.job, "cancelled");
    for (const yes of [true, false]) await rejectedAnswer(w, id, yes, "Zeva", "screen.job_ended");
  });
}

function waits(test: Step) {
  worker(test, "A4 A question alone starts the wait, only an answer and the tool together resume it", async w => {
    // One tool, two seat grants. Both must stand before the first claim.
    await give(w, w.otherSeat);
    const book = await version(w, [w.seat, w.otherSeat]);
    const s = await seated(w);
    const waiting = call("job_transition", s.job, "waiting", w.service, "ruling", null);
    const working = call("job_transition", s.job, "working", w.service, null, null);
    await deny(w, waiting, "job.no_question", w.owner);
    const id = await ask(w, s);
    await deny(w, waiting, "job.no_such_move", w.owner);
    await deny(w, working, "job.ruling_open", w.owner);
    await done(w, s);
    await nothing(w);
    await revoke(w, w.otherSeat);
    try {
      await revoke(w);
      try {
        expect((await w.owner.query(...call("fn_needs_unmet", book))).rowCount).toBe(2);
        await deny(w, working, "job.ruling_open", w.owner);
        expect(await decide(id)).toEqual({ status: 200, body: "allowed" });
        expect(await one(w.reader, `select e.payload from os.events e join os.alerts a on a.event_id=e.id
          where e.job_id=$1 and e.type='screen.answered'`, [s.job]))
          .toEqual({ payload: { screening: id, rulings: 1, allowed: true, lacking: 2 } });
        await deny(w, working, "job.need_unmet", w.owner);
        await nothing(w);
        await status(w, s.job, "waiting", "ruling");
      } finally { await give(w); }
      await nothing(w);
      await status(w, s.job, "waiting", "ruling");
    } finally { await give(w, w.otherSeat); }
    await resumed(w, s.job);
    await deny(w, waiting, "job.no_question", w.owner);
    await move(w, "job", s.job, "cancelled");
    await deny(w, waiting, "job.no_such_move", w.owner);
  });

  separateWaits(test);

  worker(test, "A6 A ruling wait needs a matching question in the event", async w => {
    const s = await seated(w);
    await deny(w, call("job_transition", s.job, "waiting", w.service, "ruling", null), "job.no_question", w.owner);
    for (const extra of [{}, { subject: "order", screening: w.missing }]) {
      await still(w, () => transaction(w.owner, async () => {
        const event = await scalar(w.owner, "fn_event", "job.waiting", w.service, null, null, s.job, null, null,
          { from: "working", on: "ruling", ...extra }, false);
        expect(await rejected(w.owner, [
          "update os.jobs set status='waiting',waits_on='ruling',status_event_id=$2 where id=$1", [s.job, event],
        ])).toMatchObject({ code: "23001", message: "os.fn_moved: os.jobs must name the open screening and its subject" });
      }));
    }
    await status(w, s.job, "working");
    const id = await ask(w, s);
    expect(await one(w.reader, `select e.payload from os.jobs j join os.events e on e.id=j.status_event_id
      where j.id=$1 and e.type='job.waiting'`, [s.job]))
      .toEqual({ payload: { from: "working", on: "ruling", subject: "order", screening: id } });
  });

  worker(test, "A25 One allowance and one owner-written no keep both resume paths closed", async w => {
    const first = await seated(w);
    expect(await decide(await ask(w, first))).toEqual({ status: 200, body: "allowed" });
    await done(w, first);
    await resumed(w, first.job);
    const next = await again(w, first);
    const id = await ask(w, next, { about: "Zevro" });
    await done(w, next);
    // Through the door a no would also cancel the job, hiding the law's own test.
    await w.owner.query(`insert into os.screening_answers(screening_id,asked,allowed,words,decided_by,decided_at)
      values ($1,'asked',false,'Vun',$2,clock_timestamp())`, [id, w.ceo]);
    expect((await w.reader.query(`select a.allowed from os.screenings s
      left join os.screening_answers a on a.screening_id=s.id
      where s.job_id=$1 and s.answer='asked' order by s.number`, [first.job])).rows)
      .toEqual([{ allowed: true }, { allowed: false }]);
    await nothing(w);
    await deny(w, call("job_transition", first.job, "working", w.service, null, null), "job.ruling_open", w.owner);
    await status(w, first.job, "waiting", "ruling");
  });
}

export function decisions(test: Step) {
  permission(test);
  waits(test);
  for (const allowed of [true, false]) {
    worker(test, "A7 One answer, one wake and one effect even on replay / " + (allowed ? "yes" : "no"), async w => {
      const s = await seated(w);
      const id = await ask(w, s, { ruling: null });
      const ids = await beforeLooks(w);
      const woke = w.wakes.length;
      const answer = { status: 200, body: allowed ? "allowed" : "refused" };
      expect(await decide(id, allowed, "Fenn")).toEqual(answer);
      await looks(w, s.job, ids, 2);
      expect(w.wakes.slice(woke)).toEqual([{ pid: expect.any(Number), payload: "" }]);
      expect(await one(w.reader, "select * from os.screening_answers where screening_id=$1", [id]))
        .toEqual({ screening_id: id, asked: "asked", allowed, words: "Fenn", decided_by: w.ceo, decided_at: expect.any(Date) });
      const result = await one(w.reader, `select e.actor_id,e.payload,e.look_failed,a.id alert from os.events e
        left join os.alerts a on a.event_id=e.id where e.job_id=$1 and e.type='screen.answered'`, [s.job]);
      expect(result.actor_id).toBe(w.ceo);
      expect(result.alert).toBeNull();
      expect(result.look_failed).toBeNull();
      const { lacking, ...payload } = result.payload;
      expect([undefined, 0]).toContain(lacking);
      expect(payload).toEqual({ screening: id, rulings: 0, allowed });
      expect(await still(w, () => decide(id, allowed, "Fenn"))).toEqual(answer);
      await rejectedAnswer(w, id, allowed, "Jino", "screen.decided");
      await rejectedAnswer(w, id, !allowed, "Fenn", "screen.decided");
      if (allowed) {
        await status(w, s.job, "waiting", "ruling");
        await resumed(w, s.job);
        expect(await one(w.reader, "select ended_at from os.runs where id=$1", [s.run])).toEqual({ ended_at: null });
        await done(w, s);
      } else {
        await status(w, s.job, "cancelled");
        expect(await one(w.reader, "select actor_id from os.events where type='job.cancelled' and job_id=$1", [s.job]))
          .toEqual({ actor_id: w.ceo });
        expect(await scalar(w.engine, "run_end", s.run, "done")).toBe("job_ended");
        await nothing(w);
      }
    });
  }

  worker(test, "A8 A fault in either answer leaves the same open question and no sends", async w => {
    const s = await seated(w);
    const id = await ask(w, s);
    for (const [table, condition, positive] of [
      ["screening_answers", "true", true], ["events", "new.type='screen.answered'", true],
      ["desk_entries", "new.kind='answer'", true], ["events", "new.type='job.cancelled'", false],
      ["jobs", "new.status='cancelled'", false],
    ] as const) {
      await plant(w, table === "jobs" ? "after update" : "after insert", table,
        `if ${condition} then raise exception 'Zenum' using errcode='P0025'; end if;`, async () => {
          expect(await still(w, () => decide(id, positive, "Venn")))
            .toMatchObject({ body: { code: "P0025", message: "Zenum" } });
        });
    }
    expect(await decide(id)).toEqual({ status: 200, body: "allowed" });
  });
}

export function separateWaits(test: Step, beforeRelease = false) {
  const othersHeld = beforeRelease ? "three other waits intact" : "the choice wait intact";
  worker(test, "A5 Restoring a need leaves his question open, his answer leaves " + othersHeld, async w => {
    await version(w, [w.seat]);
    const s = await seated(w);
    const id = await ask(w, s);
    await done(w, s);
    const others = [];
    for (const wait of (beforeRelease ? ["approval", "choice", "release"] as const : ["choice"] as const)) {
      const gate = wait === "release" ? null : await offer(w, wait);
      const job = gate?.job ?? await born(w, own(w));
      if (gate) expect(await scalar(w.engine, "run_end", gate.run, "done")).toBe("ready");
      else await scalar(w.owner, "job_transition", job, "waiting", w.service, wait, null);
      others.push({ job, wait, gate });
    }
    await revoke(w);
    let held: string;
    try {
      held = await born(w, own(w));
      await status(w, held, "waiting", "need");
    } finally { await give(w); }
    await resumed(w, held);
    await move(w, "job", held, "cancelled");
    await nothing(w);
    await status(w, s.job, "waiting", "ruling");
    expect(await decide(id)).toEqual({ status: 200, body: "allowed" });
    await resumed(w, s.job);
    await move(w, "job", s.job, "cancelled");
    await nothing(w);
    for (const { job, wait, gate } of others) {
      await status(w, job, "waiting", wait);
      if (gate) {
        await deny(w, call("job_transition", job, "working", w.service, null, null), "job." + wait + "_open", w.owner);
        await gate.answer();
      }
      await move(w, "job", job, "working");
      await status(w, job, "working");
    }
  });
}

export function orphanWaitAt22(test: Step) {
  worker(test, "A6 An owner-supplied ruling wait with no question cannot resume", async w => {
    const s = await seated(w);
    // Construct a pre-existing, inconsistent wait with its genuine event.
    // The status guard remains active throughout.
    await w.owner.query("begin");
    try {
      const event = await scalar(w.owner, "fn_event", "job.waiting", w.service, null, null, s.job, null, null,
        { from: "working", on: "ruling" }, false);
      await w.owner.query("update os.jobs set status='waiting',waits_on='ruling',status_event_id=$2 where id=$1", [s.job, event]);
      await w.owner.query("commit");
    } finally { await w.owner.query("rollback"); }
    await status(w, s.job, "waiting", "ruling");
    await deny(w, call("job_transition", s.job, "working", w.service, null, null), "job.ruling_open", w.owner);
    await nothing(w);
  });
}
