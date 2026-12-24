import { execFileSync } from "node:child_process";
import {
  appendFileSync, chmodSync, closeSync, cpSync, mkdirSync, openSync, renameSync, rmSync, symlinkSync
} from "node:fs";
import { expect, test } from "vitest";
import { demo, read, save, write } from "./fixtures";
import { claim, prepared, skills } from "./install-fixtures";
import { args, guard, held, installs, kill, refused, restore } from "./install-checks";

if (process.getuid!() === 0) throw Error("I21 requires a non-root test process");

test.each([
  ["content", "changed SKILL.md"], ["new", "added new.txt"],
  ["missing", "removed tool.sh"], ["mode", "changed tool.sh"]
])("I4 live %s", (kind, detail) => {
  const t = prepared();
  if (kind === "content") appendFileSync(t.live + "/SKILL.md", "Changed.\n");
  if (kind === "new") write(t.live + "/new.txt", "Added.\n");
  if (kind === "missing") rmSync(t.live + "/tool.sh");
  if (kind === "mode") chmodSync(t.live + "/tool.sh", 0o644);
  refused(t, "E_LIVE_CHANGED", [detail]);
});
test("I4 new cache left alone", () => {
  const t = prepared(), file = t.live + "/__pycache__/z.pyc";
  write(file, "z");
  installs(t);
  expect(read(file)).toBe("z");
});

test.each(["tool.sh", "pages", "live", "skills", "gone.md", "x.pyc"])("I20 link at %s", name => {
  const t = prepared(name === "pages" ? "PAGES" : "BASE");
  const path = name === "skills" ? skills(t) : name === "live" ? t.live : t.live + "/" + name;
  const target = t.t + "/" + ({ "tool.sh": "outside.sh", pages: "outside", live: "moved", skills: "real" }[name] ?? "missing");
  if (name !== "gone.md" && name !== "x.pyc") renameSync(path, target);
  symlinkSync(name === "x.pyc" ? t.live + "/SKILL.md" : target, path);
  refused(t, "E_SYMLINK", [name === "skills" || name === "live" ? path : name]);
});
test.each(["folder", "fifo", "page", "deep fifo", "removed", "unreadable"])("I21 live kind %s", async kind => {
  const t = prepared(), tool = t.live + "/tool.sh", page = t.live + "/SKILL.md";
  if (kind === "unreadable") {
    const fd = openSync(page, "r");
    held.set(page, fd);
    try {
      chmodSync(page, 0);
      refused(t, "E_NOT_INSTALLED", ["SKILL.md", "EACCES"]);
    } finally { held.delete(page); closeSync(fd); chmodSync(page, 0o644); }
    return;
  }
  let details = ["changed tool.sh"];
  if (kind === "folder" || kind === "fifo") rmSync(tool);
  if (kind === "folder") mkdirSync(tool);
  if (kind === "fifo") execFileSync("mkfifo", [tool], { stdio: "ignore" });
  if (kind === "deep fifo") {
    mkdirSync(t.live + "/deep");
    execFileSync("mkfifo", [t.live + "/deep/note"], { stdio: "ignore" });
    details = ["added deep/note"];
  }
  if (kind === "page") {
    write(t.live + "/deep/er/w.md", "added\n");
    details = ["added deep/er/w.md"];
  }
  if (kind === "removed") {
    rmSync(t.live, { recursive: true });
    details = ["removed SKILL.md", "removed tool.sh"];
  }
  await refused(t, "E_LIVE_CHANGED", details, {}, true);
}, 60000);
test("I21 nested caches are ignored and preserved", () => {
  const t = prepared(), a = t.live + "/deep/er/y.pyc", b = t.live + "/deep/er/__pycache__/z.txt";
  write(a, "y"); write(b, "z");
  installs(t);
  expect([read(a), read(b)]).toEqual(["y", "z"]);
}, 60000);

test("I23 claim, destination, evidence, link, change and consent in order", () => {
  const t = prepared(), pid = kill(t, "claimed"), wrong = { args: args(t, "nothing-2027") };
  const loop = t.path("loop.json"), verdict = t.report("verdict.json"), twin = skills(t) + "/demo-twin";
  const info = t.info, v = t.verdict, link = t.live + "/link.md", page = t.live + "/SKILL.md";
  save(loop, { ...info, live: twin });
  save(verdict, { ...v, gain: "probable" });
  symlinkSync(page, link); appendFileSync(page, "changed\n");
  refused(t, "E_INSTALLING", guard(t, "staging", pid), wrong);
  rmSync(claim(t), { recursive: true });
  refused(t, "E_LIVE_ELSEWHERE", [twin, t.live], wrong);
  save(loop, info);
  refused(t, "E_VERDICT_DIFFERS", ["gain"], wrong);
  save(verdict, v);
  refused(t, "E_SYMLINK", ["link.md"], wrong);
  rmSync(link);
  refused(t, "E_LIVE_CHANGED", ["changed SKILL.md"], wrong);
  write(page, demo);
  refused(t, "E_LEDGER", ["nothing-2027"], wrong);
  installs(t);
});

test.each(["twin", "other", "escape", "restore twin", "restore other", "closed"])("I42 destination %s", state => {
  const t = prepared(), twin = skills(t) + "/demo-twin", other = t.t + "/other", away = t.t + "/away/demo";
  for (const dest of [twin, other + "/demo", away]) cpSync(t.live, dest, { recursive: true });
  const argv = state.startsWith("restore") ? restore(t) : args(t);
  if (state.endsWith("twin")) {
    save(t.path("loop.json"), { ...t.info, live: twin });
    refused(t, "E_LIVE_ELSEWHERE", [twin, t.live], { args: argv });
  } else if (state === "escape") {
    save(t.path("loop.json"), { ...t.info, skill: "../away/demo", live: away });
    refused(t, "E_LIVE_ELSEWHERE", [away, skills(t)]);
  } else {
    argv.push("--skills", other);
    if (state === "closed") {
      installs(t);
      refused(t, "E_CLOSED", [], { args: argv });
    } else refused(t, "E_LIVE_ELSEWHERE", [t.live, other + "/demo"], { args: argv });
  }
});
