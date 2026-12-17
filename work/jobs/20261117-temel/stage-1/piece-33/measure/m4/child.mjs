// The child: says its first line at once; with GRAND=1 it starts a bwrap grandchild that sleeps; with PPID_CHECK=<pid>
// it ends itself at once when its parent is no longer the one that started it; with LOG=<file> it writes what it hears.
import { spawn } from "node:child_process";
import { appendFileSync } from "node:fs";
process.stdout.on("error", () => {}); // a closed pipe must not be what ends the child (measured: it hid the window)
process.stdout.write("R " + process.pid + "\n");
if (process.env.PPID_CHECK && String(process.ppid) !== process.env.PPID_CHECK) process.exit(70);
const log = process.env.LOG;
const say = (w) => { if (log) appendFileSync(log, `${Date.now()} ${process.pid} ${w}\n`); };
if (log) {
  process.on("SIGTERM", () => { say("SIGTERM"); process.exit(0); });
  process.on("disconnect", () => say("disconnect"));
  process.stdin?.on?.("end", () => say("stdin-end"));
}
if (process.send) { process.send({ hello: process.pid, ppid: process.ppid }); process.on("message", (m) => process.send({ echo: m })); }
if (process.env.GRAND === "1") {
  const g = spawn("/usr/bin/bwrap", ["--die-with-parent", "--unshare-pid", "--ro-bind", "/", "/", "--dev", "/dev", "--proc", "/proc", "--", "/bin/sleep", "1000"], { stdio: "ignore" });
  setTimeout(() => process.stdout.write("G " + g.pid + "\n"), 150);
}
setInterval(() => {}, 1 << 30);
