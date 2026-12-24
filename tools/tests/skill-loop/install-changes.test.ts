import { cpSync, existsSync, readlinkSync, renameSync, rmSync } from "node:fs";
import { expect, test } from "vitest";
import { demo, files, oldTool, read, write } from "./fixtures";
import { claim, prepared, runDir } from "./install-fixtures";
import { back, before, during, fails, phase, program, quote, restored, under } from "./install-checks";

test.each(["append", "add", "remove", "link"])("I26 changed live folder during staging %s", state => {
  const t = prepared("THREE"), tool = t.live + "/tool.sh", outside = t.t + "/outside.sh";
  if (state === "link") cpSync(tool, outside);
  const start = before(t);
  const body = {
    append: "echo extra >> " + tool, add: "echo extra > " + t.live + "/note.txt",
    remove: "rm " + tool, link: `rm ${tool}\nln -s ${outside} ${tool}`
  }[state]!;
  fails(t, state === "link" ? "E_SYMLINK" : "E_LIVE_CHANGED", [state === "add" ? "note.txt" : "tool.sh"],
    "mixed", "--ledger-id", { fault: "staged-1=" + program(t, body) });
  if (state === "link") expect(readlinkSync(tool)).toBe(outside);
  if (state === "append") expect(read(tool)).toBe(oldTool + "extra\n");
  if (state === "add") expect(read(t.live + "/note.txt")).toBe("extra\n");
  if (state === "remove") expect(existsSync(tool)).toBe(false);
  const path = state === "add" ? t.live + "/note.txt" : tool;
  const changed = during(t);
  if (state === "remove") delete start[path];
  else start[path] = changed[path];
  start[t.live].size = changed[t.live].size;
  restored(t, start);
});
test.each(["old", "copy"])("I27 staging compares the bytes read from %s", side => {
  const t = prepared("THREE"), start = before(t);
  const path = (side === "copy" ? t.copyPath : t.oldPath) + "/tool.sh", body = read(path);
  fails(t, "E_SIDE_CHANGED", [side === "copy" ? t.copy : t.old, "tool.sh"], "old", "--ledger-id",
    { fault: "staged-1=" + program(t, "echo extra >> " + path) });
  expect(read(path)).toBe(body + "extra\n");
  start[path] = during(t)[path];
  restored(t, start);
});

test.each(["staged-1", "after-1"])("I28 directory replaced by link at %s", point => {
  const t = prepared("PAGES"), outside = t.t + "/outside", moved = t.t + "/moved", pages = t.live + "/pages";
  cpSync(pages, outside, { recursive: true });
  const start = before(t);
  const fault = point + "=" + program(t, `mv ${pages} ${moved}\nln -s ${outside} ${pages}`);
  if (point === "staged-1") fails(t, "E_SYMLINK", ["pages"], "mixed", "--ledger-id", { fault });
  else fails(t, "E_LIVE_MIXED", ["pages: other"], "mixed", "--restore", { fault });
  const end = before(t);
  expect(under(end, outside)).toEqual(under(start, outside));
  expect(end[t.path("loop.json")]).toEqual(start[t.path("loop.json")]);
  expect(readlinkSync(pages)).toBe(outside);
  expect(read(t.live + "/tool.sh")).toBe(oldTool);
  expect(files(moved)).toEqual(["a.md", "b.md"]);
  expect(read(moved + "/b.md")).toBe("Old b.\n");
  if (point === "staged-1") {
    for (const [path, row] of Object.entries(under(start, pages))) expect(end[path.replace(pages, moved)]).toEqual(row);
  } else {
    expect(read(moved + "/a.md")).toBe("New a.\n");
    rmSync(pages);
    renameSync(moved, pages);
    back(t);
    restored(t, start, ["pages/a.md"]);
  }
});

