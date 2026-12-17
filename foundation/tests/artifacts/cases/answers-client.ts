import { expect } from "vitest";
import {
  add, authority, channel, client, deal, order, source, use, type Scene, type Step, type Row,
} from "../../birth/fixtures/scene.ts";
import { plant } from "../../birth/fixtures/work.ts";
import { beforeLooks, looks, resumed, status } from "../../halal/fixtures/answers.ts";
import { anAccountMade, signedIn, theAccountRemoved } from "../../identity/fixtures/the-platform.ts";
import { job, move, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { held, met, sentBack } from "../fixtures/decision.ts";
import { ask, check, end, gate, make, open, rejected, risky, rpc, start, still } from "../fixtures/world.ts";
import {
  approval, datedDesigns, failAfter, give, message, neighbour, question, refuse, said,
  type Message, type Question,
} from "../fixtures/answers.ts";

const early = "2023-01-01T23:59:59.999999Z";
const late = "2023-01-02T00:00:00.000001Z";
const wrongPerson = "approval.not_authorised";
const wrongRoute = "approval.channel_not_theirs";

async function record(w: Scene, seat: Question, q: Message) {
  const ids = await beforeLooks(w);
  const wakes = w.wakes.length;
  const result = [q.approved ? "approved" : "refused"];
  expect(await give(w, q)).toEqual(result);
  await looks(w, seat.job, ids, 2);
  expect(w.wakes.slice(wakes)).toEqual([{ pid: expect.any(Number), payload: "" }]);
  expect(await one(w.reader, "select * from os.approvals where ask_id=$1", [seat.id])).toEqual({
    ask_id: seat.id, kind: "approval", job_id: seat.job, artifact: 2, company_id: w.company, client_id: w.client,
    deal_id: w.deal, source_id: q.source, use_id: q.use, channel_id: w.channel, authority_id: q.authority,
    contact_id: w.contact, party_id: w.party, given_by: w.giver, approved: q.approved, words: q.words,
    source_key: q.source_key, digest: q.digest, said_at: new Date(said), given_at: expect.any(Date),
  });
  expect(await one(w.reader, `select e.actor_id,e.payload,a.id as alert from os.events e
    left join os.alerts a on a.event_id=e.id where e.job_id=$1 and e.type='approval.answered'`,
    [seat.job])).toEqual({ actor_id: w.giver, alert: null, payload: { ask: seat.id, approved: q.approved } });
  expect(await one(w.reader, `select actor_id,headline,body::jsonb->'answers'->0 item from os.desk_entries
    where job_id=$1 and kind='answer'`, [seat.job])).toEqual({
    actor_id: w.giver, headline: "Answered by the CEO: 0, by the client: 1",
    item: { of: "approval", about: "Zen", approved: q.approved, artifact: 2, words: null,
      unread: q.words !== null, at: expect.any(String) },
  });
  await status(w, seat.job, "waiting", "approval");
  expect(await still(w, () => give(w, q))).toEqual(result);
  await resumed(w, seat.job);
  expect(await scalar(w.owner, "fn_gate_met", seat.part)).toBe(q.approved ? 2 : null);
  expect((await w.owner.query("select number, approved from os.fn_artifacts($1) order by number", [seat.job])).rows)
    .toEqual([{ number: 1, approved: false }, { number: 2, approved: q.approved }, { number: 3, approved: false }]);
}

// Let the unmodified message pass through every write in its own
// transaction. Roll that back so the same question can be judged again.
async function control(w: Scene, q: Message) {
  await still(w, async () => {
    await w.owner.query("begin");
    try {
      expect(await give(w, q)).toEqual(["approved"]);
      expect(await one(w.owner, "select ask_id,approved from os.approvals where ask_id=$1", [q.ask]))
        .toEqual({ ask_id: q.ask, approved: true });
    } finally { await w.owner.query("rollback"); }
  });
}

async function changeOne(w: Scene, q: Message, changes: Row, rule: string) {
  expect(Object.keys(changes)).toHaveLength(1);
  await control(w, q);
  await refuse(w, q, changes, rule);
}

function conditions(test: Step) {
  const variations = [
    ["authority", wrongPerson, (w: Scene) => authority(w, { ends_at: said })],
    ["use", wrongRoute, (w: Scene) => use(w, w.neighbour)],
    ["deal", "approval.other_deal", (w: Scene) => deal(w)],
    ["artifact", "approval.other_version", () => 1],
  ] as const;
  for (const [field, rule, wrong] of variations) {
    check(test, "K11 Change just one fact, restore it, then resume / " + field, async w => {
      const seat = await question(w, "approval");
      await sentBack(w, seat.run);
      const q = message(w, seat.id);
      await refuse(w, q, { [field]: await wrong(w) }, rule);
      await record(w, seat, q);
    });
  }

  check(test, "K1 Only the sender changes, including either side of the authority interval", async w => {
    const seat = await question(w, "approval");
    const q = message(w, seat.id);
    for (const ends_at of [early, said])
      await changeOne(w, q, { authority: await authority(w, { ends_at }) }, wrongPerson);
    const contact = await add(w, "contacts", { party_id: w.party, name: "Vora" });
    const grant = await authority(w, { contact_id: contact });
    await changeOne(w, q, { authority: grant }, wrongPerson);
    const giver = await add(w, "principals", { kind: "external", contact_id: contact });
    await control(w, { ...q, authority: grant });
    await changeOne(w, q, { authority: await authority(w, { contact_id: contact, starts_at: late,
      ends_at: "2023-01-03T00:00:00Z" }) }, wrongPerson);
    const other = await neighbour(w);
    await changeOne(w, q, { authority: other.authority }, wrongPerson);
    await changeOne(w, q, { source: await source(w, w.channel, other.party) }, wrongPerson);
    await control(w, q);
    await one(w.owner, "update os.contacts set name=null,email=null,erased_at=now() where id=$1 returning id", [w.contact]);
    await refuse(w, q, {}, wrongPerson);
    // A second authorised contact of this client can answer for the first.
    await record({ ...w, contact, giver }, seat, { ...q, authority: grant });
  });

  check(test, "K2 Use, deal, version and instant vary alone, then together in refusal order", async w => {
    const seat = await question(w, "approval");
    const q = message(w, seat.id);
    expect(await one(w.reader, `select a.made_at < $2 and $2 < s.asked_at quick
      from os.asks s join os.artifacts a using(job_id) where s.id=$1 and a.number=2`, [seat.id, said]))
      .toEqual({ quick: true });
    const theirs = await use(w, w.neighbour);
    for (const route of [theirs, await use(w, null, { company_id: w.otherCompany }),
      await use(w, null, { ends_at: early }), await use(w, null, { ends_at: said }),
      await use(w, w.client, { starts_at: late, ends_at: "2023-01-03T00:00:00Z" })])
      await changeOne(w, q, { use: route }, wrongRoute);
    const otherChannel = await channel(w);
    await changeOne(w, q, { use: await use(w, null, { channel_id: otherChannel }) }, "22023");
    await changeOne(w, q, { source: await source(w, otherChannel) }, "22023");
    const second = await deal(w);
    await changeOne(w, q, { deal: second }, "approval.other_deal");
    await changeOne(w, q, { artifact: 1 }, "approval.other_version");
    for (const said_at of ["2022-12-31T23:59:59.999999Z", "2023-01-01T00:00:00Z"])
      await changeOne(w, q, { said_at }, "approval.other_version");
    await refuse(w, q, { deal: second, artifact: 1 }, "approval.other_deal");
    await refuse(w, q, { use: theirs, deal: second, artifact: 1 }, wrongRoute);
    await refuse(w, q, { authority: await authority(w, { ends_at: early }), use: theirs, deal: second, artifact: 1 }, wrongPerson);
    await record(w, seat, { ...q, authority: await authority(w, { starts_at: said, ends_at: late }),
      use: await use(w, w.client, { starts_at: said, ends_at: late }), source: await source(w, w.channel, w.party) });
  });

  check(test, "K3 Relationship starts one microsecond after the message", async w => {
    const party = await add(w, "parties", { kind: "organisation", name: "Liva" });
    const id = w.id();
    await client(w, id, w.company, party, late);
    const contact = await add(w, "contacts", { party_id: party, name: "Vora" });
    const giver = await add(w, "principals", { kind: "external", contact_id: contact });
    const other = { ...w, party, contact, giver, client: id, deal: await deal(w, { client_id: id }),
      authority: await authority(w, { relationship_id: id, contact_id: contact, party_id: party }) };
    // Birth is after the relationship started, the approval refers to an earlier instant.
    const maker = await start(other, { ...order(other), said_at: "2023-01-03T00:00:00Z" });
    await datedDesigns(other, maker.run);
    const seat = await gate(other, maker.job, "approval");
    const q = message(other, await ask(other, seat.run, "approval", [2]));
    await refuse(other, q, {}, wrongPerson);
    expect(await give(other, { ...q, said_at: late })).toEqual(["approved"]);
  });

  check(test, "K4 A client job with no birth cannot borrow a signed deal", async w => {
    // The current birth always records a deal for client work. Exercise
    // the missing join with an owner's job of the earlier table shape.
    const real = await question(w, "approval");
    const parent = await job(w, { owner_id: w.worker, came_through: "client" });
    await move(w, "job", parent, "routed");
    await datedDesigns(w, await take(w, await open(w, parent)));
    const seat = await gate(w, parent, "approval");
    const q = message(w, await ask(w, seat.run, "approval", [2]));
    await refuse(w, q, {}, "approval.other_deal");
    await record(w, real, { ...q, ask: real.id });
  });
}

function replays(test: Step) {
  check(test, "K5 A quick yes survives replay and the job ending, all arguments matter", async w => {
    const seat = await question(w, "approval");
    await sentBack(w, seat.run);
    const q = { ...message(w, seat.id), words: "Zelu" };
    await record(w, seat, q);
    await move(w, "job", seat.job, "cancelled");
    expect(await still(w, () => give(w, q))).toEqual(["approved"]);
    for (const change of [{ digest: "ab".repeat(32) }, { words: "Vona" }, { approved: false }, { words: null },
      { artifact: 3 }, { deal: await deal(w) }, { use: await use(w, w.client) },
      { authority: await authority(w, { ends_at: late }) }, { said_at: late }])
      await refuse(w, q, change, "approval.message_changed");
    await refuse(w, q, { source_key: w.id() }, "approval.answered");
    await refuse(w, q, { words: risky }, "approval.looks_secret");
    const next = await question({ ...w, deal: await deal(w) }, "approval");
    await refuse(w, q, { ask: next.id }, "approval.message_changed");
  });

  check(test, "K6 One number on two sources, mirrored clients, only the offered job gets its answer", async w => {
    const other = await neighbour(w);
    const seat = await question(w, "approval");
    const twin = await question(other, "approval", true);
    const q = message(w, seat.id);
    const b = { ...message(other, twin.id), source_key: q.source_key, digest: "bc".repeat(32), words: "Vixa" };
    await refuse(w, q, { ask: twin.id, deal: other.deal }, wrongPerson);
    expect(await give(w, q)).toEqual(["approved"]);
    await refuse(w, b, {}, "approval.message_changed");
    expect(await give(other, { ...b, source: await source(w, w.channel, other.party), approved: false })).toEqual(["refused"]);
    for (const [s, person, words, approved] of [[seat, w.giver, null, true], [twin, other.giver, "Vixa", false]] as const) {
      expect(await one(w.reader, "select given_by,words,approved from os.approvals where job_id=$1", [s.job]))
        .toEqual({ given_by: person, words, approved });
      expect(await one(w.owner, "select approved from os.fn_artifacts($1) where number=2", [s.job])).toEqual({ approved });
      expect(await one(w.owner, "select body::jsonb->'answers'->0 item from os.fn_answers($1)", [s.job])).toMatchObject({
        item: { of: "approval", about: s === seat ? "Zen" : "Vox", artifact: 2, approved, unread: words !== null, words: null },
      });
    }
  });

  check(test, "K14 A later version of the same name inherits no approval", async w => {
    const seat = await question(w, "approval");
    await record(w, seat, message(w, seat.id));
    await end(w, seat.run);
    const run = await take(w, await open(w, seat.job));
    expect(await make(w, run, "green", 1, "Next")).toBe(4);
    await end(w, run);
    expect((await w.owner.query("select number,approved,in_force from os.fn_artifacts($1) where name='green' order by number",
      [seat.job])).rows).toEqual([
      { number: 2, approved: true, in_force: false },
      { number: 4, approved: false, in_force: true },
    ]);
  });

  check(test, "K13 Latest answer for the version, separate answers for its two gates", async w => {
    const first = await question(w, "approval");
    await record(w, first, message(w, first.id));
    expect(await scalar(w.engine, "run_end", first.run, "done")).toBe("done");
    const later = await gate(w, first.job, "approval");
    const id = await ask(w, later.run, "approval", [2], "Vox");
    const q = { ...message(w, id), approved: false, words: "Vora", said_at: late };
    expect(await give(w, q)).toEqual(["refused"]);
    expect(await still(w, () => give(w, q))).toEqual(["refused"]);
    await resumed(w, first.job);
    expect(await scalar(w.owner, "fn_gate_met", first.part)).toBe(2);
    expect(await scalar(w.owner, "fn_gate_met", later.part)).toBeNull();
    expect((await w.owner.query("select number from os.fn_artifacts($1) where approved", [first.job])).rows).toEqual([]);
  });

  check(test, "K7 A no resumes the job with no approval, an ended job takes no first answer", async w => {
    const seat = await question(w, "approval");
    await sentBack(w, seat.run);
    await record(w, seat, { ...message(w, seat.id), approved: false, words: "Pi".repeat(2000) });
    await move(w, "job", seat.job, "cancelled");
    const other = { ...w, deal: await deal(w) };
    const next = await question(other, "approval");
    await move(other, "job", next.job, "cancelled");
    await refuse(other, message(other, next.id), {}, "approval.job_ended");
    await refuse(other, message(other, next.id), { artifact: 1 }, "approval.job_ended");
  });
}

function chronology(test: Step) {
  for (const [first, instant, label] of [
    [false, early, "yes one microsecond before no"],
    [false, said, "yes simultaneous with no"],
    [false, late, "yes one microsecond after no"],
    [true, early, "no one microsecond before yes"],
  ] as const) {
    check(test, "K16 Opposite answers on one version / " + label, async w => {
      const seat = await question(w, "approval");
      const original = { ...message(w, seat.id), approved: first, words: first ? null : "Revise" };
      await sentBack(w, seat.run);
      await record(w, seat, original);
      const run = await take(w, seat.part);
      const id = await ask(w, run, "approval", [2], "Again");
      await sentBack(w, run);
      const next = { ...message(w, id), approved: !first, words: first ? "Revise" : null, said_at: instant };
      if (instant !== late) {
        await refuse(w, next, {}, "approval.overtaken");
        await held(w, seat.job, "approval");
        await met(w, seat.part, null);
        expect(await one(w.owner, "select approved from os.fn_artifacts($1) where number=2", [seat.job]))
          .toEqual({ approved: first });
      } else {
        expect(await give(w, next)).toEqual(["approved"]);
        expect(await still(w, () => give(w, next))).toEqual(["approved"]);
        await resumed(w, seat.job);
        await met(w, seat.part, 2);
        expect(await one(w.owner, "select approved from os.fn_artifacts($1) where number=2", [seat.job]))
          .toEqual({ approved: true });
        await end(w, await take(w, seat.part));
      }
    });
  }

  for (const scope of ["another version", "another job"]) {
    check(test, "K17 A later no stays with its job and version / " + scope, async w => {
      const seat = await question(w, "approval");
      await record(w, seat, { ...message(w, seat.id), approved: false, words: "Revise" });
      let next: Message;
      if (scope === "another version") {
        const maker = await take(w, await open(w, seat.job));
        await plant(w, "before insert", "artifacts", "new.made_at := '2023-01-01 01:00:00+00';", async () => {
          expect(await make(w, maker, "green", 1, "Next")).toBe(4);
        });
        await end(w, maker);
        await sentBack(w, seat.run);
        const id = await ask(w, await take(w, seat.part), "approval", [4]);
        next = { ...message(w, id), artifact: 4, said_at: early };
      } else {
        const other = { ...w, deal: await deal(w) };
        const twin = await question(other, "approval", true);
        next = { ...message(other, twin.id), said_at: early };
      }
      expect(await give(w, next)).toEqual(["approved"]);
      expect(await still(w, () => give(w, next))).toEqual(["approved"]);
      expect(await one(w.reader, "select artifact,approved from os.approvals where ask_id=$1", [next.ask]))
        .toEqual({ artifact: next.artifact, approved: true });
      expect(await one(w.owner, "select approved from os.fn_artifacts($1) where number=2", [seat.job]))
        .toEqual({ approved: false });
    });
  }
}

export function clientAnswers(test: Step) {
  chronology(test);
  conditions(test);
  replays(test);
  check(test, "K15 The data API denies approval to the CEO, a stranger and an anonymous caller", async w => {
    const seat = await question(w, "approval");
    const q = message(w, seat.id);
    const door = "fn_approval_give";
    const denied = { status: 403, body: { code: "42501", message: "permission denied for function " + door } };
    expect(await still(w, () => rpc(door, q))).toMatchObject(denied);
    const account = await anAccountMade("vexa");
    try {
      const other = await signedIn(account);
      expect(await still(w, () => rpc(door, q, other))).toMatchObject(denied);
    } finally { expect(await theAccountRemoved(account.id)).toMatch(/^2\d\d /); }
    expect(await still(w, () => rpc(door, q, "the anon key")))
      .toMatchObject({ status: 401, body: { code: "42501" } });
    expect(await give(w, q)).toEqual(["approved"]);
  });

  check(test, "K8 Shape, isolation, private text, permissions and faults at every write", async w => {
    const seat = await question(w, "approval");
    const q = message(w, seat.id);
    for (const field of Object.keys(q).filter(k => k !== "words")) await refuse(w, q, { [field]: null }, "22023");
    const changes: Row[] = [{ approved: false }, { said_at: "infinity" }, { said_at: "2999-01-01" },
      { digest: "AD".repeat(32) }, { digest: "f".repeat(63) }, { digest: "z".repeat(64) },
      { source_key: "" }, { source_key: "z\nv" }, { source_key: "ç".repeat(501) }];
    for (const words of ["", " ", "\t\u00ad", "Z\u{E007F}", "ç".repeat(4001)]) changes.push({ words });
    for (const change of changes) await refuse(w, q, change, "22023");
    await refuse(w, q, { words: risky }, "approval.looks_secret");
    await refuse(w, q, { words: risky, artifact: 1 }, "approval.looks_secret");
    for (const [change, rule] of [[{}, "law.read_committed"], [{ words: risky }, "law.read_committed"],
      [{ words: "" }, "22023"]] as const) {
      await w.owner.query("begin isolation level repeatable read");
      try { await refuse(w, q, change, rule); }
      finally { await w.owner.query("rollback"); }
    }
    expect(await still(w, () => rejected(w.engine, approval(q)))).toMatchObject({ code: "42501" });
    for (const table of ["approvals", "events", "desk_entries"])
      await failAfter(w, table, () => rejected(w.owner, approval(q)));
    expect(await give(w, q)).toEqual(["approved"]);
  });
}
