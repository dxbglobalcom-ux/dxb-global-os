import { setTimeout as pause } from "node:timers/promises";
import { expect } from "vitest";
import { installer, type Scene, type Step, type Row } from "../../birth/fixtures/scene.ts";
import { give, revoke, version } from "../../birth/fixtures/work.ts";
import { beforeLooks, looks, resumed, status } from "../../halal/fixtures/answers.ts";
import { anAccountMade, signedIn, theAccountRemoved } from "../../identity/fixtures/the-platform.ts";
import { offer } from "../../outward/fixtures/completion-site.ts";
import { call, move, one, scalar, take } from "../../runs/fixtures/stage.ts";
import {
  ask, check, deny, end, gate, make, open, rejected, risky, rpc, start, still,
} from "../fixtures/world.ts";
import {
  designs, failAfter, neighbour, pick, question, refused, rejectHis, verdict, type His,
} from "../fixtures/answers.ts";

const choose = "choice_decide";
const write = "verdict_write";

function choices(test: Step) {
  for (const picked of [2, null]) {
    check(test, "H1 One answer, effect, event and wake / " + (picked ? "picked" : "none"), async w => {
      const seat = await question(w);
      const q = pick(seat.id, picked, picked ? null : "Z".repeat(1000));
      const ids = await beforeLooks(w), wakes = w.wakes.length;
      const reply = { status: 200, body: picked ? "picked" : "none" };
      expect(await rpc(choose, q)).toEqual(reply);
      await looks(w, seat.job, ids, 2);
      expect(w.wakes.slice(wakes)).toEqual([{ pid: expect.any(Number), payload: "" }]);
      expect(await one(w.reader, "select * from os.choices where ask_id=$1", [seat.id]))
        .toEqual({ ask_id: seat.id, kind: "choice", picked, words: q.words, decided_by: w.ceo, decided_at: expect.any(Date) });
      const row = await one(w.reader, `select e.payload,e.actor_id,a.id alert from os.events e
        left join os.alerts a on a.event_id=e.id where e.job_id=$1 and e.type='choice.answered'`, [seat.job]);
      const { lacking, ...payload } = row.payload;
      expect([undefined, 0]).toContain(lacking);
      expect(payload).toEqual({ ask: seat.id, picked });
      expect(row.actor_id).toBe(w.ceo);
      expect(row.alert).toBeNull();
      await status(w, seat.job, "waiting", "choice");
      expect(await still(w, () => rpc(choose, q))).toEqual(reply);
      await rejectHis(w, choose, { ...q, words: "Vora" }, "choice.decided");
      await rejectHis(w, choose, { ...q, picked: 1 }, "choice.decided");
      await rejectHis(w, choose, { ...q, words: risky }, "choice.looks_secret");
      await resumed(w, seat.job);
      expect(await scalar(w.owner, "fn_gate_met", seat.part)).toBe(picked);
      await move(w, "job", seat.job, "cancelled");
      expect(await still(w, () => rpc(choose, q))).toEqual(reply);
      await rejectHis(w, choose, pick(seat.id, 3), "choice.decided");
    });
  }

  check(test, "H2 Only an offered number of this question, no first choice after cancellation", async w => {
    const seat = await question(w);
    // A real approval on the other job cannot answer this choice.
    const wrong = await offer(await neighbour(w));
    expect(wrong.job).not.toBe(seat.job);
    for (const args of [pick(w.missing), pick(wrong.ask), pick(seat.id, null), { ...pick(seat.id), ask: null }])
      await rejectHis(w, choose, args, "22023");
    for (const words of ["", " ", "\t\u00ad", "a\u{E007F}", "ç".repeat(1001)])
      await rejectHis(w, choose, pick(seat.id, 1, words), "22023");
    await rejectHis(w, choose, pick(w.missing, 1, risky), "choice.looks_secret");
    await rejectHis(w, choose, pick(seat.id, 1, risky), "choice.looks_secret");
    for (const n of [3, 4]) await rejectHis(w, choose, pick(seat.id, n), "choice.not_offered");
    await move(w, "job", seat.job, "cancelled");
    for (const n of [2, 3]) await rejectHis(w, choose, pick(seat.id, n), "choice.job_ended");
  });

  check(test, "H3 He can pick what he saw after its replacement, the twin stays untouched", async w => {
    const maker = await start(w);
    await designs(w, maker.run, false);
    const choosing = await gate(w, maker.job, "choice");
    const replacing = await take(w, await open(w, maker.job));
    const id = await ask(w, choosing.run, "choice", [2, 1]);
    expect(await make(w, replacing, "green", 1, "Next")).toBe(4);
    await end(w, replacing);
    const twin = await question(await neighbour(w), "choice", true);
    expect(await rpc(choose, pick(id))).toEqual({ status: 200, body: "picked" });
    expect((await w.owner.query("select number,chosen,latest from os.fn_artifacts($1) where name='green' order by number",
      [maker.job])).rows).toEqual([{ number: 2, chosen: true, latest: 4 }, { number: 4, chosen: false, latest: 4 }]);
    expect((await w.owner.query("select number from os.fn_artifacts($1) where chosen", [twin.job])).rows).toEqual([]);
    await status(w, twin.job, "waiting", "choice");
    expect(await rpc(choose, pick(twin.id, 1, "Vox"))).toEqual({ status: 200, body: "picked" });
    for (const [job, number, about] of [[maker.job, 2, "Zen green"], [twin.job, 1, "Vox blue"]]) {
      expect(await one(w.owner, "select number,about from os.fn_artifacts($1) where chosen", [job]))
        .toEqual({ number, about });
    }
  });

  check(test, "H4 Each write including the alert can fail, the intact choice still resumes after repair", async w => {
    await version(w, [w.seat]);
    const seat = await question(w);
    const q = pick(seat.id);
    await revoke(w);
    try {
      for (const table of ["choices", "events", "alerts", "desk_entries"])
        await failAfter(w, table, async () => (await rpc(choose, q)).body);
      expect(await rpc(choose, q)).toEqual({ status: 200, body: "picked" });
      expect(await one(w.reader, `select payload from os.events e join os.alerts a on a.event_id=e.id
        where e.job_id=$1 and e.type='choice.answered'`, [seat.job]))
        .toEqual({ payload: { ask: seat.id, picked: 2, lacking: 1 } });
      expect(await still(w, () => one(w.engine, ...call("needs_sweep")))).toEqual({ answer: "nothing", job: null });
    } finally { await give(w); }
    await resumed(w, seat.job);
    expect(await scalar(w.owner, "fn_gate_met", seat.part)).toBe(2);
  });
}

