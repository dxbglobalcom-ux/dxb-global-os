import { spawnSync, execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { chmodSync, closeSync, openSync, cpSync, mkdirSync, mkdtempSync, lstatSync, readlinkSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { afterAll, afterEach, expect } from "vitest";

const door = join(process.cwd(), ".claude/skills/dxb-skill-loop");
export const tpl = (name: string) => read(join(door, name + ".tpl.md"));
export const read = (file: string) => readFileSync(file, "utf8");
export function write(file: string, data: string) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, data);
}
export const save = (file: string, value: unknown) => write(file, JSON.stringify(value, null, 2) + "\n");
export const json = (file: string) => JSON.parse(read(file));
export const sha = (file: string) => createHash("sha256").update(readFileSync(file)).digest("hex");
export const executable = (file: string) => Boolean(statSync(file).mode & 0o100);
export const files = (path: string) => readdirSync(path).sort();
export const iso = (time: string) => "2027-01-01T" + time + (time.length === 5 ? ":00" : "") + (time.includes(".") ? "" : ".000") + "Z";
export const lines = (...rows: string[]) => rows.join("\n") + "\n";
export const yes = "demo-yes-2027-01-01";
export const entry = { date: "2027-01-01", what: "The corrected demo is installed.", verbatim: "evet" };
export const beta = "Never shout. <!-- CEO-OK: beta-2026-01-02 -->";
export const demo = `---
name: demo
description: Use when a demo is wanted.
---

# Demo

Say it plainly. <!-- CEO-OK: alpha-2026-01-01 -->
Say it twice. <!-- CEO-OK: alpha-2026-01-01 -->
Never shout. <!-- CEO-OK: beta-2026-01-02 -->
Run tool.sh.
Then read
the answer.
`;
export const criteria = lines("# Measure", "## true · weight 3", "Nothing wrong.", "## plain · weight 1", "Easy to read.");
export const oldTool = lines("#!/bin/sh", "echo old");
export const newTool = lines("#!/bin/sh", "echo new");
export const initArgs = ["init", "--skill", "demo", "--model", "m-run", "--effort", "high"];
export const prompt = (file: string) => `Read the brief at ${file} with the Read tool and do exactly what it says, from its first line to its last.`;
const basis = { speed: "standard", inference_geo: "global", service_tier: "standard" };
const kid = { input: 1, write5m: 2, write1h: 4, read: 0.5, output: 10 };
const prices = {
  source: "https://example.test/p",
  read: "2026-12-24",
  unit: "USD per million tokens",
  basis,
  webSearchPer1000: 10,
  models: {
    "m-run": { input: 10, write5m: 20, write1h: 40, read: 1, output: 100 },
    "m-kid": kid,
    "m-tier": { ...kid, over: { promptTokens: 1000, input: 5, write5m: 10, write1h: 20, read: 2.5, output: 50 } }
  }
};
export const result = (value: string) => `=== RESULT ===\n${value}\n=== RUN NOTES ===\nnone`;
export const noNotes = "=== RESULT ===\nPartial.";
export const text = (value: string) => ({ type: "text", text: value });
type Usage = {
  input?: number,
  creation?: number,
  read?: number,
  output?: number,
  split?: [number, number],
  speed?: string | null;
};
type Call = {
  name?: string,
  input?: object,
  id?: string,
  at?: string,
  answer?: string | object[] | null,
  error?: boolean,
  hook?: boolean,
  reject?: boolean,
  search?: number,
  model?: string;
};
export const bash = (command: string): Call => ({ name: "Bash", input: { command } });
export const load = (file_path: string): Call => ({ input: { file_path } });
export const open = (id = "tu_a"): Call => ({ id, name: "Agent", input: { subagent_type: "helper", description: "help" } });
export const block = (id: string) => ({ type: "tool_use", id, name: "Read", input: { file_path: "/x" } });
export const answer = (id: string) => ({
  type: "user",
  timestamp: iso("10:00"),
  message: { content: [{ type: "tool_result", tool_use_id: id, content: "ok" }] },
  permissionDecision: { decision: "accept", source: "config" }
});
export type Agent = Usage & {
  start?: string,
  end?: string,
  session?: string,
  parent?: string,
  via?: string,
  prompt?: string,
  model?: string,
  effort?: string,
  calls?: Call[],
  final?: string,
  unfinished?: boolean,
  skipOpen?: boolean,
  child?: Agent;
};
export function response(id: string, content: object[], u: Usage = {}, at = "10:00", stop = "tool_use", model = "m-run", effort = "high") {
  return {
    type: "assistant",
    timestamp: iso(at),
    effort,
    perTurnEffort: effort,
    message: {
      id,
      model,
      stop_reason: stop,
      content,
      usage: {
        input_tokens: u.input ?? 0,
        cache_creation_input_tokens: u.creation ?? 0,
        cache_read_input_tokens: u.read ?? 0,
        output_tokens: u.output ?? 0,
        ...(u.split ? { cache_creation: { ephemeral_5m_input_tokens: u.split[0], ephemeral_1h_input_tokens: u.split[1] } } : {}),
        ...basis,
        ...("speed" in u ? { speed: u.speed } : {})
      }
    }
  };
}
export const micro: Agent = { model: "m-kid", input: 1 };

