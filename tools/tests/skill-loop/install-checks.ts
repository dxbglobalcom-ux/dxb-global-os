import { spawn, spawnSync } from "node:child_process";
import { chmodSync, closeSync, openSync, lstatSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { expect } from "vitest";
import { files, json, lines, read, sha, write, type Fixture } from "./fixtures";
import { claim, ID, NOW, ready, runDir, skills } from "./install-fixtures";
import { snapshot } from "./install-state.mjs";

type Tree = Record<string, {
  kind: number, bits: number, size: string, ino?: string, time?: string, sha256?: string, target?: string
}>;
export const held = new Map<string, number>();
export const before = (t: Fixture): Tree => snapshot(ready(t).t, held) as Tree;
export function under(tree: Tree, path: string) {
  return Object.fromEntries(Object.entries(tree).filter(([p]) => p === path || p.startsWith(path + "/")));
}
export function restored(t: Fixture, original: Tree, switched: string[] = []) {
  const clean = (tree: Tree) => {
    const out = structuredClone(tree);
    for (const [p, row] of Object.entries(out)) {
      if (row.kind === 0o040000) delete row.time;
      if (switched.some(name => p === t.live + "/" + name)) {
        delete row.time;
        delete row.ino;
      }
    }
    return out;
  };
  expect(clean(before(t))).toEqual(clean(original));
  noClaim(t);
}
export const args = (t: Fixture, id = ID) => ["install", "--loop", t.loop, "--ledger-id", id];
export const restore = (t: Fixture) => ["install", "--loop", t.loop, "--restore"];
export type Call = { args?: string[], fault?: string, now?: string | null, tag?: string };
export type Result = { status: number | null, signal: string | null, out: string, err: string, pid: number };
export const quote = (s: string) => "'" + s.replaceAll("'", "'\\''") + "'";
function launch(t: Fixture, o: Call) {
  const dir = runDir(ready(t)) + "/" + (o.tag ?? "child");
  const env = { ...t.env };
  for (const key of ["DXB_SKILL_LOOP_ROOT", "DXB_SKILLS_DIR", "DXB_PROJECTS_DIR", "DXB_LEDGER", "DXB_SKILL_LOOP_PRICES"]) {
    if (!env[key]?.startsWith(t.t + "/")) throw Error("Missing test place " + key);
  }
  if (o.now !== null) env.DXB_SKILL_LOOP_NOW = o.now ?? NOW;
  if (o.fault) env.DXB_SKILL_LOOP_FAULT = o.fault;
  // exec preserves pid and start ticks. Only the tool's child gets this umask.
  const argv = ["-c", `umask 022; cat /proc/$$/stat > ${quote(dir + ".stat")}; exec "$@"`,
    "fixture", process.execPath, t.script, ...(o.args ?? args(t))];
  const out = openSync(dir + ".out", "w"), err = openSync(dir + ".err", "w");
  const opts = { cwd: t.t, env, stdio: ["ignore" as const, out, err], timeout: 60000, killSignal: "SIGKILL" as const };
  const finish = (status: number | null, signal: string | null, pid: number): Result => ({
    status, signal, pid, out: read(dir + ".out"), err: read(dir + ".err")
  });
  return { argv, opts, finish, close() { closeSync(out); closeSync(err); } };
}
export function call(t: Fixture, o: Call = {}) {
  const l = launch(t, o);
  try {
    const p = spawnSync("/bin/sh", l.argv, l.opts);
    expect((p.error as NodeJS.ErrnoException | undefined)?.code, "tool exceeded 60 seconds: " + (o.args ?? args(t)).join(" ")).not.toBe("ETIMEDOUT");
    if (p.error) throw p.error;
    return l.finish(p.status, p.signal, p.pid);
  } finally { l.close(); }
}
export function together(t: Fixture, tag: string, o: Call = {}) {
  return new Promise<Result>((resolve, reject) => {
    const l = launch(t, { ...o, tag });
    try {
      const p = spawn("/bin/sh", l.argv, l.opts);
      p.on("error", reject);
      p.on("close", (status, signal) => {
        // The FIFO deadline may expire just as the runner tears down this case.
        try { resolve(l.finish(status, signal, p.pid!)); }
        catch (error) { reject(error); }
      });
    } finally { l.close(); }
  });
}
export function ok(p: Result) {
  expect(p.status, p.err).toBe(0);
  return p.out;
}
export function first(p: Result, code: string, names: string[] = []) {
  expect(p.status, p.err).toBe(1);
  expect(p.out).toBe("");
  const line = p.err.split("\n")[0], prefix = "skill-loop: " + code + ": ";
  expect(line).toMatch(new RegExp("^" + prefix + "\\S.*$"));
  for (const name of names) expect(line.slice(prefix.length)).toContain(name);
  return line;
}
// Keep Vitest responsive while a broken child blocks opening a FIFO.
export function refused(t: Fixture, code: string, names: string[], o: Call, asyncChild: true): Promise<string>;
export function refused(t: Fixture, code: string, names?: string[], o?: Call): string;
export function refused(t: Fixture, code: string, names: string[] = [], o: Call = {}, asyncChild = false) {
  const state = before(t);
  function verify(p: Result) {
    const line = first(p, code, names);
    expect(p.err).not.toContain("skill-loop: the live skill is ");
    expect(before(t)).toEqual(state);
    return line;
  }
  return asyncChild ? together(t, "child", o).then(verify) : verify(call(t, o));
}
export function usage(t: Fixture, o: Call) {
  const state = before(t), p = call(t, o);
  expect(p.status, p.err).toBe(2);
  expect(p.out).toBe("");
  expect(p.err).toMatch(/^skill-loop: usage:/);
  expect(before(t)).toEqual(state);
}
export function fails(t: Fixture, code: string, names: string[], word: "mixed" | "copy" | "old",
  next: "--restore" | "--ledger-id", o: Call, result?: Result) {
  const p = result ?? call(t, o);
  const line = first(p, code, names);
  const flag = next === "--restore" ? next : "--ledger-id " + ID;
  expect(p.err.replace(/\n$/, "").split("\n").at(-1)).toBe(
    `skill-loop: the live skill is ${word}; next: install --loop ${t.loop} ${flag}`);
  if (code === "E_LIVE_MIXED") expect(line.endsWith(t.oldPath)).toBe(true);
  if (next === "--restore") expect(records(t).length).toBeGreaterThan(0);
  else noClaim(t);
  return line;
}
export function noClaim(t: Fixture, leftovers: string[] = []) {
  expect(files(skills(t)).filter(n => n.startsWith(".skill-loop-install-demo"))).toEqual(leftovers);
}
export function records(t: Fixture) {
  return files(claim(t)).filter(n => /^claim-\d+\.json$/.test(n))
    .sort((a, b) => parseInt(a.slice(6)) - parseInt(b.slice(6)));
}
export function phase(t: Fixture, expected: string) {
  const rec = json(claim(t) + "/" + records(t).at(-1));
  expect(rec.phase).toBe(expected);
  return rec;
}
export function liveFiles(t: Fixture, manifest = t.key.sides[t.copy].files) {
  const actual: Record<string, object> = {};
  expect(lstatSync(t.live).isDirectory()).toBe(true);
  function visit(path: string) {
    for (const name of files(path)) {
      const p = path + "/" + name, s = lstatSync(p);
      if (s.isDirectory()) {
        if (name !== "__pycache__") visit(p);
      } else {
        expect(s.isFile(), p).toBe(true);
        if (!name.endsWith(".pyc")) actual[p.slice(t.live.length + 1)] = { sha256: sha(p), x: !!(s.mode & 0o100) };
      }
    }
  }
  visit(t.live);
  expect(actual).toEqual(manifest);
}
export function output(t: Fixture, paths: string[], since: string[] = []) {
  return lines(...paths.map(p => "WROTE " + t.live + "/" + p), ...since, "INSTALLED");
}
export function installs(t: Fixture, paths = ["tool.sh"], o: Call = {}, result?: Result, leftovers: string[] = []) {
  const manifest = t.key.sides[t.copy].files;
  expect(ok(result ?? call(t, o))).toBe(output(t, paths));
  liveFiles(t, manifest);
  noClaim(t, leftovers);
  expect(files(t.loop)).not.toContain("loop.json.installing");
}
export function back(t: Fixture) {
  expect(ok(call(t, { args: restore(t) }))).toBe("RESTORED\n");
  noClaim(t);
}
export function silentKill(p: Result) {
  expect(p.signal, p.err).toBe("SIGKILL");
  expect(p.status).toBeNull();
  expect(p.out).toBe("");
  expect(p.err).toBe("");
  return p.pid;
}
export function kill(t: Fixture, point: string, argv = args(t)) {
  return silentKill(call(t, { fault: point + "=kill", args: argv }));
}
export function guard(t: Fixture, stage: string, pid: number, status = "cut off") {
  return [claim(t), stage, t.loop, String(pid), status, "install --loop " + t.loop + " --restore"];
}
export function program(t: Fixture, body: string) {
  const path = runDir(ready(t)) + "/program";
  const module = pathToFileURL(process.cwd() + "/tools/tests/skill-loop/install-state.mjs").href;
  const capture = `import { snapshot } from '${module}'; console.log(JSON.stringify(snapshot('${t.t}')))`;
  write(path, lines("#!/bin/sh", "set -eu", 'test -z "${DXB_SKILL_LOOP_FAULT+x}"',
    body, `${quote(process.execPath)} --input-type=module -e ${quote(capture)} > ${path}.json`));
  chmodSync(path, 0o755);
  return "run:" + path;
}
export const during = (t: Fixture): Tree => json(runDir(t) + "/program.json");
