// IPC through each form: node ipc.mjs <form> <deathsig> <runs>. The parent opens an "ipc" channel; the child sends
// hello (with its ppid) and echoes a ping. Then the parent is killed by SIGKILL and the child's log says what it heard.
import { spawn } from "node:child_process";
import { readFileSync, rmSync, existsSync } from "node:fs";
const [form, sig, nArg] = process.argv.slice(2);
const results = [];
for (let i = 0; i < Number(nArg); i++) {
  const log = `/tmp/p33-2IpQ/m4/ipc-${form}-${sig}-${i}.log`;
  if (existsSync(log)) rmSync(log);
  const p = spawn(process.execPath, ["/tmp/p33-2IpQ/m4/parent.mjs", form, "ipc", "ppidcheck", `deathsig:${sig}`, `log:${log}`], { stdio: ["pipe", "pipe", "inherit"] });
  let buf = "";
  p.stdout.on("data", (b) => { buf += b; });
  const parentPid = p.pid;
  await new Promise((r) => setTimeout(r, 900));
  p.stdin.write("ping\n");
  await new Promise((r) => setTimeout(r, 200));
  const childPid = +(buf.match(/^C (\d+)/m) || [])[1];
  const t0 = Date.now();
  p.kill("SIGKILL");
  await new Promise((r) => setTimeout(r, 1000));
  let alive = false; try { process.kill(childPid, 0); alive = !readFileSync(`/proc/${childPid}/stat`, "utf8").includes(") Z"); } catch {}
  if (alive) process.kill(childPid, "SIGKILL");
  const heard = existsSync(log) ? readFileSync(log, "utf8").trim().split("\n").map((l) => { const [t, , w] = l.split(" "); return `${w}+${Number(t) - t0}ms`; }) : [];
  const hello = buf.match(/IPC (\{"hello".*\})/); const echo = /IPC \{"echo"/.test(buf);
  results.push({ hello: hello ? JSON.parse(hello[1]) : null, parentPid, echo, heard, aliveAfter1s: alive });
}
console.log(`form=${form} deathsig=${sig}`);
for (const r of results) console.log("  hello", JSON.stringify(r.hello), "ppid==parent", r.hello?.ppid === r.parentPid, "echo", r.echo, "heard", JSON.stringify(r.heard), "alive after 1s", r.aliveAfter1s);
