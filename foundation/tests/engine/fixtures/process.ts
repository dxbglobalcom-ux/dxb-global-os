import { spawn, execFileSync, type ChildProcess } from "node:child_process";
import { randomBytes } from "node:crypto";
import { copyFileSync, existsSync, mkdtempSync, readdirSync, readFileSync, renameSync,
  rmSync, symlinkSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { expect } from "vitest";
import { scopes } from "../../wall/fixtures/scopes.ts";
import { limit, until } from "./time.ts";

export const foundation = resolve(import.meta.dirname, "../../..");
export const main = join(foundation, "engine/src/main.ts");
export const unit = join(foundation, "engine/unit/dxb-engine.service");
export const randomName = () => "e" + randomBytes(12).toString("hex").slice(0, 23);
export const alive = (pid: number) => {
  try { return !/^\S+ \(.*\) Z /.test(readFileSync("/proc/" + pid + "/stat", "utf8")); }
  catch (e) { if ((e as NodeJS.ErrnoException).code === "ENOENT") return false; throw e; }
};
export const env = {
  PATH: process.env.PATH, LANG: "C.UTF-8", XDG_RUNTIME_DIR: "/run/user/" + process.getuid!(),
};
export function manager(...args: string[]) {
  try {
    return execFileSync("/usr/bin/systemctl", ["--user", ...args], {
      env, encoding: "utf8", timeout: limit.tool, stdio: "pipe",
    }).trim();
  } catch { throw new Error("systemctl failed at " + args[0]); }
}

export function privateOutput(output: string, address: string) {
  const sensitive = new URL(address).password;
  return output.includes(address) || (sensitive !== "" && (output.includes(sensitive)
    || output.includes(decodeURIComponent(sensitive)))) || /postgres(ql)?:\/\/|private-(seat|work)/i.test(output);
}

export function inspect(pid: number, address: string) {
  for (const file of ["cmdline", "environ"]) {
    expect(privateOutput(readFileSync(`/proc/${pid}/${file}`, "utf8"), address), "private data in " + file).toBe(false);
  }
}

export class Child {
  child: ChildProcess;
  out = "";
  err = "";
  closed = false;
  constructor(args: string[], cwd: string) {
    this.child = spawn(process.execPath, args, { cwd, env, stdio: ["ignore", "pipe", "pipe"] });
    this.child.stdout!.on("data", chunk => { this.out += chunk; });
    this.child.stderr!.on("data", chunk => { this.err += chunk; });
    this.child.on("error", () => { this.err += "spawn failed"; });
    this.child.on("close", () => { this.closed = true; });
  }
  get pid() { return this.child.pid!; }
  kill(signal: NodeJS.Signals) { expect(this.child.kill(signal), "deliver " + signal).toBe(true); }
  async ended(code: number | string, label = "process end") {
    await until("process exit " + code, () => this.closed, limit.exit);
    expect(this.child.exitCode ?? this.child.signalCode, label).toBe(code);
  }
  logs() {
    const lines = this.out.trimEnd().split("\n");
    for (const line of lines) {
      let valid = false;
      try { const record = JSON.parse(line); valid = !!record && typeof record === "object" && !Array.isArray(record); }
      catch { /* never echo the line */ }
      expect(valid, "one JSON record per line").toBe(true);
    }
    return lines;
  }
}

export type Message = {
  pid: number; fields: string[]; parent: number; actual: number; run: string | null;
  job: string; part: string; agent: string; name: string; same: boolean; clean: boolean; argv: boolean; env: string[];
};
export class Room {
  name = randomName();
  dir = mkdtempSync("/var/tmp/dxb33-");
  program = join(this.dir, "seat.mjs");
  path = join(this.dir, "login");
  children: Child[] = [];

  constructor(address: string) {
    try {
      writeFileSync(this.path, address, { mode: 0o600 });
      symlinkSync(join(foundation, "tests/node_modules"), join(this.dir, "node_modules"));
      copyFileSync(join(import.meta.dirname, "program.mjs"), this.program);
      this.window("free");
      this.mode("frame");
    } catch (e) { rmSync(this.dir, { recursive: true, force: true }); throw e; }
  }
  address() { return readFileSync(this.path, "utf8"); }
  write(file: string, value: string) {
    writeFileSync(join(this.dir, file + ".new"), value);
    renameSync(join(this.dir, file + ".new"), join(this.dir, file));
  }
  window(reads: string, age = 0) { this.write("login.window", reads + " " + age); }
  mode(mode: string) { this.write("mode", mode); }
  order(pid: number, order: string) { this.write(pid + ".order", order); }
  saw(pid: number, event: string) { return existsSync(join(this.dir, pid + "." + event)); }
  read(pid: number, event: string) {
    return JSON.parse(readFileSync(join(this.dir, pid + "." + event), "utf8"));
  }
  pids(event: string) {
    return readdirSync(this.dir).filter(f => f.endsWith("." + event)).map(f => Number(f.split(".")[0]));
  }
  messages(event = "first"): Message[] { return this.pids(event).map(pid => this.read(pid, event)); }
  seats() { return this.messages().filter(m => m.run !== null); }
  async seat(part: string, event = "work", except?: number) {
    let found: Message | undefined;
    await until(event + " for " + part, () => {
      found = this.messages(event).find(m => m.part === part && m.pid !== except);
      return !!found;
    });
    return found!;
  }
  args(seats = 2) {
    return ["--name", this.name, "--seats", String(seats), "--program", this.program, "--address", this.path];
  }
  launch(args: string[]) {
    const child = new Child(args, this.dir);
    this.children.push(child);
    inspect(child.pid, this.address());
    return child;
  }
  start(seats = 2, cli = false) {
    return this.launch(cli ? [main, ...this.args(seats)]
      : [join(import.meta.dirname, "driver.ts"), this.name, String(seats), this.program, this.path]);
  }
  async empty() {
    await until("all seat processes and scopes gone for " + this.name,
      () => !scopes(this.name).length && !this.pids("entered").some(alive), limit.exit);
  }
  async clean() {
    try {
      for (const child of this.children) if (!child.closed) child.child.kill("SIGKILL");
      for (const scope of scopes(this.name)) {
        try { manager("stop", basename(scope)); } catch (e) { if (existsSync(scope)) throw e; }
      }
      for (const pid of this.pids("entered").filter(alive)) {
        try {
          if (readFileSync("/proc/" + pid + "/cmdline", "utf8").split("\0").includes(this.program)) {
            process.kill(pid, "SIGKILL");
          }
        } catch (e) {
          if (!["ESRCH", "ENOENT"].includes((e as NodeJS.ErrnoException).code!)) throw e;
        }
      }
      await until("engine children reaped", () => this.children.every(c => c.closed), limit.exit);
      await this.empty();
      for (const child of this.children) {
        expect(privateOutput(child.out + child.err, this.address()), "private data on engine output").toBe(false);
      }
      expect(readdirSync("/tmp").filter(f => f.startsWith("dxb-seat-" + this.name + "-")).length,
        "no stale seat directory under this owner").toBe(0);
      expect(this.pids("unexpected"), "duplicate or unknown IPC messages").toEqual([]);
    } finally { rmSync(this.dir, { recursive: true, force: true }); }
  }
}
