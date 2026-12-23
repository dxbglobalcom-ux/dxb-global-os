// Temporary home, real continuity registry, and launcher stand-ins for the roster tests.
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, expect } from "vitest";

const ROOT = resolve(__dirname, "../../..");
export const DOOR = join(ROOT, ".claude/skills/dxb-team3");
export const TOOL = join(ROOT, "tools/scripts/governance/seats.mjs");
const GOV = join(ROOT, "tools/scripts/governance");
const CONTINUITY = join(ROOT, "tools/scripts/ops/dxb_continuity.py");
export const astra = { CODEX_THREAD_ID: randomUUID() };
export const fable = { CLAUDE_CODE_SESSION_ID: randomUUID() };
export const roster = JSON.parse(readFileSync(join(DOOR, "seats.json"), "utf8"));
export const seat = (name: string) => roster.seats.find((s: { seat: string }) => s.seat === name);
export const maker = (name: string) => roster.models[seat(name).model].maker;
const tmp: string[] = [];
afterAll(() => { for (const d of tmp) rmSync(d, { recursive: true, force: true }); });

export function bench(change?: (r: typeof roster) => void) {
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
    CODEX_THREAD_ID: undefined, CLAUDE_CODE_SESSION_ID: undefined, DXB_REFUTER_CAPTURE_DIR: undefined,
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
  return { dir, run, agent, opened, continuity, audit, env };
}

export function jobFolder(home: string, ...parts: string[]) {
  const job = join(home, ".local/share/dxb", ...parts);
  mkdirSync(job, { recursive: true });
  const brief = join(job, "brief.md");
  writeFileSync(brief, "Audit HEAD.");
  return [job, brief];
}
