// The parent: node parent.mjs <form> [grand] [early:<ms>] [ppidcheck] [ipc] [deathsig:<SIG>] [log:<file>]
// form: plain (node child) | direct (setpriv --pdeathsig SIG -- node child) | scope (systemd-run --user --scope … -- setpriv … node child)
// | outer (setpriv --pdeathsig SIG -- systemd-run --user --scope … -- node child: the signal armed before the scope is made)
// It tells its own caller "C <child pid> <unit>" at once, "READY" when the child is up; reads "throw" / "drain" on stdin.
import { spawn } from "node:child_process";
const args = process.argv.slice(2);
const form = args[0];
const opt = (k) => args.find((a) => a === k || a.startsWith(k + ":"));
const grand = !!opt("grand");
const early = opt("early") ? Number(opt("early").split(":")[1]) : null;
const ipc = !!opt("ipc");
const sig = opt("deathsig") ? opt("deathsig").split(":")[1] : "KILL";
const log = opt("log") ? opt("log").split(":")[1] : "";
const node = process.execPath, childJs = "/tmp/p33-2IpQ/m4/child.mjs";
const unit = `p33-${form}-${process.pid}`;
const inner = ["/usr/bin/setpriv", "--pdeathsig", sig, "--", node, childJs];
const [cmd, argv] = form === "plain" ? [node, [childJs]]
  : form === "direct" ? [inner[0], inner.slice(1)]
  : form === "outer" ? ["/usr/bin/setpriv", ["--pdeathsig", sig, "--", "/usr/bin/systemd-run", "--user", "--scope", "--quiet", "--collect", "--unit", unit, "--", node, childJs]]
  : ["/usr/bin/systemd-run", ["--user", "--scope", "--quiet", "--collect", "--unit", unit, "--", ...inner]];
const env = { ...process.env, GRAND: grand ? "1" : "0", LOG: log, PPID_CHECK: opt("ppidcheck") ? String(process.pid) : "" };
const t = performance.now();
const child = spawn(cmd, argv, { env, stdio: ["ignore", "pipe", "inherit", ...(ipc ? ["ipc"] : [])] });
process.stdout.write(`C ${child.pid} ${unit} spawnReturned=${(performance.now() - t).toFixed(2)}\n`);
if (early === 0) process.kill(process.pid, "SIGKILL");
if (early !== null) setTimeout(() => process.kill(process.pid, "SIGKILL"), early);
let first = true;
child.stdout.on("data", (b) => {
  const s = b.toString();
  if (first) { first = false; process.stdout.write(`FIRST ${(performance.now() - t).toFixed(1)}\n`); }
  if (!grand || s.includes("G ")) process.stdout.write("READY\n");
});
if (ipc) child.on("message", (m) => process.stdout.write("IPC " + JSON.stringify(m) + "\n"));
process.stdin.setEncoding("utf8");
process.stdin.on("data", (d) => {
  if (d.includes("throw")) setImmediate(() => { throw new Error("the parent's uncaught error"); });
  if (d.includes("drain")) { child.unref(); child.stdout.destroy(); if (ipc) child.disconnect(); process.stdin.destroy(); }
  if (d.includes("ping") && ipc) child.send({ ping: 1 });
});
