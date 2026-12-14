// T03b repeated: the engine frozen 14 s (lease = heartbeat 10 s) at a random phase, K times per mode.
// argv: mode (sleep-native | sleep-layer), K. Counts how often the living seat's lease was expired.
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { birth, check, done, dropSchemas, layerSchema, native, newBoss, pool, sleep } from "./lib.ts";

const [mode, kArg] = process.argv.slice(2);
const K = Number(kArg ?? 5);
const BOSS = "t03_boss", LAYER = "t03_layer";
const p = pool();
await dropSchemas(p, BOSS, LAYER);
await layerSchema(p, LAYER);
const boss = await newBoss(BOSS);
const engineFile = fileURLToPath(new URL("./t03-engine.ts", import.meta.url));
const outcomes: string[] = [];
for (let k = 0; k < K; k++) {
  const q = `hb${k}`;
  await boss.createQueue(q, { retryLimit: 1000, expireInSeconds: 3600, heartbeatSeconds: 10 });
  await birth(p, boss, LAYER, q, randomUUID(), 3);
  const child = spawn(process.execPath, [engineFile, mode, q, `${mode}-${k}`], { stdio: ["ignore", "pipe", "inherit"] });
  let buf = "";
  child.stdout!.on("data", (d) => (buf += d.toString()));
  while (!buf.includes("READY")) await sleep(50);
  await sleep(process.env.PHASE_MS ? Number(process.env.PHASE_MS) : 1000 + Math.random() * 3000);
  child.kill("SIGSTOP");
  await sleep(14000);
  child.kill("SIGCONT");
  await sleep(3500);
  child.kill("SIGUSR2");
  await new Promise((r) => child.on("exit", r));
  const rep = JSON.parse(buf.match(/REPORT (\{.*\})/)![1]);
  outcomes.push(rep.state);
}
const expired = outcomes.filter((s) => s !== "active").length;
if (mode === "sleep-native") native(`T03b-repeat pg-boss's own supervisor, ${K} sleeps of 14 s at random phases`, { outcomes, expired });
check(`T03b-repeat ${mode}: living seat's lease survives every one of ${K} sleeps`, expired === 0, { outcomes, expired });
await boss.stop({ graceful: false });
await dropSchemas(p, BOSS, LAYER);
await p.end();
done();
