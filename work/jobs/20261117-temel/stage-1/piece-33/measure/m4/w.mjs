// The window: node w.mjs <form> <plain|ppidcheck> <runs>. Run i kills the parent i ms after its spawn() returns
// (0 = synchronously, before the next statement). After all runs, 3 s later, a child that still runs child.mjs lives on.
import { spawn, execFileSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
const [form, variant, nArg] = process.argv.slice(2);
const n = Number(nArg);
const isChild = (pid) => { try { const s = readFileSync(`/proc/${pid}/stat`, "utf8").split(") ")[1][0]; if (s === "Z" || s === "X") return false; return readFileSync(`/proc/${pid}/cmdline`, "utf8").includes("child.mjs"); } catch { return false; } };
const runs = [];
for (let i = 0; i < n; i++) {
  const d = i % 60;
  const p = spawn(process.execPath, ["/tmp/p33-2IpQ/m4/parent.mjs", form, `early:${d}`, ...(variant === "ppidcheck" ? ["ppidcheck"] : [])], { stdio: ["ignore", "pipe", "inherit"] });
  let buf = "";
  p.stdout.on("data", (b) => { buf += b; });
  await new Promise((r) => p.on("exit", r));
  const m = buf.match(/^C (\d+) (\S+) spawnReturned=(\S+)/m);
  runs.push({ d, pid: m ? +m[1] : 0, unit: m ? m[2] : "", spawnMs: m ? +m[3] : null, first: /FIRST/.test(buf) });
}
await new Promise((r) => setTimeout(r, 3000));
const lived = runs.filter((r) => r.pid && isChild(r.pid));
console.log(`form=${form} variant=${variant} runs=${n} lived-on=${lived.length} at d(ms)=${JSON.stringify(lived.map((r) => r.d))}`);
console.log(`  runs whose parent saw the child's first line before it died: ${runs.filter((r) => r.first).length}; the earliest d with a first line: ${Math.min(...runs.filter((r) => r.first).map((r) => r.d))}`);
const sp = runs.map((r) => r.spawnMs).sort((a, b) => a - b);
console.log(`  spawn() returned after: min ${sp[0]} median ${sp[sp.length >> 1]} max ${sp[sp.length - 1]} ms`);
for (const r of lived) { try { process.kill(r.pid, "SIGKILL"); } catch {} }
await new Promise((r) => setTimeout(r, 300));
let stopped = 0;
for (const r of runs) if ((form === "scope" || form === "outer") && existsSync(`/sys/fs/cgroup/user.slice/user-1000.slice/user@1000.service/app.slice/${r.unit}.scope`)) { try { execFileSync("systemctl", ["--user", "stop", r.unit + ".scope"], { timeout: 3000 }); stopped++; } catch {} }
console.log(`  survivors killed by pid: ${lived.length}; scopes stopped afterwards: ${stopped}`);
