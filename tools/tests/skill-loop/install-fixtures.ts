import { chmodSync, cpSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { dirname } from "node:path";
import { afterAll, expect } from "vitest";
import { Fixture, json, read, save, write } from "./fixtures";

export const ID = "skill-loop-install-demo-2027-01-01", SECOND = "second-yes-2027";
export const NOW = "2027-01-01T14:00:00.000Z";
export const YES = (offer: string) => ({
  date: "2027-01-01", what: "The corrected copy of the skill demo replaces the live one.",
  verbatim: "Evet, kurulsun.", installs: "demo " + offer
});
export const ledger = (t: Fixture) => t.t + "/ledger.json";
export function put(t: Fixture, value: unknown, id = ID) {
  save(ledger(t), { ...json(ledger(t)), [id]: value });
}
export function approve(t: Fixture, id = ID) {
  const x = t.verdict.offer;
  expect(x).toMatch(/^[a-f0-9]{16}$/);
  put(t, YES(x), id);
  return x as string;
}
export function reasons(t: Fixture) {
  t.judge(2, { edit(p, n) { if (n === 1) p.reasons = "Other words."; } });
}
export const skills = (t: Fixture) => dirname(t.live);
export const claim = (t: Fixture) => skills(t) + "/.skill-loop-install-demo";
export const three = ["SKILL.md", "more.md", "tool.sh"];
export const pages = ["pages/a.md", "pages/b.md", "tool.sh"];
export const runDir = (t: Fixture) => t.t + "/run";
export function ready(t: Fixture) {
  mkdirSync(runDir(t), { recursive: true });
  return t;
}

type Shape = "BASE" | "THREE" | "PAGES" | "extra" | "four";
const cache = new Map<Shape, { t: Fixture, backup: string }>();
afterAll(() => {
  for (const { backup } of cache.values()) rmSync(backup, { recursive: true, force: true });
});

// One sealed fixture per shape per file. Never invoke a command against the backup.
export function prepared(shape: Shape = "BASE") {
  let item = cache.get(shape);
  if (!item) {
    const t = ready(new Fixture({ shared: true }));
    chmodSync(t.live + "/SKILL.md", 0o644);
    if (shape === "PAGES" || shape === "four") {
      write(t.live + "/pages/a.md", "Old a.\n");
      write(t.live + "/pages/b.md", "Old b.\n");
    }
    t.base(7, { copy(f) {
      const c = f.copyPath;
      if (shape === "THREE" || shape === "extra" || shape === "four")
        write(c + "/SKILL.md", read(c + "/SKILL.md") + "See more.md.\n");
      if (shape === "THREE" || shape === "extra")
        write(c + (shape === "extra" ? "/extra/more.md" : "/more.md"), "More.\n");
      if (shape === "PAGES" || shape === "four") {
        write(c + "/pages/a.md", "New a.\n");
        write(c + "/pages/b.md", "New b.\n");
      }
    } });
    approve(t);
    const backup = mkdtempSync("/tmp/install-base-");
    cpSync(t.t, backup, { recursive: true });
    cache.set(shape, item = { t, backup });
  } else {
    rmSync(item.t.t, { recursive: true, force: true });
    cpSync(item.backup, item.t.t, { recursive: true });
  }
  return clone(item.t);
}
function clone(t: Fixture): Fixture {
  return Object.assign(Object.create(Fixture.prototype), t, { env: { ...t.env }, replies: { ...t.replies } });
}
export function twins() {
  const first = prepared(), second = clone(first);
  // CONTRACT? V55/I13: prompts require distinct absolute paths. Keep results and replies identical, prefix second ids.
  Object.assign(second, { time: "08:00", round: 0, prefix: "b", first: "", second: "", paired: "", replies: {} });
  second.base(7, {}, first.t + "/loops/second");
  expect(approve(second, SECOND)).not.toBe(first.verdict.offer);
  return { first, second };
}
export function repo() {
  const t = ready(new Fixture({ repo: true })), root = t.t + "/repo";
  write(root + "/.agents/skills/demo/SKILL.md", "mirror");
  const script = root + "/tools/scripts/governance/sync-codex-mirror.sh";
  write(script, "#!/bin/sh\ntouch " + root + "/mirror-ran\n");
  chmodSync(script, 0o755);
  const git = (...args: string[]) => t.git("-C", root, ...args);
  git("init", "-q");
  git("add", "-f", ".");
  git("-c", "user.name=Test", "-c", "user.email=test@example.test", "commit", "-qm", "fixture");
  t.base(7, { copy: f => write(f.copyPath + "/more.md", "More.\n") });
  approve(t);
  return { t, git, root };
}
