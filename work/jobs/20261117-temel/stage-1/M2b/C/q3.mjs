// M2b-C question 3 (no model): the shell box launched as
//   systemd-run --user --scope --quiet --collect -p MemoryMax=.. -p MemorySwapMax=0 -p TasksMax=.. -p CPUQuota=.. -- env -i /usr/bin/bwrap --args 3
// Parts: fd 3 through the execs; what the host's /proc shows; pid 1's environment; MemoryMax driven to its limit; start cost; four
// at once; the explicit unshare flags against --unshare-all. Usage: node q3.mjs PART
import { readFileSync, readdirSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { runInBox, shellBoxArgs } from "./shellbox.mjs";
import { startBox } from "./launch.mjs";

const T = "/tmp/m2b-C.GkpI";
const R = Object.fromEntries(readFileSync(`${T}/canary/values.env`, "utf8").trim().split("\n").map((l) => l.split("="))).R;
const work = `${T}/parts/q3/work`;
mkdirSync(work, { recursive: true });
const props = { MemoryMax: "256M", MemorySwapMax: "0", TasksMax: "64", CPUQuota: "200%" };
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
const part = process.argv[2];
const CG = `/sys/fs/cgroup/user.slice/user-${process.getuid()}.slice/user@${process.getuid()}.service/app.slice`;

function scanHost(markers) {
  const hits = { cmdline: {}, environ: {} };
  let pids = 0, envReadable = 0;
  for (const p of readdirSync("/proc")) {
    if (!/^\d+$/.test(p)) continue;
    pids++;
    for (const kind of ["cmdline", "environ"]) {
      let s;
      try { s = readFileSync(`/proc/${p}/${kind}`, "latin1"); } catch { continue; }
      if (kind === "environ") envReadable++;
      for (const m of markers) if (s.includes(m)) (hits[kind][m] ??= []).push(`${p}:${readFileSync(`/proc/${p}/comm`, "utf8").trim()}`);
    }
  }
  return { pids, envReadable, hits };
}

if (part === "fd") {
  // what arrives in the box, and pid 1
  const h = runInBox({ work, launch: "scope", props, command: "echo bash-own-fds: $(for f in /proc/$$/fd/*; do echo -n \"${f##*/}->$(readlink $f) \"; done); echo pid1-fds: $(ls /proc/1/fd 2>&1 | tr '\\n' ' '); echo pid1: $(tr '\\0' ' ' < /proc/1/cmdline); echo pid1-env-vars: $(tr '\\0' '\\n' < /proc/1/environ | grep -c .); echo self-env: $(env | cut -d= -f1 | sort | tr '\\n' ' '); echo cgroup: $(cat /proc/self/cgroup); echo label: $(cat /proc/self/attr/current)" });
  console.log("launched pid", h.pid, "unit", h.unit, "comm at +150ms:", await sleep(150).then(() => { try { return readFileSync(`/proc/${h.pid}/comm`, "utf8").trim(); } catch { return "(gone)"; } }));
  const r = await h.done;
  console.log(`exit=${r.code} signal=${r.signal} ms=${r.ms.toFixed(1)}\n${r.stdout}${r.stderr}`);
  // the same through the direct form, for comparison of pid 1
  const d = await runInBox({ work, command: "echo direct pid1-env-vars: $(tr '\\0' '\\n' < /proc/1/environ | grep -c .)" }).done;
  console.log(d.stdout.trim());
}

if (part === "proc") {
  // markers in a --setenv value, a bind source path, and the command; two command forms: bash -c CMD and bash -s (CMD on stdin)
  const bindSrc = `${T}/q3-BINDMARK-${R}`; mkdirSync(bindSrc, { recursive: true });
  const M = { env: `SETENVMARK-${R}`, bind: `BINDMARK-${R}`, cmd: `CMDMARK-${R}` };
  for (const form of ["bash-c", "bash-s"]) {
    const spec = { work, launch: "scope", props, env: { DXB_MARK: M.env }, extra: ["--ro-bind", bindSrc, "/mark"] };
    const script = `sleep 3.3; : ${M.cmd}`;
    const h = form === "bash-c" ? runInBox({ ...spec, command: script }) : runInBox({ ...spec, argv: ["/bin/bash", "-s"], stdin: script });
    await sleep(1200);
    const s = scanHost(Object.values(M));
    console.log(`${form}: host pids=${s.pids} environ-readable=${s.envReadable}`);
    console.log(`   cmdline hits: ${JSON.stringify(s.hits.cmdline)}`);
    console.log(`   environ hits: ${JSON.stringify(s.hits.environ)}`);
    console.log(`   launched pid ${h.pid} cmdline: ${readFileSync(`/proc/${h.pid}/cmdline`, "latin1").split("\0").join(" ")}`);
    console.log(`   launched pid environ vars: ${readFileSync(`/proc/${h.pid}/environ`, "latin1").split("\0").filter(Boolean).length}`);
    const r = await h.done; console.log(`   exit=${r.code}`);
  }
  // control: the same markers in the direct B form (arguments on the command line)
  const h = runInBox({ work, env: { DXB_MARK: M.env }, extra: ["--ro-bind", bindSrc, "/mark"], command: `sleep 2.2; : ${M.cmd}` });
  await sleep(800);
  const s = scanHost(Object.values(M));
  console.log(`control direct form: cmdline hits: ${JSON.stringify(s.hits.cmdline)} environ hits: ${JSON.stringify(s.hits.environ)}`);
  await h.done;
}

if (part === "mem") {
  // 256 MB ceiling, an eater of 400 MB; bash stays to report, then reads its own cgroup's memory.events
  const eat = "import sys,time\nb=[]\nfor i in range(40):\n  b.append(bytearray(10*1024*1024)); print('held', (i+1)*10, 'MB', flush=True)\nprint('EATER FINISHED 400 MB', flush=True)";
  writeFileSync(`${work}/eat.py`, eat);
  for (const [name, p] of [["limit-256M", props], ["control-no-limit", { TasksMax: "64" }]]) {
    const h = runInBox({ work, launch: "scope", props: p, command: "python3 -I eat.py | tail -2; echo \"eater pipeline exit=${PIPESTATUS[0]}\"; echo bash-alive; sleep 0.3", timeoutMs: 60_000 });
    let events = "";
    const poll = setInterval(() => { try { events = readFileSync(`${CG}/${h.unit}/memory.events`, "utf8").replace(/\n/g, " "); } catch {} }, 100);
    const r = await h.done; clearInterval(poll);
    console.log(`${name}: runner sees exit=${r.code} signal=${r.signal} ms=${r.ms.toFixed(0)}\n   out: ${r.stdout.trim().replace(/\n/g, " / ")} ${r.stderr.trim()}\n   memory.events (last read): ${events}`);
    await sleep(300);
    console.log(`   unit after: ${existsSync(`${CG}/${h.unit}`) ? "STILL THERE" : "gone"}`);
  }
}

if (part === "cost") {
  for (const launch of ["direct", "scope"]) {
    const ms = [];
    for (let i = 0; i < 20; i++) ms.push((await runInBox({ work, launch, props, argv: ["/bin/true"] }).done).ms);
    ms.sort((a, b) => a - b);
    console.log(`${launch} 20 x true: median ${ms[10].toFixed(1)} ms, best ${ms[0].toFixed(1)}, worst ${ms[19].toFixed(1)}`);
  }
  const t = Date.now();
  const four = await Promise.all([1, 2, 3, 4].map((i) => runInBox({ work, launch: "scope", props, command: `echo mine-${i} > /tmp/mine-${i}; sleep 2; echo pid=$$ tmp=$(ls /tmp | tr '\\n' ' ') host=$(hostname)` }).done));
  console.log(`four at once (each sleeps 2 s): wall ${Date.now() - t} ms`);
  for (const r of four) console.log(`   exit=${r.code} ${r.stdout.trim()}`);
}

if (part === "unshare") {
  const { readlinkSync } = await import("node:fs");
  const hostNs = Object.fromEntries(["user", "ipc", "pid", "net", "uts", "cgroup", "mnt"].map((n) => [n, readlinkSync(`/proc/self/ns/${n}`)]));
  for (const unshare of ["all", "explicit"]) {
    for (const launch of ["direct", "scope"]) {
      const r = await runInBox({ work, launch, props, unshare, command: "for n in user ipc pid net uts cgroup mnt; do echo $n $(readlink /proc/self/ns/$n); done" }).done;
      const box = Object.fromEntries(r.stdout.trim().split("\n").filter(Boolean).map((l) => l.split(" ")));
      const same = Object.keys(hostNs).filter((n) => box[n] === hostNs[n]);
      console.log(`unshare=${unshare} launch=${launch}: exit=${r.code} own namespaces: ${Object.keys(hostNs).filter((n) => box[n] && box[n] !== hostNs[n]).join(",")} | shared with host: ${same.join(",") || "none"} ${r.stderr.trim()}`);
    }
  }
}