// Decision 13 specifies the privacy step by reference, without spelling
// its rule name. A clean request isolates that step before competing errors.
async function privateVerdict(w: Scene, args: Row) {
  const reply = await still(w, () => rpc(write, { ...args, words: risky }));
  const rule = /^os\.verdict_write: ([a-z_]+\.looks_secret):/.exec(String((reply.body as Row).message))?.[1];
  expect(rule).toBeDefined();
  refused(write, reply, rule!);
  return rule;
}

function verdicts(test: Step) {
  check(test, "H5 A fresh request alone makes a new verdict, replay never becomes newest", async w => {
    const seat = await question(w);
    const twin = await question(await neighbour(w), "choice", true);
    const base = verdict(w, seat.job);
    const replies: number[] = [];
    for (const [level, words, headline] of [
      ["praised", "Zelvi", "Answered by the CEO: 1"],
      ["accepted", "Vora", "Answered by the CEO: 2"],
      ["refused", "Vora", "Answered by the CEO: 3"],
      [null, "praised", "Answered by the CEO: 4"],
      [null, "praised", "Answered by the CEO: 5"],
    ] as const) {
      const q = { ...base, level, words, request: replies.length ? w.id() : base.request };
      const answer = await rpc(write, q);
      expect(answer).toEqual({ status: 200, body: expect.any(Number) });
      const n = answer.body as number;
      expect(n).toBeGreaterThan(replies.at(-1) ?? 0);
      replies.push(n);
      expect(await one(w.reader, "select * from os.verdicts where request_id=$1", [q.request])).toEqual({
        number: String(n), request_id: q.request, job_id: q.job, artifact: 2, level, words,
        given_by: w.ceo, given_at: expect.any(Date),
      });
      expect(await one(w.reader, `select payload,actor_id from os.events
        where job_id=$1 and type='verdict.given' and payload->>'verdict'=$2`, [seat.job, String(n)]))
        .toEqual({ payload: { verdict: n, artifact: 2, level }, actor_id: w.ceo });
      expect(await still(w, () => rpc(write, q))).toEqual(answer);
      expect(await still(w, () => rpc(write, base))).toEqual({ status: 200, body: replies[0] });
      expect(await one(w.reader, `select body::jsonb->'answers'->0 item,headline from os.desk_entries
        where job_id=$1 and kind='answer' order by number desc limit 1`, [seat.job])).toEqual({
        item: { of: "verdict", level, words, about: "Zen green", artifact: 2, at: expect.any(String) },
        headline,
      });
    }
    for (const changed of [{ words: "Vixa" }, { level: null }, { level: "accepted" }, { artifact: 1 }, { job: twin.job }])
      await rejectHis(w, write, { ...base, ...changed }, "verdict.request_reused");
    await privateVerdict(w, base);
    expect((await w.reader.query("select number from os.verdicts where job_id=$1", [twin.job])).rows).toEqual([]);
    const other = { ...verdict(w, twin.job), words: "Voxa" };
    expect(await rpc(write, other)).toEqual({ status: 200, body: expect.any(Number) });
    for (const [job, about, words] of [[seat.job, "Zen green", "praised"], [twin.job, "Vox green", "Voxa"]]) {
      const expected = { of: "verdict", artifact: 2, words, about };
      expect(await one(w.owner, "select body::jsonb->'answers'->0 item from os.fn_answers($1)", [job]))
        .toMatchObject({ item: expected });
      expect(await one(w.reader, `select body::jsonb->'answers'->0 item from os.desk_entries
        where job_id=$1 and kind='answer' order by number desc limit 1`, [job])).toMatchObject({ item: expected });
    }
    expect(await scalar(w.owner, "fn_gate_met", seat.part)).toBeNull();
    await status(w, seat.job, "waiting", "choice");
  });

  check(test, "H7 Verdict shape, private words and faults at every write", async w => {
    const seat = await question(w);
    const q = verdict(w, seat.job);
    for (const field of ["request", "job", "artifact", "words"]) await rejectHis(w, write, { ...q, [field]: null }, "22023");
    await rejectHis(w, write, { ...q, level: "yes" }, "22023");
    for (const words of ["", " ", "\t\u00ad", "a\u{E0000}", "ç".repeat(4001)])
      await rejectHis(w, write, { ...q, words }, "22023");
    const rule = await privateVerdict(w, q);
    expect(await privateVerdict(w, { ...q, artifact: 4 })).toBe(rule);
    for (const table of ["verdicts", "events", "desk_entries"])
      await failAfter(w, table, async () => (await rpc(write, q)).body);
    expect(await rpc(write, q)).toEqual({ status: 200, body: expect.any(Number) });
  });
}

