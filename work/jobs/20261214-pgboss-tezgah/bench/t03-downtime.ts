// T03 — time the engine was down, the machine asleep, or a planned restart counts toward no attempt;
// an expired lease returns the part to ready with its attempt counted; at the cap: blocked with an alert.
import { spawn, type ChildProcess } from "node:child_process";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { PgBoss, DB_URL, birth, check, claim, done, dropSchemas, jobRow, layerSchema, native, newBoss, pool, sleep, type Token } from "./lib.ts";

const BOSS = "t03_boss", LAYER = "t03_layer";
const p = pool();
await dropSchemas(p, BOSS, LAYER);
await layerSchema(p, LAYER);
const boss = await newBoss(BOSS);
await boss.createQueue("nat", { retryLimit: 1, expireInSeconds: 2 });
await boss.createQueue("lay", { retryLimit: 1000, expireInSeconds: 2 });
await boss.createQueue("cap", { retryLimit: 1000, expireInSeconds: 2 });
for (const q of ["hb-sleep-native", "hb-sleep-layer"]) await boss.createQueue(q, { retryLimit: 1000, expireInSeconds: 3600, heartbeatSeconds: 10 });
for (const q of ["w", "w2"]) await boss.createQueue(q, { retryLimit: 1000, expireInSeconds: 3600 });

const engineFile = fileURLToPath(new URL("./t03-engine.ts", import.meta.url));
function engine(mode: string, queue: string, id: string): { child: ChildProcess; waitFor: (re: RegExp) => Promise<string>; exited: Promise<number | null> } {
  const child = spawn(process.execPath, [engineFile, mode, queue, id], { stdio: ["ignore", "pipe", "inherit"] });
  let buf = "";
  const waiters: { re: RegExp; res: (s: string) => void }[] = [];
  child.stdout!.on("data", (d) => {
    buf += d.toString();
    process.stdout.write(`  [${id}] ${d}`);
    for (const w of [...waiters]) { const m = buf.match(w.re); if (m) { waiters.splice(waiters.indexOf(w), 1); w.res(m[0]); } }
  });
  const exited = new Promise<number | null>((res) => child.on("exit", (code, sig) => res(code ?? (sig ? -1 : null))));
  return { child, exited, waitFor: (re) => new Promise((res) => { const m = buf.match(re); if (m) res(m[0]); else waiters.push({ re, res }); }) };
}

/** The layer on an engine's return: attempts left open by a dead engine end as 'engine-down' and do not count. */
async function engineReturns(deadEngine: string): Promise<number> {
  const c = await p.connect();
  try {
    await c.query("begin");
    const r = await c.query(`update ${LAYER}.attempt set counts = false, ended = 'engine-down' where engine = $1 and ended is null returning part_id`, [deadEngine]);
    for (const row of r.rows) {
      await c.query(`update ${LAYER}.part set counted_attempts = counted_attempts - 1, state = 'ready' where id = $1`, [row.part_id]);
      await c.query(`insert into ${LAYER}.event (part_id, kind) values ($1, 'attempt-not-counted:engine-down')`, [row.part_id]);
    }
    await c.query("commit");
    return r.rowCount ?? 0;
  } finally { c.release(); }
}

// a) the engine dies holding a part, twice; each time it is down longer than the lease.
{
  const id = (await boss.send("nat", { n: 1 })) as string;
  for (const e of ["n1", "n2"]) {
    await engine("natcrash", "nat", e).exited;
    await sleep(2600);
    await boss.supervise();
  }
  const r = await jobRow(p, BOSS, id);
  native("T03a pg-boss alone, retryLimit 1, two engine outages longer than the lease", { state: r.state, retry_count: r.retry_count, output: r.output });
  check("T03a confirmed: pg-boss alone counts downtime as attempts (two outages -> failed)", r.state === "failed", { state: r.state });

  const partId = randomUUID();
  const jobId = await birth(p, boss, LAYER, "lay", partId, 2);
  let disagreement: unknown = null;
  for (const e of ["e1", "e2"]) {
    await engine("crash", "lay", e).exited;
    await sleep(2600);
    await boss.supervise();
    if (e === "e1") {
      const part = (await p.query(`select state from ${LAYER}.part where id = $1`, [partId])).rows[0].state;
      disagreement = { partStateInLayer: part, jobStateInPgBoss: (await jobRow(p, BOSS, jobId)).state };
    }
    await engineReturns(e);
  }
  const t = (await claim(p, boss, LAYER, "lay", "seat-of-e3", "e3")) as Token;
  const part = (await p.query(`select counted_attempts, current_attempt, state, cap from ${LAYER}.part where id = $1`, [partId])).rows[0];
  const att = (await p.query(`select n, engine, counts, ended from ${LAYER}.attempt where part_id = $1 order by n`, [partId])).rows;
  native("T03a after the first outage, before the layer's return step: the two state machines disagree", disagreement);
  check("T03a layer: two outages counted as no attempt; cap 2 not reached; third attempt runs", t !== null && part.counted_attempts === 1 && part.current_attempt === 3 && part.state === "working", { part, attempts: att, pgBossRetryCount: (await jobRow(p, BOSS, jobId)).retry_count });
}

