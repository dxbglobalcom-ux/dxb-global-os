// T02 — fencing: a worker returning after its lease passed to a successor is refused at every door.
// a) pg-boss alone.  b) the layer's door.  c) a race of stale and current acts, many iterations.
// d) what "renewing the lease" means in pg-boss: touch vs expireInSeconds vs heartbeatSeconds.
import { randomUUID } from "node:crypto";
import { birth, check, claim, done, door, dropSchemas, jobRow, layerSchema, native, newBoss, pool, sleep, type Token } from "./lib.ts";

const BOSS = "t02_boss", LAYER = "t02_layer";
const p = pool(20);
await dropSchemas(p, BOSS, LAYER);
await layerSchema(p, LAYER);
const boss = await newBoss(BOSS);
await boss.createQueue("q", { retryLimit: 1000, expireInSeconds: 2 });

// a) pg-boss alone: A fetches, its job expires, B fetches the same job, A comes back.
{
  const id = (await boss.send("q", { n: 1 })) as string;
  const [a]: any[] = await boss.fetch("q", { includeMetadata: true });
  await sleep(2600);
  await boss.supervise();
  const afterExpiry = await jobRow(p, BOSS, id);
  const [b]: any[] = await boss.fetch("q", { includeMetadata: true });
  const staleTouch: any = await boss.touch("q", a.id);
  const staleComplete: any = await boss.complete("q", a.id, { by: "A, stale" });
  const end = await jobRow(p, BOSS, id);
  native("T02a same job id across attempts", { aId: a.id, bId: b.id, aRetryCount: a.retryCount, bRetryCount: b.retryCount, stateAfterExpiry: afterExpiry.state });
  native("T02a stale worker A after its lease passed to B", { staleTouchAffected: staleTouch.affected, staleCompleteAffected: staleComplete.affected, finalState: end.state, finalOutput: end.output });
  check("T02a confirmed: pg-boss alone lets stale A renew and complete B's attempt (no fence of its own)", staleTouch.affected === 1 && staleComplete.affected === 1 && end.state === "completed", { staleTouchAffected: staleTouch.affected, staleCompleteAffected: staleComplete.affected });
}

// b) the layer's door, step by step.
{
  const partId = randomUUID();
  const jobId = await birth(p, boss, LAYER, "q", partId, 5);
  const A = (await claim(p, boss, LAYER, "q", "A")) as Token;
  const aDesk1 = await door(p, boss, LAYER, A, "desk", "A while current");
  await sleep(2600);
  await boss.supervise();
  const gapState = (await jobRow(p, BOSS, jobId)).state;
  const aDeskInGap = await door(p, boss, LAYER, A, "desk", "A after expiry, before a successor");
  const B = (await claim(p, boss, LAYER, "q", "B")) as Token;
  const aRenew = await door(p, boss, LAYER, A, "renew");
  const aDesk = await door(p, boss, LAYER, A, "desk", "A stale");
  const aFinish = await door(p, boss, LAYER, A, "finish");
  const stateAfterStaleFinish = (await jobRow(p, BOSS, jobId)).state;
  const bDesk = await door(p, boss, LAYER, B, "desk", "B current");
  const bFinish = await door(p, boss, LAYER, B, "finish");
  const end = await jobRow(p, BOSS, jobId);
  const desk = (await p.query(`select attempt, body from ${LAYER}.desk where part_id = $1 order by id`, [partId])).rows;
  const events = (await p.query(`select kind from ${LAYER}.event where part_id = $1 order by id`, [partId])).rows.map((r) => r.kind);
  check("T02b A accepted while current", aDesk1.accepted, aDesk1);
  check("T02b A refused after expiry, before any successor", !aDeskInGap.accepted && gapState === "retry", { gapState, aDeskInGap });
  check("T02b stale A refused at renew, desk and finish once B holds the attempt", !aRenew.accepted && !aDesk.accepted && !aFinish.accepted, { aRenew, aDesk, aFinish });
  check("T02b stale A's refused finish left pg-boss's job active (its complete rolled back with the refusal)", stateAfterStaleFinish === "active", { stateAfterStaleFinish });
  check("T02b B accepted at desk and finish; job completed", bDesk.accepted && bFinish.accepted && end.state === "completed", { bDesk, bFinish, final: end.state, output: end.output });
  check("T02b the desk holds only current attempts' writes", desk.length === 2 && desk[0].attempt === 1 && desk[1].attempt === 2, desk);
  native("T02b events the layer wrote for this part (pg-boss's expiry active->retry wrote none)", events);
}

