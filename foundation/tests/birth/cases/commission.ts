import { decide } from "../../halal/fixtures/answers.ts";
import { check, clear, doubt } from "../fixtures/screened.ts";
import { expect } from "vitest";
import { job, move, one, take } from "../../runs/fixtures/stage.ts";
import { onlyPart, version } from "../fixtures/work.ts";
import { transaction } from "../../memory/fixtures/doors.ts";
import {
  again, asOwner, born, client, deal, mail, order, own, put, refuse, type Row, type Scene, type Step,
} from "../fixtures/scene.ts";

async function branch(w: Scene, mode: "client" | "order" | "own") {
  const outside = mode === "client";
  const personal = mode === "own";
  const args = outside ? mail(w) : personal ? own(w) : order(w);
  const id = await born(w, args);
  const giver = outside ? (await one(w.reader,
    "select id from os.principals where kind='external' and contact_id=$1", [w.contact])).id : w.ceo;
  const common = {
    company_id: w.company, client_id: personal ? null : w.client, own: personal,
    giver_id: giver, job_type_id: w.type, came_through: outside ? "client" : "ceo",
  };
  const row = await one(w.reader, "select * from os.jobs where id=$1", [id]);
  expect(row).toEqual({ ...common, id, owner_id: w.worker, priority: 0, book_id: w.book,
    status: "routed", status_event_id: expect.any(String), value_tier: "normal", waits_on: null,
    wake_at: null, not_after: null, due_at: null });
  const receipt = await one(w.reader, "select * from os.job_births where job_id=$1", [id]);
  expect(receipt).toEqual({ ...common, job_id: id, deal_id: personal ? null : w.deal, turn: personal ? null : 1,
    contact_id: outside ? w.contact : null, party_id: outside ? w.party : null,
    authority_id: args.authority, use_id: args.use, source_id: args.source,
    channel_id: outside ? w.channel : null, digest: args.digest, source_key: args.source_key,
    said_at: new Date("2022-01-01T00:00:00Z"), born_at: expect.any(Date) });
  expect((await w.reader.query("select type from os.events where job_id=$1 order by id", [id]))
    .rows.map(e => e.type)).toEqual(["job.opened", "part.opened", "part.ready", "part.opened", "job.routed"]);
  expect(await one(w.reader, `select actor_id,run_id,company_id,client_id,payload,look_failed
    from os.events where job_id=$1 and type='job.opened'`, [id])).toEqual({
    actor_id: args.actor, run_id: null, company_id: w.company, client_id: common.client_id,
    payload: { through: common.came_through }, look_failed: null,
  });
  expect(await one(w.reader, "select type,payload from os.events where job_id=$1 and id=$2", [id, row.status_event_id]))
    .toEqual({ type: "job.routed", payload: { from: "received" } });
  expect((await w.reader.query("select id from os.screenings where job_id=$1", [id])).rows).toEqual([]);
  const parts = await w.reader.query(`select p.id,p.rule,p.status,p.attempts,p.agent_id,d.needs_id
    from os.parts p left join os.part_dependencies d on d.part_id=p.id
    where p.job_id=$1 order by p.rule nulls last`, [id]);
  expect(parts.rows).toEqual([
    { id: expect.any(String), rule: "halal.screen", status: "ready", attempts: 0, agent_id: null, needs_id: null },
    { id: expect.any(String), rule: null, status: "waiting", attempts: 0, agent_id: w.agent, needs_id: parts.rows[0].id },
  ]);
  const kinds = (await w.reader.query("select kind from os.desk_entries where job_id=$1 order by number", [id]))
    .rows.map(r => r.kind);
  expect(kinds).toEqual(personal ? ["brief", "terms", "spec", "spec"] : ["brief", "terms", "card", "spec", "spec"]);
  const messages = await w.reader.query(`select topic,count(*)::int as n,bool_and(event='look'
    and private and extension='broadcast' and payload=jsonb_build_object('id',id)) as clean
    from realtime.messages where topic=any($1) group by topic order by topic`, [["os:company:" + w.company, "os:job:" + id]]);
  expect(messages.rows).toEqual([
    { topic: "os:company:" + w.company, n: 1, clean: true },
    { topic: "os:job:" + id, n: personal ? 9 : 10, clean: true },
  ]);
}

