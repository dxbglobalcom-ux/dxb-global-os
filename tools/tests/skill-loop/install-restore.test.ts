import { appendFileSync, existsSync, mkdirSync, renameSync } from "node:fs";
import { expect, test } from "vitest";
import { demo, files, json, oldTool, read, save, write, type Fixture } from "./fixtures";
import { claim, ID, NOW, prepared, runDir, skills, three } from "./install-fixtures";
import {
  back, before, call, fails, guard, installs, kill, liveFiles, noClaim, ok, output,
  phase, records, refused, restore, restored, under
} from "./install-checks";

function partial(t: Fixture, count: number) {
  const key = t.key, expected = { ...key.sides[t.old].files };
  for (const name of three.slice(0, count)) expected[name] = key.sides[t.copy].files[name];
  liveFiles(t, expected);
}
test.each(["before-1", "after-1", "after-2", "after-3"])("I35 killed at %s", point => {
  const t = prepared("THREE"), start = before(t), pid = kill(t, point);
  const count = ["before-1", "after-1", "after-2", "after-3"].indexOf(point);
  partial(t, count);
  expect(records(t)).toEqual(["claim-1.json", "claim-2.json"]);
  expect(phase(t, "switching").process.pid).toBe(pid);
  expect(t.info.closed).toBeNull();
  refused(t, "E_INSTALLING", guard(t, "switching", pid));
  back(t);
  restored(t, start, three.slice(0, count));
  installs(t, three);
});

const later = "2027-01-01T15:00:00.000Z";
function closed(t: Fixture, at: string) {
  expect(t.info.closed).toEqual({ at, why: "installed", ledgerId: ID, offer: t.verdict.offer });
}
function forward(t: Fixture, alreadyClosed: boolean, changed = false) {
  const loop = read(t.path("loop.json"));
  if (changed) appendFileSync(t.live + "/SKILL.md", "later\n");
  const live = under(before(t), t.live);
  expect(ok(call(t, { args: restore(t), now: later }))).toBe(
    output(t, three, changed ? ["SINCE changed SKILL.md"] : []));
  expect(under(before(t), t.live)).toEqual(live);
  noClaim(t);
  expect(files(t.loop)).not.toContain("loop.json.installing");
  closed(t, alreadyClosed ? NOW : later);
  if (alreadyClosed) expect(read(t.path("loop.json"))).toBe(loop);
  refused(t, "E_CLOSED");
}
test.each(["closing", "clearing", "rollback"])("I37 failure at the end %s", point => {
  const t = prepared("THREE"), start = before(t);
  if (point === "rollback") {
    fails(t, "E_NOT_INSTALLED", ["tool.sh", "EIO", claim(t)], "old", "--restore",
      { fault: "before-3=fail,clearing=fail" });
    partial(t, 0);
    back(t);
    restored(t, start, ["SKILL.md"]);
  } else {
    fails(t, "E_NOT_CLOSED", ["EIO", point === "closing" ? "loop.json" : claim(t)],
      "copy", "--restore", { fault: point + "=fail" });
    liveFiles(t);
    phase(t, "committed");
    if (point === "closing") expect(t.info.closed).toBeNull();
    else closed(t, NOW);
    forward(t, point === "clearing");
  }
});

const ticks = (path: string) => read(path).split(") ").at(-1)!.split(" ")[19];
const boot = () => read("/proc/sys/kernel/random/boot_id").trim();
for (const changed of [false, true]) {
  test.each(["claimed", "staged-2"])("I48 staging at %s, later edit " + changed, point => {
    const t = prepared("THREE"), start = before(t), pid = kill(t, point);
    expect(under(before(t), t.live)).toEqual(under(start, t.live));
    expect(records(t)).toEqual(["claim-1.json"]);
    expect(phase(t, "staging")).toEqual({
      phase: "staging", at: NOW, loop: t.loop, offer: t.verdict.offer, ledgerId: ID,
      process: { pid, started: ticks(runDir(t) + "/child.stat"), boot: boot() },
      files: [{ path: "SKILL.md", mode: "0644" }, { path: "more.md", mode: null }, { path: "tool.sh", mode: "0755" }],
      folders: []
    });
    expect(t.info.closed).toBeNull();
    if (point === "staged-2") {
      const dir = claim(t), staged = before(t);
      for (const [file, source, bits] of [
        ["old-1", t.oldPath + "/SKILL.md", 0o644], ["new-1", t.copyPath + "/SKILL.md", 0o644],
        ["new-2", t.copyPath + "/more.md", 0o644]
      ] as const) {
        expect(staged[dir + "/" + file]).toMatchObject({ sha256: start[source].sha256, bits });
      }
      expect(files(dir)).not.toContain("old-2");
    }
    const path = t.live + "/tool.sh";
    if (changed) {
      appendFileSync(path, "later\n");
      start[path] = before(t)[path];
    }
    back(t);
    restored(t, start);
    expect(read(path)).toBe(changed ? oldTool + "later\n" : oldTool);
  });
}

