import { expect } from "vitest";
import { end, refusal, rejected, rpc } from "../../artifacts/fixtures/world.ts";
import type { Scene, Step } from "../../birth/fixtures/scene.ts";
import { meet } from "../../desk/fixtures/barrier.ts";
import { status } from "../../halal/fixtures/answers.ts";
import { writeRuling } from "../../halal/fixtures/rulings.ts";
import { call, engine, one, scalar } from "../../runs/fixtures/stage.ts";
import { answer, deny, dispatch, observed, unchanged } from "../fixtures/authority.ts";
import { bind, content, current, fault, read, record, report, submit } from "../fixtures/content.ts";
import { clearReader, decide, delivery, passDelivery, readDelivery, readyDelivery,
  request, reread, revise, sweep, type Delivery } from "../fixtures/delivery.ts";

async function damaged(w: Scene, d: Delivery, reason: string) {
  const prior = await observed(w);
  const mark = async () => {
    expect(Object.values(await one(w.engine, ...fault(d, reason)))).toEqual(["unreadable"]);
  };
  await mark();
  expect(await one(w.reader, `select f.job_id,f.part_id,f.artifact,f.manifest_hash,f.reason,
    e.actor_id=p.id actor,e.payload->>'reason' cause,e.type,a.id is not null alert
    from os.delivery_faults f join os.events e on e.run_id=f.run_id and e.type='delivery.unreadable'
    join os.principals p on p.agent_id=$2 left join os.alerts a on a.event_id=e.id where f.run_id=$1`,
  [d.readRun, w.otherAgent])).toEqual({ job_id: d.job, part_id: d.reader, artifact: d.artifact, manifest_hash: d.hash,
    reason, actor: true, cause: reason, type: "delivery.unreadable", alert: true });
  expect(w.wakes.slice(prior.wakes.length)).toEqual([{ pid: expect.any(Number), payload: "" }]);
  await unchanged(w, mark);
  await deny(w, fault(d, reason === "missing" ? "damaged" : "missing"), "screen.reported");
  await deny(w, report(d, await current(w)), "screen.reported");
  await end(w, d.readRun);
  await unchanged(w, mark);
  await status(w, d.job, "working");
}

export function faults(test: Step) {
  content(test, "C18 A missing copy alerts the owner. A changed file needs a fresh production round", async w => {
    const d = await readDelivery(w);
    await deny(w, fault(d, "unknown"), "22023");
    await damaged(w, d, "missing");
    const gate = await readyDelivery(w, d);
    await deny(w, submit(gate), "action.screen");
    expect(await scalar(w.engine, "run_end", gate.run, "broken")).toBe("ready");
    const next = await revise(w, d, { files: { "page.html": Buffer.from("<main>Corrected</main>") } });
    expect(next.artifact).not.toBe(d.artifact);
    expect(next.hash).not.toBe(d.hash);
    await request(w, next);
  });

  content(test, "C19 A newer verification failure hides the old pass until this exact version is re-read", async w => {
    const d = await readDelivery(w);
    await clearReader(w, d);
    const second = await reread(w, d);
    await bind(w, second);
    await damaged(w, second, "damaged");
    const gate = await readyDelivery(w, second);
    await deny(w, submit(gate), "action.screen");
    expect(await scalar(w.engine, "run_end", gate.run, "broken")).toBe("ready");
    const next = await passDelivery(w, await reread(w, second));
    const { rows } = await w.reader.query(`select run_id,ordinal,'read' kind from os.delivery_reads where job_id=$1
      union all select run_id,ordinal,'fault' kind from os.delivery_faults where job_id=$1 order by ordinal`, [d.job]);
    expect(rows.map(r => [r.run_id, r.kind, r.ordinal])).toEqual([
      [d.readRun, "read", "1"], [second.readRun, "read", "2"], [second.readRun, "fault", "3"], [next.readRun, "read", "4"],
    ]);
    await request(w, next);
  });

  for (const failed of [false, true]) {
    content(test, "C20 Only one report or fault can win the job lock / " + (failed ? "fault" : "pass"), async w => {
      const d = await readDelivery(w);
      const at = await bind(w, d);
      const pass = report(d, at);
      const fail = fault(d);
      await engine(async other => {
        await w.engine.query("begin");
        try {
          const prior = await observed(w);
          expect(Object.values(await one(w.engine, ...(failed ? fail : pass)))).toEqual([failed ? "unreadable" : "passed"]);
          const error = await meet(w, w.engine, other, "commit", () => rejected(other, failed ? pass : fail),
            async () => { expect(await observed(w)).toEqual(prior); });
          refusal(failed ? "screen_report" : "delivery_unreadable", "screen.reported", error);
        } finally { await w.engine.query("rollback"); }
      });
      expect(await one(w.reader, `select (select count(*)::int from os.screenings where run_id=$1) reports,
        (select count(*)::int from os.delivery_faults where run_id=$1) faults`, [d.readRun]))
        .toEqual({ reports: +!failed, faults: +failed });
      await end(w, d.readRun);
    });
  }

  content(test, "C21 No ruling reaches the delivery. Restoring one permits a new first read", async w => {
    const d = await readDelivery(w);
    const { key, version } = await one(w.owner, "select key,version from os.fn_rulings_in_force()");
    await writeRuling(w.owner, key, [], { base: version, withdraws: true });
    await deny(w, read(d), "screen.no_rulings");
    await writeRuling(w.owner, key, [], { base: version + 1 });
    await record(w, d, await bind(w, d));
  });

  content(test, "C22 A new ruling between binding and report requires a fresh reader", async w => {
    const d = await readDelivery(w);
    const before = await bind(w, d);
    const { number } = await writeRuling(w.owner, w.slug);
    await deny(w, report(d, before), "screen.rulings_moved");
    await deny(w, report(d, number), "screen.rulings_moved");
    await deny(w, read(d), "screen.rulings_moved");
    await damaged(w, d, "stale_ruling");
    await request(w, await passDelivery(w, await reread(w, d)));
  });

  for (const approved of [true, false]) {
    content(test, "C23 A changed ruling revokes the exact request / " + (approved ? "after yes" : "before decision"), async w => {
      const q = await request(w, await delivery(w));
      if (approved) await decide(q);
      await writeRuling(w.owner, w.slug);
      if (approved) expect(await dispatch(w, q.job, q.request)).toBe("screen");
      else expect(await rpc("action_decide", answer(q))).toEqual({ status: 200, body: "void" });
      await sweep(w);
      expect(await one(w.reader, `select v.reason,exists(select from os.releases where request_id=$1) approved,
        exists(select from os.outbox where request_id=$1) queued from os.action_voids v where v.request_id=$1`,
      [q.request])).toEqual({ reason: "screen", approved, queued: approved });
      expect(await unchanged(w, () => rpc("action_decide", answer(q)))).toEqual({ status: 200, body: "void" });
    });
  }
}