const transient: string[] = [], shared: string[] = [];
function clean(dirs: string[]) { for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true }); }
afterEach(() => clean(transient));
afterAll(() => clean(shared));

function snapshot(root: string, except: string[], times: boolean) {
  const tree: Record<string, string> = {};
  function walk(dir: string) {
    for (const name of files(dir)) {
      const path = join(dir, name);
      if (except.includes(path)) continue;
      const info = lstatSync(path, { bigint: true });
      tree[relative(root, path)] = info.mode + ":" + (times ? info.mtimeNs + ":" : "") +
        (info.isSymbolicLink() ? "link:" + readlinkSync(path) : info.isDirectory() ? "dir" : sha(path));
      if (info.isDirectory()) walk(path);
    }
  }
  walk(root);
  return tree;
}

export class Workspace {
  t: string;
  live: string;
  loop: string;
  env: NodeJS.ProcessEnv;
  script = join(door, "loop.mjs");
  time = "08:00";
  round = 0;
  old = "";
  copy = "";
  constructor(opts: { space?: boolean, repo?: boolean, shared?: boolean; } = {}) {
    const root = realpathSync(mkdtempSync("/tmp/skill-loop-"));
    const cleanup = opts.shared ? shared : transient;
    cleanup.push(root);
    this.t = opts.space ? root + "/a b" : root;
    const skills = this.t + (opts.repo ? "/repo/.claude/skills" : "/skills");
    this.live = skills + "/demo";
    this.loop = this.t + "/loops/demo-20270101";
    this.env = {
      PATH: process.env.PATH,
      TZ: "UTC",
      HOME: this.t,
      TMPDIR: this.t,
      GIT_CONFIG_NOSYSTEM: "1",
      GIT_CEILING_DIRECTORIES: this.t,
      DXB_SKILL_LOOP_ROOT: this.t + "/loops",
      DXB_SKILLS_DIR: skills,
      DXB_PROJECTS_DIR: this.t + "/projects",
      DXB_LEDGER: this.t + "/ledger.json",
      DXB_SKILL_LOOP_PRICES: this.t + "/prices.json"
    };
    for (const path of [this.t + "/loops", this.t + "/projects"]) mkdirSync(path, { recursive: true });
    if (opts.repo) {
      const dest = skills + "/dxb-skill-loop";
      cpSync(door, dest, { recursive: true });
      this.script = dest + "/loop.mjs";
    }
    write(this.live + "/SKILL.md", demo);
    write(this.live + "/tool.sh", oldTool);
    chmodSync(this.live + "/tool.sh", 0o755);
    write(this.live + "/__pycache__/x.pyc", "x");
    save(this.t + "/ledger.json", { _doc: "x", [yes]: entry });
    save(this.t + "/prices.json", prices);
  }
  git(...args: string[]) {
    return execFileSync(
      "git",
      args,
      { cwd: dirname(this.live), env: this.env, stdio: ["ignore", "pipe", "pipe"], encoding: "utf8" }
    ).trim();
  }
  repository() {
    this.git("init", "-q");
    this.git("add", "demo");
    this.git("-c", "user.name=Test", "-c", "user.email=test@example.test", "commit", "-qm", "fixture");
    return this.git("rev-parse", "HEAD");
  }
  path(name: string) { return join(this.loop, name); }
  get key() { return json(this.path("key.json")); }
  get info() { return json(this.path("loop.json")); }
  get oldPath() { return this.path("sides/" + this.old); }
  get copyPath() { return this.path("sides/" + this.copy); }
  report(file: string) { return this.path("rounds/" + this.round + "/" + file); }
  get verdict() { return json(this.report("verdict.json")); }
  get next() { return read(this.report("next.md")); }
  get md() { return read(this.report("verdict.md")); }
  rec(id: string) { return json(this.path("runs/" + id + ".json")); }
  brief(token: string, n: number) { return this.path(`briefs/${token}-${n}.md`); }
  judgeFile(j: number, file = "brief.md") { return this.path(`judges/${this.round}/${j}/${file}`); }
  command(args: string[], code?: string, details: string[] = []) {
    const [cmd] = args;
    // §1 permits partial filing under runs/ and only the two marks reports.
    const filing = args.includes("--loop") && ["measure", "lock", "brief", "pairs", "verdict", "round"].includes(cmd);
    const dry = args.includes("--check");
    const findings = cmd === "marks" && code === "E_MARKS";
    const mayFile = !dry && filing && code !== "usage" && code !== "E_CLOSED" && code !== "E_NO_LOOP";
    const except = mayFile ? [this.path("runs")] : [];
    if (findings) except.push(this.report("marks.json"), this.report("lines-not-found.md"));
    const check = dry || !!code || (!filing && ["measure", "actions", "result"].includes(cmd));
    const before = check ? snapshot(this.t, except, dry) : null;
    // In the restricted runner even a Node console.log can vanish on a pipe.
    // Capture both streams as regular files inside T, outside the loop.
    const out = this.t + "/stdout", err = this.t + "/stderr";
    const stdout = openSync(out, "w"), stderr = openSync(err, "w");
    let p;
    try {
      const processResult = spawnSync(process.execPath, [this.script, ...args], {
        cwd: this.t,
        env: { ...this.env, DXB_SKILL_LOOP_NOW: iso(this.time) },
        stdio: ["ignore", stdout, stderr],
        timeout: 10000
      });
      p = { ...processResult, stdout: read(out), stderr: read(err) };
    } finally {
      closeSync(stdout);
      closeSync(stderr);
      rmSync(out);
      rmSync(err);
    }
    if (p.error) throw p.error;
    if (p.stderr.includes("MODULE_NOT_FOUND") && p.stderr.includes(this.script)) {
      throw new Error(p.stderr);
    }
    expect(p.status, cmd + " " + p.stderr).toBe(code === "usage" ? 2 : code ? 1 : 0);
    if (check) expect(snapshot(this.t, except, dry)).toEqual(before);
    const first = p.stderr.split("\n")[0];
    if (code) {
      if (!findings) expect(p.stdout).toBe("");
      if (code === "usage") expect(first).toMatch(/^skill-loop: usage:/);
      else expect(first).toMatch(new RegExp("^skill-loop: " + code + ": \\S.*$"));
      for (const detail of details) expect(first.slice(("skill-loop: " + code + ": ").length)).toContain(detail);
    }
    return { out: p.stdout, error: first };
  }
  ok(...args: string[]) { return this.command(args).out; }
  run(cmd: string, ...args: string[]) { return this.ok(cmd, "--loop", this.loop, ...args); }
  fail(cmd: string, code: string, ...details: string[]) { return this.command([cmd, "--loop", this.loop], code, details).error; }
  transcript(id: string, session = "s1") { return this.t + `/projects/p/${session}/subagents/agent-${id}.jsonl`; }
  raw(id: string, rows: unknown[], a: Agent = {}) {
    const path = this.transcript(id, a.session);
    write(path, lines(...rows.map(r => typeof r === "string" ? r : JSON.stringify(r))));
    save(path.replace(/\.jsonl$/, ".meta.json"), { parentAgentId: a.parent, toolUseId: a.via });
    return path;
  }
  agent(id: string, a: Agent = {}) {
    const start = a.start ?? "10:00";
    const end = a.end ?? new Date(Date.parse(iso(start)) + 300000).toISOString().slice(11, 23);
    const rows: object[] = [{ type: "user", timestamp: iso(start), message: { content: a.prompt ?? "Say hello." } }];
    const calls: Call[] = [...(a.calls ?? [{}])];
    if (a.child) calls.push(open("child"));
    for (const [i, c] of calls.entries()) {
      const toolId = c.id ?? "call_" + i;
      rows.push(response(
        "msg_" + (i + 1),
        [{ ...block(toolId), name: c.name ?? "Read", input: c.input ?? { file_path: "/x" } }],
        {},
        c.at ?? start,
        "tool_use",
        c.model ?? a.model,
        a.effort
      ));
      if (c.answer !== null) rows.push({
        type: "user",
        timestamp: iso(c.at ?? start),
        message: { content: [{ type: "tool_result", tool_use_id: toolId, is_error: c.error, content: c.answer ?? "ok" }] },
        permissionDecision: { decision: c.hook || c.reject ? "reject" : "accept", source: c.hook ? "hook" : "config" },
        toolUseResult: c.search ? { searchCount: c.search } : undefined
      });
    }
    rows.push(response(
      "msg_" + (calls.length + 1),
      [text(a.final ?? result("Result of seen run 1."))],
      a,
      end,
      a.unfinished ? "tool_use" : "end_turn",
      a.model,
      a.effort
    ));
    if (a.child) this.agent(id + "kid", { start, model: "m-kid", ...a.child, parent: id, via: "child", session: a.session });
    return this.raw(id, rows, a);
  }
  measure(id: string, ...args: string[]) { return JSON.parse(this.ok("measure", "--agent", id, ...args)); }
}
