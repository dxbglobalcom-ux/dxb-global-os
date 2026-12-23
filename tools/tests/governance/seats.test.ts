// THE ROSTER — one list says which model sits in which seat of dxb-team3, so that a new model is one changed
// line (CEO 2026-12-21). Held here: the list is sound, writer and auditor come from different makers, the
// door's pages name no model version of their own, the launchers read the list, and `apply` sets the hands.
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";

const ROOT = resolve(__dirname, "../../..");
const DOOR = join(ROOT, ".claude/skills/dxb-team3");
const TOOL = join(ROOT, "tools/scripts/governance/seats.mjs");
const GOV = join(ROOT, "tools/scripts/governance");
const CONTINUITY = join(ROOT, "tools/scripts/ops/dxb_continuity.py");
const astra = { CODEX_THREAD_ID: randomUUID() };
const fable = { CLAUDE_CODE_SESSION_ID: randomUUID() };
const roster = JSON.parse(readFileSync(join(DOOR, "seats.json"), "utf8"));
const seat = (name: string) => roster.seats.find((s: { seat: string }) => s.seat === name);
const maker = (name: string) => roster.models[seat(name).model].maker;
const tmp: string[] = [];
afterAll(() => { for (const d of tmp) rmSync(d, { recursive: true, force: true }); });

function bench(change?: (r: typeof roster) => void) {
  const dir = mkdtempSync(join(tmpdir(), "seats"));
  tmp.push(dir);
  mkdirSync(join(dir, "agents"));
  for (const s of roster.seats) if (s.agent)
    writeFileSync(join(dir, "agents", `${s.agent}.md`), `---\nname: ${s.agent}\nmodel: old-model\neffort: low\ncolor: red\n---\n\nmodel: this line is prose\n`);
  cpSync(join(GOV, "codex-refuter.config.toml"), join(dir, "refuter.toml"));
  const own = structuredClone(roster);
  change?.(own);
  writeFileSync(join(dir, "seats.json"), JSON.stringify(own));
  mkdirSync(join(dir, "codex"));
  // stand-ins for the two launchers: they print what they were started with, no model is called
  mkdirSync(join(dir, "launch"));
  for (const f of ["refuter.sh", "fable-audit.sh"]) writeFileSync(join(dir, "launch", f), `echo ${f}\nprintf '%s\\n' "$@"\nexit "\${STUB_EXIT:-0}"\n`);
  mkdirSync(join(dir, "job"));
  writeFileSync(join(dir, "brief.md"), "Audit HEAD.");
  // Keep the entire ownership lifecycle inside this bench, even from a signed-in terminal.
  const env = { ...process.env, HOME: dir, PYTHONDONTWRITEBYTECODE: "1",
    CODEX_THREAD_ID: undefined, CLAUDE_CODE_SESSION_ID: undefined,
    DXB_SEATS_FILE: join(dir, "seats.json"), DXB_SEATS_AGENTS: join(dir, "agents"), DXB_SEATS_PROFILE: join(dir, "refuter.toml"),
    DXB_SEATS_LAUNCHERS: join(dir, "launch"), CODEX_HOME: join(dir, "codex") };
  const run = (cmd: string, args: string[] = [], more: Record<string, string> = {}) => spawnSync("node", [TOOL, cmd, ...args],
    { encoding: "utf8", env: { ...env, ...more } });
  const continuity = (who: Record<string, string>, ...args: string[]) => {
    const p = spawnSync("python3", ["-B", CONTINUITY, ...args], { encoding: "utf8", env: { ...env, ...who } });
    expect(p.status, p.stderr).toBe(0);
    return p.stdout;
  };
  const audit = (name: string) => [name, join(dir, "job"), join(dir, "brief.md")];
  /** What the seat's launcher was really started with. */
  const opened = (name: string, ...flags: string[]) => {
    const p = run("open", [...audit(name), ...flags]);
    expect(p.status, p.stderr).toBe(0);
    const report = join(dir, "job", "audits", `${name}.md`);
    return (existsSync(report) ? readFileSync(report, "utf8") : p.stdout).trim().split("\n");
  };
  const agent = (n: string) => readFileSync(join(dir, "agents", `${n}.md`), "utf8");
  return { dir, run, agent, opened, continuity, audit };
}

