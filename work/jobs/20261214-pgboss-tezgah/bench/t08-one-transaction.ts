// T08 — the holding's rows and pg-boss's job row in ONE transaction: send, fetch, complete, fail, flow
// with { db } over our own client; commit and rollback. And the same without { db } (pg-boss's own pool).
import { randomUUID } from "node:crypto";
import { check, done, dropSchemas, jobRow, native, newBoss, pool, txDb } from "./lib.ts";

const BOSS = "t08_boss", OURS = "t08_ours";
const p = pool();
await dropSchemas(p, BOSS, OURS);
await p.query(`create schema ${OURS}; create table ${OURS}.row (id uuid primary key, what text)`);
const boss = await newBoss(BOSS);
await boss.createQueue("q", { retryLimit: 1000, expireInSeconds: 3600 });
const ours = async (id: string) => (await p.query(`select count(*)::int from ${OURS}.row where id = $1`, [id])).rows[0].count;
const jobs = async () => (await p.query(`select state, count(*)::int from ${BOSS}.job where name = 'q' group by state order by state`)).rows;

async function inTx(end: "commit" | "rollback", body: (db: any, c: any) => Promise<unknown>): Promise<unknown> {
  const c = await p.connect();
  try {
    await c.query("begin");
    const r = await body(txDb(c), c);
    await c.query(end);
    return r;
  } finally { c.release(); }
}

// send
for (const end of ["rollback", "commit"] as const) {
  const rid = randomUUID();
  const jid = (await inTx(end, async (db, c) => { await c.query(`insert into ${OURS}.row values ($1, 'birth')`, [rid]); return boss.send("q", { rid }, { db }); })) as string;
  const j = await jobRow(p, BOSS, jid);
  check(`T08 send + our row, ${end}: both or neither`, end === "commit" ? (j?.state === "created" && (await ours(rid)) === 1) : (j === null && (await ours(rid)) === 0), { ourRow: await ours(rid), job: j?.state ?? "absent" });
}
// fetch (the claim)
for (const end of ["rollback", "commit"] as const) {
  const rid = randomUUID();
  const got = (await inTx(end, async (db, c) => { const [j]: any[] = await boss.fetch("q", { db }); await c.query(`insert into ${OURS}.row values ($1, 'attempt')`, [rid]); return j; })) as any;
  const j = await jobRow(p, BOSS, got.id);
  check(`T08 fetch + our attempt row, ${end}: claim and attempt together`, end === "commit" ? (j.state === "active" && (await ours(rid)) === 1) : (j.state === "created" && (await ours(rid)) === 0), { ourRow: await ours(rid), job: j.state });
}
// complete
{
  const [j]: any[] = await boss.fetch("q", {});
  const id = j?.id ?? (await boss.send("q", {}));
  if (!j) await boss.fetch("q");
  for (const end of ["rollback", "commit"] as const) {
    const rid = randomUUID();
    await inTx(end, async (db, c) => { await c.query(`insert into ${OURS}.row values ($1, 'result')`, [rid]); return boss.complete("q", id, { r: 1 }, { db }); });
    const s = (await jobRow(p, BOSS, id)).state;
    check(`T08 complete + our result row, ${end}: both or neither`, end === "commit" ? (s === "completed" && (await ours(rid)) === 1) : (s === "active" && (await ours(rid)) === 0), { ourRow: await ours(rid), job: s });
  }
}
// fail (the retry path)
{
  const id = (await boss.send("q", {})) as string;
  await boss.fetch("q");
  const rid = randomUUID();
  await inTx("rollback", async (db, c) => { await c.query(`insert into ${OURS}.row values ($1, 'failure')`, [rid]); return boss.fail("q", id, { e: 1 }, { db }); });
  const s = (await jobRow(p, BOSS, id)).state;
  check("T08 fail + our row, rollback: job still active, no row", s === "active" && (await ours(rid)) === 0, { ourRow: await ours(rid), job: s });
}
// flow
{
  const rid = randomUUID();
  let ids: any = null;
  await inTx("rollback", async (db, c) => { await c.query(`insert into ${OURS}.row values ($1, 'job and parts')`, [rid]); ids = await boss.flow([{ ref: "a", name: "q" }, { ref: "b", name: "q", dependsOn: ["a"] }], { db }); });
  const left = (await p.query(`select count(*)::int from ${BOSS}.job where id = any($1)`, [[ids.a, ids.b]])).rows[0].count;
  const deps = (await p.query(`select count(*)::int from ${BOSS}.job_dependency where child_id = $1`, [ids.b])).rows[0].count;
  check("T08 flow + our row, rollback: no jobs, no dependency rows, no row", left === 0 && deps === 0 && (await ours(rid)) === 0, { jobsLeft: left, dependencyRows: deps, ourRow: await ours(rid) });
}
// without { db }: pg-boss commits on its own connection; our rollback cannot take it back.
{
  const rid = randomUUID();
  const jid = (await inTx("rollback", async (_db, c) => { await c.query(`insert into ${OURS}.row values ($1, 'birth')`, [rid]); return boss.send("q", { rid }); })) as string;
  const j = await jobRow(p, BOSS, jid);
  native("T08 without { db }: our transaction rolled back, pg-boss's job", { ourRow: await ours(rid), job: j?.state ?? "absent" });
  check("T08 confirmed: without { db } the two commit apart (a job with no birth row)", j?.state === "created" && (await ours(rid)) === 0, { ourRow: await ours(rid), job: j?.state });
}
// What pg-boss cannot put in our transaction: its own expiry (supervise has no db option).
native("T08 supervise()/expiry, the flow resolver and retention take no { db }", "index.d.ts: supervise(name?: string), resolveFlow(): pg-boss moves active->retry/failed, blocked->ready and deletes rows on its own connection; the layer writes no event in the same transaction");
console.log(JSON.stringify(await jobs()));
await boss.stop({ graceful: false });
await dropSchemas(p, BOSS, OURS);
await p.end();
done();
