import { execFileSync, spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";

for (const part of ["continuity", "recall", "effort", "project-memory"]) {
  it(`exercises the local ${part} controls on isolated fixtures`, () => {
    const script = `tools/tests/hooks/dxb-${part}.test.py`;
    expect(() => execFileSync("python3", ["-B", script], { stdio: "pipe" })).not.toThrow();
  }, 15_000);
}

it("checks stage levels against the gate in the checkout", () => {
  execFileSync("python3", ["-B", "tools/tests/hooks/dxb-table-gate.test.py", "--source"], { stdio: "pipe" });
}, 15_000);

it("looks up jobs through stdin without forwarding prompts or notes", () => {
  const home = mkdtempSync(join(tmpdir(), "dxb-recall-"));
  const options = { env: { HOME: home, PATH: process.env.PATH, CODEX_THREAD_ID: randomUUID() },
    encoding: "utf8" as const, timeout: 5000 };
  const base = ["-B", "tools/scripts/ops/dxb_continuity.py"];
  try {
    execFileSync("python3", [...base, "claim", "transfer", "--path", "tools", "--tag", "memory",
      "--tag", "handoff", "--next", "private note"], options);
    const recall = (input: string) => spawnSync("python3", [...base, "recall"], { ...options, input });
    const hit = recall("Ortak hafıza nasıl çalışıyor?");
    expect(hit.status).toBe(0);
    expect(hit.stdout).toContain("transfer");
    expect(hit.stdout).not.toMatch(/private note|Ortak hafıza/);
    expect(recall("unrelated").stdout).toBe("");
    for (const input of ["", "x".repeat(32769)]) {
      const bad = recall(input);
      expect(bad.status).toBe(1);
      expect(bad.stdout).toBe("");
      expect(bad.stderr).toContain("stdin");
    }
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

it("keeps the common handoff status in both openings", () => {
  const opening = (client: string) => execFileSync("bash",
    [`.${client}/hooks/spec-bootstrap.sh`], { encoding: "utf8" });
  // An active job may advance in the interval between these two calls.
  const normalize = (text: string) => text.replace(/^Local jobs .*$/gm, line => line.replace(/ r\d+/g, ""))
    .replace("Always-on core: .claude/CLAUDE.md", "Always-on core: AGENTS.md");
  expect(normalize(opening("claude"))).toBe(normalize(opening("codex")));
}, 12_000);

it("uses the same project-local handler with separate seats", () => {
  for (const [file, seat] of [[".claude/settings.json", "fable"], [".codex/hooks.json", "astra"]]) {
    const { hooks } = JSON.parse(readFileSync(file, "utf8"));
    for (const name of ["UserPromptSubmit", "PostToolUse", "Stop"]) {
      const cmds = hooks[name].flatMap((group: { hooks: { command: string }[] }) =>
        group.hooks.map(h => h.command)).filter((cmd: string) => cmd.includes("dxb_session.py"));
      expect(cmds).toHaveLength(1);
      expect(cmds[0].endsWith(" " + seat)).toBe(true);
    }
  }
});

it("routes only Claude rate limits to the continuity handler", () => {
  const { hooks } = JSON.parse(readFileSync(".claude/settings.json", "utf8"));
  expect(hooks.StopFailure).toEqual([{
    matcher: "rate_limit",
    hooks: [{ type: "command", timeout: 10,
      command: '/usr/bin/setsid --fork /usr/bin/timeout 9s python3 -B "$CLAUDE_PROJECT_DIR/tools/scripts/ops/dxb_session.py" fable >/dev/null 2>&1' }],
  }]);
});
