// Exercise the real pre-commit hook in a disposable repository. In particular,
// git commit --only supplies a temporary index that differs from the user's.
import { spawnSync } from "node:child_process";
import {
  copyFileSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync,
  rmSync, symlinkSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

const checkout = join(import.meta.dirname, "../../..");
const generator = "tools/scripts/governance/sync-codex-mirror.sh";
const guard = "tools/scripts/governance/check-staged-mirror.py";
const hook = "tools/scripts/hooks/pre-commit";
const source = ".claude/skills/example/SKILL.md";
const mirror = ".agents/skills/example/SKILL.md";
const scratch: string[] = [];

afterEach(() => {
  for (const dir of scratch.splice(0)) rmSync(dir, { recursive: true, force: true });
});

function fixture() {
  const home = mkdtempSync(join(tmpdir(), "staged mirror "));
  scratch.push(home);
  const cwd = join(home, "repo");
  const path = (file: string) => join(cwd, file);
  const read = (file: string) => readFileSync(path(file), "utf8");
  function write(file: string, text: string, mode = 0o644) {
    mkdirSync(dirname(path(file)), { recursive: true });
    writeFileSync(path(file), text, { mode });
  }
  function run(program: string, ...args: string[]) {
    // Never inherit the outer commit's GIT_DIR, GIT_INDEX_FILE or hooks path.
    const result = spawnSync(program, args, {
      cwd, encoding: "utf8",
      env: { HOME: home, TMPDIR: home, PATH: process.env.PATH, GIT_CONFIG_NOSYSTEM: "1" },
    });
    if (result.error) throw result.error;
    return result;
  }
  function git(...args: string[]) {
    const result = run("git", ...args);
    expect(result.status, result.stderr).toBe(0);
    return result.stdout;
  }
  function blocked(...paths: string[]) {
    const head = git("rev-parse", "HEAD");
    const staged = git("write-tree");
    const result = run("git", "commit", "-qm", "attempt", ...(paths.length ? ["--only", "--", ...paths] : []));
    expect(result.status, result.stderr).toBe(1);
    expect(git("rev-parse", "HEAD")).toBe(head);
    expect(git("write-tree")).toBe(staged);
    return result.stderr + result.stdout;
  }

  write(".claude/CLAUDE.md", "# Core\n");
  write(source, "Read .claude/CLAUDE.md\n");
  write(".claude/skills/other/SKILL.md", "Other\n");
  write(".claude/hooks/order.sh", "#!/bin/sh\nexit 0\n", 0o755);
  write("unrelated", "original\n");
  // Only the other gates are stand-ins, all confined to the scratch home.
  write("../.local/bin/gitleaks", "#!/bin/sh\nexit 0\n", 0o755);
  write("tools/scripts/hooks/file-size-ratchet.mjs", "");
  write("tools/tests/hooks/opening-budget.ts", "");
  mkdirSync(dirname(path(generator)), { recursive: true });
  for (const file of [generator, hook]) copyFileSync(join(checkout, file), path(file));
  // A missing guard should fail at the hook, not during fixture setup.
  if (existsSync(join(checkout, guard))) copyFileSync(join(checkout, guard), path(guard));
  git("init", "-q");
  git("config", "user.name", "Mirror test");
  git("config", "user.email", "mirror@example.invalid");
  const made = run("bash", generator);
  expect(made.status, made.stderr).toBe(0);
  git("add", ".");
  git("commit", "-qm", "clean mirror");
  git("config", "core.hooksPath", dirname(hook));
  return { path, read, write, git, blocked, run };
}

describe("staged Codex mirror", () => {
  it("does not invoke the guard for an unrelated commit with a local source edit", () => {
    const { write, read, path, git } = fixture();
    rmSync(path(guard), { force: true });
    write(source, "local revision\n");
    write("unrelated", "new revision\n");
    git("add", "unrelated");
    git("commit", "-qm", "unrelated");
    expect(git("show", "HEAD:unrelated")).toBe("new revision\n");
    expect(read(mirror)).toBe("Read AGENTS.md\n");
  });

  it("blocks a stale source, repairs only the clean worktree mirror and permits an explicit retry", () => {
    const { write, read, git, blocked } = fixture();
    write(source, "See .claude/skills/example/\n");
    write("unrelated", "another writer\n");
    git("add", source, "unrelated");
    expect(blocked()).toContain(mirror);
    expect(read(mirror)).toBe("See .agents/skills/example/\n");
    expect(git("show", ":" + mirror)).toBe("Read AGENTS.md\n");
    git("commit", "-qm", "pair", "--only", "--", source, mirror);
    expect(git("show", "HEAD:" + mirror)).toBe(read(mirror));
    expect(git("diff", "--cached", "--name-only")).toBe("unrelated\n");
  });

  it("repairs one skill while leaving another writer's unfinished source and copy alone", () => {
    const { read, write, git, blocked } = fixture();
    const other = ".claude/skills/other/SKILL.md";
    const otherMirror = ".agents/skills/other/SKILL.md";
    write(source, "ready\n");
    git("add", source);
    write(other, "draft\n");
    expect(blocked(source)).toContain(mirror);
    expect(read(other)).toBe("draft\n");
    expect(read(otherMirror)).toBe("Other\n");
    expect(read(mirror)).toBe("ready\n");
    git("commit", "-qm", "ready pair", "--only", "--", source, mirror);
    expect(git("diff", "--name-only")).toBe(other + "\n");
  });

  it("does not report, copy or disturb ignored editor files during repair", () => {
    const { read, write, path, git, blocked } = fixture();
    const swap = ".claude/skills/example/.SKILL.md.swp";
    write(".git/info/exclude", "*.swp\n");
    write(swap, "unsaved\n");
    write(source, "saved\n");
    git("add", source);
    const output = blocked();
    expect(output).toContain(mirror);
    expect(output).not.toContain(swap);
    expect(read(swap)).toBe("unsaved\n");
    expect(existsSync(path(".agents/skills/example/.SKILL.md.swp"))).toBe(false);
    expect(read(mirror)).toBe("saved\n");
  });

  it("checks the commit's temporary index even when both the ordinary index and worktree match", () => {
    const { write, git, blocked } = fixture();
    write(source, "new\n");
    write(mirror, "new\n");
    git("add", source, mirror);
    expect(blocked(source)).toContain(mirror);
    git("commit", "-qm", "both");
    expect(git("show", "HEAD:" + mirror)).toBe("new\n");
  });

  it("uses the staged generator for the core and leaves an unrelated local mirror edit alone", () => {
    const { read, write, git, blocked } = fixture();
    write(generator, read(generator) + "\necho 'new banner' >> AGENTS.md\n");
    write(mirror, "local edit\n");
    git("add", generator);
    expect(blocked()).toContain("AGENTS.md");
    expect(read("AGENTS.md")).toContain("new banner");
    expect(read(mirror)).toBe("local edit\n");
  });

  it("permits a matching pair with an unrelated unstaged generator edit", () => {
    const { read, write, git } = fixture();
    const original = read(generator);
    const draft = original + "\nexit 42\n";
    write(generator, draft);
    write(source, "ready\n");
    write(mirror, "ready\n");
    git("add", source, mirror);
    git("commit", "-qm", "pair", "--only", "--", source, mirror);
    expect(git("show", "HEAD:" + generator)).toBe(original);
    expect(read(generator)).toBe(draft);
    expect(git("show", "HEAD:" + mirror)).toBe("ready\n");
  });

  it("refuses a divergent staged-only generator without running it", () => {
    const { read, write, path, git, blocked } = fixture();
    const original = read(generator);
    const marker = path("../generator-ran");
    write(generator, `touch '${marker.replaceAll("'", "'\\''")}'\n` + original);
    git("add", generator);
    write(generator, original);
    expect(blocked()).toContain(generator);
    expect(existsSync(marker)).toBe(false);
    expect(read(generator)).toBe(original);
  });

  it("permits matching staged files while preserving a later unstaged source revision", () => {
    const { read, write, git } = fixture();
    write(source, "first\n");
    write(mirror, "first\n");
    git("add", source, mirror);
    write(source, "second\n");
    git("commit", "-qm", "first pair");
    expect(git("show", "HEAD:" + source)).toBe("first\n");
    expect(git("show", "HEAD:" + mirror)).toBe("first\n");
    expect(read(source)).toBe("second\n");
    expect(read(mirror)).toBe("first\n");
  });

  it.each([
    [".claude/CLAUDE.md", "AGENTS.md"],
    [".claude/hooks/order.sh", ".codex/hooks/order.sh"],
    [".claude/skills/example/nested/page.md", ".agents/skills/example/nested/page.md"],
  ])("detects a change to %s alone and prepares its counterpart", (input, output) => {
    const { read, write, git, blocked } = fixture();
    write(input, "See .claude/CLAUDE.md\n");
    git("add", input);
    expect(blocked()).toContain(output);
    expect(read(output)).toContain("See AGENTS.md\n");
  });

  it("updates the core and names both ends of a renamed hook, including a space", () => {
    const { read, write, git, path, blocked } = fixture();
    const oldHook = ".codex/hooks/order.sh";
    const newHook = ".codex/hooks/new order.sh";
    git("mv", ".claude/hooks/order.sh", ".claude/hooks/new order.sh");
    write(".claude/CLAUDE.md", "Run .claude/hooks/new order.sh\n");
    git("add", ".claude/CLAUDE.md");
    const output = blocked();
    for (const file of ["AGENTS.md", oldHook, newHook]) expect(output).toContain(file);
    expect(read("AGENTS.md")).toContain("Run .codex/hooks/new order.sh\n");
    expect(existsSync(path(oldHook))).toBe(false);
    expect(read(newHook)).toBe("#!/bin/sh\nexit 0\n");
    expect(lstatSync(path(newHook)).mode & 0o100).toBe(0o100);
    git("add", "AGENTS.md", oldHook, newHook);
    git("commit", "-qm", "rename pair");
  });

  it("catches a source moved out of the watched paths even with rename detection", () => {
    const { git, path, blocked } = fixture();
    git("mv", source, "archived.md");
    expect(blocked()).toContain(mirror);
    expect(existsSync(path(mirror))).toBe(false);
  });

  it("passes the official check after moving a complete skill and committing its repair", () => {
    const { git, path, read, write, blocked, run } = fixture();
    const moved = ".agents/skills/renamed/SKILL.md";
    for (const dir of [dirname(source), dirname(mirror)]) {
      write(join(dir, "nested/page.md"), "page\n");
      git("add", dir);
    }
    git("commit", "-qm", "add nested page");
    git("mv", dirname(source), ".claude/skills/renamed");
    const output = blocked();
    expect(output).toContain(mirror);
    expect(output).toContain(moved);
    expect(read(moved)).toBe("Read AGENTS.md\n");
    expect(read(join(dirname(moved), "nested/page.md"))).toBe("page\n");
    git("add", "-A", "--", ".agents/skills");
    git("commit", "-qm", "rename skill and copy");
    const check = run("bash", generator, "--check");
    expect(check.status, check.stderr).toBe(0);
    expect(existsSync(path(dirname(mirror)))).toBe(false);
  });

  it("leaves ignored drafts and symlinks in a removed skill's mirror", () => {
    const { git, path, read, write, blocked } = fixture();
    const draft = ".agents/skills/example/draft.swp";
    const link = ".agents/skills/example/local";
    write(".git/info/exclude", "*.swp\n");
    write(draft, "unsaved\n");
    write("../outside/note", "untouched\n");
    symlinkSync(path("../outside"), path(link));
    git("rm", "-qr", dirname(source));
    expect(blocked()).toContain(mirror);
    expect(existsSync(path(mirror))).toBe(false);
    expect(read(draft)).toBe("unsaved\n");
    expect(lstatSync(path(link)).isSymbolicLink()).toBe(true);
    expect(read("../outside/note")).toBe("untouched\n");
  });

  it("refuses a staged mirror edit without erasing it or a later worktree edit", () => {
    const { write, read, git, blocked } = fixture();
    write(mirror, "staged edit\n");
    git("add", mirror);
    expect(blocked()).toContain(mirror);
    expect(read(mirror)).toBe("staged edit\n");
    write(mirror, "later edit\n");
    expect(blocked()).toContain(mirror);
    expect(read(mirror)).toBe("later edit\n");
  });

  it.each([source, mirror])("leaves a partially staged pair untouched when %s has a local edit", (file) => {
    const { read, write, git, blocked } = fixture();
    write(source, "staged revision\n");
    git("add", source);
    write(file, "later edit\n");
    const before = [read(source), read(mirror)];
    expect(blocked()).toContain(mirror);
    expect([read(source), read(mirror)]).toEqual(before);
  });

  it("preserves an untracked file at a newly generated destination", () => {
    const { read, write, git, blocked } = fixture();
    const extra = ".agents/skills/example/nested/page.md";
    write(".claude/skills/example/nested/page.md", "new page\n");
    write(extra, "local page\n");
    git("add", ".claude/skills/example/nested/page.md");
    expect(blocked()).toContain(extra);
    expect(read(extra)).toBe("local page\n");
  });

  it.each(["leaf", "directory"])("never follows a %s symlink even when its target matches HEAD", (kind) => {
    const { read, write, git, path, blocked } = fixture();
    const link = kind === "leaf" ? mirror : dirname(mirror);
    const target = kind === "leaf" ? "../outside/SKILL.md" : "../outside";
    const original = read(mirror);
    write("../outside/SKILL.md", original);
    rmSync(path(link), { recursive: true });
    symlinkSync(path(target), path(link));
    write(source, "new source\n");
    git("add", source);
    expect(blocked()).toContain(mirror);
    expect(lstatSync(path(link)).isSymbolicLink()).toBe(true);
    expect(read("../outside/SKILL.md")).toBe(original);
  });
});