// a2) a real expiry (engine alive, seat silent) counts; at the cap the part is blocked with an alert.
{
  const partId = randomUUID();
  const jobId = await birth(p, boss, LAYER, "cap", partId, 2);
  for (let i = 0; i < 2; i++) {
    await claim(p, boss, LAYER, "cap", `silent-seat-${i}`, "e-alive");
    await sleep(2600);
    await boss.supervise();
  }
  const third = await claim(p, boss, LAYER, "cap", "silent-seat-2", "e-alive");
  const part = (await p.query(`select counted_attempts, state from ${LAYER}.part where id = $1`, [partId])).rows[0];
  const ev = (await p.query(`select kind from ${LAYER}.event where part_id = $1 order by id`, [partId])).rows.map((r) => r.kind);
  check("T03a2 layer: real expiries count; at cap 2 the third claim blocks the part with an alert and cancels the job", third === null && part.state === "blocked" && part.counted_attempts === 2 && ev.includes("blocked-alert") && (await jobRow(p, BOSS, jobId)).state === "cancelled", { third, part, events: ev });
}

// b) the machine asleep: the engine process is frozen 14 s (lease = heartbeat 10 s), then woken.
for (const mode of ["sleep-native", "sleep-layer"]) {
  const q = `hb-${mode}`;
  await birth(p, boss, LAYER, q, randomUUID(), 3);
  const e = engine(mode, q, mode);
  await e.waitFor(/READY/);
  await sleep(1500);
  e.child.kill("SIGSTOP");
  await sleep(14000);
  e.child.kill("SIGCONT");
  await sleep(3500);
  e.child.kill("SIGUSR2");
  const rep = JSON.parse((await e.waitFor(/REPORT (\{.*\})/)).slice(7));
  await e.exited;
  if (mode === "sleep-native") {
    native("T03b pg-boss's own supervisor, engine frozen 14 s while its seat lives", rep);
    // A race, not a constant: measured 1 expiry in 10 sleeps over the runs of 2026-12-14 (see t03b-sleep-repeat.ts).
  } else {
    check("T03b layer drives supervise() and renews its own leases first after a sleep gap: lease survives", rep.state === "active" && rep.retry_count === 0, rep);
  }
}

// c) a planned restart: pg-boss stop() with a work() handler running fails the job ('shut down while active').
{
  const b2 = new PgBoss({ connectionString: DB_URL, schema: BOSS, migrate: false, createSchema: false, supervise: false, schedule: false } as any);
  await b2.start();
  const id = (await boss.send("w", { n: "work" })) as string;
  let started!: () => void;
  const inHandler = new Promise<void>((r) => (started = r));
  await b2.work("w", { pollingIntervalSeconds: 0.5 }, async () => { started(); await sleep(8000); });
  await inHandler;
  await b2.stop({ graceful: true, timeout: 1000 });
  const r = await jobRow(p, BOSS, id);
  native("T03c work() handler running, stop({graceful, timeout 1 s})", { state: r.state, output: r.output });

  const b3 = new PgBoss({ connectionString: DB_URL, schema: BOSS, migrate: false, createSchema: false, supervise: false, schedule: false } as any);
  await b3.start();
  const id2 = (await boss.send("w2", { n: "fetch" })) as string;
  await b3.fetch("w2");
  await b3.stop({ graceful: true, timeout: 1000 });
  const r2 = await jobRow(p, BOSS, id2);
  check("T03c planned restart: a fetch()-claimed job is left active by stop() (the layer owns what a restart means); a work() job is failed by it", r2.state === "active" && r.state === "retry", { fetchClaimed: r2.state, workClaimed: r.state });
}

await boss.stop({ graceful: false });
await dropSchemas(p, BOSS, LAYER);
await p.end();
done();
