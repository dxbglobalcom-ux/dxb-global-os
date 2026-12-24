import { chmodSync } from "node:fs";
import { expect, test } from "vitest";
import { files, json, read, write, type Fixture } from "./fixtures";
import { claim, ID, NOW, prepared, runDir, SECOND, skills, three, twins } from "./install-fixtures";
import {
  args, back, before, call, during, fails, first, guard, installs, kill, liveFiles,
  ok, phase, program, quote, records, restore, restored, silentKill, together, under, type Result
} from "./install-checks";

// The shell starts an observer so the inner child's signal is distinguishable from exit 137.
// Pass the five places explicitly even if the outer tool strips its environment.
function nested(t: Fixture, name: string, argv: string[], fault?: string) {
  const script = `
    const fs = require('node:fs'), cp = require('node:child_process');
    const base = ${JSON.stringify(runDir(t) + "/" + name)};
    const env = ${JSON.stringify({ ...t.env, DXB_SKILL_LOOP_NOW: NOW, DXB_SKILL_LOOP_FAULT: fault })};
    const p = cp.spawnSync(process.execPath, ${JSON.stringify([t.script, ...argv])}, {
      cwd: ${JSON.stringify(t.t)}, env, timeout: 10000, killSignal: 'SIGKILL',
      stdio: ['ignore', fs.openSync(base+'.out','w'), fs.openSync(base+'.err','w')]
    });
    if (p.error) throw p.error;
    fs.writeFileSync(base, JSON.stringify({ status:p.status, pid:p.pid, signal:p.signal,
      out:fs.readFileSync(base+'.out','utf8'), err:fs.readFileSync(base+'.err','utf8') }));
  `;
  return quote(process.execPath) + " -e " + quote(script);
}
function inner(t: Fixture, name: string): Result {
  expect(files(runDir(t)), "nested command ran").toContain(name);
  return json(runDir(t) + "/" + name);
}
function lost(p: Result, names: string[]) {
  first(p, "E_INSTALLING", names);
  expect(p.err).not.toContain("skill-loop: the live skill is ");
}

test("I36 (a) both loops and both restore attempts see the working owner", () => {
  const { first: t, second } = twins();
  const body = [
    nested(second, "other", args(second, SECOND)), nested(t, "same", args(t)),
    nested(t, "back", restore(t)), nested(second, "otherBack", restore(second))
  ].join("\n");
  const p = call(t, { fault: "after-1=" + program(t, body) });
  installs(t, ["tool.sh"], {}, p);
  for (const name of ["other", "same", "back", "otherBack"])
    lost(inner(t, name), guard(t, "switching", p.pid, "at work"));
}, 15000);
test("I36 (b) second loop claims first and dies, first loop takes nothing", () => {
  const { first: t, second } = twins();
  const body = nested(second, "other", args(second, SECOND), "claimed=kill");
  const p = call(t, { fault: "claim=" + program(t, body) });
  const pid = silentKill(inner(t, "other"));
  lost(p, guard(second, "staging", pid));
  const saved = during(t), current = before(t);
  for (const path of [t.live, claim(t)]) expect(under(current, path)).toEqual(under(saved, path));
  expect(files(skills(t))).toEqual([".skill-loop-install-demo", "demo"]);
}, 15000);
test("I36 (c) inner install completes before outer claims", () => {
  const t = prepared();
  const fault = "claim=" + program(t, nested(t, "inside", args(t)));
  fails(t, "E_NOT_INSTALLED", ["loop.json"], "copy", "--ledger-id", { fault });
  installs(t, ["tool.sh"], {}, inner(t, "inside"));
  const current = before(t), saved = during(t);
  expect(under(current, t.live)).toEqual(under(saved, t.live));
  expect(current[t.path("loop.json")]).toEqual(saved[t.path("loop.json")]);
});
// Watch first, then announce and count. Even the last arrival checks all eight names.
function barrier(t: Fixture, i: number) {
  const path = runDir(t) + "/barrier-" + i;
  const script = `
    const fs = require("node:fs");
    process.chdir(${JSON.stringify(runDir(t))});
    const watcher = fs.watch(".", check);
    const deadline = setTimeout(() => finish(count()), 30000);
    function count() {
      return fs.readdirSync(".").filter(name => /^ready-[0-7]$/.test(name)).length;
    }
    function finish(n) {
      watcher.close();
      clearTimeout(deadline);
      fs.writeFileSync("seen-${i}", String(n));
    }
    function check() {
      const n = count();
      if (n === 8) finish(n);
    }
    fs.writeFileSync("ready-${i}", "", { flag: "wx" });
    check();
  `;
  write(path, "#!/bin/sh\nset -eu\nexec " + quote(process.execPath) + " -e " + quote(script) + "\n");
  chmodSync(path, 0o755);
  return "claim=run:" + path;
}
test("I36 (d) eight simultaneous installs, one winner and seven permitted refusals", async () => {
  const t = prepared(), offer = t.verdict.offer;
  const faults = Array.from({ length: 8 }, (_, i) => barrier(t, i));
  const results = await Promise.all(faults.map((fault, i) => together(t, "child" + i, { fault })));
  for (const i of faults.keys()) {
    expect(files(runDir(t)), "arrival at claim " + i).toContain("ready-" + i);
    expect(files(runDir(t)), "barrier report " + i).toContain("seen-" + i);
    expect(read(runDir(t) + "/seen-" + i)).toBe("8");
  }
  const winners = results.filter(p => p.status === 0);
  expect(winners).toHaveLength(1);
  installs(t, ["tool.sh"], {}, winners[0]);
  for (const p of results.filter(r => r !== winners[0])) {
    if (p.err.startsWith("skill-loop: E_INSTALLING: ")) lost(p, [claim(t)]);
    else fails(t, "E_NOT_INSTALLED", ["loop.json"], "copy", "--ledger-id", {}, p);
  }
  expect(t.info.closed).toEqual({ at: NOW, why: "installed", ledgerId: ID, offer });
}, 60000);