test("I49 restore twice around two unrelated writes then remove both", () => {
  const t = prepared("THREE"), start = before(t);
  kill(t, "after-2");
  const more = t.live + "/more.md", note = t.live + "/note.txt";
  write(more, "mine"); write(note, "note");
  for (let i = 0; i < 2; i++) {
    const line = fails(t, "E_LIVE_MIXED", ["more.md: other", "note.txt: other", t.oldPath],
      "mixed", "--restore", { args: restore(t) });
    expect(line).not.toContain("SKILL.md:");
    expect(read(t.live + "/SKILL.md")).toBe(demo);
    expect([read(more), read(note)]).toEqual(["mine", "note"]);
  }
  renameSync(more, runDir(t) + "/more");
  renameSync(note, runDir(t) + "/note");
  back(t);
  restored(t, start, ["SKILL.md"]);
});
for (const changed of [false, true]) {
  test.each(["closing", "clearing"])("I50 complete forward from %s, later edit " + changed, point => {
    const t = prepared("THREE");
    kill(t, point);
    phase(t, "committed");
    liveFiles(t);
    if (point === "closing") expect(existsSync(t.path("loop.json.installing"))).toBe(true);
    else closed(t, NOW);
    forward(t, point === "clearing", changed);
  });
}
test.each(["back-2=kill", "back-1=fail", "clearing=fail", "claimed=kill", "closing=kill", "closing=fail"])(
  "I51 recover again after restore fault %s", fault => {
    const t = prepared("THREE"), start = before(t), committed = fault.startsWith("closing");
    kill(t, committed ? "closing" : "after-3");
    const o = { args: restore(t), fault };
    if (fault.endsWith("kill")) kill(t, fault.split("=")[0], o.args);
    else if (committed) fails(t, "E_NOT_CLOSED", ["loop.json", "EIO"], "copy", "--restore", o);
    else if (fault === "clearing=fail") fails(t, "E_NOT_INSTALLED", [claim(t), "EIO"], "old", "--restore", o);
    else fails(t, "E_LIVE_MIXED", ["SKILL.md: copy", "EIO"], "mixed", "--restore", o);
    phase(t, committed ? "committed" : "switching");
    if (fault === "back-2=kill") partial(t, 2);
    if (committed) forward(t, false);
    else {
      back(t);
      restored(t, start, three);
    }
  });

test.each(["self", "reused", "reboot"])("I52 process identity %s", state => {
  const t = prepared(), start = before(t);
  kill(t, "after-1");
  const path = claim(t) + "/claim-2.json", pid = process.pid;
  save(path, { ...json(path), process: {
    pid, started: state === "reused" ? "1" : ticks("/proc/" + pid + "/stat"),
    boot: state === "reboot" ? "00000000-0000-0000-0000-000000000000" : boot()
  } });
  if (state === "self") refused(t, "E_INSTALLING", guard(t, "switching", pid, "at work"), { args: restore(t) });
  else {
    back(t);
    restored(t, start, ["tool.sh"]);
  }
});

test.each(["base", "installed", "empty", "orphan", "no loop"])("I54 no claim %s", state => {
  const t = prepared();
  if (state === "no loop") {
    t.loop = t.t + "/empty";
    mkdirSync(t.loop);
    refused(t, "E_NO_LOOP", [], { args: restore(t) });
    return;
  }
  if (state === "installed") installs(t);
  if (state === "empty") mkdirSync(claim(t));
  if (state === "orphan") kill(t, "claim");
  refused(t, "E_NO_CLAIM", [claim(t)], { args: restore(t) });
  if (state === "empty") installs(t);
  if (state === "orphan") {
    const names = files(skills(t)).filter(n => n.startsWith(".skill-loop-install-demo"));
    expect(names).toHaveLength(1);
    expect(names[0]).toMatch(/^\.skill-loop-install-demo\.[0-9a-fA-F]{8}$/);
    const dir = skills(t) + "/" + names[0], saved = under(before(t), dir);
    expect(saved[dir].kind).toBe(0o040000);
    installs(t, ["tool.sh"], {}, undefined, names);
    expect(under(before(t), dir)).toEqual(saved);
  }
});
