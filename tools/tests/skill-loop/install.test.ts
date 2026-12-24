import { execFileSync } from "node:child_process";
import { appendFileSync, chmodSync, existsSync, linkSync, statSync } from "node:fs";
import { expect, test } from "vitest";
import { Fixture, write } from "./fixtures";
import { approve, ID, NOW, prepared, repo } from "./install-fixtures";
import { back, before, installs, kill, refused, restored, under } from "./install-checks";

function runFile(path: string) {
  return execFileSync(path, [], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
}
test("I1 only the two measured paths change, no mirror, no commit, exact closure", () => {
  const { t, git, root } = repo();
  const gitFacts = () => [git("rev-parse", "HEAD"), git("rev-list", "--count", "--all"), git("ls-files", "-s")];
  const initial = gitFacts(), info = t.info, offer = t.verdict.offer;
  expect(initial[1]).toBe("1");
  const protectedPaths = () => {
    const tree = before(t), loop = under(tree, t.loop);
    delete loop[t.loop].time;
    delete loop[t.path("loop.json")];
    return { loop, mirror: under(tree, root + "/.agents"), transcripts: under(tree, t.t + "/projects"),
      ledger: tree[t.t + "/ledger.json"], skill: tree[t.live + "/SKILL.md"] };
  };
  const expected = protectedPaths();
  installs(t, ["more.md", "tool.sh"]);
  expect(runFile(t.live + "/tool.sh")).toBe("new\n");
  expect(t.info).toEqual({ ...info, closed: { at: NOW, why: "installed", ledgerId: ID, offer } });
  expect(protectedPaths()).toEqual(expected);
  expect(gitFacts()).toEqual(initial);
  expect(git("status", "--porcelain").split("\n")).toEqual(["M .claude/skills/demo/tool.sh", "?? .claude/skills/demo/more.md"]);
  expect(existsSync(root + "/mirror-ran")).toBe(false);
  refused(t, "E_CLOSED");
});

test.each(["install", "recover"])("I24 preserve, set and clear executable bits on %s", state => {
  const t = new Fixture();
  chmodSync(t.live + "/SKILL.md", 0o640);
  chmodSync(t.live + "/tool.sh", 0o744);
  write(t.live + "/run.sh", "#!/bin/sh\necho run\n");
  chmodSync(t.live + "/run.sh", 0o755);
  t.base(7, { copy(f) {
    appendFileSync(f.copyPath + "/SKILL.md", "Extra line.\n");
    chmodSync(f.copyPath + "/run.sh", 0o644);
    write(f.copyPath + "/pages/deep/x.md", "New page.\n");
    write(f.copyPath + "/new.sh", "#!/bin/sh\necho new\n");
    chmodSync(f.copyPath + "/new.sh", 0o755);
  } });
  approve(t);
  const modes = (...names: string[]) => names.map(name => statSync(t.live + "/" + name).mode & 0o7777);
  const paths = ["SKILL.md", "new.sh", "pages/deep/x.md", "run.sh", "tool.sh"];
  if (state === "install") {
    installs(t, paths);
    expect(modes(...paths)).toEqual([0o640, 0o755, 0o644, 0o644, 0o744]);
  } else {
    const start = before(t);
    kill(t, "after-5");
    back(t);
    restored(t, start, paths);
    expect(modes("SKILL.md", "tool.sh", "run.sh")).toEqual([0o640, 0o744, 0o755]);
    expect(existsSync(t.live + "/pages")).toBe(false);
  }
});
test("I25 hard link continues to print old", () => {
  const t = prepared(), alias = t.t + "/elsewhere.sh";
  linkSync(t.live + "/tool.sh", alias);
  installs(t);
  expect(runFile(alias)).toBe("old\n");
});
