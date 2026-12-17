import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect } from "vitest";
import type { Step } from "../../bench/fixtures/ordered-steps.ts";
import { ready } from "../../runs/fixtures/stage.ts";
import { inspect, main, manager, privateOutput, unit, env } from "../fixtures/process.ts";
import { scene } from "../fixtures/scene.ts";
import { until, limit } from "../fixtures/time.ts";

export function service(test: Step) {
  scene(test, "private user unit starts a scoped seat, restarts on KILL, outage, one completion, removed", async (s, w) => {
    const room = s.room();
    const name = "dxb-test-" + room.name + ".service";
    const path = join(room.dir, name);
    const output = join(room.dir, "output");
    const link = join(env.XDG_RUNTIME_DIR, "systemd/user", name);
    const { part } = await ready(w);
    const args = [process.execPath, main, ...room.args()].map(arg => JSON.stringify(arg)).join(" ");
    // The test owns the bench. Never pull in the company's database or install
    // targets. Preserve the service's sandbox, limits, restart and stop policy.
    const source = readFileSync(unit, "utf8").replace(/\\\n\s*/g, " ")
      .replace(/^\s*(Wants|Requires|BindsTo|PartOf|After|Before|Requisite|ExecStart|WorkingDirectory|StandardOutput|StandardError)=.*$/gm, "")
      .replace(/\[Install\][\s\S]*$/, "");
    writeFileSync(path, source + "\n[Service]\nWorkingDirectory=" + room.dir + "\nExecStart=" + args +
      "\nStandardOutput=append:" + output + "\nStandardError=append:" + output + "\n");
    expect(existsSync(link)).toBe(false);
    const pid = () => Number(manager("show", "-p", "MainPID", "--value", name));
    try {
      manager("link", "--runtime", path);
      expect(existsSync(link), "linked into the runtime user directory").toBe(true);
      manager("daemon-reload");
      manager("start", "--no-block", name);
      const first = await room.seat(part);
      const old = pid();
      expect(old).toBeGreaterThan(1);
      expect(first.actual).toBe(old);
      inspect(old, room.address());
      manager("kill", "--kill-whom=main", "--signal=KILL", name);
      await until("private service restarted by its manager", () => {
        const current = pid();
        return current > 1 && current !== old;
      }, limit.long);
      const next = await room.seat(part, "work", first.pid);
      expect(next.actual).toBe(pid());
      expect(Number(manager("show", "-p", "NRestarts", "--value", name))).toBeGreaterThanOrEqual(1);
      room.order(next.pid, "done");
      expect(await s.outcome(part, "outage", "done")).toBe("done");
    } finally {
      try {
        if (existsSync(link)) {
          try { manager("stop", name); }
          finally {
            try { manager("reset-failed", name); } catch { /* an inactive unit can have unloaded */ }
            manager("disable", "--runtime", name);
          }
        }
      } finally {
        manager("daemon-reload");
        expect(existsSync(link), "no runtime unit link").toBe(false);
        expect(manager("show", "-p", "LoadState", "--value", name)).toBe("not-found");
        if (existsSync(output)) expect(privateOutput(readFileSync(output, "utf8"), room.address())).toBe(false);
      }
    }
  });
}
