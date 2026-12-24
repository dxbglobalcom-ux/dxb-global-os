import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { Fixture, base, bash, complete, files, lines, load, noNotes, open, read, result, sessionCopy, prompt, runIds, write } from "./fixtures";

function valid(t: Fixture, id: string, touchedLive = 0) {
  expect(t.rec(id)).toMatchObject({ valid: true, why: [], touchedLive });
}
function invalid(t: Fixture, id: string, why: string[], touchedLive = 0) {
  expect(t.rec(id)).toMatchObject({ valid: false, why, touchedLive });
}
test("F1 file only matching prompts in start order, actions for seen runs only", () => {
  const t = base(4);
  t.agent("other", { prompt: "Say hello." });
  const filedBeforeMeasure = existsSync(t.path("runs")) ? files(t.path("runs")).filter(n => n.endsWith(".json")) : [];
  const out = t.run("measure");
  const names = files(t.path("runs"));
  expect(names.filter(n => n.endsWith(".json"))).toEqual(runIds.map(id => id + ".json").sort());
  expect(names.filter(n => n.startsWith("other."))).toEqual([]);
  expect(names.filter(n => n.endsWith(".actions.txt"))).toEqual(["sn1", "sn2", "sn3", "so1", "so2", "so3"].map(id => id + ".actions.txt"));
  const expected: string[] = [];
  for (const [ids, job, side, round, cost] of [
    [["so1", "so2", "so3"], "seen", "old", 0, "10.00"],
    [["sn1", "sn2", "sn3"], "seen", "new", 1, "9.00"],
    [["uo1", "uo2"], "unseen", "old", 0, "2.00"],
    [["un1", "un2"], "unseen", "new", 1, "2.10"]
  ] as const) {
    for (const id of ids) {
      expected.push(`${id}\t${job} ${side}\tround ${round}\tvalid\t$${cost}\t1 actions\t5.00 min`);
      expect(t.rec(id)).toMatchObject({ agentId: id, kind: "run", job, side, round, judge: null, valid: true, why: [] });
    }
  }
  expect(out).toBe(lines(...expected));
  expect(read(t.path("runs/so1.result.md"))).toBe("Result of seen run 1.\n");
  expect(read(t.path("runs/so1.actions.txt"))).toBe(lines(
    "1\tt+0s\tRead\t2 ch\t-\t" + t.oldPath + "/SKILL.md",
    "",
    "TOTAL\tRead\t1\t2 ch\t0 img",
    "ACTIONS\t1\t1",
    "REFUSALS\t0\t0"
  ));
  expect(filedBeforeMeasure).toEqual(["so1.json", "so2.json", "so3.json"]);
});

test("F2 separate reasons for rejected runs", () => {
  const t = base(4, {
    runs: {
      sn1: { unfinished: true },
      sn2: { final: noNotes },
      sn3: { calls: [{ model: "m-kid" }] },
      uo1: { effort: "medium" }
    }
  });
  t.add("un1", "un", 1, "11:20", { final: result(t.old) });
  t.run("measure");
  for (const [id, reason] of [["sn1", "unfinished"], ["sn2", "markers"], ["sn3", "model"], ["uo1", "effort"], ["un1", "leak"]]) invalid(t, id, [reason]);
});

test("F3 a completed transcript replaces its unfinished record", () => {
  const t = base(4, { runs: { sn1: { unfinished: true } } });
  t.run("measure");
  invalid(t, "sn1", ["unfinished"]);
  complete(t, "sn1");
  t.run("measure");
  valid(t, "sn1");
});

test("F4 Skill loads in either side or a child, other skills and ordered reasons", () => {
  const skill = { name: "Skill", input: { skill: "demo" } };
  const t = base(4, {
    runs: {
      so4: { calls: [skill] },
      sn1: { calls: [skill] },
      sn2: { child: { calls: [skill] } },
      sn3: { calls: [{ name: "Skill", input: { skill: "other" } }] }
    }
  });
  t.add("leaky", "sn", 4, "11:03", { calls: [skill], final: result(t.copy) });
  t.run("measure");
  for (const id of ["so4", "sn1", "sn2"]) invalid(t, id, ["live"], 1);
  valid(t, "sn3");
  invalid(t, "leaky", ["leak", "live"], 1);
});

test("F5 judge reads outside its own packet directory", () => {
  const t = base(5);
  for (const [path, valid] of [[t.path("key.json"), false], ["/etc/hostname", true]] as const) {
    t.judges({ judge1: { calls: [load(t.judgeFile(1)), load(path)] } });
    t.run("measure");
    expect(t.rec("j1")).toMatchObject({ kind: "judge", round: 1, judge: 1, side: null, job: null, valid, why: valid ? [] : ["looked"] });
  }
});

