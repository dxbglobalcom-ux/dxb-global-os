import { expect } from "vitest";
import { check, end, open, rejected, rpc } from "../../artifacts/fixtures/world.ts";
import { asOwner, type Scene, type Step } from "../../birth/fixtures/scene.ts";
import { blocked } from "../../halal/fixtures/gate.ts";
import { writeRuling } from "../../halal/fixtures/rulings.ts";
import { transaction } from "../../memory/fixtures/doors.ts";
import { call, claim, move, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { answer, deny, dispatch, events, unchanged } from "../fixtures/authority.ts";
import { clearReader, confirmation, decide, delivery, receipt, request, sweep, type Delivery, type Proposal } from "../fixtures/delivery.ts";
import { replace, submit, waiting } from "./delivery-story.ts";

async function restoreAddress(w: Scene) {
  const change = (value: string) => one(w.owner,
    "update os.contacts set email=$2 where id=$1 returning route_generation", [w.contact, value]);
  expect(await change("shift@example.test")).toEqual({ route_generation: "1" });
  expect(await change("books@example.test")).toEqual({ route_generation: "2" });
}

async function newerLaw(w: Scene) {
  await writeRuling(w.owner, w.slug);
  await writeRuling(w.owner, w.slug, [], { base: 1, withdraws: true });
}

async function failed(w: Scene, d: Delivery) {
  const part = await open(w, d.job, { kind: "check", origin: "class", rule: "extra.check",
    seat_role: w.otherSeat, needs: [d.producer] });
  const run = await take(w, part);
  expect(await scalar(w.engine, "artifact_check", run, d.artifact, false, "Broken")).toBe("failed");
  await end(w, run);
}

async function voided(w: Scene, q: Proposal, reason: string, released: boolean) {
  expect(await one(w.reader, `select reason,
    exists(select from os.releases where request_id=$1 and approved) approved,
    exists(select from os.outbox where request_id=$1) queued,
    exists(select from os.delivery_receipts where request_id=$1) sent
    from os.action_voids where request_id=$1`, [q.request]))
    .toEqual({ reason, approved: released, queued: released, sent: false });
  expect((await events(w, q.job)).filter(e => e.type === "action.voided").map(e => e.request)).toEqual([q.request]);
  expect(await unchanged(w, () => rpc("action_decide", answer(q)))).toEqual({ status: 200, body: "void" });
}

async function noReceipt(w: Scene, q: Proposal, code: string) {
  await transaction(w.owner, async () => {
    const error = await unchanged(w, () => rejected(w.owner, confirmation(w, q)));
    expect(error).toMatchObject({ code });
  });
}

export function voids(test: Step) {
  const changes: [string, string, string, (w: Scene, d: Delivery) => Promise<unknown>][] = [
    ["authority ends", "authority", "action.authority", w => one(w.owner,
      "update os.contact_authorities set ends_at=clock_timestamp() where id=$1 returning id", [w.authority])],
    ["new ruling then withdrawal", "screen", "action.screen", newerLaw],
    ["cancelled", "job", "run.job_ended", (w, d) => move(w, "job", d.job, "cancelled")],
    ["new version", "version", "action.version", replace],
    ["new failed inspection", "check", "action.quality", failed],
  ];
  for (const [name, reason, rule, change] of changes) {
    for (const stage of ["request", "decision", "dispatch"]) {
      // A pending job cannot claim a new producer or checker before decision.
      if (stage === "decision" && (change === failed || change === replace)) continue;
      check(test, "I1 " + name + " before " + stage, async w => {
        const d = await delivery(w);
        if (stage === "request") {
          await change(w, d);
          await deny(w, submit(d), rule);
          return;
        }
        const q = await request(w, d);
        const approved = stage === "dispatch";
        if (approved) {
          await decide(q);
          await sweep(w);
          expect(await dispatch(w, q.job, q.request)).toBe("eligible");
        }
        await change(w, d);
        if (!approved) expect(await rpc("action_decide", answer(q))).toEqual({ status: 200, body: "void" });
        else if (reason !== "job") expect(await dispatch(w, q.job, q.request)).toBe(reason);
        await sweep(w);
        await voided(w, q, reason, approved);
      });
    }
  }

  check(test, "I2 An unapproved or voided sending cannot acquire a receipt, even at its original address", async w => {
    const q = await request(w, await delivery(w));
    await noReceipt(w, q, "23503");
    await decide(q);
    await restoreAddress(w);
    expect(await dispatch(w, q.job, q.request)).toBe("authority");
    await sweep(w);
    await voided(w, q, "authority", true);
    await noReceipt(w, q, "23001");
  });

  check(test, "I3 Cancellation wins under the job lock while the signed answer waits", async w => {
    const q = await request(w, await delivery(w));
    await w.owner.query("begin");
    const { pid } = await one(w.owner, "select pg_backend_pid() pid from os.jobs where id=$1 for no key update", [q.job]);
    const decision = rpc("action_decide", answer(q));
    try {
      await blocked(w, pid, "os.jobs");
      await move(w, "job", q.job, "cancelled");
      await w.owner.query("commit");
    } finally { await w.owner.query("rollback"); }
    expect(await decision).toEqual({ status: 200, body: "void" });
    await voided(w, q, "job", false);
  });

  check(test, "I3b The signed decision wins, a sweep skips it in flight and cancellation preserves history", async w => {
    const q = await request(w, await delivery(w));
    await asOwner(async rival => {
      // Hold the final shared resource. The real decision now owns the job.
      await w.owner.query("begin");
      const { pid } = await one(w.owner,
        "select pg_backend_pid() pid from os.deals where id=$1 for no key update", [w.deal]);
      const decision = rpc("action_decide", answer(q));
      let cancellation: Promise<string> | undefined;
      try {
        const first = await blocked(w, pid, "os.deals");
        cancellation = move(w, "job", q.job, "cancelled", null, rival);
        await blocked(w, first, "os.jobs");
        expect((await one(w.engine, ...call("needs_sweep"))).answer).toBe("nothing");
        await waiting(w, q);
      } finally {
        await w.owner.query("rollback");
        await Promise.allSettled([decision, cancellation]);
      }
      expect(await decision).toEqual({ status: 200, body: "approved" });
      await cancellation;
    });
    await voided(w, q, "job", true);
  });

  check(test, "I4 A replacement retracted after release cannot restore its permission", async w => {
    const q = await request(w, await delivery(w));
    await decide(q);
    await sweep(w);
    const part = await replace(w, q);
    await move(w, "part", part, "waiting");
    expect(await one(w.owner, "select in_force from os.fn_artifacts($1) where number=$2", [q.job, q.artifact]))
      .toEqual({ in_force: true });
    expect(await dispatch(w, q.job, q.request)).toBe("version");
    await sweep(w);
    await voided(w, q, "version", true);
  });
}

// Simulate only 41's unavailable evidence source. The projection, claim checks,
// locking, blocked part, recovery and sweep are all the installed implementation.
export async function withReceiver(w: Scene, q: Pick<Proposal, "request">, body: (fact: (state: string) => Promise<void>) => Promise<void>) {
  const { original } = await one(w.owner, "select pg_get_functiondef('os.fn_dispatch_fact(uuid)'::regprocedure) original");
  expect(await scalar(w.owner, "fn_dispatch_fact", q.request)).toBeNull();
  try {
    await w.owner.query(`create table os.receiver_probe(request_id uuid primary key, outcome text);
      create or replace function os.fn_dispatch_fact(request uuid) returns text language sql stable
      security definer set search_path=pg_catalog,pg_temp as $probe$
        select outcome from os.receiver_probe where request_id=$1
      $probe$`);
    await body(async state => {
      await one(w.owner, `insert into os.receiver_probe values($1,$2) on conflict(request_id)
        do update set outcome=excluded.outcome returning request_id`, [q.request, state]);
    });
  } finally {
    await w.owner.query(original);
    await w.owner.query("drop table if exists os.receiver_probe");
  }
  expect(await scalar(w.owner, "fn_dispatch_fact", q.request)).toBeNull();
}

export function interrupted(test: Step) {
  for (const sent of [true, false]) for (const early of [false, true]) {
    check(test, "I5 Blocked sending / " + (sent ? "sent" : "not sent") + " / repair " +
      (early ? "before" : "after") + " reconciliation", async w => {
      const q = await request(w, await delivery(w));
      await decide(q);
      await sweep(w);
      await withReceiver(w, q, async fact => {
        await fact("executing");
        await move(w, "part", q.reader, "waiting");
        await move(w, "part", q.reader, "ready");
        const reader = await take(w, q.reader);
        // A screening cannot fail ordinarily. Reach the block through real losses.
        for (let i = 0; i < 3; i++) {
          const run = i === 0 ? reader : await take(w, q.reader);
          expect(await scalar(w.engine, "run_end", run, "broken")).toBe(i < 2 ? "ready" : "blocked");
        }
        await waiting(w, q, "blocked");
        await fact("unknown");
        await restoreAddress(w);
        await sweep(w);
        await waiting(w, q, "blocked");
        const readerPart = await open(w, q.job);
        const observer = await take(w, readerPart);
        const history = () => w.engine.query(...call("actions_read", observer)).then(r => r.rows.map(row => row.status));
        expect(await history()).toEqual(["unknown"]);
        expect((await claim(w)).answer).toBe("nothing");
        const repair = async () => {
          await move(w, "part", q.reader, "waiting");
          await move(w, "part", q.part, "waiting");
          await waiting(w, q);
        };
        if (early) await repair();
        if (sent) await receipt(w, q);
        else await fact("not_sent");
        await sweep(w);
        if (!early) await repair();
        expect(await history()).toEqual([sent ? "sent" : "not_sent"]);
        await waiting(w, q);
        expect(await one(w.reader, `select count(*)::int queued,
          (select count(*)::int from os.action_voids where request_id=$1) voids
          from os.outbox where request_id=$1`, [q.request])).toEqual({ queued: 1, voids: 0 });
        await end(w, observer);
        await move(w, "part", q.reader, "ready");
        await clearReader(w, { ...q, readRun: await take(w, q.reader) });
        await sweep(w);
        await take(w, q.part);
        expect(await one(w.reader, "select request_id from os.parts where id=$1", [q.part]))
          .toEqual({ request_id: null });
      });
    });
  }
}
