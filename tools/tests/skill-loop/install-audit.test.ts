import { spawn } from "node:child_process";
import { once } from "node:events";
import { chmodSync, closeSync, existsSync, openSync, readlinkSync, statSync } from "node:fs";
import { expect, test } from "vitest";
import { demo, Fixture, json, newTool, oldTool, read, save, write } from "./fixtures";
import { approve, claim, ID, prepared, runDir, three, twins } from "./install-fixtures";
import {
  args, back, before, call, during, fails, guard, held, installs, kill, liveFiles,
  ok, phase, program, refused, restore, restored, under
} from "./install-checks";

if (process.getuid!() === 0) throw Error("I19 and I22 require a non-root test process");

// Only the parent keeps a readable descriptor for H's before and after hashes.
function unreadableVerdict(t: Fixture, check: () => void) {
  const path = t.report("verdict.json"), mode = statSync(path).mode & 0o7777;
  const fd = openSync(path, "r");
  held.set(path, fd);
  try {
    chmodSync(path, 0);
    check();
  } finally {
    held.delete(path);
    closeSync(fd);
    chmodSync(path, mode);
  }
}

test("I19 verdict state mode 000", () => {
  const t = prepared();
  unreadableVerdict(t, () => refused(t, "E_NO_OFFER", ["unreadable"]));
});
test.each([ID, "nothing-2027"])("I22 committed claim precedes unreadable verdict and ledger %s", id => {
  const t = prepared("THREE"), pid = kill(t, "closing");
  phase(t, "committed");
  unreadableVerdict(t, () => refused(t, "E_INSTALLING", guard(t, "committed", pid), { args: args(t, id) }));
});

test("I34 SIGTERM during restore at back-1", () => {
  const t = prepared("THREE"), start = before(t);
  kill(t, "after-1");
  const marker = runDir(t) + "/signal";
  const fault = "back-1=" + program(t, 'kill -TERM "$PPID"\nprintf sent > ' + marker);
  expect(ok(call(t, { args: restore(t), fault }))).toBe("RESTORED\n");
  expect(read(marker)).toBe("sent");
  expect(during(t)[t.live + "/SKILL.md"].sha256).toBe(start[t.copyPath + "/SKILL.md"].sha256);
  restored(t, start, ["SKILL.md"]);
});

test("I37 staging and clearing both fail before any switch", () => {
  const t = prepared("THREE"), start = before(t);
  fails(t, "E_NOT_INSTALLED", ["more.md", "EIO", claim(t)], "old", "--restore",
    { fault: "staged-2=fail,clearing=fail" });
  phase(t, "staging");
  expect(under(before(t), t.live)).toEqual(under(start, t.live));
  back(t);
  restored(t, start);
});

test("I44 link at the first file's place survives with its target intact", () => {
  const t = prepared("THREE"), page = t.live + "/SKILL.md", moved = t.t + "/moved.md";
  const fault = "before-1=" + program(t, `mv ${page} ${moved}\nln -s ${moved} ${page}`);
  const start = before(t);
  fails(t, "E_SYMLINK", ["SKILL.md"], "mixed", "--ledger-id", { fault });
  const end = before(t);
  expect(readlinkSync(page)).toBe(moved);
  expect(end[page]).toEqual(during(t)[page]);
  expect(end[moved]).toEqual(start[page]);
});

test("I52 restore when the recorded process is a real zombie", async () => {
  const t = prepared(), start = before(t);
  kill(t, "after-1");
  // WNOWAIT reports exit without reaping. Closing stdin releases the parent to reap even on failure.
  const owner = spawn("python3", ["-c", `
import os, select, sys
pid = os.fork()
if not pid:
    os._exit(0)
os.waitid(os.P_PID, pid, os.WEXITED | os.WNOWAIT)
print(pid, flush=True)
select.select([sys.stdin], [], [], 60)
os.waitpid(pid, 0)
`], { cwd: runDir(t), env: t.env });
  const done = once(owner, "close");
  try {
    const [data] = await once(owner.stdout, "data", { signal: AbortSignal.timeout(5000) });
    const child = Number(String(data).trim());
    const stat = read("/proc/" + child + "/stat"), fields = stat.slice(stat.lastIndexOf(") ") + 2).split(" ");
    const pid = Number(stat.split(" ")[0]), started = fields[19];
    expect(pid).toBe(child);
    expect(fields[0]).toBe("Z");
    expect(Number(fields[1])).toBe(owner.pid);
    expect(started).toMatch(/^\d+$/);
    const path = claim(t) + "/claim-2.json", boot = read("/proc/sys/kernel/random/boot_id").trim();
    save(path, { ...json(path), process: { pid, started, boot } });
    back(t);
    restored(t, start, ["tool.sh"]);
  } finally {
    owner.stdin.end();
    await done;
  }
}, 70000);

