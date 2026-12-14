// T01's worker process: claims until the queue is empty. Mode native: pg-boss fetch, logged.
// Mode layer: the layer's claim (stop row, fetch, attempt, event in one transaction).
import { PgBoss, DB_URL, claim, pool } from "./lib.ts";

const [mode, name] = process.argv.slice(2);
const p = pool(4);
const boss = new PgBoss({ connectionString: DB_URL, schema: "t01_boss", migrate: false, createSchema: false, supervise: false, schedule: false, max: 4 } as any);
boss.on("error", (e: unknown) => console.error(name, "boss error", (e as Error).message));
await boss.start();
let empty = 0, claimed = 0;
while (empty < 3) {
  if (mode === "native") {
    const jobs: any[] = await boss.fetch("native", { batchSize: 1 + Math.floor(Math.random() * 3) });
    if (jobs.length === 0) { empty++; continue; }
    empty = 0;
    await p.query(`insert into t01_layer.claim_log (job_id, worker) select unnest($1::uuid[]), $2`, [jobs.map((j) => j.id), name]);
    claimed += jobs.length;
  } else {
    const t = await claim(p, boss, "t01_layer", "layer", name);
    if (t === null || t === "stopped") { empty++; continue; }
    empty = 0;
    claimed++;
  }
}
console.log(`${name} ${mode} claimed=${claimed}`);
await boss.stop({ graceful: false });
await p.end();
