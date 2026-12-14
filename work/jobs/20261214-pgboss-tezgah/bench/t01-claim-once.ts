// T01 — the first claim is atomic; each claim creates one attempt; claimed once under real concurrency.
// WORKERS separate OS processes, each with its own pg-boss and pool, race over the same queue.
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { check, done, dropSchemas, layerSchema, newBoss, pool, txDb } from "./lib.ts";

const N = Number(process.env.N ?? 3000);
const WORKERS = Number(process.env.WORKERS ?? 8);
const BOSS = "t01_boss", LAYER = "t01_layer";

const p = pool();
await dropSchemas(p, BOSS, LAYER);
await layerSchema(p, LAYER);
await p.query(`create table ${LAYER}.claim_log (job_id uuid not null, worker text not null)`);
const boss = await newBoss(BOSS);
for (const q of ["native", "layer"]) await boss.createQueue(q, { retryLimit: 1000, expireInSeconds: 3600 });

// N jobs per queue; for the layer queue, its part rows in the same transaction.
const nativeIds = await boss.insert("native", Array.from({ length: N }, (_, i) => ({ data: { i } })), { returnId: true } as any);
const c = await p.connect();
await c.query("begin");
const parts = Array.from({ length: N }, () => randomUUID());
const layerIds = await boss.insert("layer", parts.map((partId) => ({ data: { partId } })), { returnId: true, db: txDb(c) } as any);
await c.query(`insert into ${LAYER}.part (id, queue, job_id, cap) select unnest($1::uuid[]), 'layer', unnest($2::uuid[]), 3`, [parts, layerIds]);
await c.query("commit");
c.release();
console.log(`seeded native=${nativeIds?.length} layer=${layerIds?.length}`);

const worker = fileURLToPath(new URL("./t01-worker.ts", import.meta.url));
async function race(mode: string): Promise<number> {
  const started = Date.now();
  const codes = await Promise.all(Array.from({ length: WORKERS }, (_, w) => new Promise<number>((res) => {
    const ch = spawn(process.execPath, [worker, mode, `w${w}`], { stdio: ["ignore", "inherit", "inherit"] });
    ch.on("exit", (code) => res(code ?? 99));
  })));
  console.log(`${mode}: ${WORKERS} processes exited ${JSON.stringify(codes)} in ${Date.now() - started} ms`);
  return codes.filter((x) => x !== 0).length;
}

const badNative = await race("native");
const n = (await p.query(`select count(*)::int total, count(distinct job_id)::int distinct_jobs, count(distinct worker)::int workers from ${LAYER}.claim_log`)).rows[0];
const left = (await p.query(`select count(*)::int from ${BOSS}.job where name = 'native' and state <> 'active'`)).rows[0].count;
check("T01a native fetch: every job claimed exactly once across processes", badNative === 0 && n.total === N && n.distinct_jobs === N && left === 0, { ...n, expected: N, notActive: left });

const badLayer = await race("layer");
const a = (await p.query(`select count(*)::int attempts, count(distinct part_id)::int parts, max(n)::int max_n, count(distinct worker)::int workers from ${LAYER}.attempt`)).rows[0];
const ev = (await p.query(`select count(*)::int from ${LAYER}.event where kind = 'claimed'`)).rows[0].count;
const mism = (await p.query(`select count(*)::int from ${LAYER}.part pa join ${BOSS}.job j on j.id = pa.job_id where (pa.current_attempt = 1) <> (j.state = 'active')`)).rows[0].count;
check("T01b layer claim (stop row + fetch + attempt + event in one tx): one attempt per part, no duplicates", badLayer === 0 && a.attempts === N && a.parts === N && a.max_n === 1 && ev === N && mism === 0, { ...a, claimedEvents: ev, partJobDisagreements: mism, expected: N });

await boss.stop({ graceful: false });
await dropSchemas(p, BOSS, LAYER);
await p.end();
done();