test("I56 a second loop cannot restore the first loop's switching claim", () => {
  const { first, second } = twins(), pid = kill(first, "after-1");
  refused(second, "E_INSTALLING", guard(first, "switching", pid), { args: restore(second) });
}, 15000);

test("I60 restore reports back-1 failure even with the whole old skill live", () => {
  const t = prepared("THREE"), start = before(t);
  kill(t, "before-1");
  const live = under(before(t), t.live);
  expect(live).toEqual(under(start, t.live));
  fails(t, "E_NOT_INSTALLED", ["SKILL.md", "EIO"], "old", "--restore",
    { args: restore(t), fault: "back-1=fail" });
  expect(under(before(t), t.live)).toEqual(live);
  phase(t, "switching");
  expect(t.info.closed).toBeNull();
  back(t);
  restored(t, start);
});

test("I60 install reports both before-2 and back-3 and keeps the claim", () => {
  const t = prepared("THREE"), tool = t.live + "/tool.sh", start = before(t);
  fails(t, "E_NOT_INSTALLED", ["more.md", "tool.sh", "EIO"], "old", "--restore",
    { fault: "before-2=fail,back-3=fail" });
  expect(read(t.live + "/SKILL.md")).toBe(demo);
  expect(existsSync(t.live + "/more.md")).toBe(false);
  expect(read(tool)).toBe(oldTool);
  expect(before(t)[tool]).toEqual(start[tool]);
  liveFiles(t, t.key.sides[t.old].files);
  const rec = phase(t, "switching");
  expect(t.info.closed).toBeNull();
  refused(t, "E_INSTALLING", guard(t, "switching", rec.process.pid));
  back(t);
  restored(t, start, ["SKILL.md"]);
  installs(t, three);
});

for (const command of ["install", "restore", "marks"]) {
  for (const file of ["loop.json", "key.json"]) {
    test.each(["cut", "array"])("I61 " + command + " refuses " + file + " %s", state => {
      const t = prepared(), path = t.path(file), original = read(path);
      const argv = command === "install" ? args(t) : command === "restore" ? restore(t) : ["marks", "--loop", t.loop];
      write(path, state === "cut" ? original.slice(0, Math.floor(original.length / 2)) : "[]");
      refused(t, "E_NO_LOOP", [file, "unreadable"], { args: argv });
    });
  }
}
test("I61 restore leaves the switching claim untouched when key.json is cut", () => {
  const t = prepared("THREE");
  kill(t, "after-1");
  phase(t, "switching");
  const path = t.path("key.json"), key = read(path);
  write(path, key.slice(0, Math.floor(key.length / 2)));
  refused(t, "E_NO_LOOP", ["key.json", "unreadable"], { args: restore(t) });
});

test.each(["install", "added valueOf"])("I62 constructor and toString as file names, %s", state => {
  const t = new Fixture();
  write(t.live + "/toString", "Old.\n");
  t.base(7, { copy(f) {
    write(f.copyPath + "/toString", "New.\n");
    write(f.copyPath + "/constructor", "More.\n");
  } });
  approve(t);
  if (state === "added valueOf") {
    write(t.live + "/valueOf", "Extra.\n");
    refused(t, "E_LIVE_CHANGED", ["added valueOf"]);
  } else {
    installs(t, ["constructor", "toString", "tool.sh"]);
    expect(read(t.live + "/constructor")).toBe("More.\n");
    expect(read(t.live + "/toString")).toBe("New.\n");
    expect(read(t.live + "/tool.sh")).toBe(newTool);
  }
});