test.each(["completed", "killed"])("I53 restore races a second restore, inner %s", state => {
  const t = prepared(), start = before(t);
  kill(t, "after-1");
  const body = nested(t, "inside", restore(t), state === "killed" ? "claimed=kill" : undefined);
  const p = call(t, { args: restore(t), fault: "claim=" + program(t, body) });
  const other = inner(t, "inside");
  if (state === "completed") {
    expect(ok(other)).toBe("RESTORED\n");
    lost(p, [claim(t), "gone"]);
    restored(t, start, ["tool.sh"]);
  } else {
    const pid = silentKill(other);
    lost(p, guard(t, "switching", pid));
    liveFiles(t);
    expect(phase(t, "switching").process.pid).toBe(pid);
    expect(under(before(t), claim(t))).toEqual(under(during(t), claim(t)));
  }
  expect(under(before(t), t.live)).toEqual(under(during(t), t.live));
});

test.each(["staged-1", "after-3", "after-1"])("I59 lose the next record at %s", point => {
  const t = prepared("THREE"), dir = claim(t);
  const staging = point === "staged-1";
  const body = staging ? `cp ${dir}/claim-1.json ${dir}/claim-2.json` : `cp ${dir}/claim-2.json ${dir}/claim-3.json`;
  const fault = point + "=" + program(t, body), start = before(t);
  const p = call(t, { fault });
  lost(p, [dir]);
  expect(t.info.closed).toBeNull();
  const saved = during(t), current = before(t);
  const atLoss = under(saved, dir), end = under(current, dir);
  if (staging) {
    expect(under(current, t.live)).toEqual(under(start, t.live));
    // Only the remaining staged files and their containing directory's size/time can differ.
    for (const [name, source] of [
      ["new-2", t.copyPath + "/more.md"], ["new-3", t.copyPath + "/tool.sh"], ["old-3", t.oldPath + "/tool.sh"]
    ]) {
      const path = dir + "/" + name;
      if (end[path]) expect(end[path].sha256).toBe(start[source].sha256);
      delete end[path];
    }
    end[dir].size = atLoss[dir].size;
    end[dir].time = atLoss[dir].time;
  } else if (point === "after-1") {
    const sides = t.key.sides;
    liveFiles(t, { "SKILL.md": sides[t.copy].files["SKILL.md"], "tool.sh": sides[t.old].files["tool.sh"] });
    expect(under(current, t.live)).toEqual(under(saved, t.live));
  } else liveFiles(t);
  expect(end).toEqual(atLoss);
  expect(records(t).at(-1)).toBe(staging ? "claim-2.json" : "claim-3.json");
  phase(t, staging ? "staging" : "switching");
  back(t);
  restored(t, start, staging ? [] : point === "after-1" ? ["SKILL.md"] : three);
});
