// Copied into the private directory. No test settings come from argv or env.
import { readFileSync, writeFileSync, renameSync, existsSync } from "node:fs";
import { setTimeout as pause } from "node:timers/promises";
import { spawn } from "node:child_process";
import { serve } from "@dxb-foundation/engine/seat";

const home = import.meta.dirname + "/";
const pid = process.pid;
function mark(event, data = true) {
  const path = home + pid + "." + event;
  writeFileSync(path + ".writing", JSON.stringify(data));
  renameSync(path + ".writing", path);
}
function report(given) {
  return {
    pid, fields: Object.keys(given).sort(), parent: given.parent, actual: process.ppid,
    run: given.run, part: given.part, job: given.job, agent: given.agent, name: given.name,
    same: given.connection === readFileSync(home + "login", "utf8"),
    argv: !process.execArgv.length && process.argv.length === 2 && process.argv[1] === import.meta.filename,
    env: Object.keys(process.env).sort(),
    clean: ["cmdline", "environ"].every(file => !readFileSync("/proc/self/" + file)
      .includes(readFileSync(home + "login"))),
  };
}

const mode = readFileSync(home + "mode", "utf8");
mark("entered", mode);
console.log("private-seat-output");
console.error("private-seat-error");
let first;
process.on("message", message => {
  if (!first) {
    first = message;
    mark("first", report(message));
  } else if (JSON.stringify(message) === '{"stop":true}' && !existsSync(home + pid + ".stop")) {
    mark("stop");
  } else mark("unexpected");
});
process.on("exit", code => mark("exit", code));

if (mode === "broken") process.exit(17);
if (mode === "frame" || mode === "settle") {
  await serve(async (given, signal) => {
    signal.addEventListener("abort", () => mark("aborted"), { once: true });
    mark("work", report(given));
    while (!signal.aborted) {
      if (existsSync(home + pid + ".order")) {
        const order = readFileSync(home + pid + ".order", "utf8");
        if (order === "raise") throw new Error("private-work-error");
        if (order === "exit") process.exit(23);
        return order;
      }
      await pause(20);
    }
    if (mode === "settle") {
      await pause(1000);
      mark("settled");
    }
    return "failed";
  });
} else {
  // A deliberately uncooperative child stays alive even after disconnect.
  const alive = setInterval(() => {}, 1000);
  process.on("message", async message => {
    if (message !== first) {
      if (mode !== "stubborn") process.exit(0);
      return;
    }
    if (mode === "mute" || (mode === "starting" && first.run)) return;
    if (mode === "barrier" && first.run) {
      const file = home + pid + ".order";
      while (!existsSync(file) && !existsSync(home + "fail-wave")) await pause(20);
      if (!existsSync(file) || readFileSync(file, "utf8") !== "begin") process.exit(17);
    }
    process.send({ begun: true }, () => {
      mark("begun");
      if (!first.run || mode === "zero") process.exit(0);
      if (mode === "disconnect") process.disconnect();
      if (mode === "boxed") {
        const box = spawn("/usr/bin/bwrap", ["--die-with-parent", "--unshare-pid", "--ro-bind", "/", "/",
          "--dev", "/dev", "--proc", "/proc", "--", "/usr/bin/sleep", "180"], { stdio: "ignore" });
        mark("box", box.pid);
      }
    });
  });
  if (!process.connected) clearInterval(alive);
}
