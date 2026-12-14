// T05 — a part waits days for his approval without holding a worker or burning attempts, then is released.
// a) the layer's way: the attempt hands over to 'waiting' (pg-boss job completed, part waiting, one tx);
//    his decision releases it (a new pg-boss job born in the decision's tx). Two days simulated.
// b) pg-boss's own way: a parked job released by update(); what retention does to a blocked flow child
//    after 2 and after 15 days (simulated by moving its times back).
import { randomUUID } from "node:crypto";
import { birth, check, claim, done, dropSchemas, jobRow, layerSchema, native, newBoss, pool, txDb, type Token } from "./lib.ts";

const BOSS = "t05_boss", LAYER = "t05_layer";
const p = pool();
await dropSchemas(p, BOSS, LAYER);
await layerSchema(p, LAYER);
await p.query(`create table ${LAYER}.approval (part_id uuid, decided_at timestamptz, words text)`);
const boss = await newBoss(BOSS, { maintenanceIntervalSeconds: 1 });
await boss.createQueue("q", { retryLimit: 1000, expireInSeconds: 2 });

// a) the layer's way.
{
  const partId = randomUUID();
  await birth(p, boss, LAYER, "q", partId, 2);
  const t = (await claim(p, boss, LAYER, "q", "seat-1")) as Token;
  // The seat asks for his approval: one transaction ends the attempt as 'waiting'.
  const c = await p.connect();
  await c.query("begin");
  const done1: any = await boss.complete("q", t.jobId, { handedOver: "waiting for his approval" }, { db: txDb(c) } as any);
  await c.query(`update ${LAYER}.part set state = 'waiting', waiting_on = 'his approval', job_id = null, counted_attempts = counted_attempts - 1 where id = $1 and current_attempt = $2`, [partId, t.attempt]);
  await c.query(`update ${LAYER}.attempt set ended = 'waiting', counts = false where part_id = $1 and n = $2`, [partId, t.attempt]);
  await c.query(`insert into ${LAYER}.event (part_id, kind) values ($1, 'waiting:his approval')`, [partId]);
  await c.query("commit");
  c.release();
  // Two days pass (simulated: the part's waiting time moved back; pg-boss holds nothing for it).
  await p.query(`update ${LAYER}.event set at = at - interval '2 days' where part_id = $1`, [partId]);
  await boss.supervise();
  const during = {
    pgBossActive: (await p.query(`select count(*)::int from ${BOSS}.job where name = 'q' and state = 'active'`)).rows[0].count,
    pgBossQueued: (await p.query(`select count(*)::int from ${BOSS}.job where name = 'q' and state in ('created','retry')`)).rows[0].count,
    oldJob: (await jobRow(p, BOSS, t.jobId)).state,
    part: (await p.query(`select state, waiting_on, counted_attempts from ${LAYER}.part where id = $1`, [partId])).rows[0],
  };
  // His decision releases it: the approval and the part's next job in one transaction.
  const d = await p.connect();
  await d.query("begin");
  await d.query(`insert into ${LAYER}.approval values ($1, now(), 'olur')`, [partId]);
  const next = await boss.send("q", { partId, continues: t.attempt }, { db: txDb(d) } as any);
  await d.query(`update ${LAYER}.part set state = 'ready', waiting_on = null, job_id = $2 where id = $1`, [partId, next]);
  await d.query(`insert into ${LAYER}.event (part_id, kind) values ($1, 'released')`, [partId]);
  await d.query("commit");
  d.release();
  const t2 = (await claim(p, boss, LAYER, "q", "seat-2")) as Token;
  const part = (await p.query(`select state, counted_attempts, current_attempt from ${LAYER}.part where id = $1`, [partId])).rows[0];
  check("T05a layer: two days waiting hold no worker and no pg-boss job; no attempt burned; released -> next attempt claims", done1.affected === 1 && during.pgBossActive === 0 && during.pgBossQueued === 0 && during.part.state === "waiting" && during.part.counted_attempts === 0 && t2 && t2.attempt === 2 && part.counted_attempts === 1, { during, afterRelease: part, newJobRetryCount: t2.retryCount });
}

// b) pg-boss's own way. keep_until = start_after + retentionSeconds (default 14 days), set at send.
//    A parked job (startAfter a year ahead) is safe from retention; a flow child blocked behind a parent
//    that waits on him has start_after = its birth, so retention counts from its birth.
{
  await boss.createQueue("parent", { retryLimit: 1000, expireInSeconds: 3600 });
  await boss.createQueue("child", { retryLimit: 1000, expireInSeconds: 3600 });
  const parked = (await boss.send("q", { parked: true }, { startAfter: new Date(Date.now() + 365 * 86400_000) })) as string;
  const keep = (await p.query(`select keep_until - start_after as kept_after_start, start_after > now() + interval '300 days' as far from ${BOSS}.job where id = $1`, [parked])).rows[0];
  const kids: Record<string, string> = {};
  for (const age of [2, 15]) {
    const ids = await boss.flow([{ ref: "p", name: "parent", data: { waitsOn: "him" } }, { ref: "c", name: "child", dependsOn: ["p"] }]);
    kids[age] = ids.c;
    // Simulate its age: born `age` days ago, all three of its times moved back together.
    await p.query(`update ${BOSS}.job set created_on = created_on - $2 * interval '1 day', start_after = start_after - $2 * interval '1 day', keep_until = keep_until - $2 * interval '1 day' where id = $1`, [ids.c, age]);
  }
  await new Promise((r) => setTimeout(r, 1200));
  await boss.supervise();
  const c2 = await jobRow(p, BOSS, kids[2]);
  const c15 = await jobRow(p, BOSS, kids[15]);
  const parkedNow = await jobRow(p, BOSS, parked);
  native("T05b keep_until of a job parked a year ahead", { keptAfterStart: keep.kept_after_start, parkedFarAhead: keep.far, stateAfterMaintenance: parkedNow?.state ?? "DELETED" });
  native("T05b a flow child blocked behind a parent that waits on him, default retention, after maintenance", { bornTwoDaysAgo: c2?.state ?? "DELETED", bornFifteenDaysAgo: c15?.state ?? "DELETED" });
  const rel: any = await boss.update("q", undefined, { id: parked, startAfter: new Date() } as any);
  const [got]: any[] = await boss.fetch("q", { includeMetadata: true });
  check("T05b a parked job is released by update(startAfter now) and claimed with no attempt burned", rel.updated === 1 && got?.id === parked && got.retryCount === 0, { updated: rel.updated, claimed: got?.id === parked, retryCount: got?.retryCount });
  check("T05b confirmed: retention deletes a blocked child older than 14 days, silently (no event, no error); 2 days survives", c2 !== null && c15 === null, { bornTwoDaysAgo: c2?.state ?? "DELETED", bornFifteenDaysAgo: c15?.state ?? "DELETED" });
}

await boss.stop({ graceful: false });
await dropSchemas(p, BOSS, LAYER);
await p.end();
done();
