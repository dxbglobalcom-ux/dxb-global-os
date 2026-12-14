// T03's engine process. argv: mode queue engineId
//  crash  — the layer's claim, then SIGKILL itself (an engine that dies holding a part).
//  natcrash — pg-boss fetch only, then SIGKILL itself.
//  sleep-native — pg-boss's own supervisor on (every 1 s); claims; renews its lease (touch) every 3 s.
//  sleep-layer  — supervisor off; the layer's tick every 1 s: on a gap > 3 s (slept), renew its own
//                 leases first, then supervise(). Both print the job's state when told (SIGUSR2).
import { PgBoss, DB_URL, claim, pool, jobRow, type Token } from "./lib.ts";

const [mode, queue, engine] = process.argv.slice(2);
const BOSS = "t03_boss", LAYER = "t03_layer";
const p = pool(4);
const supervised = mode === "sleep-native";
const boss = new PgBoss({ connectionString: DB_URL, schema: BOSS, migrate: false, createSchema: false, schedule: false, max: 4,
  supervise: supervised, superviseIntervalSeconds: 1, monitorIntervalSeconds: 1 } as any);
boss.on("error", (e: unknown) => console.error(engine, "boss error", (e as Error).message));
await boss.start();

if (mode === "crash" || mode === "natcrash") {
  if (mode === "crash") {
    const t = (await claim(p, boss, LAYER, queue, `seat-of-${engine}`, engine)) as Token;
    console.log(`${engine} claimed attempt=${t.attempt} retryCount=${t.retryCount}`);
  } else {
    const [j]: any[] = await boss.fetch(queue, { includeMetadata: true });
    console.log(`${engine} fetched retryCount=${j.retryCount}`);
  }
  process.kill(process.pid, "SIGKILL");
}

const t = (await claim(p, boss, LAYER, queue, `seat-of-${engine}`, engine)) as Token;
console.log(`${engine} claimed ${t.jobId} attempt=${t.attempt}`);
// The seat runner renews its lease every 3 s (heartbeatSeconds is 10).
setInterval(() => { boss.touch(queue, t.jobId).catch(() => {}); }, 3000);
if (mode === "sleep-layer") {
  let last = Date.now();
  setInterval(async () => {
    const gap = Date.now() - last;
    last = Date.now();
    if (gap > 3000) {
      console.log(`${engine} tick gap ${gap} ms: slept — renewing own leases before supervising`);
      await boss.touch(queue, t.jobId);
    }
    await boss.supervise();
  }, 1000);
}
process.on("SIGUSR2", async () => {
  const r = await jobRow(p, BOSS, t.jobId);
  console.log(`REPORT ${JSON.stringify({ engine, state: r.state, retry_count: r.retry_count })}`);
  process.exit(0);
});
console.log(`${engine} READY`);
