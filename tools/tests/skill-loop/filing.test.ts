import { rmSync } from "node:fs";
import { expect, test } from "vitest";
import { Fixture, base, bash, complete, files, lines, load, noNotes, open, read, result, runIds, write } from "./fixtures";

function valid(t: Fixture, id: string, touchedLive = 0) {
  expect(t.rec(id)).toMatchObject({ valid: true, why: [], touchedLive });
}
function invalid(t: Fixture, id: string, why: string[], touchedLive = 0) {
  expect(t.rec(id)).toMatchObject({ valid: false, why, touchedLive });
}
test("F1 file only matching prompts in start order, actions for seen runs only", () => {
  const t = base(4);
  t.agent("other", { prompt: "Say hello." });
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
  expect(read(t.path("runs/so1.result.md"))).toBe("Result of seen old 1.\n");
  expect(read(t.path("runs/so1.actions.txt"))).toBe(t.ok("actions", "--agent", "so1"));
});

test("F2 separate reasons for rejected runs", () => {
  const t = base(4, {
    runs: {
      sn1: { unfinished: true },
      sn2: { final: noNotes },
      sn3: { calls: [{ model: "m-run" }], model: "m-kid" },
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
      so1: { calls: [skill] },
      sn1: { calls: [skill] },
      sn2: { child: { calls: [skill] } },
      sn3: { calls: [{ name: "Skill", input: { skill: "other" } }] }
    }
  });
  t.add("leaky", "sn", 4, "11:03", { calls: [skill], final: result(t.copy) });
  t.run("measure");
  for (const id of ["so1", "sn1", "sn2"]) invalid(t, id, ["live"], 1);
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

test("F8 live-only and copy-only files", () => {
  const t = new Fixture();
  t.base(4, {
    copy: f => {
      rmSync(f.copyPath + "/tool.sh");
      write(f.copyPath + "/more.md", "More.");
    },
    runs: { sn1: { calls: [load(t.live + "/tool.sh")] }, sn2: { calls: [load(t.live + "/more.md")] } }
  });
  t.run("measure");
  invalid(t, "sn1", ["live"], 1);
  valid(t, "sn2", 1);
});

test("F9 relative paths only when the live folder is inside the tool repository", () => {
  const first = bash("sh .claude/skills/demo/tool.sh");
  const t = new Fixture({ repo: true }).base(4, {
    runs: {
      sn1: { calls: [{}, first] },
      sn2: { calls: [{}, bash("sh ./.claude/skills/demo/tool.sh")] },
      sn3: { calls: [{}, bash("cat .claude/skills/demo/SKILL.md")] },
      so1: { calls: [{}, first] }
    }
  });
  t.add("other", "sn", 4, "11:03", { calls: [{}, bash("cat .claude/skills/demo-other/tool.sh")] });
  t.run("measure");
  invalid(t, "sn1", ["live"], 1);
  invalid(t, "sn2", ["live"], 1);
  valid(t, "sn3", 1);
  valid(t, "other");
  valid(t, "so1", 1);
  const outside = base(4, { runs: { sn1: { calls: [{}, first] } } });
  outside.run("measure");
  valid(outside, "sn1");
});

test("F10 shell escaping and quoted paths", () => {
  const t = new Fixture({ space: true });
  const escaped = t.live.replace(" ", "\\ ");
  t.base(4, {
    runs: {
      sn1: { calls: [{}, bash("sh " + escaped + "/tool.sh")] },
      sn2: { calls: [{}, bash('sh "' + t.live + '/tool.sh"')] },
      sn3: { calls: [{}, bash("cat " + escaped + "/SKILL.md")] }
    }
  });
  t.run("measure");
  invalid(t, "sn1", ["live"], 1);
  invalid(t, "sn2", ["live"], 1);
  valid(t, "sn3", 1);
});

test("F11 file the longer transcript once across sessions and charge for one run", () => {
  for (const [whole, cut] of [["s1", "s2"], ["s2", "s1"]]) {
    const t = base(4);
    const first = t.transcript("sn1", "s1");
    const second = t.transcript("sn1", "s2");
    const original = read(first);
    write(second, original);
    write(second.replace(/\.jsonl$/, ".meta.json"), read(first.replace(/\.jsonl$/, ".meta.json")));
    write(t.transcript("sn1", cut), lines(...original.split("\n").slice(0, 2)));

    const out = t.run("measure");
    expect(files(t.path("runs")).filter(n => n.endsWith(".json"))).toEqual(runIds.map(id => id + ".json").sort());
    expect(out.split("\n").map(row => row.split("\t")[0])).toEqual([...runIds, ""]);
    expect(t.rec("sn1")).toMatchObject({ valid: true, transcript: t.transcript("sn1", whole) });

    t.pairs();
    t.judges();
    expect(t.decide().loopCost).toMatchObject({ runs: 10, dollars: 65.4 });
  }
});