// c) race: stale A and current B act at the same instant, many times. Expiry is produced by fail()
//    (the same delete/re-insert-as-retry statement the supervisor's expiry uses), to run many iterations fast.
{
  const ITER = Number(process.env.ITER ?? 200);
  let aAccepted = 0, bFinished = 0, errors = 0, bothFinished = 0;
  const errSamples: string[] = [];
  for (let i = 0; i < ITER; i++) {
    const partId = randomUUID();
    await birth(p, boss, LAYER, "q", partId, 1000);
    const A = (await claim(p, boss, LAYER, "q", "A")) as Token;
    await boss.fail("q", A.jobId, { reason: "lease expired (simulated)" });
    const B = (await claim(p, boss, LAYER, "q", "B")) as Token;
    const rs = await Promise.allSettled([
      door(p, boss, LAYER, A, "finish"), door(p, boss, LAYER, A, "desk", "stale"), door(p, boss, LAYER, A, "renew"),
      door(p, boss, LAYER, B, "desk", "cur"), door(p, boss, LAYER, B, "finish"), door(p, boss, LAYER, B, "renew"),
    ]);
    rs.forEach((r, k) => {
      if (r.status === "rejected") { errors++; if (errSamples.length < 3) errSamples.push(String((r.reason as Error).message)); return; }
      if (k < 3 && r.value.accepted) aAccepted++;
      if (k === 4 && r.value.accepted) bFinished++;
    });
    if (rs[0].status === "fulfilled" && rs[0].value.accepted && rs[4].status === "fulfilled" && rs[4].value.accepted) bothFinished++;
  }
  check(`T02c race x${ITER}: stale A never accepted, B always finishes, no deadlock or error`, aAccepted === 0 && bFinished === ITER && errors === 0 && bothFinished === 0, { aAccepted, bFinished, errors, errSamples, bothFinished });
}

// d) what renews a lease in pg-boss.
{
  const id = (await boss.send("q", { n: "touch" })) as string;
  await boss.fetch("q");
  for (let i = 0; i < 6; i++) { await sleep(500); await boss.touch("q", id); }
  await boss.supervise();
  native("T02d expireInSeconds=2, touched every 0.5 s for 3 s: touch does not extend expireInSeconds", { state: (await jobRow(p, BOSS, id)).state });

  await boss.createQueue("hb", { retryLimit: 1000, expireInSeconds: 3600, heartbeatSeconds: 10 });
  const hid = (await boss.send("hb", { n: "hb" })) as string;
  await boss.fetch("hb");
  for (let i = 0; i < 7; i++) { await sleep(2000); await boss.touch("hb", hid); }
  await sleep(1100);
  await boss.supervise();
  const alive = (await jobRow(p, BOSS, hid)).state;
  await sleep(11500);
  await boss.supervise();
  const lapsed = (await jobRow(p, BOSS, hid)).state;
  check("T02d heartbeatSeconds=10: touched for 14 s stays active; 11.5 s without a touch -> retry", alive === "active" && lapsed === "retry", { afterTouching14s: alive, after11sSilent: lapsed });
}

await boss.stop({ graceful: false });
await dropSchemas(p, BOSS, LAYER);
await p.end();
done();