test("F6 changed live file, child, sentence punctuation, old and unchanged files", () => {
  const t = new Fixture();
  const call = bash("sh " + t.live + "/tool.sh");
  t.base(4, {
    runs: {
      sn1: { calls: [call] },
      sn2: { child: { calls: [call] } },
      sn3: { calls: [{ ...open(), input: { prompt: "Run " + t.live + "/tool.sh." } }] },
      so1: { calls: [call] }
    }
  });
  t.add("same", "sn", 4, "11:03", { calls: [load(t.live + "/SKILL.md")] });
  t.run("measure");
  for (const id of ["sn1", "sn2", "sn3"]) invalid(t, id, ["live"], 1);
  valid(t, "so1", 1);
  valid(t, "same", 1);
});

test("F7 path boundaries and directory touches", () => {
  const t = new Fixture();
  t.base(4, {
    runs: {
      sn1: {
        calls: [bash("cat " + t.live + "/tool.sh.bak"), bash("ls " + t.live), bash("cat " + t.live + "-other/tool.sh")]
      }
    }
  });
  t.run("measure");
  valid(t, "sn1", 2);
});

test("F8 referencing a copy-only file", () => {
  const t = new Fixture();
  t.base(4, {
    copy: f => {
      write(f.copyPath + "/more.md", "More.");
    },
    runs: { sn2: { calls: [load(t.live + "/more.md")] } }
  });
  t.run("measure");
  valid(t, "sn2", 1);
});

test("F9 relative paths only when the live folder is inside the tool repository", () => {
  const first = bash("sh .claude/skills/demo/tool.sh");
  const t = new Fixture({ repo: true }).base(4, {
    runs: {
      sn1: { calls: [first] },
      sn2: { calls: [bash("sh ./.claude/skills/demo/tool.sh")] },
      sn3: { calls: [bash("cat .claude/skills/demo/SKILL.md")] },
      so1: { calls: [first] }
    }
  });
  t.add("other", "sn", 4, "11:03", { calls: [bash("cat .claude/skills/demo-other/tool.sh")] });
  t.run("measure");
  invalid(t, "sn1", ["live"], 1);
  invalid(t, "sn2", ["live"], 1);
  valid(t, "sn3", 1);
  valid(t, "other");
  valid(t, "so1", 1);
  const outside = base(4, { runs: { sn1: { calls: [first] } } });
  outside.run("measure");
  valid(outside, "sn1");
});

test("F10 shell escaping and quoted paths", () => {
  const t = new Fixture({ space: true });
  const escaped = t.live.replace(" ", "\\ ");
  t.base(4, {
    runs: {
      sn1: { calls: [bash("sh " + escaped + "/tool.sh")] },
      sn2: { calls: [bash('sh "' + t.live + '/tool.sh"')] },
      sn3: { calls: [bash("cat " + escaped + "/SKILL.md")] }
    }
  });
  t.run("measure");
  invalid(t, "sn1", ["live"], 1);
  invalid(t, "sn2", ["live"], 1);
  valid(t, "sn3", 1);
});

test.each([["s1", "s2"], ["s2", "s1"]])("F11 count one family with the full parent in %s", (whole, cut) => {
  const t = base(4, { runs: { sn1: { child: { start: "11:00:30" } } } });
  const first = t.transcript("sn1", "s1");
  sessionCopy(t, "sn1", "whole");
  write(t.transcript("sn1", cut), lines(...read(first).split("\n").slice(0, 2)));

  const out = t.run("measure");
  expect.soft(files(t.path("runs")).filter(n => n.endsWith(".json"))).toEqual(runIds.map(id => id + ".json").sort());
  expect(out.split("\n").map(row => row.split("\t")[0])).toEqual([...runIds, ""]);
  expect(t.rec("sn1")).toMatchObject({ valid: true, transcript: t.transcript("sn1", whole),
    children: [{ agentId: "sn1kid", transcript: t.transcript("sn1kid") }], total: { actions: 3, dollars: 9 }
  });

  t.pairs();
  t.judges();
  expect(t.decide().loopCost).toMatchObject({ runs: 10, judges: 4, dollars: 65.600000 });
});

function delegated(t: Fixture, old = false) {
  const skill = old ? t.oldPath : t.copyPath;
  return {
    model: "m-run", start: "11:00:30", output: 12300,
    prompt: prompt(t.brief(old ? t.old : t.copy, 1)),
    calls: [load(skill + "/SKILL.md")], final: result("Result of seen run 7.")
  };
}
function withChild() {
  const t = base(4);
  t.add("sn1", "sn", 1, "11:00", { child: delegated(t) });
  return t;
}
function ten(t: Fixture) {
  expect.soft(t.run("measure").split("\n").map(row => row.split("\t")[0])).toEqual([...runIds, ""]);
  expect.soft(files(t.path("runs")).filter(n => n.endsWith(".json"))).toEqual(runIds.map(id => id + ".json").sort());
}
function checkFamily(t: Fixture, parent: string, child: string) {
  ten(t);
  expect.soft(t.rec("sn1")).toMatchObject({
    valid: true, transcript: t.transcript("sn1", parent), total: { dollars: 10.230000 },
    children: [{ agentId: "sn1kid", transcript: t.transcript("sn1kid", child), dollars: 1.23 }]
  });
}
test("F12 delegated prompt costs once and takes no pair", () => {
  const t = withChild();
  checkFamily(t, "s1", "s1");
  t.pairs();
  const pairs = t.key.pairs[1];
  expect(["p1", "p2", "p3", "p4", "p5"].map(id => pairs[id].new)).toEqual(["sn1", "sn2", "sn3", "un1", "un2"]);
});

