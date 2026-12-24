import { chmodSync, copyFileSync, existsSync, mkdirSync, renameSync, rmSync } from "node:fs";
import { expect, test } from "vitest";
import { files, initArgs, oldTool, read } from "./fixtures";
import { claim, pages, prepared, skills, three } from "./install-fixtures";
import { back, before, fails, guard, installs, kill, phase, program, refused, restored } from "./install-checks";

if (process.getuid!() === 0) throw Error("I29 and I30 require a non-root test process");

test.each(["pages", "live", "skills", "claimed", "staged-2"])("I29 before first switch %s", state => {
  const t = prepared(state === "pages" ? "PAGES" : "THREE");
  const dir = ({ pages: t.live + "/pages", live: t.live, skills: skills(t) })[state];
  const file = ({ pages: "pages/a.md", live: "SKILL.md", "staged-2": "more.md" })[state] ?? claim(t);
  const original = dir ? before(t)[dir].bits : 0;
  try {
    if (dir) chmodSync(dir, 0o555);
    const start = before(t);
    fails(t, "E_NOT_INSTALLED", [file, dir ? "EACCES" : "EIO"], "old", "--ledger-id",
      dir ? {} : { fault: state + "=fail" });
    restored(t, start);
  } finally { if (dir) chmodSync(dir, original); }
});

test.each(["before-2", "before-3", "after-3", "folder", "pages"])("I30 roll back and retry %s", state => {
  const t = prepared(state === "pages" ? "four" : "THREE");
  const folder = t.live + "/more.md", dir = t.live + "/pages";
  if (state === "folder") mkdirSync(folder);
  const mode = state === "pages" ? before(t)[dir].bits : 0;
  try {
    if (state === "pages") chmodSync(dir, 0o555);
    const start = before(t);
    const names = state === "pages" ? ["pages/a.md", "EACCES"] : state === "folder" ? ["more.md"]
      : [state === "before-2" ? "more.md" : "tool.sh", "EIO"];
    fails(t, "E_NOT_INSTALLED", names, "old", "--ledger-id",
      state === "pages" || state === "folder" ? {} : { fault: state + "=fail" });
    restored(t, start, state === "after-3" ? three : ["SKILL.md"]);
    expect(t.info.closed).toBeNull();
    if (state === "folder") {
      expect(files(folder)).toEqual([]);
      rmSync(folder, { recursive: true });
    } else expect(existsSync(folder)).toBe(false);
  } finally { if (state === "pages") chmodSync(dir, mode); }
  installs(t, state === "pages" ? ["SKILL.md", ...pages] : three);
});

test.each(["new", "existing", "kill"])("I31 only remove folders made by this install %s", state => {
  const t = prepared("extra"), dir = t.live + "/extra";
  if (state === "existing") mkdirSync(dir);
  const start = before(t);
  if (state === "kill") {
    kill(t, "after-2");
    expect(phase(t, "switching").folders).toEqual(["extra"]);
    back(t);
  } else fails(t, "E_NOT_INSTALLED", ["tool.sh", "EIO"], "old", "--ledger-id", { fault: "before-3=fail" });
  restored(t, start, ["SKILL.md"]);
  if (state === "existing") expect(files(dir)).toEqual([]);
  else expect(existsSync(dir)).toBe(false);
  // I31 refers to I30's retry for the two failures.
  if (state !== "kill") installs(t, ["SKILL.md", "extra/more.md", "tool.sh"]);
});

test("I32 failed rollback holds the claim until explicit recovery", () => {
  const t = prepared("THREE"), start = before(t);
  const line = fails(t, "E_LIVE_MIXED", ["tool.sh", "EIO", "SKILL.md: copy", t.oldPath],
    "mixed", "--restore", { fault: "before-3=fail,back-1=fail" });
  expect(line).not.toContain("more.md:");
  expect(read(t.live + "/SKILL.md")).toBe(read(t.copyPath + "/SKILL.md"));
  expect(existsSync(t.live + "/more.md")).toBe(false);
  expect(read(t.live + "/tool.sh")).toBe(oldTool);
  const rec = phase(t, "switching");
  expect(t.info.closed).toBeNull();
  const names = guard(t, "switching", rec.process.pid);
  refused(t, "E_INSTALLING", names);
  refused(t, "E_INSTALLING", names, { args: [...initArgs, "--loop", t.t + "/loops/second"] });
  back(t);
  restored(t, start, ["SKILL.md"]);
  installs(t, three);
});

test.each(["note.txt", "tool.sh"])("I33 preserve the late writer's %s", name => {
  const t = prepared("THREE"), start = before(t), path = t.live + "/" + name;
  fails(t, "E_LIVE_MIXED", [name + ": other"], "mixed", "--restore",
    { fault: "after-3=" + program(t, "printf mine > " + path) });
  expect(read(path)).toBe("mine");
  expect(read(t.live + "/SKILL.md")).toBe(read(t.oldPath + "/SKILL.md"));
  expect(existsSync(t.live + "/more.md")).toBe(false);
  expect(t.info.closed).toBeNull();
  if (name === "note.txt") {
    expect(read(t.live + "/tool.sh")).toBe(oldTool);
    renameSync(path, t.t + "/run/aside");
  } else {
    copyFileSync(t.oldPath + "/tool.sh", path);
    chmodSync(path, 0o755);
  }
  back(t);
  restored(t, start, three);
});

test.each(["TERM", "INT", "HUP"])("I34 finish after SIG%s during switching", signal => {
  const t = prepared("THREE");
  const fault = "after-2=" + program(t, `kill -${signal} "$PPID"\nprintf sent > ${t.t}/run/signal`);
  installs(t, three, { fault });
  expect(existsSync(t.t + "/run/signal"), "fault program sent the signal").toBe(true);
  expect(read(t.t + "/run/signal")).toBe("sent");
});
