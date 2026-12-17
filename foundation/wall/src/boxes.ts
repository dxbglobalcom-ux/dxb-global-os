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

function scopeExists(unit: string): boolean | undefined {
  try { return statSync(slice + "/" + unit).isDirectory(); }
  catch (error) { return (error as NodeJS.ErrnoException).code === "ENOENT" ? false : undefined; }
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
  let checking = 0;
  const lingering = new Set<string>();

  function start(room: Room, listener: Listener) {
    const unit = prefix + (room.kind === "head" ? "head" : room.kind + "-" + ++serial[room.kind]) + ".scope";
    const child = launch(unit, room);
    // With no descriptors left, Node reports the error on the next tick without a process.
    if (!child.pid) {
      child.on("error", () => {});
      for (const pipe of child.stdio ?? []) pipe?.destroy();
      throw Error("systemd-run returned no process");
    }
    let resolveGone!: (ok: boolean) => void;
    const removed = new Promise<boolean>(resolve => { resolveGone = resolve; });
    let stopped = false;
    let started = false;
    let cut: NodeJS.Timeout | undefined;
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
    const timer = setTimeout(failed, 20_000);
    child.on("error", failed);
    for (const stream of child.stdio) stream?.on("error", failed);
    child.stdout.on("data", (chunk: Buffer) => {
      if (!started) {
        if (stopped || chunk[0] !== 82 || !scopeExists(unit)) return failed();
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
      running.delete(unit);
      checking++;
      if (room.kind === "hand") {
        // A neighbour can hold a copy of the hand's streams past its exit.
        cut = setTimeout(() => {
          for (const pipe of child.stdio) pipe?.destroy();
        }, 1000);
      }
      listener.exit?.(code, signal, started);
      if (signal && !stopped) killScope(unit);
      void gone(unit, started).then(ok => {
        checking--;
        if (!ok) lingering.add(unit);
        resolveGone(ok);
      });
    });
    child.once("close", (code, signal) => {
      clearTimeout(timer);
      clearTimeout(cut);
      listener.close(code, signal, started);
    });
    // Node creates duplex sockets for extra descriptors. The reader needs EOF after the last byte.
    for (const [i, payload] of [settings(room), filter()].entries()) {
      const pipe = child.stdio[i + 3] as Writable;
      pipe.write(payload, () => pipe.destroy());
    }
    return { child, kill, removed };
  }

  function control(args: string[], timeout = 1000) {
    return new Promise<void>(resolve => {
      try {
        const proc = spawn("/usr/bin/systemctl", ["--user", ...args],
          { env, stdio: "ignore", timeout, killSignal: "SIGKILL" });
        proc.once("error", () => resolve());
        proc.once("close", () => resolve());
      } catch { resolve(); }
    });
  }

  function killScope(unit: string) {
    if (scopeExists(unit) === false) return;
    try { writeFileSync(slice + "/" + unit + "/cgroup.kill", "1"); }
    catch { void control(["kill", "--signal=SIGKILL", unit]); }
  }

  async function gone(unit: string, started: boolean) {
    const until = performance.now() + 10_000;
    // The manager can still be creating a scope when its launcher dies.
    if (!started) {
      await delay(20);
      await control(["stop", unit]);
    }
    for (let polls = 1; scopeExists(unit) !== false; polls++) {
      const left = Math.floor(until - performance.now());
      if (left <= 0) return false;
      await delay(Math.min(20, left));
      // A sound scope leaves by itself in this time. An empty one can stay for ever after a kill.
      if (polls > 10) await control(["stop", unit], Math.min(1000, left));
    }
    return true;
  }

  async function drain() {
    for (const stop of running.values()) stop();
    const until = performance.now() + 10_000;
    while (running.size || checking || [...lingering].some(unit => scopeExists(unit) !== false)) {
      if (performance.now() >= until) throw new WallRefused("still_alive");
      await delay(20);
    }
  }
  return { start, drain };
}
export type Boxes = ReturnType<typeof boxes>;