for (const point of ["staged-1", "after-3"]) {
  test.each(["loop.json", "key.json", "verdict.json"])("I43 compare exact bytes of %s at " + point, file => {
    const t = prepared("THREE"), start = before(t), path = file === "verdict.json" ? t.report(file) : t.path(file);
    const body = file === "loop.json" ? read(path).replace(/("cap"\s*:\s*)null/, (_, prefix) => prefix + "5") : read(path) + "\n";
    const script = file === "loop.json" ? `printf %s ${quote(body)} > ${path}` : "echo >> " + path;
    fails(t, "E_NOT_INSTALLED", [file], "old", "--ledger-id", { fault: point + "=" + program(t, script) });
    if (file === "loop.json") expect(t.info.cap).toBe(5);
    expect(read(path)).toBe(body);
    start[path] = during(t)[path];
    restored(t, start, point === "after-3" ? ["SKILL.md", "tool.sh"] : []);
  });
}

test.each(["tool.sh", "more.md", "SKILL.md"])("I44 change %s just before a switch", name => {
  const t = prepared("THREE"), path = t.live + "/" + name;
  const add = name === "more.md", original = add ? "" : read(path);
  const fault = (add ? "before-2=" : "before-1=") + program(t, (add ? "printf mine > " : "echo mine >> ") + path);
  if (name === "SKILL.md") fails(t, "E_LIVE_CHANGED", [name], "mixed", "--ledger-id", { fault });
  else {
    fails(t, "E_LIVE_MIXED", [name + ": other"], "mixed", "--restore", { fault });
    expect(read(t.live + "/SKILL.md")).toBe(demo);
  }
  expect(read(path)).toBe(original + (add ? "mine" : "mine\n"));
});
test.each(["append", "mode", "remove"])("I45 staged copy %s", state => {
  const t = prepared("THREE"), path = claim(t) + "/new-3", tool = t.live + "/tool.sh";
  const action = state === "append" ? "echo extra >> " : state === "mode" ? "chmod a-x " : "rm ";
  const fault = "before-1=" + program(t, action + path), start = before(t);
  fails(t, "E_NOT_INSTALLED", ["tool.sh"], "old", "--ledger-id", { fault });
  const staged = during(t)[path];
  if (state === "remove") expect(staged).toBeUndefined();
  else if (state === "mode") expect(staged.bits & 0o111).toBe(0);
  else expect(staged.sha256).not.toBe(start[t.copyPath + "/tool.sh"].sha256);
  const end = before(t);
  expect(end[tool].ino).toBe(start[tool].ino);
  expect(end[tool].time).toBe(start[tool].time);
  restored(t, start, ["SKILL.md"]);
});
test.each(["backup", "both"])("I46 damaged rollback source %s", state => {
  const t = prepared("THREE"), old = t.oldPath + "/SKILL.md", backup = claim(t) + "/old-1";
  const proof = runDir(t) + "/damaged";
  const body = "echo extra >> " + backup + (state === "both" ? "\necho extra >> " + old : "");
  const fault = "before-1=" + program(t, body + "\ncat " + backup + " > " + proof) + ",after-3=fail";
  const start = before(t);
  if (state === "backup") fails(t, "E_NOT_INSTALLED", ["tool.sh", "EIO"], "old", "--ledger-id", { fault });
  else {
    fails(t, "E_LIVE_MIXED", ["SKILL.md: copy", "tool.sh", "EIO"], "mixed", "--restore", { fault });
    expect(read(t.live + "/SKILL.md")).toBe(read(t.copyPath + "/SKILL.md"));
    expect(existsSync(t.live + "/more.md")).toBe(false);
    expect(read(t.live + "/tool.sh")).toBe(oldTool);
    expect(read(old)).toBe(demo + "extra\n");
    write(old, demo);
    start[old] = before(t)[old];
    back(t);
  }
  expect(read(proof)).toBe(demo + "extra\n");
  restored(t, start, ["SKILL.md", "tool.sh"]);
  expect(read(t.live + "/SKILL.md")).toBe(demo);
});
test("I47 look again just before undoing the first switch", () => {
  const t = prepared("THREE"), page = t.live + "/SKILL.md";
  const fault = "after-3=fail,back-1=" + program(t, "printf mine > " + page);
  fails(t, "E_LIVE_MIXED", ["tool.sh", "EIO", "SKILL.md: other"], "mixed", "--restore", { fault });
  expect(read(page)).toBe("mine");
  expect(existsSync(t.live + "/more.md")).toBe(false);
  expect(read(t.live + "/tool.sh")).toBe(oldTool);
  phase(t, "switching");
});