async function strangers(w: Scene, door: His, args: Row) {
  const account = await anAccountMade("vexa");
  try {
    const other = await signedIn(account);
    await w.owner.query("begin");
    try {
      if (door === choose) await one(w.owner, "select id from os.asks where id=$1 for update", [args.ask]);
      else await one(w.owner, "select id from os.jobs where id=$1 for update", [args.job]);
      for (const q of [args, { ...args, words: "" }, { ...args, words: risky }])
        refused(door, await still(w, () => rpc(door, q, other)), "42501");
      expect(await still(w, () => rpc(door, args, "the anon key")))
        .toMatchObject({ status: 401, body: { code: "42501" } });
    } finally { await w.owner.query("rollback"); }
  } finally { expect(await theAccountRemoved(account.id)).toMatch(/^2\d\d /); }
  const query = call(door, ...Object.values(args));
  expect(await still(w, () => rejected(w.engine, query))).toMatchObject({ code: "42501" });
  await installer(c => deny(w, query, "42501", c));
  for (const role of ["os_owner", "authenticated"]) {
    await w.owner.query("begin");
    try {
      await w.owner.query(`select set_config('request.jwt.claims',json_build_object(
        'sub',sign_in,'role','authenticated')::text,true) from os.principals where is_ceo`);
      await w.owner.query("set local role " + role);
      await deny(w, query, "42501", w.owner);
    } finally { await w.owner.query("rollback"); }
  }
}