describe("the roster of dxb-team3", () => {
  it("writer and auditor come from different makers, and so do the piece's code and its tests", () => {
    expect(maker("maker")).not.toBe(maker("auditor"));
    expect(maker("maker")).not.toBe(maker("test-author"));
    expect(maker("lead")).not.toBe(maker("contract-reader"));
  });

  it("no page of the door names a model version: a new model is changed in the roster alone", () => {
    const named = /\b(?:Opus|Fable|Sonnet|Haiku) \d|\bGPT-\d|\b(?:Astra|Sol) \d|claude-(?:opus|fable|sonnet|haiku)-\d|gpt-\d/;
    const hits = readdirSync(DOOR).filter((f) => f.endsWith(".md")).flatMap((f) =>
      readFileSync(join(DOOR, f), "utf8").split("\n").map((l, i) => `${f}:${i + 1} ${l}`).filter((l) => named.test(l)));
    expect(hits).toEqual([]);
  });

  it("apply gives every hand its model and level, changes nothing else, and check then passes", () => {
    const t = bench();
    expect(t.run("check").status).toBe(1);
    const r = t.run("apply");
    expect(r.status, r.stderr).toBe(0);
    expect(t.agent("helper-writer")).toBe(
      `---\nname: helper-writer\nmodel: ${roster.models[seat("maker").model].id}\neffort: high\ncolor: red\n---\n\nmodel: this line is prose\n`);
    expect(t.run("check").status).toBe(0);
  });

  it("a new model is one changed line: every seat it holds follows, the auditor's profile too", () => {
    const t = bench((r) => {
      r.models.opus.id = "claude-next-1";
      r.models.sol.id = "gpt-next-1";
      r.models.astra.id = "gpt-next-2";
      r.models.fable.id = "claude-next-2";
      r.models.sonnet.id = "claude-next-3";
    });
    expect(t.run("apply").status).toBe(0);
    for (const a of ["helper-writer", "helper", "debugger"]) expect(t.agent(a)).toContain("model: claude-next-1\n");
    for (const f of ["refuter.toml", "codex/refuter.config.toml"]) expect(readFileSync(join(t.dir, f), "utf8")).toMatch(/^model = "gpt-next-1"$/m);
    expect(t.agent("easy-writer")).toContain("model: claude-next-3\neffort: medium");
    expect(t.run("value", ["lead", "--lead", "astra"]).stdout).toBe("gpt-next-2 high\n");
    expect(t.run("value", ["contract-reader", "--lead", "astra", "--critical"]).stdout).toBe("claude-next-2 xhigh\n");
  });

  const at = (r: typeof roster, name: string) => r.seats.find((s: { seat: string }) => s.seat === name);

  it("every configurable seat follows its own line, and mandated roles cannot be reassigned", () => {
    for (const s of roster.seats) {
      const other = Object.keys(roster.models).find((m) => m !== s.model && roster.models[m].maker === roster.models[s.model].maker && !(s.research && m !== "fable"))!;
      const level = s.effort === "max" ? "xhigh" : "max";
      const t = bench((r) => { Object.assign(at(r, s.seat), { model: other, effort: level, critical_effort: undefined }); });
      if (["lead", "contract-reader", "test-author", "maker", "easy-maker", "auditor", "second-auditor", "third-auditor"].includes(s.seat)) {
        expect(t.run("value", [s.seat]).status, s.seat).toBe(1);
      } else if (s.agent) {
        expect(t.run("apply").status, s.seat).toBe(0);
        expect(t.agent(s.agent)).toContain(`model: ${roster.models[other].id}\neffort: ${level}\n`);
      } else if (s.audit) {
        const got = t.opened(s.seat);
        expect(got, s.seat).toEqual(expect.arrayContaining([other, level]));
        expect(got[0]).toBe(roster.models[other].maker === "OpenAI" ? "refuter.sh" : "fable-audit.sh");
      } else expect(t.run("value", [s.seat]).stdout).toBe(`${roster.models[other].id} ${level}\n`);
    }
  });

  it("an auditor runs once and cannot read the others' reports", () => {
    const t = bench();
    expect(t.opened("auditor", "--critical")).toContain("high");
    const again = t.run("open", ["auditor", join(t.dir, "job"), join(t.dir, "brief.md")]);
    expect(again.stderr).toContain("one pass only");
    const got = bench();
    const args = got.opened("auditor");
    expect(args).toContain(at(roster, "auditor").effort);
    expect(args[args.indexOf("--deny-read") + 1]).toBe(join(got.dir, "job", "audits"));
    const failed = bench();
    expect(failed.run("open", ["auditor", join(failed.dir, "job"), join(failed.dir, "brief.md")], { STUB_EXIT: "3" }).status).toBe(3);
    expect(existsSync(join(failed.dir, "job/audits/auditor.md"))).toBe(false); // a failed run is no audit
  });

  it("refuses an unsound roster before anything is written", () => {
    const bad: [string, (r: typeof roster) => void][] = [
      ["no model", (r) => { r.seats[0].model = "nobody"; }],
      ["not a level", (r) => { r.seats[0].effort = "huge"; }],
      ["needs an id", (r) => { delete r.models.opus.id; }],
      ["no launcher", (r) => { r.models.sol.maker = "Nobody"; }],
      ["has no test-author", (r) => { r.seats = r.seats.filter((s: { seat: string }) => s.seat !== "test-author"); }],
      ["already holds", (r) => { at(r, "reader").agent = at(r, "maker").agent; }],
      ["Anthropic models only", (r) => { at(r, "maker").model = "astra"; }],
      ["same company", (r) => { at(r, "auditor").model = "fable"; }],
      ["same company", (r) => { at(r, "test-author").model = "fable"; }],
      ["Anthropic models only", (r) => { at(r, "research-hunter").model = "astra"; }],
      ["the same model", (r) => { at(r, "research-checker").model = at(r, "research-writer").model; }],
    ];
    for (const [why, change] of bad) {
      const t = bench(change);
      const r = t.run("apply");
      expect(r.status, why).toBe(1);
      expect(r.stderr).toContain(why);
      expect(t.agent("helper-writer")).toContain("model: old-model");
    }
  });

  it("apply is all or none: a write that fails half-way leaves every file as it was", () => {
    const t = bench();
    chmodSync(join(t.dir, "codex"), 0o555); // the installed profile, written last, cannot be
    const r = t.run("apply");
    chmodSync(join(t.dir, "codex"), 0o755);
    expect(r.status).toBe(1);
    expect(r.stderr).toContain("nothing was changed");
    for (const s of roster.seats) if (s.agent) expect(t.agent(s.agent)).toContain("model: old-model");
    expect(readdirSync(join(t.dir, "agents")).filter((f) => f.endsWith(".new"))).toEqual([]);
  });

  it("show prints every seat with its model and level", () => {
    const out = bench().run("show").stdout;
    for (const s of roster.seats) expect(out).toContain(`| ${s.tr} | ${roster.models[s.model].name} | ${s.effort}`);
  });
});

