// THE ROSTER — one list says which model sits in which seat of dxb-team3, so that a new model is one changed
// line (CEO 2026-12-21). Held here: the list is sound, writer and auditor come from different makers, the
// door's pages name no model version of their own, the launchers read the list, and `apply` sets the hands.
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";

const ROOT = resolve(__dirname, "../../..");
const DOOR = join(ROOT, ".claude/skills/dxb-team3");
const TOOL = join(ROOT, "tools/scripts/governance/seats.mjs");
const GOV = join(ROOT, "tools/scripts/governance");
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
  const run = (cmd: string) => spawnSync("node", [TOOL, cmd], { encoding: "utf8", env: { ...process.env,
    DXB_SEATS_FILE: join(dir, "seats.json"), DXB_SEATS_AGENTS: join(dir, "agents"), DXB_SEATS_PROFILE: join(dir, "refuter.toml") } });
  const agent = (n: string) => readFileSync(join(dir, "agents", `${n}.md`), "utf8");
  return { dir, run, agent };
}

describe("the roster of dxb-team3", () => {
  it("writer and auditor come from different makers, and so do the piece's code and its tests", () => {
    expect(maker("maker")).not.toBe(maker("auditor"));
    expect(maker("maker")).not.toBe(maker("test-author"));
    expect(maker("lead")).not.toBe(maker("contract-reader"));
  });

  it("no page of the door names a model version: a new model is changed in the roster alone", () => {
    const named = /\b(?:Opus|Fable|Sonnet|Haiku) \d|\bGPT-\d|\b(?:Astra|Sol) \d|claude-(?:opus|fable|sonnet|haiku)-\d/;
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
    const t = bench((r) => { r.models.opus.id = "claude-next-1"; r.models.sol.id = "gpt-next-1"; });
    expect(t.run("apply").status).toBe(0);
    for (const a of ["helper-writer", "helper", "debugger"]) expect(t.agent(a)).toContain("model: claude-next-1\n");
    expect(readFileSync(join(t.dir, "refuter.toml"), "utf8")).toMatch(/^model = "gpt-next-1"$/m);
  });

  it("refuses a seat with an unknown model or level, and an auditor of the writer's maker, before writing", () => {
    for (const bad of [
      (r: typeof roster) => { r.seats[0].model = "nobody"; },
      (r: typeof roster) => { r.seats[0].effort = "huge"; },
      (r: typeof roster) => { r.seats.find((s: { seat: string }) => s.seat === "auditor").model = "fable"; },
    ]) {
      const t = bench(bad);
      const r = t.run("apply");
      expect(r.status).toBe(1);
      expect(r.stderr).toContain("SEATS_FAIL");
      expect(t.agent("helper-writer")).toContain("model: old-model");
    }
  });

  it("show prints every seat with its model and level", () => {
    const out = bench().run("show").stdout;
    for (const s of roster.seats) expect(out).toContain(`| ${s.tr} | ${roster.models[s.model].name} | ${s.effort} |`);
  });
});
