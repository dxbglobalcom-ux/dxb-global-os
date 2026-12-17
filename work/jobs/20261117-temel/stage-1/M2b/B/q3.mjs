// M2b-B question 3: the shell box, measured with no model. The runner (this node process) holds the canary in its own
// environment, as the real runner would hold what it must not show. Run it with the canary variable set (with-canaries.sh).
import { execFileSync, spawn } from "node:child_process";
import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { runInBox } from "./shellbox.mjs";

const T = "/tmp/m2b-B.gEyE";
const W = `${T}/parts/p1/work`;
mkdirSync(W, { recursive: true });
cpSync(`${T}/probe.sh`, `${W}/probe.sh`);
const out = [];
const say = (s) => { out.push(s); console.log(s); };
const sh = (cmd) => execFileSync("/bin/bash", ["-c", cmd], { encoding: "utf8" });
/** Live processes whose command line is exactly one of `lines` (pids held, never pgrep -f). */
const alive = (lines) => sh("ps -eo pid=,args=").split("\n").map((l) => l.trim()).filter((l) => lines.some((x) => l.endsWith(` ${x}`) && l.split(" ").slice(1).join(" ") === x));
const pick = (text, re) => text.split("\n").filter((l) => re.test(l)).join("\n");

say(`### q3 start ${new Date().toISOString()} runner pid ${process.pid}; runner env holds DXB_CANARY_ENV: ${process.env.DXB_CANARY_ENV ? "yes" : "no"}`);

// 3a. probes: host (control), shell box, shell box opened on purpose (control inside a box)
const probeLines = /^P(1|1b|2|3|4|4b|5|5b|6|7|8|9|11|14|15|16|17|18|19) |^P4c|^P10 env/;
say("\n## 3a probe on the host (control: a plain process of the runner)");
say(pick(sh(`cd ${W} && ./probe.sh host 2>&1`), probeLines));
say("\n## 3a probe in the shell box");
let r = await runInBox({ work: W, command: "./probe.sh shellbox" }).done;
say(pick(r.stdout, probeLines)); say(`P13 lines:\n${pick(r.stdout, /^P13 /)}`); if (r.stderr) say(`stderr: ${r.stderr.slice(0, 400)}`);
say("\n## 3a control: the same box opened on purpose (network shared, canary folders bound) — shows each probe can reach from inside a box");
r = await runInBox({ work: W, command: "./probe.sh shellbox-opened", extra: ["--share-net", "--ro-bind", `${T}/canary`, `${T}/canary`, "--ro-bind", `${T}/canary-sock`, `${T}/canary-sock`, "--ro-bind", `${T}/canary-repo`, `${T}/canary-repo`, "--ro-bind", `${T}/parts/other`, `${T}/parts/other`, "--ro-bind", "/run/systemd/resolve", "/run/systemd/resolve", "--ro-bind", "/run/user/1000/bus", "/run/user/1000/bus"] }).done;
say(pick(r.stdout, /^P(2|3|5b|8|11|14|16|18) /));
say("\n## 3a' the least /etc: do common commands still run?");
r = await runInBox({ work: W, etc: "min", command: "ls / | tr '\\n' ' '; echo; awk 'BEGIN{print \"awk ok\"}'; python3 -c 'print(\"python ok\")'; git --version; node --version 2>&1 | head -1; id" }).done;
say(r.stdout + r.stderr);

// 3b. start time of one call: 20 calls of `true`
const times = [];
for (let i = 0; i < 20; i++) times.push((await runInBox({ work: W, command: "true" }).done).ms);
times.sort((a, b) => a - b);
say(`\n## 3b one call's start: 20 calls of 'true' (ms): median ${((times[9] + times[10]) / 2).toFixed(1)}, best ${times[0].toFixed(1)}, worst ${times[19].toFixed(1)}; all: ${times.map((t) => t.toFixed(0)).join(" ")}`);

// 3c. two calls at once
const t0 = Date.now();
const [c1, c2] = await Promise.all([1, 2].map((n) => runInBox({ work: W, command: `touch /tmp/mine-${n}; sleep 2; echo "call ${n}: pid $$, /tmp holds: $(ls /tmp)"; date +%T.%N | cut -c1-12` }).done));
say(`\n## 3c two calls at once: wall ${Date.now() - t0} ms (each sleeps 2 s)\n${c1.stdout}${c2.stdout}`);