describe("DxB 3 assignments", () => {
  it.each([["astra", "fable"], ["fable", "astra"]])("%s leads and %s reads the critical contract", (lead, reader) => {
    const t = bench();
    const flags = ["--lead", lead, "--critical"];
    const table = t.run("show", flags);
    expect(table.status, table.stderr).toBe(0);
    for (const [name, model, effort] of [
      ["lead", lead, "high"], ["contract-reader", reader, "xhigh"], ["maker", "opus", "xhigh"],
      ["test-author", "astra", "high"], ["easy-maker", "sonnet", "medium"], ["auditor", "sol", "high"],
      ["second-auditor", "astra", "high"], ["third-auditor", "fable", "high"],
    ]) {
      expect(t.run("value", [name, ...flags]).stdout, name).toBe(`${roster.models[model].id} ${effort}\n`);
      expect(table.stdout).toContain(`| ${seat(name).tr} | ${roster.models[model].name} | ${effort}`);
    }
    const args = t.opened("contract-reader", ...flags);
    if (reader === "fable") expect(args).toEqual(["fable-audit.sh", ...t.audit("contract-reader").slice(1), "xhigh", reader, "audits/contract-reader"]);
    else expect(args.slice(0, 5)).toEqual(["refuter.sh", "--model", reader, "--effort", "xhigh"]);
  });

  it("uses Fable by default and changes only the test author when Astra is low", () => {
    const t = bench();
    const before = t.run("show").stdout;
    for (const who of [astra, fable, {}]) expect(t.run("value", ["lead"], who).stdout).toBe(`${roster.models.fable.id} high\n`);
    expect(t.run("value", ["maker"]).stdout).toBe(`${roster.models.opus.id} high\n`);
    const changed = t.run("show", ["--astra-low"]).stdout;
    expect(changed.split("\n").filter((line, i) => line !== before.split("\n")[i])).toEqual([
      expect.stringContaining(`| ${seat("test-author").tr} | ${roster.models.fable.name} | high`),
    ]);
    expect(t.run("value", ["test-author", "--lead", "astra", "--astra-low"]).stdout).toBe(`${roster.models.fable.id} high\n`);
    expect(t.run("show").stdout).toBe(before);
    expect(JSON.parse(readFileSync(join(t.dir, "seats.json"), "utf8"))).toEqual(roster);
    expect(t.agent("helper-writer")).toContain("model: old-model");
  });

  it.each(["high", "xhigh"])("opens all three blind auditors at %s", (level) => {
    const t = bench();
    const flags = ["--critical", ...(level === "xhigh" ? ["--very-hard"] : [])];
    for (const [name, model] of [["auditor", "sol"], ["second-auditor", "astra"], ["third-auditor", "fable"]]) {
      const args = t.opened(name, ...flags);
      if (model === "fable") expect(args).toEqual(["fable-audit.sh", ...t.audit(name).slice(1), level, model, `audits/${name}`]);
      else expect(args.slice(0, 7)).toEqual(["refuter.sh", "--model", model, "--effort", level, "--deny-read", join(t.dir, "job/audits")]);
      expect(t.run("value", [name, ...flags]).stdout).toBe(`${roster.models[model].id} ${level}\n`);
    }
  });

  it("reads only the named job and requires one exact active session", () => {
    const t = bench();
    const flags = ["--job", "example"];
    t.continuity(astra, "claim", "example", "--path", "fixture", "--next", "test seats");
    const lead = (who: Record<string, string>, ...extra: string[]) => t.run("value", ["lead", ...flags, ...extra], who);
    expect(lead(astra).stdout).toBe(`${roster.models.astra.id} high\n`);
    expect(lead(astra, "--lead", "astra").status).toBe(0);
    expect(lead(astra, "--lead", "fable").status).toBe(1);
    const wrong: Record<string, string>[] = [{}, fable, { CODEX_THREAD_ID: randomUUID() }, { ...astra, ...fable }];
    for (const who of wrong) expect(lead(who).status).toBe(1);
    expect(t.run("show", ["--job", "missing"], astra).status).toBe(1);
    expect(t.run("show", flags, astra).stdout).toContain(`| ${seat("lead").tr} | ${roster.models.astra.name} |`);
  }, 15000);

  it("freezes both sides during an offer, follows a transfer and rejects a closed job", () => {
    const t = bench();
    const flags = ["--job", "example"];
    t.continuity(astra, "claim", "example", "--path", "fixture", "--next", "test seats");
    t.continuity(fable, "ready", "example");
    t.continuity(astra, "offer", "example", "--to", `fable/${fable.CLAUDE_CODE_SESSION_ID}`, "--checked");
    const offer = JSON.parse(t.continuity(astra, "status", "example"));
    for (const who of [astra, fable]) expect(t.run("open", [...t.audit("auditor"), ...flags], who).status).toBe(1);
    expect(existsSync(join(t.dir, "job/audits"))).toBe(false);
    t.continuity(fable, "accept", "example", "--checked", "--previous", offer.owner, "--revision", String(offer.revision), "--lane", "regular");
    expect(t.run("value", ["lead", ...flags], astra).status).toBe(1);
    expect(t.run("value", ["lead", ...flags], fable).stdout).toBe(`${roster.models.fable.id} high\n`);
    expect(t.run("open", [...t.audit("contract-reader"), ...flags, "--critical"], fable).status).toBe(0);
    expect(readFileSync(join(t.dir, "job/audits/contract-reader.md"), "utf8")).toContain("--model\nastra\n--effort\nxhigh");
    t.continuity(fable, "note", "example", "--done", "test evidence");
    t.continuity(fable, "close", "example", "--checked");
    expect(t.run("value", ["lead", ...flags], fable).status).toBe(1);
  }, 15000);

  it.each(["seat", "id"])("rejects duplicated auditors by %s before launching either one", (kind) => {
    const t = bench((r) => {
      if (kind === "id") r.models.astra.id = r.models.sol.id;
      else r.seats.find((s: { seat: string }) => s.seat === "second-auditor").model = "sol";
    });
    expect(t.run("open", [...t.audit("auditor"), "--critical"]).status).toBe(1);
    expect(existsSync(join(t.dir, "job/audits"))).toBe(false);
  });

  it("refuses bad options and never writes a local choice into global profiles", () => {
    const t = bench();
    for (const args of [["--lead", "opus"], ["--lead"], ["--lead", "astra", "--lead", "fable"],
      ["--job"], ["--very-hard"], ["--unknown"], ["extra"]]) {
      expect(t.run("value", ["lead", ...args]).status, args.join(" ")).toBe(1);
    }
    expect(t.run("apply", ["--lead", "astra"]).status).toBe(1);
    expect(t.agent("helper-writer")).toContain("model: old-model");
    expect(existsSync(join(t.dir, "codex/refuter.config.toml"))).toBe(false);
  });
});