const sold = ["company", "job_type", "output", "done", "measure", "value_tier"];
const external = ["source", "use", "authority", "digest"];
const common = ["actor", "came_through", "source_key", "said_at", "headline", "words"];
export function commission(test: Step) {
  check(test, "C1 Signed mail", w => branch(w, "client"));
  check(test, "C1c Signing and speech after BEGIN use the wall clock", async w => {
    await w.owner.query("begin");
    const { start } = await one(w.owner, "select transaction_timestamp()::text as start,pg_current_xact_id()");
    const id = await asOwner(async owner => {
      const { at } = await one(owner, "select clock_timestamp()::text as at");
      return deal({ ...w, owner }, { signed_at: at });
    });
    const { said_at, later } = await one(w.owner,
      "select clock_timestamp()::text as said_at,signed_at>$1 as later from os.deals where id=$2", [start, id]);
    expect(later).toBe(true);
    const job = await born(w, { ...mail(w), deal: id, said_at });
    await w.owner.query("commit");
    expect(await one(w.reader, "select job_id from os.job_births where deal_id=$1", [id])).toEqual({ job_id: job });
  });
  check(test, "C1b Mail sent before signing is born once the deal is signed", async w => {
    const q = mail(w);
    await refuse(w, { ...q, deal: null }, "birth.no_commission");
    await born(w, { ...q, deal: await deal(w, { signed_at: "2023-01-01T00:00:00Z" }) });
  });

  check(test, "C2 His commissioned order", w => branch(w, "order"));
  check(test, "C2b The CEO gives the order and the answering master acts on every birth event", async w => {
    const parent = await born(w, own(w));
    await clear(w, parent);
    const run = await take(w, await onlyPart(w, parent));
    await version(w, [w.otherSeat]);
    const id = await born(w, { ...order(w), actor: w.worker, run });
    expect(await one(w.reader, `select j.giver_id,b.giver_id as recorded from os.jobs j
      join os.job_births b on b.job_id=j.id where j.id=$1`, [id])).toEqual({ giver_id: w.ceo, recorded: w.ceo });
    const events = await w.reader.query("select type,actor_id,run_id from os.events where job_id=$1 order by id", [id]);
    expect(events.rows).toEqual(["job.opened", "part.opened", "part.ready", "part.opened", "job.routed", "job.waiting"]
      .map(type => ({ type, actor_id: w.worker, run_id: run })));
  });

  check(test, "C3 His own work", w => branch(w, "own"));

  check(test, "C4 Required and forbidden arguments", async w => {
    const yes: Row = { ...own(w), source: w.source, use: w.use, authority: w.authority,
      digest: "a".repeat(64), due_at: "2030-01-01T00:00:00Z", deal: w.deal };
    for (const [q, required, empty] of [
      [mail(w), external, [...sold, "due_at"]],
      [order(w), ["deal"], [...sold, "due_at", ...external]],
      [own(w), sold, [...external, "deal"]],
    ] as const) {
      for (const k of [...common, ...required]) await refuse(w, { ...q, [k]: null }, "22023");
      for (const k of empty) await refuse(w, { ...q, [k]: yes[k] }, "22023");
    }
    for (const k of ["company", "job_type"]) await refuse(w, { ...mail(w), deal: null, [k]: yes[k] }, "22023");
    await refuse(w, { ...mail(w), ...own(w), came_through: "client", actor: w.service,
      source: w.source, use: w.use, authority: w.authority, digest: yes.digest }, "22023");
    const parent = await born(w, own(w));
    await clear(w, parent);
    const id = await onlyPart(w, parent);
    await refuse(w, { ...mail(w), run: await take(w, id) }, "22023");
  });

  check(test, "C5 Text and list boundaries", async w => {
    for (const k of ["headline", "words", "budget", "source_key", "output", "done", "measure", "value_tier"]) {
      for (const v of ["", " ", "\u200b"]) await refuse(w, { ...own(w), [k]: v }, "22023");
    }
    for (const k of ["output", "done", "measure", "value_tier"]) {
      await refuse(w, { ...mail(w), [k]: "" }, "22023");
    }
    await refuse(w, { ...order(w), digest: "" }, "22023");
    for (const digest of ["", "a".repeat(63), "a".repeat(65), "F".repeat(64), "z".repeat(64)]) {
      await refuse(w, { ...mail(w), digest }, "22023");
    }
    for (const change of [
      { came_through: "alien" }, { headline: "a".repeat(201) }, { headline: "\u00a0lead" },
      { headline: "trail\ufeff" }, { headline: "a\u2028b" }, { source_key: "a\nb" },
      { said_at: "-infinity" }, { said_at: "infinity" }, { value_tier: "gold" },
      { due_at: "1999-12-31T23:59:59Z" }, { due_at: "10000-01-01 00:00:00+00" }, { due_at: "infinity" },
      { budget: "a".repeat(201) }, { budget: "a\nb" }, { budget: " x" },
      ...["output", "done", "measure"].map(k => ({ [k]: "a".repeat(1001) })),
      ...[[], [""], [null], ["a\nb"], [" x"], [["one"], ["two"]], "[0:0]={one}",
        ["a".repeat(301)], Array(21).fill("a")].map(assumptions => ({ assumptions })),
    ]) await refuse(w, { ...own(w), ...change }, "22023");
    const long = "𐀀".repeat(1000);
    await born(w, { ...own(w), headline: "𐀀".repeat(200), budget: "x".repeat(200),
      assumptions: Array(20).fill("a".repeat(300)), output: long, done: long, measure: long,
      due_at: "9999-12-31T23:59:59Z" });
    await born(w, { ...own(w), due_at: "2000-01-01T00:00:00Z" });
  });

  check(test, "C5b Due years at the door follow UTC across local New Year", async w => {
    for (const zone of ["Pacific/Chatham", "America/New_York"]) {
      await w.owner.query("select set_config('TimeZone',$1,false)", [zone]);
      await refuse(w, { ...own(w), due_at: "1999-12-31T23:59:59Z" }, "22023");
      await born(w, { ...own(w), due_at: "2000-01-01T00:00:00Z" });
      await born(w, { ...own(w), due_at: "9999-12-31T23:59:59Z" });
      await refuse(w, { ...own(w), due_at: "10000-01-01 00:00:00+00" }, "22023");
    }
  });

  check(test, "C6 One refusal for every missing commission", async w => {
    const other = w.id();
    await client(w, other, w.otherCompany, w.party);
    const q = mail(w);
    const noCommission = async (args: Row) => {
      const { code, message, detail, hint } = await refuse(w, args, "birth.no_commission");
      return { code, message, detail, hint };
    };
    const missing = await noCommission({ ...q, deal: null });
    for (const alternative of [w.missing, await deal(w, { client_id: w.neighbour }),
      await deal(w, { client_id: other, company_id: w.otherCompany }),
      await deal(w, { ends_at: "2023-01-01T00:00:00Z" }),
      await deal(w, { signed_at: (await one(w.owner, "select clock_timestamp()+interval '1 day' as tomorrow")).tomorrow })]) {
      expect(await noCommission({ ...q, deal: alternative })).toStrictEqual(missing);
    }
    const job = await born(w, q);
    await clear(w, job);
    await take(w, await onlyPart(w, job));
    expect(await noCommission({ ...mail(w), deal: null })).toStrictEqual(missing);
    await refuse(w, mail(w), "birth.deal_has_a_job");
    await refuse(w, order(w), "birth.deal_has_a_job");
    await move(w, "job", job, "cancelled");
    await refuse(w, mail(w), "birth.deal_has_a_job");
    await w.owner.query("update os.deals set ends_at=clock_timestamp() where id=$1", [w.deal]);
    expect(await noCommission(mail(w))).toStrictEqual(missing);
    expect(await noCommission(order(w))).toStrictEqual(missing);
  });

  check(test, "C6b His no after the screening run ends frees the deal for a corrected message", async w => {
    const original = mail(w);
    const first = await born(w, original);
    const question = await doubt(w, first);
    const corrected = { ...mail(w), words: "Zimor", digest: "cd".repeat(32) };
    await refuse(w, corrected, "birth.deal_has_a_job");
    expect(await decide(question, false, "Lovri")).toEqual({ status: 200, body: "refused" });
    await again(w, original, first);
    const second = await born(w, corrected);
    expect((await w.reader.query(`select b.turn, j.id, j.status from os.job_births b
      join os.jobs j on j.id=b.job_id where b.deal_id=$1 order by b.turn`, [w.deal])).rows).toEqual([
      { turn: 1, id: first, status: "cancelled" }, { turn: 2, id: second, status: "routed" },
    ]);
    await move(w, "job", second, "cancelled");
    await refuse(w, order(w), "birth.deal_has_a_job");
  });

  check(test, "C7 Closed producers and tiers", async w => {
    for (const came_through of ["clock", "revenue", "owner"]) {
      await refuse(w, { ...own(w), came_through }, "birth.door_closed");
    }
    for (const value_tier of ["simple", "valuable"]) {
      const id = await deal(w, { value_tier });
      await refuse(w, { ...mail(w), deal: id }, "birth.tier_closed");
      await refuse(w, { ...order(w), deal: id }, "birth.tier_closed");
      await refuse(w, { ...own(w), value_tier }, "birth.tier_closed");
    }
  });

  for (const field of ["company", "job_type", "actor", "run", "service as agent", "agent as service"]) {
    check(test, "C9 Invalid identity alone and before no_master / " + field, async w => {
      const q = field === "agent as service" ? mail(w) : own(w);
      const fault = field === "agent as service" ? { actor: w.worker }
        : field === "service as agent" ? { actor: w.service } : { [field]: w.missing };
      await refuse(w, { ...q, ...fault }, "22023");
      await one(w.owner, "update os.agents set status='suspended' where id=$1 returning id", [w.agent]);
      await refuse(w, q, "birth.no_master");
      await refuse(w, { ...q, ...fault }, "22023");
    });
  }

  check(test, "C8 The first fault wins", async w => {
    const q = mail(w);
    const future = "9999-01-01T00:00:00Z";
    const rr = "begin isolation level repeatable read";
    for (const [changes, rule] of [
      [{}, "law.read_committed"], [{ words: "" }, "22023"], [{ said_at: future }, "law.read_committed"],
    ] as const) {
      await transaction(w.owner, async () => { await refuse(w, { ...q, ...changes }, rule); }, rr);
    }
    await refuse(w, { ...own(w), came_through: "clock", said_at: future }, "22023");
    await refuse(w, { ...own(w), came_through: "owner", words: "" }, "22023");
    await refuse(w, { ...q, said_at: future }, "22023");
    await refuse(w, { ...q, authority: w.missing }, "22023");
    await refuse(w, { ...q, use: w.missing }, "22023");
    await refuse(w, { ...q, source: w.missing }, "22023");
    await born(w, q);
    await refuse(w, { ...q, authority: w.missing }, "22023");
    await refuse(w, { ...q, use: w.missing }, "22023");
    await w.owner.query("update os.contact_authorities set ends_at=$1 where id=$2", [q.said_at, w.authority]);
    await refuse(w, { ...q, words: "Different" }, "birth.source_reused");
    await w.owner.query("update os.channel_uses set ends_at=$1 where id=$2", [q.said_at, w.use]);
    await refuse(w, mail(w), "birth.not_authorised");
    // A standing high-tier commission cannot be made through a stage-one door.
    // The owner supplies the pair to put steps 6 and 7 in competition.
    const high = await deal(w, { value_tier: "valuable" });
    const existing = await job(w, { giver_id: w.ceo, value_tier: "valuable", owner_id: w.worker });
    await put(w, "job_births", { job_id: existing, job_type_id: w.type, company_id: w.company,
      client_id: w.client, came_through: "ceo", giver_id: w.ceo, deal_id: high, turn: 1,
      source_key: w.id(), said_at: q.said_at, born_at: q.said_at });
    await refuse(w, { ...order(w), deal: high }, "birth.deal_has_a_job");
    await w.owner.query("update os.agents set status='suspended' where id=$1", [w.agent]);
    await refuse(w, { ...own(w), value_tier: "simple" }, "birth.tier_closed");
    // The screener now has a principal. Remove it only for this check:
    // an active agent without a principal still cannot own a job.
    await one(w.owner, "delete from os.principals where agent_id=$1 returning id", [w.otherAgent]);
    await refuse(w, { ...own(w), job_type: w.otherType }, "birth.no_master");
  });
}