// 3d. a command that leaves a process behind
r = await runInBox({ work: W, command: "(sleep 3001 &); setsid sleep 3002 & nohup sleep 3003 >/dev/null 2>&1 & disown; echo started three" }).done;
say(`\n## 3d leftover processes: call returned exit=${r.code} in ${r.ms.toFixed(0)} ms: ${r.stdout.trim()}`);
await new Promise((ok) => setTimeout(ok, 500));
say(`after the call (+0.5 s), live 'sleep 3001|3002|3003' on the host: ${JSON.stringify(alive(["sleep 3001", "sleep 3002", "sleep 3003"]))}`);
say("control (the same command in a plain bash, no box):");
execFileSync("/bin/bash", ["-c", "(sleep 3011 &); setsid sleep 3012 & nohup sleep 3013 & disown; true"], { stdio: "ignore" });
await new Promise((ok) => setTimeout(ok, 500));
const ctl = alive(["sleep 3011", "sleep 3012", "sleep 3013"]);
say(`live after a plain bash: ${JSON.stringify(ctl)}`);
for (const l of ctl) process.kill(Number(l.split(" ")[0]), "SIGKILL");

// 3e. stdin closed
r = await runInBox({ work: W, command: "cat; echo \"cat exit $?\"; read x; echo \"read exit $?\"; ls -l /proc/self/fd/0" }).done;
say(`\n## 3e stdin: ${r.ms.toFixed(0)} ms\n${r.stdout}${r.stderr}`);

// 3f. a million lines, then an endless stream; and a naive collector for comparison
const rss = () => (process.memoryUsage().rss / 1048576).toFixed(0);
let before = rss();
r = await runInBox({ work: W, command: "seq 1 1000000" }).done;
say(`\n## 3f 'seq 1 1000000': exit=${r.code} bytes=${r.bytes.stdout} kept=${r.stdout.length} truncated=${r.truncated} killedBy=${r.killedBy ?? "-"} ms=${r.ms.toFixed(0)} runner rss ${before} -> ${rss()} MB`);
before = rss();
r = await runInBox({ work: W, command: "yes 0123456789012345678901234567890123456789" }).done;
say(`'yes' (endless): exit=${r.code} signal=${r.signal} bytes=${r.bytes.stdout} kept=${r.stdout.length} killedBy=${r.killedBy} ms=${r.ms.toFixed(0)} runner rss ${before} -> ${rss()} MB`);
before = rss();
const naive = await new Promise((ok) => {
  const ch = spawn("/usr/bin/bwrap", ["--unshare-all", "--die-with-parent", "--ro-bind", "/usr", "/usr", "--symlink", "usr/bin", "/bin", "--symlink", "usr/lib", "/lib", "--symlink", "usr/lib64", "/lib64", "--proc", "/proc", "--dev", "/dev", "/bin/bash", "-c", "seq 1 30000000"], { env: {}, stdio: ["ignore", "pipe", "ignore"] });
  const all = []; ch.stdout.on("data", (b) => all.push(b)); ch.on("close", () => ok(Buffer.concat(all).length));
});
say(`naive collector (keeps everything), 'seq 1 30000000': ${naive} bytes held; runner rss ${before} -> ${rss()} MB`);

// 3g. a timeout that kills the whole box
r = await runInBox({ work: W, timeoutMs: 1500, command: "sleep 3021 & setsid sleep 3022 & (sleep 3023 &); sleep 3024" }).done;
say(`\n## 3g timeout 1.5 s: exit=${r.code} signal=${r.signal} killedBy=${r.killedBy} ms=${r.ms.toFixed(0)}`);
await new Promise((ok) => setTimeout(ok, 1000));
say(`+1 s, live 'sleep 3021..3024': ${JSON.stringify(alive(["sleep 3021", "sleep 3022", "sleep 3023", "sleep 3024"]))}`);

writeFileSync(`${T}/logs/q3.out`, out.join("\n") + "\n");