async function isolation(w: Scene, door: His, id: string) {
  const name = door === choose ? "quinn_choose" : "quinn_write";
  const invoke = door === choose ? "choice_decide(p,2,r)" : "verdict_write(gen_random_uuid(),p,2,null,r)";
  await w.owner.query(`create function os.${name}(p uuid,r text) returns void language plpgsql
    security invoker set default_transaction_isolation='repeatable read' set search_path=pg_catalog,pg_temp as $probe$
    begin
      if current_setting('transaction_isolation') <> 'repeatable read' then raise exception 'expected isolation'; end if;
      perform os.${invoke};
    end $probe$;
    revoke all on function os.${name}(uuid,text) from public;
    grant execute on function os.${name}(uuid,text) to authenticated;
    notify pgrst, 'reload schema'`);
  try {
    const run = (r: string) => still(w, () => rpc(name, { p: id, r }));
    const until = performance.now() + 15000;
    let answer = await run("Vora");
    while (answer.status === 404 && performance.now() < until) {
      await pause(100);
      answer = await run("Vora");
    }
    refused(door, answer, "law.read_committed");
    refused(door, await run(""), "22023");
    refused(door, await run(risky), "law.read_committed");
  } finally { await w.owner.query(`drop function os.${name}(uuid,text); notify pgrst, 'reload schema'`); }
}

export function hisAnswers(test: Step) {
  choices(test);
  verdicts(test);
  terminalVerdict(test);
  for (const door of [choose, write] as const) {
    check(test, "H8 Strangers, the service and forged claims / " + door, async w => {
      const seat = await question(w);
      await strangers(w, door, door === choose ? pick(seat.id) : verdict(w, seat.job));
    });
    check(test, "H9 Shape before repeatable read before private words / " + door, async w => {
      const seat = await question(w);
      await isolation(w, door, door === choose ? seat.id : seat.job);
    });
  }
}

export function terminalVerdict(test: Step, beforeRelease = false) {
  const state = beforeRelease ? "delivered" : "cancelled";
  check(test, "H6 A " + state + " job takes a verdict without a desk entry, a neighbouring number is absent", async w => {
    const maker = await start(w);
    expect(await make(w, maker.run, "blue")).toBe(1);
    await end(w, maker.run);
    if (!beforeRelease) {
      await deny(w, call("job_transition", maker.job, "delivered", w.actor, null, null), "job.no_completion", w.owner);
    }
    await move(w, "job", maker.job, state);
    await question(await neighbour(w), "choice", true);
    const q = verdict(w, maker.job);
    await rejectHis(w, write, q, "artifact.no_such");
    const last = { ...q, artifact: 1, words: "ç".repeat(4000) };
    const ids = await beforeLooks(w);
    const reply = await rpc(write, last);
    expect(reply).toEqual({ status: 200, body: expect.any(Number) });
    await looks(w, maker.job, ids, 1);
    expect(await still(w, () => rpc(write, last))).toEqual(reply);
    expect(await one(w.reader, "select words,artifact from os.verdicts where job_id=$1", [maker.job]))
      .toEqual({ words: last.words, artifact: 1 });
    expect((await w.reader.query("select number from os.desk_entries where job_id=$1 and kind='answer'", [maker.job])).rows)
      .toEqual([]);
    await status(w, maker.job, state);
  });
}
