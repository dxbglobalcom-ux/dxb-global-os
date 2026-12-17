import { expect } from "vitest";
import { met } from "../../artifacts/fixtures/decision.ts";
import { check, end, make, open } from "../../artifacts/fixtures/world.ts";
import { add, asOwner, born, deal, mail, opening, source, type Scene, type Step } from "../../birth/fixtures/scene.ts";
import { meet } from "../../desk/fixtures/barrier.ts";
import { status } from "../../halal/fixtures/answers.ts";
import { call, move, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { deny, dispatch, events, unchanged } from "../fixtures/authority.ts";
import { accept, decide, delivery, question, receipt, request, result, revise, slice, sweep, terminal,
  type Delivery, type Proposal } from "../fixtures/delivery.ts";
import { install, terms } from "../fixtures/delivery-site.ts";

export const submit = (d: Delivery, artifact = d.artifact, key: string | null = d.slice) =>
  call("action_request", d.run, "sample", artifact, d.previous, key);

export async function waiting(w: Scene, q: Proposal, state = "waiting") {
  expect(await one(w.reader, `select p.status,p.request_id,e.payload->>'request' witness
    from os.parts p join os.events e on e.id=p.status_event_id where p.id=$1`, [q.part]))
    .toEqual({ status: state, request_id: q.request, witness: q.request });
}

async function account(w: Scene) {
  const agent = await add(w, "agents", { slug: w.id(), name: "Second", seat_role_id: w.seat,
    home_department_id: w.home, status: "active" });
  const principal = await add(w, "principals", { kind: "agent", agent_id: agent });
  const profile = await install(w);
  const a = mail(w);
  const next = async () => {
    const id = await deal(w);
    await terms(w, profile, id);
    return { ...mail(w), source: await source(w, w.channel, w.party), deal: id };
  };
  const b = await next();
  const c = await next();
  // Distinct sources and deals. Only the company/client assignment serializes these births.
  await asOwner(async rival => {
    await w.owner.query("begin");
    await born(w, a);
    await one(rival, "select id from os.deals where id=$1 for no key update nowait", [b.deal]);
    await meet(w, w.owner, rival, "commit", () => born(w, b, rival));
  });
  const first = agent < w.agent ? principal : w.worker;
  expect(await one(w.reader, `select owner_id,seat_role_id from os.delivery_accounts
    where company_id=$1 and client_id=$2`, [w.company, w.client])).toEqual({ owner_id: first, seat_role_id: w.seat });
  const job = await born(w, c);
  expect((await w.reader.query("select owner_id from os.jobs where company_id=$1", [w.company])).rows)
    .toEqual(Array(3).fill({ owner_id: first }));
  await one(w.owner, "update os.agents set status='suspended' where id=$1 returning id", [agent < w.agent ? agent : w.agent]);
  await deny(w, opening(await next()), "birth.no_master", w.owner);
  expect(await unchanged(w, () => one(w.owner, ...opening(c)))).toEqual({ answer: "again", job });
}

export async function accepted(w: Scene) {
  const q = await request(w, await delivery(w, { final: true }));
  await decide(q);
  await receipt(w, q);
  await accept(w, q, await question(w, q));
  return terminal(w, q);
}

export async function replace(w: Scene, d: Delivery) {
  const part = await open(w, d.job);
  const run = await take(w, part);
  await make(w, run, "merged", 1, "Another version", d.manifest);
  await end(w, run);
  return part;
}

export function story(test: Step) {
  check(test, "D1 One client, two concurrent deals and a later deal after the load shifts", account);

  for (const inspection of ["none", "wrong", "partial", "failed", "lost"] as const) {
    check(test, "D2 One mandatory round cannot borrow another check / " + inspection, async w => {
      const d = await delivery(w, { inspection });
      expect(await one(w.owner, "select checked from os.fn_artifacts($1) where number=$2", [d.job, d.artifact]))
        .toEqual({ checked: inspection === "none" ? null : inspection === "failed" ? "failed" : "passed" });
      await deny(w, submit(d), "action.quality");
    });
  }

  check(test, "D3 Only the checked merge stands. Identical bytes under a later number require new checks", async w => {
    const d = await delivery(w);
    await deny(w, submit(d, d.pick), "action.quality");
    const replacement = await replace(w, d);
    await deny(w, submit(d), "action.version");
    await move(w, "part", replacement, "waiting");
    await deny(w, submit(d), "action.desk_moved");
    // Refresh after the withdrawal. The old number is now in force again.
    await request(w, { ...d, slice: await slice(w, d.run) });
  });

  check(test, "D4 H1 J1 Rejection, same bytes revised, sample receipt, client yes and a distinct final", async w => {
    const first = await request(w, await delivery(w, { final: true }));
    await waiting(w, first);
    await met(w, first.part, null);
    await status(w, first.job, "waiting", "release");
    await decide(first, false);
    const d = await revise(w, first);
    expect(d.hash).toBe(first.hash);
    expect(d.artifact).not.toBe(first.artifact);
    expect(d.producer).not.toBe(first.producer);
    expect(d.checks.some(id => first.checks.includes(id))).toBe(false);
    const q = await request(w, d);
    await decide(q);
    await sweep(w);
    await status(w, q.job, "working");
    await waiting(w, q);
    await met(w, q.part, null);
    expect(await dispatch(w, q.job, q.request)).toBe("eligible");
    await receipt(w, q);
    const ask = await question(w, q);
    await status(w, q.job, "waiting", "approval");
    await met(w, q.part, null);
    await accept(w, q, ask);
    await met(w, q.part, q.artifact);
    const f = await terminal(w, q);
    await deny(w, submit(f), "action.no_result");
    await result(w, f);
    await deny(w, submit(f, q.artifact), "action.sent");
    const last = await request(w, f, "final");
    await decide(last);
    await sweep(w);
    await status(w, f.job, "working");
    await receipt(w, last);
    await status(w, f.job, "working");
    await sweep(w);
    await status(w, f.job, "closed");
    expect(await one(w.reader, "select artifact,manifest_hash from os.job_completions where job_id=$1", [q.job]))
      .toEqual({ artifact: f.artifact, manifest_hash: f.hash });
    expect((await w.reader.query(`select a.id,a.purpose,a.previous,r.approved,r.decided_by,
      o.request_id queued,c.request_id sent from os.action_requests a join os.releases r on r.request_id=a.id
      left join os.outbox o using(request_id) left join os.delivery_receipts c using(request_id)
      where a.job_id=$1 order by a.number`, [q.job])).rows).toEqual([first, q, last].map((x, i) => ({
        id: x.request, purpose: x.purpose, previous: x.previous, approved: !!i, decided_by: w.ceo,
        queued: i ? x.request : null, sent: i ? x.request : null,
      })));
    expect((await events(w, q.job)).map(e => [e.type, e.request])).toEqual([first, q, last].flatMap((x, i) =>
      (i ? ["action.requested", "release.answered", "outbox.queued"] : ["action.requested", "release.answered"])
        .map(t => [t, x.request])));
    expect(await scalar(w.owner, "fn_gate_met", q.part)).toBe(q.artifact);
  });
}
