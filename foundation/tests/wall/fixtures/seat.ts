import assert from "node:assert/strict";
import { mkdirSync, copyFileSync, chmodSync, readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { openWall, WallRefused, type Fields, type Wall, type Options, type SpawnOptions } from "./contract.ts";
import { bounded, until } from "./limits.ts";
import { version } from "./installed.ts";
import { scopes } from "./scopes.ts";

export const root = process.cwd();
export const owner = process.env.OWNER!;
export const variant = process.argv[2];
export const marker = process.env.PLANTED!;
assert.match(root, /^\/var\/tmp\/seat32-\w+$/);
export const fixture = (name: string) => join(import.meta.dirname, name);
export const source = (name: string) => readFileSync(fixture(name), "utf8");
export const folder = root + "/parts/one";
export const runtime = root + "/standin";
// The parent is the owner's alone, whatever mask the shell of the run has.
mkdirSync(root + "/parts", { recursive: true, mode: 0o700 });
if (!existsSync(runtime)) copyFileSync(fixture("runtime.py"), runtime);
chmodSync(runtime, 0o700);
export const ask = { owner, folder, runtime, maker: "127.0.0.1:1", login: { token: marker },
  hands: ["shell", "read", "write", "edit"] };

export async function refused(code: string, run: () => unknown, detail = code, hidden = marker) {
  let message = "";
  await assert.rejects(async () => { await run(); }, (error: unknown) => {
    assert(error instanceof Error && error instanceof WallRefused, detail + " expected WallRefused, saw " + error);
    assert.equal(error.code, "wall." + code, detail + " saw " + error.code);
    assert(!error.message.includes(hidden), detail + " echoed the planted login");
    message = error.message;
    return true;
  }, detail);
  return message;
}

export function scratch(who = owner) {
  return readdirSync("/tmp").filter(name => name.startsWith("dxb-seat-" + who + "-")).sort();
}

export function cleared(label: string, who = owner) {
  assert.deepEqual(scratch(who), [], label + ": wall scratch left for " + who);
  assert.deepEqual(scopes(who), [], label + ": scope left for " + who);
}

export async function close(wall: Wall, who = owner) {
  const report = await bounded("close " + who, wall.close());
  cleared("close", who);
  return report;
}

export async function using(run: (wall: Wall) => Promise<void>, changes: Fields = {}) {
  const wall = await openWall({ ...ask, ...changes });
  try { await run(wall); }
  finally { await close(wall, String(changes.owner ?? owner)); }
}

export function launch(options: Options, args: string[] = [], extra: Fields = {}): SpawnOptions {
  return { command: runtime, args, cwd: "/work", signal: new AbortController().signal,
    env: { ...options.env, CLAUDE_CODE_ENTRYPOINT: "sdk-ts", CLAUDE_AGENT_SDK_VERSION: version,
      CLAUDE_CODE_SDK_READS_SESSION_STATE: "1", BUN_ENABLE_CRASH_REPORTING: "0", ...extra } };
}

export const good = { type: "system", subtype: "init", permissionMode: "dontAsk", tools: [],
  mcp_servers: [], cwd: "/work", model: "standin", session_id: "seat", uuid: "init" };

export function start(wall: Wall, given: Fields = {}, args: string[] = []) {
  const options = wall.options(given);
  const request = launch(options, args);
  const proc = options.spawnClaudeCodeProcess!(request);
  const exited = new Promise(resolve => proc.on("exit", (exit, signal) => resolve({ exit, signal })));
  const errors: Error[] = [];
  proc.on("error", e => errors.push(e));
  proc.stdin.on("error", e => errors.push(e));
  const lines: string[] = [];
  let ended = false;
  const reader = createInterface({ input: proc.stdout });
  const collect = (line: string) => lines.push(line);
  reader.on("line", collect);
  function drain(consume: (line: string) => void) {
    reader.off("line", collect).on("line", consume);
  }
  const done = new Promise<void>(resolve => reader.on("close", () => { ended = true; resolve(); }));
  const send = (msg: Fields) => proc.stdin.write(JSON.stringify(msg) + "\n");
  async function next() {
    await until("runtime line " + (lines.length + 1) + " or error", () => ended || lines.length > 0 || errors.length > 0);
    if (!lines.length) throw errors[0] ?? Error("runtime output ended before expected line");
    return lines.shift()!;
  }
  async function receive(msg: Fields) {
    send(msg);
    return JSON.parse(await next());
  }
  return { options, request, proc, send, next, receive, lines, drain, exited, errors, done };
}

export async function ready(wall: Wall, given: Fields = {}) {
  assert.equal(wall.working, false);
  const head = start(wall, given);
  assert.deepEqual(await head.receive({ emit: good }), good);
  assert.equal(wall.working, true);
  return head;
}

export async function shell(wall: Wall, script: string) {
  const result = await bounded(script.slice(0, 100), wall.shell(script));
  assert.equal(result.stopped, null, JSON.stringify(result).slice(-800));
  assert.equal(result.exit, 0, script.slice(0, 100) + ": " + result.err);
  return result.out;
}

export const present = (path: string) => existsSync(folder + "/" + path);
export const waitFor = (...names: string[]) => until(names.join(", "), () => names.every(present));
export function pass() { console.log("PASS"); }

export function toolChange(said: string, sign: "+" | "-", tool: string) {
  const escaped = sign === "+" ? "\\+" : "-";
  assert.match(said, new RegExp(escaped + "\\s*" + tool + "\\b"), "expected " + sign + tool + " in " + said);
}
