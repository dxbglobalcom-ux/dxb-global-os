// Q3 (d): a connection that silently drops, made without root. node drop.mjs outer <observeSeconds>
// Outer (host's network): a relay from the Unix socket /tmp/p33-2IpQ/m3/.s.PGSQL.6000 to 127.0.0.1:54990.
// Inner (unshare -rn: a private network namespace whose root we are): lo up, a TCP forwarder 127.0.0.1:6543 → that
// Unix socket, the three listeners on 127.0.0.1:6543, the sender on the Unix socket (untouched by the drop). The drop:
// `ip link set lo down` inside the namespace — no FIN and no RST reaches the listeners; the server's side stays open.
import net from "node:net";
import { spawn, execFileSync } from "node:child_process";
import { rmSync } from "node:fs";
import { createRequire } from "node:module";
const [role, obs] = process.argv.slice(2);
const SOCK = "/tmp/p33-2IpQ/m3/.s.PGSQL.6000";
if (role === "outer") {
  try { rmSync(SOCK); } catch {}
  const relay = net.createServer((u) => { const t = net.connect(54990, "127.0.0.1"); u.pipe(t); t.pipe(u); u.on("error", () => t.destroy()); t.on("error", () => u.destroy()); u.on("close", () => t.destroy()); t.on("close", () => u.destroy()); });
  await new Promise((r) => relay.listen(SOCK, r));
  const inner = spawn("/usr/bin/unshare", ["-rn", process.execPath, "/tmp/p33-2IpQ/m3/drop.mjs", "inner", obs], { stdio: "inherit" });
  await new Promise((r) => inner.on("exit", r));
  relay.close(); for (const s of []) s; try { rmSync(SOCK); } catch {}
  process.exit(0);
}
const pg = createRequire("/home/dxb/DxB Global OS/foundation/tests/package.json")("pg");
execFileSync("/usr/bin/ip", ["link", "set", "lo", "up"]);
const fwd = net.createServer((c) => { const u = net.connect(SOCK); c.pipe(u); u.pipe(c); c.on("error", () => {}); u.on("error", () => {}); });
await new Promise((r) => fwd.listen(6543, "127.0.0.1", r));
const base = { database: "postgres", user: "postgres", password: "p33local" };
let tD = null; const rel = () => (tD === null ? "pre" : ((performance.now() - tD) / 1000).toFixed(2) + "s");
const listeners = {};
async function listener(name, opts, probe) {
  const c = new pg.Client({ ...base, host: "127.0.0.1", port: 6543, ...opts });
  const L = (listeners[name] = { c, events: [], got: [], probes: [] });
  c.on("error", (e) => L.events.push(`${rel()} error ${e.code ?? ""} ${e.message}`));
  c.on("end", () => L.events.push(`${rel()} end`));
  c.on("notification", (m) => L.got.push(+m.payload));
  await c.connect(); await c.query("listen p33");
  if (probe) L.timer = setInterval(async () => {
    const t = rel();
    const r = await Promise.race([c.query("select 1").then(() => "ok", (e) => "error " + (e.code ?? e.message)), new Promise((res) => setTimeout(() => res("no answer in 2s"), 2000))]);
    L.probes.push(`${t} ${r}`);
  }, 5000);
}
await listener("L1 keepAlive10s passive", { keepAlive: true, keepAliveInitialDelayMillis: 10000 }, false);
await listener("L2 keepAlive10s + bounded probe", { keepAlive: true, keepAliveInitialDelayMillis: 10000 }, true);
await listener("L3 no keepAlive passive", {}, false);
await listener("L4 keepAlive, delay 0 (the driver's default)", { keepAlive: true }, false);
const sender = new pg.Client({ ...base, host: "/tmp/p33-2IpQ/m3", port: 6000 }); await sender.connect();
let seq = 0; const sent = [];
const st = setInterval(async () => { const s = ++seq; try { await sender.query(`notify p33, '${s}'`); sent.push(s); } catch {} }, 1000);
await new Promise((r) => setTimeout(r, 3000));
const server = new pg.Client({ ...base, host: "/tmp/p33-2IpQ/m3", port: 6000 }); await server.connect();
const before = (await server.query("select count(*)::int n from pg_stat_activity where query ilike 'listen p33' or query = 'select 1'")).rows[0].n;
tD = performance.now();
execFileSync("/usr/bin/ip", ["link", "set", "lo", "down"]);
console.log(`scenario drop: lo set down at seq ${seq}; listener sessions the server sees before: ${before}`);
await new Promise((r) => setTimeout(r, Number(obs) * 1000));
clearInterval(st);
const after = (await server.query("select count(*)::int n, string_agg(state, ',') s from pg_stat_activity where query ilike 'listen p33' or query = 'select 1'")).rows[0];
console.log(`server still holds the listeners' sessions after ${obs}s: ${JSON.stringify(after)}`);
for (const [n, L] of Object.entries(listeners)) {
  clearInterval(L.timer);
  console.log(`${n}: events ${JSON.stringify(L.events)}; received ${L.got.length} of ${sent.length}; last received ${L.got.at(-1)}`);
  if (L.probes.length) console.log(`   probes ${JSON.stringify(L.probes.slice(0, 4))} … ${L.probes.length} probes`);
}
await server.query("select pg_terminate_backend(pid) from pg_stat_activity where usename='postgres' and pid <> pg_backend_pid() and (query ilike 'listen p33' or query = 'select 1')");
await server.end(); await sender.end();
process.exit(0);
