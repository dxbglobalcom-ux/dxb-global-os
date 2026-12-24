import { existsSync, mkdirSync, renameSync, rmSync, symlinkSync } from "node:fs";
import { expect, test } from "vitest";
import { initArgs, lines, write } from "./fixtures";
import { claim, ID, prepared, SECOND, twins } from "./install-fixtures";
import { args, back, before, call, guard, kill, ok, refused, restore, usage } from "./install-checks";

const stops = [
  ["claimed", "staging"], ["after-1", "switching"], ["closing", "committed"], ["clearing", "committed"]
];
for (const id of [ID, "nothing-2027"]) {
  test.each(stops)("I22 standing claim at %s before ledger " + id, (point, stage) => {
    const t = prepared("THREE"), pid = kill(t, point);
    refused(t, "E_INSTALLING", guard(t, stage, pid), { args: args(t, id) });
  });
}
for (const dest of ["explicit", "default"]) {
  test.each(stops)("I38 init blocked at %s then allowed, " + dest, (point, stage) => {
    const t = prepared("THREE"), pid = kill(t, point);
    const target = t.t + "/loops/" + (dest === "default" ? "demo-20270102" : "second");
    const o = dest === "default" ? { args: initArgs, now: "2027-01-02T08:00:00Z" }
      : { args: [...initArgs, "--loop", target] };
    refused(t, "E_INSTALLING", guard(t, stage, pid), o);
    expect(existsSync(target)).toBe(false);
    ok(call(t, { args: restore(t) }));
    expect(ok(call(t, o))).toContain("LOOP " + target + "\n");
    expect(existsSync(target + "/loop.json")).toBe(true);
  });
}
test("I38 another skill's claim leaves init available", () => {
  const t = prepared("THREE");
  kill(t, "claimed");
  renameSync(claim(t), claim(t) + "-2");
  ok(call(t, { args: [...initArgs, "--loop", t.t + "/loops/second"] }));
});

test("I39 missing skill, claim, link, workspace, price, then success", () => {
  const t = prepared(), pid = kill(t, "claimed");
  const path = t.live + "/SKILL.md", link = t.live + "/link.md", target = t.t + "/loops/second";
  const bad = { args: [...initArgs.map(x => x === "m-run" ? "m-none" : x), "--loop", target] };
  renameSync(path, t.t + "/aside");
  symlinkSync(t.live + "/tool.sh", link);
  mkdirSync(target);
  refused(t, "E_NO_SKILL", [], bad);
  renameSync(t.t + "/aside", path);
  refused(t, "E_INSTALLING", guard(t, "staging", pid), bad);
  back(t);
  refused(t, "E_SYMLINK", ["link.md"], bad);
  rmSync(link);
  refused(t, "E_EXISTS", [], bad);
  rmSync(target, { recursive: true });
  refused(t, "E_PRICE_UNKNOWN", [], bad);
  ok(call(t, { args: [...initArgs, "--loop", target] }));
});

for (const command of ["install", "restore", "init", "marks"]) {
  test.each(["file", "link", "stray", "cut", "incomplete"])("I55 unreadable claim %s blocks " + command, state => {
    const t = prepared(), path = claim(t);
    if (state === "file") write(path, "file");
    if (state === "link") {
      mkdirSync(t.t + "/empty");
      symlinkSync(t.t + "/empty", path);
    }
    if (state === "stray") write(path + "/stray", "stray");
    if (state === "cut" || state === "incomplete") write(path + "/claim-1.json", state === "cut" ? "{" : '{"phase":"staging"}');
    const argv = command === "install" ? args(t) : command === "restore" ? restore(t)
      : command === "marks" ? ["marks", "--loop", t.loop] : [...initArgs, "--loop", t.t + "/loops/second"];
    refused(t, "E_INSTALLING", [path, "unreadable"], { args: argv });
  });
}

test.each(["brief", "measure", "round", "lock", "pairs", "verdict", "marks", "close"])("I56 guard precedes %s", command => {
  const { first: t } = twins(), pid = kill(t, "after-1");
  const argv = [command, "--loop", t.loop, ...(command === "close" ? ["--why", "x"] : [])];
  refused(t, "E_INSTALLING", guard(t, "switching", pid), { args: argv });
}, 15000);
test("I56 reads remain available and a different loop may mark but cannot install", () => {
  const { first: t, second } = twins(), pid = kill(t, "after-1");
  const state = before(t);
  expect(ok(call(t, { args: ["verdict", "--loop", t.loop, "--check"] }))).toBe("SAME " + t.verdict.offer + "\n");
  expect(ok(call(t, { args: ["actions", "--agent", "so1"] }))).toBe(lines(
    "1\tt+0s\tRead\t2 ch\t-\t" + t.oldPath + "/SKILL.md", "", "TOTAL\tRead\t1\t2 ch\t0 img",
    "ACTIONS\t1\t1", "REFUSALS\t0\t0"));
  expect(ok(call(t, { args: ["result", "--agent", "so1"] }))).toBe("Result of seen run 1.\n");
  for (const flags of [["--agent", "so1"], ["--transcript", t.transcript("so1")]])
    ok(call(t, { args: ["measure", ...flags] }));
  expect(before(t)).toEqual(state);
  ok(call(second, { args: ["marks", "--loop", second.loop] }));
  refused(second, "E_INSTALLING", guard(t, "switching", pid), { args: args(second, SECOND) });
  back(t);
  ok(call(t, { args: ["marks", "--loop", t.loop] }));
}, 15000);
test("I56 guard before closed, then closed", () => {
  const { first: t } = twins(), pid = kill(t, "clearing");
  const o = { args: ["close", "--loop", t.loop, "--why", "x"] };
  refused(t, "E_INSTALLING", guard(t, "committed", pid), o);
  ok(call(t, { args: restore(t) }));
  refused(t, "E_CLOSED", [], o);
}, 15000);
test.each(["after-1=fail", "middle=fail", "after-0=fail", "after-1=stop", "after-1", "after-1=run"])(
  "I57 invalid fault setting %s", fault => {
    usage(prepared(), { fault, now: fault === "after-1=fail" ? null : undefined });
  });
test("I57 only install reads the fault variable", () => {
  const t = prepared();
  ok(call(t, { args: ["marks", "--loop", t.loop], fault: "middle=fail" }));
});
