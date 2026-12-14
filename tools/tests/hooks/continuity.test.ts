import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

for (const part of ["continuity", "recall", "effort"]) {
  it(`exercises the local ${part} controls on isolated fixtures`, () => {
    const script = `tools/tests/hooks/dxb-${part}.test.py`;
    expect(() => execFileSync("python3", ["-B", script], { stdio: "pipe" })).not.toThrow();
  }, 15_000);
}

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
