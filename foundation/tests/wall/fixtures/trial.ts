import { expect, it } from "vitest";
import { randomBytes } from "node:crypto";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { spawn } from "node:child_process";
import { join } from "node:path";
import { clean, gone } from "./scopes.ts";
import { limit, bounded } from "./limits.ts";

// Each test owns a process. Even a wedged event loop, a throwing stream or a
// deliberate runner crash cannot take the next test or its watchdog with it.
let deadline = 0;
export function trial(subject: string, title: string, variant = "") {
  it(title, { timeout: limit.test }, async () => {
    deadline ||= Date.now() + limit.file;
    const timeout = Math.min(limit.case, deadline - Date.now());
    if (timeout <= 0) throw Error(title + " — file exceeded its bound");
    const root = mkdtempSync("/var/tmp/seat32-");
    const owner = "test" + randomBytes(7).toString("hex");
    const command = [process.execPath, "--expose-gc", join(import.meta.dirname, "../cases", subject + ".ts"), variant];
    if (subject === "descriptors") command.unshift("/usr/bin/prlimit", "--nofile=120:120", "--");
    if (subject === "rooms") command.unshift("/usr/bin/python3", "-B", join(import.meta.dirname, "plant.py"));
    const child = spawn(command[0], command.slice(1), {
      cwd: root, env: { HOME: root, TMPDIR: root, PATH: "/usr/bin:/bin", LANG: "C.UTF-8", OWNER: owner,
        PLANTED: randomBytes(16).toString("hex") }, stdio: ["ignore", "pipe", "pipe"],
      timeout, killSignal: "SIGKILL",
    });
    let log = "";
    for (const stream of [child.stdout, child.stderr]) {
      stream.setEncoding("utf8").on("data", chunk => { log = (log + chunk).slice(-6000); });
    }
    try {
      const end = await bounded(title, new Promise<object>((resolve, reject) => {
        child.on("error", reject);
        child.on("close", (code, signal) => resolve({ code, signal, passed: log.endsWith("PASS\n") }));
      }), timeout + limit.gone);
      // The case asserts in its own process. This is the one assertion the judge of the locks can count.
      expect(end, `${title} (bound ${timeout} ms)\n${log}`).toEqual({ code: 0, signal: null, passed: true });
      await Promise.all([gone(owner), gone(owner + "b")]);
    } finally {
      if (child.exitCode === null && !child.signalCode) child.kill("SIGKILL");
      try {
        clean(owner);
        clean(owner + "b");
        await Promise.all([gone(owner), gone(owner + "b")]);
      } finally {
        rmSync(root, { force: true, recursive: true });
        // A runner that was killed leaves the wall's own place, which names its owner.
        for (const name of readdirSync("/tmp")) {
          if ([owner, owner + "b", owner.padEnd(24, "0")].some(who => name.startsWith("dxb-seat-" + who + "-"))) {
            rmSync("/tmp/" + name, { force: true, recursive: true });
          }
        }
      }
    }
  });
}