test("F13 one family survives different longest transcripts and fallback metadata", () => {
  const t = withChild();
  sessionCopy(t, "sn1", "long");
  checkFamily(t, "s2", "s1");
  sessionCopy(t, "sn1", "cut");
  checkFamily(t, "s1", "s1");
  const child = sessionCopy(t, "sn1kid", "long");
  checkFamily(t, "s1", "s2");
  write(child.replace(".jsonl", ".meta.json"), "{");
  checkFamily(t, "s1", "s2");
});

test("F14 outsider's delegated prompt neither counts nor freezes the lock", () => {
  const t = base(4);
  t.agent("other", { prompt: "Say hello.", child: delegated(t) });
  ten(t);
  const f = base("firstBrief");
  f.agent("other", { prompt: "Say hello.", child: delegated(f, true) });
  f.time = "12:00";
  expect(f.run("lock")).toBe("LOCKED 2027-01-01T12:00:00.000Z\n");
});

test("F15 normalize each call and restrict the judge and its children to their folder", () => {
  for (const space of [false, true]) {
    const t = new Fixture({ space }).base(5);
    const loop = t.loop, own = loop + "/judges/1/1", escaped = own.replace(" ", "\\ ");
    const allowed = space ? [bash("wc " + escaped + "/p1.md")] : [
      load(own + "/p1.md"), load(own + "//p1.md"), load(loop + "/judges/1/./1/p1.md"),
      load(own + "/../1/p1.md"), load(loop + "/../demo-20270101/judges/1/1/p1.md"),
      bash("wc " + own + "/*"), bash('cat "' + own + '/p1.md" ' + own + "/p2.md"), bash("ls " + own), bash("ls " + own + "/")
    ];
    const denied = space ? [bash("cat " + escaped + "/../3/p4.md")] : [
      load(own + "/../../../key.json"), load(own + "/../3/p4.md"), load(loop + "/judges/1/3/p4.md"),
      load(loop + "/judges/1/10/brief.md"), load(loop + "//key.json"), load(t.t + "//loops/demo-20270101/key.json"),
      load(t.t + "/loops/./demo-20270101/key.json"), load(loop + "/../demo-20270101/key.json"),
      load(loop + "/../other/key.json"), load(loop), bash("ls " + own + "/.."),
      bash("cat " + own + "/p1.md; cat " + loop + "/key.json"), bash('cat "' + own + '/"../3/p4.md'),
      bash("cat " + own + "/.\\./3/p4.md"), bash("cat " + own + "/{..,x}/3/p4.md"), bash("cat " + own + "/.?/3/p4.md"),
      bash("cd " + own + " && cat ../3/p4.md"), bash("D=" + own + "; cat $D/../3/p4.md")
    ];
    const trials = [...allowed, ...denied];
    trials.forEach((call, i) => t.judge(1, { judge1: { calls: [load(t.judgeFile(1)), call] } }, "path" + i));
    if (!space) t.judge(1, { judge1: { child: { calls: [denied[0]] } } }, "parent");
    t.run("measure");
    trials.forEach((call, i) => {
      const valid = i < allowed.length;
      expect.soft(t.rec("path" + i), JSON.stringify(call)).toMatchObject({ valid, why: valid ? [] : ["looked"] });
    });
    if (!space) expect.soft(t.rec("parent")).toMatchObject({ valid: false, why: ["looked"] });
  }
});

test("F16 require opening the correct skill in the run or a child", () => {
  const t = base(4, { runs: { so4: { skipOpen: true, calls: [load("/x")] } } });
  const own = t.copyPath + "/SKILL.md";
  const paths = ["/x", t.oldPath + "/SKILL.md", t.copyPath + "/tool.sh", own + ".bak"];
  paths.forEach((path, i) => t.add("miss" + i, "sn", 4 + i, "11:03", { skipOpen: true, calls: [load(path)] }));
  t.add("parent", "sn", 8, "11:04", { skipOpen: true, child: { calls: [load(own)] } });
  t.add("shell", "sn", 9, "11:05", { skipOpen: true, calls: [bash('cat "' + own + '"')] });
  t.add("live", "sn", 10, "11:06", { skipOpen: true, calls: [{ name: "Skill", input: { skill: "demo" } }] });
  t.add("stopped", "sn", 11, "11:07", { skipOpen: true, unfinished: true });
  t.run("measure");
  for (const id of ["miss0", "miss1", "miss2", "miss3", "so4"]) invalid(t, id, ["unopened"]);
  valid(t, "parent");
  valid(t, "shell");
  invalid(t, "live", ["live", "unopened"], 1);
  invalid(t, "stopped", ["unfinished"]);
});
