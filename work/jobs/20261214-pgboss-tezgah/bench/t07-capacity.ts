// T07 — capacity is per lane and limits starting, never running (PLAN §2 F, line 366).
// pg-boss's groupConcurrency (group = lane), given per fetch: a) the limit; b) lowering it cuts nothing;
// c) is it exact when many claimers fetch at the same instant? d) the same with the layer's lane lock.
import { check, done, dropSchemas, native, newBoss, pool, txDb } from "./lib.ts";

const BOSS = "t07_boss";
const p = pool(30);
await dropSchemas(p, BOSS);
const boss = await newBoss(BOSS, { max: 30 });
await boss.createQueue("lane", { retryLimit: 1000, expireInSeconds: 3600 });
const active = async () => (await p.query(`select count(*)::int from ${BOSS}.job where name = 'lane' and state = 'active' and group_id = 'seats'`)).rows[0].count;
// send(), not insert(): insert() drops `group` in 12.25.1 (T07x).
const seed = (n: number) => Promise.all(Array.from({ length: n }, (_, i) => boss.send("lane", { i }, { group: { id: "seats" } })));
const fetchSeats = (limit: number, db?: unknown) => boss.fetch("lane", { groupConcurrency: limit, ...(db ? { db } : {}) } as any);

// a, b)
{
  await seed(6);
  const got: number[] = [];
  for (let i = 0; i < 3; i++) got.push((await fetchSeats(2)).length);
  const runningAt2 = await active();
  const lowered = (await fetchSeats(1)).length;
  const runningAfterLowering = await active();
  check("T07a/b limit 2: two start, the third waits; lowering to 1 starts none and cuts none of the two running", got.join() === "1,1,0" && runningAt2 === 2 && lowered === 0 && runningAfterLowering === 2, { fetches: got, runningAt2, fetchedAtLimit1: lowered, runningAfterLowering });
  await p.query(`update ${BOSS}.job set state = 'completed', completed_on = now() where name = 'lane'`);
}

// c) 8 claimers at the same instant, limit 2, 10 ready — 100 rounds.
{
  const ROUNDS = 100;
  let over = 0, maxSeen = 0;
  for (let r = 0; r < ROUNDS; r++) {
    await seed(10);
    await Promise.all(Array.from({ length: 8 }, () => fetchSeats(2)));
    const a = await active();
    maxSeen = Math.max(maxSeen, a);
    if (a > 2) over++;
    await p.query(`update ${BOSS}.job set state = 'completed', completed_on = now() where name = 'lane'`);
  }
  native(`T07c pg-boss groupConcurrency=2 under 8 simultaneous fetches, ${ROUNDS} rounds`, { roundsOverLimit: over, maxActiveSeen: maxSeen });
  check(`T07c confirmed: groupConcurrency alone over-admits under simultaneous claims (each fetch counts active jobs from its own snapshot)`, over > 0 && maxSeen > 2, { roundsOverLimit: over, maxActiveSeen: maxSeen });
}

// d) the layer: one transaction per claim with an advisory lock per lane, then fetch inside it.
{
  const ROUNDS = 100;
  let over = 0, maxSeen = 0;
  const laneClaim = async () => {
    const c = await p.connect();
    try {
      await c.query("begin");
      await c.query("select pg_advisory_xact_lock(hashtext('lane:seats'))");
      const j = await fetchSeats(2, txDb(c));
      await c.query("commit");
      return j;
    } finally { c.release(); }
  };
  for (let r = 0; r < ROUNDS; r++) {
    await seed(10);
    await Promise.all(Array.from({ length: 8 }, laneClaim));
    const a = await active();
    maxSeen = Math.max(maxSeen, a);
    if (a > 2) over++;
    await p.query(`update ${BOSS}.job set state = 'completed', completed_on = now() where name = 'lane'`);
  }
  check(`T07d layer's lane lock + groupConcurrency holds the limit under 8 simultaneous claims, ${ROUNDS} rounds`, over === 0 && maxSeen === 2, { roundsOverLimit: over, maxActiveSeen: maxSeen });
}

await boss.stop({ graceful: false });
await dropSchemas(p, BOSS);
await p.end();
done();
