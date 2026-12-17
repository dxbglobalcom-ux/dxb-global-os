import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { randomBytes } from "node:crypto";
import { statSync, writeFileSync } from "node:fs";
import type { Writable } from "node:stream";
import { setTimeout as delay } from "node:timers/promises";
import { WallRefused } from "./contract.ts";
import { filter } from "./filter.ts";
import { settings, type Room } from "./rooms.ts";

const uid = process.getuid!();
const runtime = "/run/user/" + uid;
const env = { XDG_RUNTIME_DIR: runtime, DBUS_SESSION_BUS_ADDRESS: "unix:path=" + runtime + "/bus" };
const slice = `/sys/fs/cgroup/user.slice/user-${uid}.slice/user@${uid}.service/dxb.slice/dxb-seats.slice`;

function scopeExists(unit: string) {
  try { return statSync(slice + "/" + unit).isDirectory(); }
  catch (error) { return (error as NodeJS.ErrnoException).code !== "ENOENT"; }
}

function launch(unit: string, room: Room) {
  const head = room.kind === "head";
  return spawn("/usr/bin/systemd-run", [
    "--user", "--scope", "--quiet", "--collect", "--expand-environment=no", "--slice=dxb-seats.slice",
    "--unit", unit, "-p", head ? "MemoryMax=1G" : "MemoryMax=2G", "-p", "MemorySwapMax=0",
    "-p", head ? "TasksMax=128" : "TasksMax=256", "-p", "CPUQuota=200%", "-p", "OOMPolicy=kill",
    "--", "/usr/bin/env", "-i", "/usr/bin/choom", "-n", "500", "--", "/usr/bin/prlimit",
    "--core=1", "--fsize=268435456", "--", "/usr/bin/bwrap", "--args", "3", "--", ...room.program,
  ], { env, stdio: ["pipe", "pipe", "pipe", "pipe", "pipe"] });
}

type Listener = {
  ready: (child: ChildProcessWithoutNullStreams) => void;
  out: (bytes: Buffer) => void;
  err: (bytes: Buffer) => void;
  failure: (started: boolean) => void;
  exit?: (code: number | null, signal: NodeJS.Signals | null, started: boolean) => void;
  close: (code: number | null, signal: NodeJS.Signals | null, started: boolean) => void;
};

export function boxes(owner: string) {
  const prefix = "dxb-seat-" + owner + "-" + randomBytes(6).toString("hex") + "-";
  const serial = { hand: 0, look: 0 };
  const running = new Map<string, () => void>();
  const scopes = new Set<string>();

  function start(room: Room, listener: Listener) {
    const unit = prefix + (room.kind === "head" ? "head" : room.kind + "-" + ++serial[room.kind]) + ".scope";
    const child = launch(unit, room);
    let resolveGone!: (ok: boolean) => void;
    const removed = new Promise<boolean>(resolve => { resolveGone = resolve; });
    let stopped = false;
    let started = false;
    function kill() {
      if (stopped) return;
      stopped = true;
      if (child.exitCode === null && !child.signalCode) child.kill("SIGKILL");
      child.stdout.resume();
      killScope(unit);
    }
    function failed() {
      if (stopped) return;
      listener.failure(started);
      kill();
    }
    running.set(unit, kill);
    scopes.add(unit);
    const timer = setTimeout(failed, 20_000);
    child.on("error", failed);
    for (const stream of child.stdio) stream?.on("error", failed);
    child.stdout.on("data", (chunk: Buffer) => {
      if (!started) {
        if (stopped || chunk[0] !== 82) return failed();
        started = true;
        clearTimeout(timer);
        listener.ready(child);
        chunk = chunk.subarray(1);
      }
      if (chunk.length) listener.out(chunk);
    });
    child.stderr.on("data", listener.err);
    child.once("exit", (code, signal) => {
      clearTimeout(timer);
      listener.exit?.(code, signal, started);
      if (signal && !stopped) killScope(unit);
    });
    child.once("close", (code, signal) => {
      clearTimeout(timer);
      running.delete(unit);
      void gone(unit).then(resolveGone);
      listener.close(code, signal, started);
    });
    // Node creates duplex sockets for extra descriptors. The reader needs EOF after the last byte.
    for (const [i, payload] of [settings(room), filter()].entries()) {
      const pipe = child.stdio[i + 3] as Writable;
      pipe.write(payload, () => pipe.destroy());
    }
    return { child, kill, removed };
  }

  function killScope(unit: string) {
    if (!scopeExists(unit)) return;
    try { writeFileSync(slice + "/" + unit + "/cgroup.kill", "1"); }
    catch {
      if (!scopeExists(unit)) return;
      spawn("/usr/bin/systemctl", ["--user", "kill", "--signal=SIGKILL", unit],
        { env, stdio: "ignore", timeout: 1000, killSignal: "SIGKILL" }).on("error", () => {});
    }
  }

  async function gone(unit: string) {
    const until = performance.now() + 10_000;
    while (scopeExists(unit)) {
      if (performance.now() >= until) return false;
      await delay(20);
    }
    scopes.delete(unit);
    return true;
  }

  async function drain() {
    for (const stop of running.values()) stop();
    const until = performance.now() + 10_000;
    while (running.size || scopes.size) {
      for (const unit of scopes) {
        if (!running.has(unit) && !scopeExists(unit)) scopes.delete(unit);
      }
      if (!running.size && !scopes.size) break;
      if (performance.now() >= until) throw new WallRefused("still_alive");
      await delay(20);
    }
  }
  return { start, drain };
}
export type Boxes = ReturnType<typeof boxes>;
