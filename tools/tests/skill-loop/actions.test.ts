import { expect, test } from "vitest";
import { Fixture, base, bash, prompt, family, lines } from "./fixtures";

test("A1 child numbering, offsets, answer shapes and totals", () => {
  const t = new Fixture();
  family(t);
  const rows = t.ok("actions", "--agent", "r1").trimEnd().split("\n");
  expect(rows[0]).toBe("1\tt+2s\tRead\t7 ch\tHOOK\t/x");
  expect(rows[1]).toBe("2\tt+5s\tAgent\t4 ch + 2 img\t-\thelper: help");
  expect(rows[2]).toBe("2.1\tt+9s\tBash\t3 ch\t-\techo a ⏎ echo b");
  expect(rows[5]).toBe("2.3.1\tt+12s\tRead\t2 ch\t-\t/x");
  expect(rows.slice(6)).toEqual([
    "",
    "TOTAL\tRead\t3\t11 ch\t0 img",
    "TOTAL\tAgent\t2\t6 ch\t2 img",
    "TOTAL\tBash\t1\t3 ch\t0 img",
    "ACTIONS\t2\t6",
    "REFUSALS\t1\t2"
  ]);
});

test("A2 truncation at 161 only and full call detail", () => {
  const t = new Fixture();
  const long = "a".repeat(161), exact = "a".repeat(160);
  t.agent("r", { calls: [bash(long), bash(exact)] });
  const args = ["actions", "--agent", "r"];
  const rows = t.ok(...args).split("\n");
  expect(rows[0].split("\t")[5]).toBe(exact + "…");
  expect(rows[1].split("\t")[5]).toBe(exact);
  expect(t.ok(...args, "--whole", "1")).toBe(lines("{", '  "command": "' + long + '"', "}", "---", "ok"));
});

test("A3 protect the unseen agent and descendants until closure", () => {
  const t = base(4, { runs: { un1: { child: { model: "m-kid" } } } });
  const allowed = (id: string, file = t.oldPath + "/SKILL.md") => expect(t.ok("actions", "--agent", id).split("\n")[0]).toBe("1\tt+0s\tRead\t2 ch\t-\t" + file);
  allowed("so1");
  for (const id of ["uo1", "un1kid"]) t.command(["actions", "--agent", id], "E_UNSEEN");
  expect(t.run("close", "--why", "done")).toBe("CLOSED\n");
  allowed("uo1");
  allowed("un1kid", "/x");
});

test("A4 read bounds, error and unanswered call", () => {
  const t = new Fixture();
  t.agent("r", { calls: [{ input: { file_path: "/x", offset: 10, limit: 20 }, error: true }, { answer: null }] });
  expect(t.ok("actions", "--agent", "r").split("\n").slice(0, 2)).toEqual(["1\tt+0s\tRead\t2 ch\tERROR\t/x [10+20]", "2\tt+0s\tRead\t-\t-\t/x"]);
});

test("A5 protect unseen judges, descendants and an outsider's delegated unseen job", () => {
  const t = base(6, { judge3: { child: {} } });
  t.agent("other", { child: { model: "m-run", prompt: prompt(t.brief(t.old, 2)) } });
  for (const id of ["j3", "j4", "j3kid", "otherkid"]) t.command(["actions", "--agent", id], "E_UNSEEN");
  const first = (j: number) => expect(t.ok("actions", "--agent", "j" + j).split("\n")[0])
    .toBe("1\tt+0s\tRead\t2 ch\t-\t" + t.judgeFile(j));
  first(1);
  t.run("close", "--why", "done");
  first(3);
});
