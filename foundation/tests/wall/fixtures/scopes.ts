import { existsSync, readFileSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { basename } from "node:path";
import { strict as assert } from "node:assert";
import { until, limit } from "./limits.ts";

const uid = process.getuid!();
const slice = `/sys/fs/cgroup/user.slice/user-${uid}.slice/user@${uid}.service/dxb.slice/dxb-seats.slice`;

export function scopes(owner: string) {
  if (!existsSync(slice)) return [];
  try {
    return readdirSync(slice).filter(s => s.startsWith("dxb-seat-" + owner + "-") && s.endsWith(".scope"))
      .map(s => slice + "/" + s);
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw e;
  }
}

export function members(scope: string) {
  return readFileSync(scope + "/cgroup.procs", "utf8").match(/\d+/g)?.map(Number) ?? [];
}

export function live(owner: string, room: string) {
  return scopes(owner).filter(s => basename(s).includes("-" + room));
}

export async function gone(owner: string) {
  await until("removal of " + scopes(owner).join(", "), () => !scopes(owner).length, limit.gone);
}

// The owner is random per test. Recheck membership before signalling any test PID.
export function clean(owner: string) {
  for (const scope of scopes(owner)) {
    if (!existsSync(scope)) continue;
    // A failed startup race can leave an *empty* unit indefinitely. Only
    // retire that exact test-owned unit, after the test has failed.
    const unit = basename(scope);
    const pids = members(scope);
    if (!pids.length && /^test[a-f0-9]{14}b?$/.test(owner) &&
      new RegExp("^dxb-seat-" + owner + "-[a-z0-9]{12}-(head|hand-\\d+|look-\\d+)\\.scope$").test(unit)) {
      try {
        execFileSync("/usr/bin/systemctl", ["--user", "stop", unit], {
          env: { XDG_RUNTIME_DIR: "/run/user/" + uid }, timeout: limit.close, stdio: "pipe",
        });
      } catch (error) {
        if (existsSync(scope)) throw error;
      }
    }
    for (const pid of pids) {
      try {
        assert.equal(readFileSync(`/proc/${pid}/cgroup`, "utf8").trim().split("/").at(-1), basename(scope));
        process.kill(pid, "SIGKILL");
      } catch (e) {
        if (!["ESRCH", "ENOENT"].includes((e as NodeJS.ErrnoException).code!)) throw e;
      }
    }
  }
}
