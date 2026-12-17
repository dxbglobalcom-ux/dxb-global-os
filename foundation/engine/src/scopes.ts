import { execFile, spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { readdir, rm, stat, writeFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";
import { promisify } from "node:util";
import { fault } from "./database.ts";

const uid = process.getuid!();
const runtime = "/run/user/" + uid;
const env = { XDG_RUNTIME_DIR: runtime, DBUS_SESSION_BUS_ADDRESS: "unix:path=" + runtime + "/bus" };
const slice = `/sys/fs/cgroup/user.slice/user-${uid}.slice/user@${uid}.service/dxb.slice/dxb-seats.slice/`;

export function launch(name: string, program: string) {
  const unit = "dxb-seat-" + name + "-" + randomBytes(6).toString("hex") + "-run.scope";
  // With the three standard streams discarded, the IPC descriptor is always the fourth.
  const child = spawn("/usr/bin/systemd-run", [
    "--user", "--scope", "--quiet", "--collect", "--expand-environment=no", "--slice=dxb-seats.slice",
    "--unit", unit, "-p", "MemoryMax=512M", "-p", "MemorySwapMax=0", "-p", "OOMPolicy=kill",
    "--", "/usr/bin/env", "-i", "PATH=/usr/local/bin:/usr/bin:/bin", "LANG=C.UTF-8",
    "NODE_CHANNEL_FD=3", "NODE_CHANNEL_SERIALIZATION_MODE=json",
    "/usr/bin/setpriv", "--pdeathsig", "KILL", "--", process.execPath, program,
  ], { env, stdio: ["ignore", "ignore", "ignore", "ipc"] });
  // Without a process the child may never report its end.
  if (!child.pid) {
    child.on("error", () => {});
    throw fault("ENGINE_NO_PROCESS");
  }
  return { child, unit };
}

async function control(...args: string[]) {
  await new Promise<void>(resolve => {
    const proc = spawn("/usr/bin/systemctl", ["--user", ...args],
      { env, stdio: "ignore", timeout: 1000, killSignal: "SIGKILL" });
    proc.once("error", () => resolve());
    proc.once("close", () => resolve());
  });
}

async function exists(unit: string) {
  try { return (await stat(slice + unit)).isDirectory(); }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return false;
    throw error;
  }
}

export async function removeScope(unit: string, starting = false) {
  // A killed launcher may still have a request in the manager's queue.
  if (starting) {
    await delay(20);
    await control("stop", unit);
  }
  if (!await exists(unit)) return;
  try { await writeFile(slice + unit + "/cgroup.kill", "1"); }
  catch { await control("kill", "--signal=SIGKILL", unit); }
  const until = performance.now() + 10_000;
  for (let poll = 0; await exists(unit); poll++) {
    if (performance.now() >= until) throw fault("ENGINE_SCOPE_STAYS");
    await delay(20);
    // An empty scope can stay loaded after its last member dies.
    if (poll >= 10) await control("stop", unit);
  }
}

export async function clearOwner(name: string) {
  const prefix = "dxb-seat-" + name + "-";
  const until = performance.now() + 15_000;
  for (;;) {
    // The manager can still own an empty scope after its directory has gone.
    const { stdout } = await promisify(execFile)("/usr/bin/systemctl", [
      "--user", "--no-legend", "--plain", "--no-pager", "list-units",
      "--state=activating,active,deactivating", prefix + "*.scope",
    ], { env, timeout: 5000, killSignal: "SIGKILL" });
    const listed = stdout.split("\n").map(row => row.trim().split(/\s+/)[0]);
    const directories = await readdir(slice).catch(error => {
      if (error.code === "ENOENT") return [];
      throw error;
    });
    const units = [...new Set([...listed, ...directories])]
      .filter(unit => unit.startsWith(prefix) && unit.endsWith(".scope"));
    if (!units.length) break;
    if (performance.now() >= until) throw fault("ENGINE_SCOPE_STAYS");
    await Promise.all(units.map(async unit => {
      await control("kill", "--signal=SIGKILL", unit);
      await control("stop", unit);
      await removeScope(unit);
    }));
  }
  for (const file of await readdir("/tmp")) {
    if (file.startsWith(prefix)) await rm("/tmp/" + file, { recursive: true, force: true });
  }
}
