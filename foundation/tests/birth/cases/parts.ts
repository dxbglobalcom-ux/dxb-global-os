import { check, clear, copyPlaces } from "../fixtures/screened.ts";
import { expect } from "vitest";
import { claim, job, move, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { refusal, rejected, transaction } from "../../memory/fixtures/doors.ts";
import { endings, meet } from "../../desk/fixtures/barrier.ts";
import {
  add, asOwner, born, check as plain, deny, finishUnconfigured, first, mail, order, own, pending, put, refuse, snapshot, typeRow,
  type Scene, type Step,
} from "../fixtures/scene.ts";
import { expand, onlyPart } from "../fixtures/work.ts";
import { called, open, opened } from "../fixtures/part-opening.ts";
import { before } from "./before.ts";

const ownerCalled = (w: Scene) => ({ ...called(w), seat_role: w.seat, agent: w.agent });

async function secondMaster(w: Scene) {
  // Opposite order to the scene's v4 ids, even if the random prefix ties.
  const agent = "ffffffff-ffff-ffff-ffff-" + w.id().slice(-12);
  const principal = "00000000-0000-0000-0000-" + w.id().slice(-12);
  await put(w, "agents", { id: agent, slug: w.id(), name: "Second", seat_role_id: w.seat,
    home_department_id: w.home, status: "active" });
  await put(w, "principals", { id: principal, kind: "agent", agent_id: agent });
  return { agent, principal };
}

async function master(w: Scene, id: string, principal: string, agent: string) {
  expect(await one(w.reader, `select j.owner_id,p.agent_id,p.seat_role_id from os.jobs j
    join os.parts p on p.job_id=j.id where j.id=$1 and p.origin='own'`, [id]))
    .toEqual({ owner_id: principal, agent_id: agent, seat_role_id: w.seat });
}

export function parts(test: Step) {
  expanded(test);

  check(test, "P2 Shape, seat and owner", async w => {
    const job = await born(w, order(w));
    const part = await onlyPart(w, job);
    const checkPart = { origin: "class", rule: "class.rule", seat_role: w.otherSeat };
    for (const change of [
      ...["job", "actor", "kind", "origin", "mandatory", "lane", "cap"].map(k => ({ [k]: null })),
      { kind: "other" }, { origin: "other" }, { lane: "wrong" }, { cap: 0 }, { reason: "extra" }, { rule: "extra" },
      { seat_role: w.seat }, { agent: w.agent }, { kind: "check", mandatory: false },
      { ...checkPart, mandatory: false }, { ...checkPart, rule: null }, { ...checkPart, rule: "invalid!" },
      { ...checkPart, rule: "a".repeat(65) }, { ...checkPart, reason: "extra" }, { ...checkPart, seat_role: null },
      { ...called(w), reason: null }, { ...called(w), reason: " " }, { ...called(w), reason: "a".repeat(501) },
      { ...called(w), rule: "extra" }, { ...called(w), kind: "plan" }, { ...called(w), agent: null },
      { needs: [] }, { needs: [null] }, { needs: [part, null] }, { needs: [part, part] }, { needs: [[part]] },
    ]) await deny(w, open(w, job, change), "22023");
    await deny(w, open(w, w.missing), "22023");
    for (const [q, rule] of [
      [open(w, job, { ...called(w), agent: null }), "22023"],
      [open(w, job), "law.read_committed"],
      [open(w, w.missing), "law.read_committed"],
    ] as const) {
      await transaction(w.owner, async () => { await deny(w, q, rule); }, "begin isolation level repeatable read");
    }
    await deny(w, open(w, job, ownerCalled(w)), "part.owner_called");
    await deny(w, open(w, job, { ...ownerCalled(w), needs: [w.missing] }), "part.owner_called");
    await deny(w, open(w, job, { ...called(w), agent: null, needs: [w.missing] }), "22023");
    await deny(w, open(w, job, { needs: [w.missing] }), "part.no_such_need");
    const screen = await clear(w, job);
    const run = await take(w, part);
    expect(await scalar(w.engine, "run_end", run, "done")).toBe("done");
    const helper = await opened(w, job, { ...called(w), needs: [part] });
    const edges = await w.reader.query(`select p.status,p.agent_id,p.seat_role_id,d.needs_id,p.reason
      from os.parts p join os.part_dependencies d on p.id=d.part_id where p.id=$1 order by d.needs_id`, [helper]);
    expect(edges.rows).toEqual([part, screen].sort().map(needs_id =>
      ({ status: "ready", agent_id: w.otherAgent, seat_role_id: w.otherSeat, needs_id, reason: "Inspect" })));
    await move(w, "job", job, "cancelled");
    await deny(w, open(w, job, { needs: [] }), "22023");
    await deny(w, open(w, job, { ...called(w), agent: null }), "22023");
    await transaction(w.owner, async () => { await deny(w, open(w, job), "law.read_committed"); },
      "begin isolation level repeatable read");
    await deny(w, open(w, job), "part.job_ended");
    await deny(w, open(w, job, ownerCalled(w)), "part.job_ended");
  });

  check(test, "P3 Foreign and broken needs", async w => {
    const job = await born(w, mail(w));
    const part = await onlyPart(w, job);
    await clear(w, job);
    const other = await onlyPart(w, await born(w, own(w)));
    await deny(w, open(w, job, { needs: [other] }), "part.no_such_need");
    const child = await opened(w, job, { needs: [part] });
    expect(await scalar(w.engine, "run_end", await take(w, part), "failed")).toBe("failed");
    expect(await one(w.reader, "select status from os.parts where id=$1", [child])).toEqual({ status: "blocked" });
    for (const needs of [[part], [child]]) await deny(w, open(w, job, { needs }), "part.dependency_broken");
    for (const needs of [[part, other], [other, part]]) await deny(w, open(w, job, { needs }), "part.no_such_need");
  });

  plain(test, "P4 Missing master or parts", async w => {
    const vacant = await add(w, "seat_roles", { name: "Vacant", wall: "walled", does: "Print", slug: w.id() });
    const noAgents = w.id();
    await typeRow(w, noAgents, vacant);
    await first(w, { job_type_id: noAgents });
    await refuse(w, { ...own(w), job_type: noAgents }, "birth.no_master");
    const q = { ...own(w), job_type: w.otherType };
    await first(w, { job_type_id: w.otherType });
    await refuse(w, q, "birth.no_master");
    const empty = w.id();
    await typeRow(w, empty);
    await refuse(w, { ...own(w), job_type: empty }, "birth.no_first_part");
    await one(w.owner, "update os.agents set status='suspended' where id=$1 returning id", [w.agent]);
    await refuse(w, mail(w), "birth.no_master");
  });

  check(test, "P5 Load across types, then agent id", async w => {
    const other = w.id();
    await typeRow(w, other);
    await copyPlaces(w, other);
    const a = await born(w, own(w));
    const b = await born(w, { ...own(w), job_type: other });
    await master(w, a, w.worker, w.agent);
    await master(w, b, w.worker, w.agent);
    const { principal, agent } = await secondMaster(w);
    await move(w, "job", a, "cancelled");
    await master(w, await born(w, own(w)), principal, agent);
    await master(w, await born(w, mail(w)), w.worker, w.agent);
  });

  loads(test);

  before(test);
  for (const end of endings) {
    check(test, "P6 The opening holds the job / " + end, async w => {
      const job = await born(w, mail(w));
      await asOwner(async rival => {
        await w.owner.query("begin");
        await move(w, "job", job, "cancelled");
        const q = open(w, job);
        if (end === "commit") {
          const expected = await pending(w);
          await meet(w, w.owner, rival, end, async () => refusal("fn_part_open", "part.job_ended", await rejected(rival, q)));
          expect(await snapshot(w)).toEqual(expected);
        } else {
          const result = await meet(w, w.owner, rival, end, () => one(rival, ...q));
          expect(Object.values(result)).toEqual([expect.any(String)]);
        }
      });
    });
  }
}

export function expanded(test: Step) {
  check(test, "P1 Screening and three places to delivery", async w => {
    await expand(w);
    const job = await born(w, mail(w));
    const entries = (await w.reader.query(`select e.number,e.request_id,e.headline,e.body,p.id,p.status,p.attempts,p.cap,
      p.kind,p.origin,p.rule,p.reason,p.mandatory,p.lane,p.seat_role_id,p.agent_id
      from os.parts p join os.desk_entries e on e.job_id=p.job_id and e.part_id=p.id
      where p.job_id=$1 and e.kind='spec' order by e.number`, [job])).rows;
    const base = { request_id: expect.any(String), id: expect.any(String), kind: "work", origin: "own",
      rule: null, mandatory: true, reason: null, lane: "seat", seat_role_id: w.seat, agent_id: w.agent,
      status: "waiting", attempts: 0 };
    expect(entries).toEqual([
      { ...base, number: 4, headline: "Vellun", body: "Dovren", kind: "check", origin: "class",
        rule: "halal.screen", status: "ready", seat_role_id: w.otherSeat, agent_id: null, cap: 3 },
      { ...base, number: 5, headline: "First", body: "First body", cap: 3 },
      { ...base, number: 6, headline: "Middle", body: "Produce", lane: "studio", cap: 4 },
      { ...base, number: 7, headline: "Last", body: "Inspect", kind: "check", origin: "class",
        rule: "quality.review", seat_role_id: w.otherSeat, agent_id: null, cap: 2 },
    ]);
    expect(new Set(entries.map(e => e.request_id)).size).toBe(4);
    const [screen, a, b, c] = entries.map(e => e.id);
    expect((await w.reader.query(`select part_id,payload from os.events where job_id=$1 and type='part.opened'
      order by id`, [job])).rows).toEqual([
      { part_id: screen, payload: { kind: "check", origin: "class" } },
      { part_id: a, payload: { kind: "work", origin: "own" } },
      { part_id: b, payload: { kind: "work", origin: "own" } },
      { part_id: c, payload: { kind: "check", origin: "class" } },
    ]);
    const edges = await w.reader.query("select part_id,needs_id from os.part_dependencies where job_id=$1", [job]);
    expect(edges.rows).toHaveLength(6);
    expect(edges.rows).toEqual(expect.arrayContaining([
      { part_id: a, needs_id: screen }, { part_id: b, needs_id: screen }, { part_id: c, needs_id: screen },
      { part_id: b, needs_id: a }, { part_id: c, needs_id: a }, { part_id: c, needs_id: b },
    ]));
    await w.owner.query("update os.job_type_parts set headline='Revised' where job_type_id=$1", [w.type]);
    expect((await w.reader.query("select headline from os.desk_entries where job_id=$1 and kind='spec' order by number",
      [job])).rows).toEqual([{ headline: "Vellun" }, { headline: "First" }, { headline: "Middle" }, { headline: "Last" }]);
    expect(await clear(w, job)).toBe(screen);
    for (const [part, lane, agent] of [[a, "seat", w.agent], [b, "studio", w.agent], [c, "seat", w.otherAgent]]) {
      const result = await claim(w, w.engine, lane);
      expect(result).toEqual({ answer: "taken", run: expect.any(String), job, part, agent });
      expect(await scalar(w.engine, "run_end", result.run, "done")).toBe("done");
    }
    await finishUnconfigured(w, job, true);
  });
}

export function loads(test: Step, terminal = false) {
  for (const [status, counts] of (terminal ? [["delivered", false], ["closed", false]] as const : [
    ["received", true], ["routed", true], ["working", true], ["waiting", true],
    ["cancelled", false], ["failed", false],
  ] as const)) {
    check(test, "P5 Master load / " + status, async w => {
      // Only a standing job can still be received after commit. A birth routes it.
      const prior = status === "received"
        ? await job(w, { owner_id: w.worker, giver_id: w.ceo })
        : await born(w, own(w));
      if (status === "delivered" || status === "closed") {
        await clear(w, prior);
        const run = await take(w, await onlyPart(w, prior));
        expect(await scalar(w.engine, "run_end", run, "done")).toBe("done");
        await move(w, "job", prior, "delivered");
        if (status === "closed") await move(w, "job", prior, "closed");
      } else if (status !== "received" && status !== "routed") {
        await move(w, "job", prior, status);
      }
      expect(await one(w.reader, "select status,owner_id from os.jobs where id=$1", [prior]))
        .toEqual({ status, owner_id: w.worker });
      const second = await secondMaster(w);
      const next = await born(w, mail(w));
      if (counts) await master(w, next, second.principal, second.agent);
      else await master(w, next, w.worker, w.agent);
    });
  }
}
