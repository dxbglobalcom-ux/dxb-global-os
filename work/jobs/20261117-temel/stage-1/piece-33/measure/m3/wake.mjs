// Q3: how a LISTENing pg Client notices a disruption. node wake.mjs <terminate|pause|restart> <observeSeconds> [port]
// Three listeners: L1 keepAlive 10 s passive; L2 keepAlive 10 s + a 'select 1' every 5 s bounded at 2 s; L3 no keepAlive, passive.
// A sender NOTIFYs a sequence number every second on its own connection (made anew when it breaks).
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
const pg = createRequire("/home/dxb/DxB Global OS/foundation/tests/package.json")("pg");
const [scenario, obs, portArg] = process.argv.slice(2);
const port = Number(portArg ?? 54990);
const base = { host: "127.0.0.1", port, database: "postgres", user: "postgres", password: "p33local" };
let tD = null; const rel = () => (tD === null ? "pre" : ((performance.now() - tD) / 1000).toFixed(2) + "s");
const listeners = {};
async function listener(name, opts, probe) {
  const c = new pg.Client({ ...base, ...opts });
  const L = (listeners[name] = { c, events: [], got: [], probes: [] , pid: 0});
  c.on("error", (e) => L.events.push(`${rel()} error ${e.code ?? ""} ${e.message}`));
  c.on("end", () => L.events.push(`${rel()} end`));
  c.on("notification", (m) => L.got.push(+m.payload));
  await c.connect(); await c.query("listen p33");
  L.pid = (await c.query("select pg_backend_pid() p")).rows[0].p;
  if (probe) L.timer = setInterval(async () => {
    const t = rel();
    const r = await Promise.race([c.query("select 1").then(() => "ok", (e) => "error " + (e.code ?? e.message)), new Promise((res) => setTimeout(() => res("no answer in 2s"), 2000))]);
    L.probes.push(`${t} ${r}`);
  }, 5000);
}
await listener("L1 keepAlive10s passive", { keepAlive: true, keepAliveInitialDelayMillis: 10000 }, false);
await listener("L2 keepAlive10s + bounded probe", { keepAlive: true, keepAliveInitialDelayMillis: 10000 }, true);
await listener("L3 no keepAlive passive", {}, false);
let sender = null; const sent = [];
async function send(seq) {
  try {
    if (!sender) { sender = new pg.Client({ ...base, connectionTimeoutMillis: 1000, query_timeout: 1500 }); sender.on("error", () => {}); await sender.connect(); }
    await sender.query(`notify p33, '${seq}'`); sent.push({ seq, at: rel(), ok: true });
  } catch (e) { sent.push({ seq, at: rel(), ok: false, why: e.code ?? e.message }); try { sender.end(); } catch {} sender = null; }
}
let seq = 0; const st = setInterval(() => send(++seq), 1000);
await new Promise((r) => setTimeout(r, 3000));
tD = performance.now();
console.log(`scenario ${scenario}: disruption at seq ${seq}`);
const admin = async (sql) => { const a = new pg.Client(base); await a.connect(); const r = await a.query(sql); await a.end(); return r; };
if (scenario === "terminate") await admin(`select pg_terminate_backend(pid) from pg_stat_activity where pid in (${Object.values(listeners).map((l) => l.pid).join(",")})`);
if (scenario === "pause") { execFileSync("docker", ["pause", "p33-olcum"]); await new Promise((r) => setTimeout(r, 60000)); execFileSync("docker", ["unpause", "p33-olcum"]); console.log(`unpaused at ${rel()}`); }
if (scenario === "restart") { const t = performance.now(); execFileSync("docker", ["restart", "-t", "5", "p33-olcum"]); console.log(`docker restart returned at ${rel()} (${((performance.now() - t) / 1000).toFixed(1)}s)`); }
await new Promise((r) => setTimeout(r, Number(obs) * 1000));
clearInterval(st);
const okSent = sent.filter((s) => s.ok).map((s) => s.seq);
console.log(`sender: ${sent.length} tried, ok seqs after the disruption: ${JSON.stringify(sent.filter((s) => s.ok && s.at !== "pre").map((s) => s.seq + "@" + s.at))}`);
console.log(`sender failures: ${JSON.stringify(sent.filter((s) => !s.ok).map((s) => s.seq + "@" + s.at + ":" + s.why))}`);
for (const [n, L] of Object.entries(listeners)) {
  clearInterval(L.timer);
  const missing = okSent.filter((s) => !L.got.includes(s));
  console.log(`${n}: events ${JSON.stringify(L.events)}; received ${L.got.length} of ${okSent.length} sent ok; missing ${JSON.stringify(missing)}`);
  if (L.probes.length) console.log(`   probes ${JSON.stringify(L.probes)}`);
  try { await Promise.race([L.c.end(), new Promise((r) => setTimeout(r, 1000))]); } catch {}
}
try { sender?.end(); } catch {}
process.exit(0);
