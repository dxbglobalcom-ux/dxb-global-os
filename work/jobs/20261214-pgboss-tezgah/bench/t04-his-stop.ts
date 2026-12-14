// T04 — his stop: one row, read before every claim; a stop and claims at the same moment; time under
// his emergency stop counts toward no attempt.
import { randomUUID } from "node:crypto";
import { STOP_LOCK, birth, check, setStop, claim, done, door, dropSchemas, jobRow, layerSchema, native, newBoss, pool, sleep, txDb, type Token } from "./lib.ts";

const BOSS = "t04_boss", LAYER = "t04_layer";
const p = pool(20);
await dropSchemas(p, BOSS, LAYER);
await layerSchema(p, LAYER);
const boss = await newBoss(BOSS);
await boss.createQueue("q", { retryLimit: 1000, expireInSeconds: 2 });
await boss.createQueue("race", { retryLimit: 1000, expireInSeconds: 3600 });
await boss.createQueue("emerg", { retryLimit: 1000, expireInSeconds: 2 });

// a) pause: ready parts exist, no claim; what runs finishes.
{
  await birth(p, boss, LAYER, "q", randomUUID());
  const running = (await claim(p, boss, LAYER, "q", "seat-1")) as Token;
  await birth(p, boss, LAYER, "q", randomUUID());
  await p.query(`update ${LAYER}.stop_row set mode = 'pause', generation = generation + 1`);
  const refused = await claim(p, boss, LAYER, "q", "seat-2");
  const finished = await door(p, boss, LAYER, running, "finish");
  const ready = (await p.query(`select count(*)::int from ${BOSS}.job where name = 'q' and state = 'created'`)).rows[0].count;
  await p.query(`update ${LAYER}.stop_row set mode = 'run'`);
  const after = await claim(p, boss, LAYER, "q", "seat-2");
  check("T04a pause: no claim while a part is ready; the running part finishes; lifted -> claimed", refused === "stopped" && finished.accepted && ready === 1 && after !== null && after !== "stopped", { claimUnderPause: refused, runningFinish: finished, readyUnderPause: ready, claimAfterLift: after === null ? null : "claimed" });
  native("T04a pg-boss's own work() loop reads no stop row: the layer must claim with fetch(), never work()", "by construction (manager.js work loop: fetch -> handler, no hook)");
}

// b) a stop and claims at the same moment: 8 concurrent claimers, the stop set mid-race.
{
  const N = 1500;
  for (let i = 0; i < N; i++) await birth(p, boss, LAYER, "race", randomUUID(), 3);
  let stopAt = 0;
  let stoppedReplies = 0;
  const claimer = async (w: number) => {
    for (;;) {
      const t = await claim(p, boss, LAYER, "race", `w${w}`);
      if (t === "stopped") { stoppedReplies++; if (stoppedReplies > 50) return; continue; }
      if (t === null) return;
    }
  };
  const all = Promise.all(Array.from({ length: 8 }, (_, w) => claimer(w)));
  while ((await p.query(`select count(*)::int from ${LAYER}.attempt a join ${LAYER}.part pa on pa.id = a.part_id where pa.queue = 'race'`)).rows[0].count < N / 3) await sleep(5);
  const claimedBeforeStop = (await p.query(`select count(*)::int from ${LAYER}.attempt a join ${LAYER}.part pa on pa.id = a.part_id where pa.queue = 'race'`)).rows[0].count;
  const stopWaitedMs = await setStop(p, LAYER, "emergency");
  stopAt = (await p.query(`select clock_timestamp() t`)).rows[0].t;
  await all;
  const r = (await p.query(`select count(*)::int claimed, count(*) filter (where started_at > $1)::int after_stop, count(*) filter (where stop_generation <> 1)::int other_gen from ${LAYER}.attempt a join ${LAYER}.part pa on pa.id = a.part_id where pa.queue = 'race'`, [stopAt])).rows[0];
  check("T04b stop mid-race: no claim committed after the stop committed; every claim read the pre-stop generation", r.after_stop === 0 && r.other_gen === 0 && r.claimed > 0 && r.claimed < N, { ...r, ofReady: N, stoppedReplies, claimedBeforeStop, stopWaitedMs, STOP_LOCK });
  await p.query(`update ${LAYER}.stop_row set mode = 'run'`);
}

// c) emergency stop with a part in flight: its seat is told to stop; the attempt is ended 'his-stop',
//    not counted, and the job is returned in the same transaction; claims refused until he lifts it.
{
  const partId = randomUUID();
  const jobId = await birth(p, boss, LAYER, "emerg", partId, 1);
  const t = (await claim(p, boss, LAYER, "emerg", "seat-x")) as Token;
  const c = await p.connect();
  await c.query("begin");
  await c.query(`update ${LAYER}.stop_row set mode = 'emergency', generation = generation + 1`);
  const open = await c.query(`update ${LAYER}.attempt set ended = 'his-stop', counts = false where ended is null and part_id = $1 returning part_id, n`, [partId]);
  for (const o of open.rows) {
    await boss.fail("emerg", jobId, { reason: "his stop" }, { db: txDb(c) } as any);
    await c.query(`update ${LAYER}.part set counted_attempts = counted_attempts - 1, state = 'ready' where id = $1`, [o.part_id]);
    await c.query(`insert into ${LAYER}.event (part_id, kind) values ($1, 'stopped-by-him:not-counted')`, [o.part_id]);
  }
  await c.query("commit");
  c.release();
  await sleep(2600);
  await boss.supervise();
  const under = await claim(p, boss, LAYER, "emerg", "seat-y");
  const staleSeat = await door(p, boss, LAYER, t, "desk", "seat-x after the stop");
  await p.query(`update ${LAYER}.stop_row set mode = 'run'`);
  const lifted = (await claim(p, boss, LAYER, "emerg", "seat-y")) as Token;
  const part = (await p.query(`select counted_attempts, current_attempt, cap, state from ${LAYER}.part where id = $1`, [partId])).rows[0];
  check("T04c emergency: in-flight attempt not counted (cap 1 still allows the next), seat-x refused, claim refused until lifted", under === "stopped" && !staleSeat.accepted && lifted !== null && part.counted_attempts === 1 && part.current_attempt === 2 && part.state === "working", { claimUnderStop: under, staleSeat, part, pgBossRetryCount: (await jobRow(p, BOSS, jobId)).retry_count });
}

await boss.stop({ graceful: false });
await dropSchemas(p, BOSS, LAYER);
await p.end();
done();
