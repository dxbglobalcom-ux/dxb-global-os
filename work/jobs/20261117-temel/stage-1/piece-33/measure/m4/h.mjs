// Harness: node h.mjs <form> <end> <n> [grand]
// end: sigkill | sigterm | throw | drain. For each run: start the parent, wait READY, take the child's whole
// process tree (from /proc/<pid>/task/*/children), end the parent, and poll every millisecond until each is gone
// (no /proc entry, or state Z/X). After 3 s a survivor is counted, killed by its pid and its scope stopped.
import { spawn, execFileSync } from "node:child_process";
import { readFileSync, readdirSync, existsSync } from "node:fs";
const [form, end, nArg, g] = process.argv.slice(2);
const n = Number(nArg); const grand = g === "grand";
const state = (pid) => { try { return readFileSync(`/proc/${pid}/stat`, "utf8").split(") ")[1][0]; } catch { return "gone"; } };
const alive = (pid) => { const s = state(pid); return s !== "gone" && s !== "Z" && s !== "X"; };
const kids = (pid) => { const out = []; try { for (const t of readdirSync(`/proc/${pid}/task`)) out.push(...readFileSync(`/proc/${pid}/task/${t}/children`, "utf8").trim().split(/\s+/).filter(Boolean).map(Number)); } catch {} return out; };
const tree = (pid) => { const all = [pid]; for (let i = 0; i < all.length; i++) all.push(...kids(all[i])); return all; };
const scopeDir = (u) => `/sys/fs/cgroup/user.slice/user-1000.slice/user@1000.service/app.slice/${u}.scope`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rows = [];
for (let i = 0; i < n; i++) {
  const p = spawn(process.execPath, ["/tmp/p33-2IpQ/m4/parent.mjs", form, ...(grand ? ["grand"] : [])], { stdio: ["pipe", "pipe", "inherit"] });
  let buf = ""; let childPid = 0; let unit = "";
  let parentExit = null;
  p.on("exit", () => { parentExit = performance.now(); });
  await new Promise((res) => p.stdout.on("data", (d) => { buf += d; const m = buf.match(/^C (\d+) (\S+)/m); if (m) { childPid = +m[1]; unit = m[2]; } if (buf.includes("READY")) res(); }));
  const pids = tree(childPid);
  const t0 = performance.now();
  if (end === "sigkill") p.kill("SIGKILL"); else if (end === "sigterm") p.kill("SIGTERM"); else p.stdin.write(end + "\n");
  const goneAt = {};
  while (performance.now() - t0 < 3000) {
    for (const pid of pids) if (goneAt[pid] === undefined && !alive(pid)) goneAt[pid] = performance.now() - t0;
    if (Object.keys(goneAt).length === pids.length && parentExit) break;
    await sleep(1);
  }
  const survivors = pids.filter((pid) => goneAt[pid] === undefined);
  for (const pid of survivors) { try { process.kill(pid, "SIGKILL"); } catch {} }
  await sleep(form !== "direct" ? 300 : 20);
  let scopeLeft = (form === "scope" || form === "outer") && existsSync(scopeDir(unit));
  if (scopeLeft) { try { execFileSync("systemctl", ["--user", "stop", unit + ".scope"], { timeout: 3000 }); } catch {} }
  rows.push({ parentExitMs: parentExit ? +(parentExit - t0).toFixed(1) : null, child: goneAt[childPid] !== undefined ? +goneAt[childPid].toFixed(1) : "ALIVE",
    descendants: pids.length - 1, descendantsMaxMs: pids.length > 1 ? (pids.slice(1).every((x) => goneAt[x] !== undefined) ? +Math.max(...pids.slice(1).map((x) => goneAt[x])).toFixed(1) : "ALIVE") : null,
    survivors: survivors.length, scopeLeft });
}
const num = (xs) => xs.filter((x) => typeof x === "number").sort((a, b) => a - b);
const summ = (xs) => { const v = num(xs); return v.length ? `min ${v[0]} median ${v[v.length >> 1]} max ${v[v.length - 1]} (n=${v.length})` : "none"; };
console.log(`form=${form} end=${end} grand=${grand} runs=${n}`);
console.log(`  parent exit after action: ${summ(rows.map((r) => r.parentExitMs))}`);
console.log(`  child gone after action:  ${summ(rows.map((r) => r.child))}; ALIVE after 3s: ${rows.filter((r) => r.child === "ALIVE").length}`);
console.log(`  child gone after parent exit: ${summ(rows.map((r) => typeof r.child === "number" && r.parentExitMs != null ? +(r.child - r.parentExitMs).toFixed(1) : null))}`);
if (grand) console.log(`  descendants per run ${[...new Set(rows.map((r) => r.descendants))]}; all gone after action: ${summ(rows.map((r) => r.descendantsMaxMs))}; ALIVE: ${rows.filter((r) => r.descendantsMaxMs === "ALIVE").length}`);
console.log(`  survivors killed by pid: ${rows.reduce((a, r) => a + r.survivors, 0)}; scopes left and stopped: ${rows.filter((r) => r.scopeLeft).length}`);
