import { rmSync, chmodSync, existsSync, symlinkSync } from "node:fs";
import { expect, test } from "vitest";
import { base, badScore, changeRun, judges, judgeLine, nextCopy, newTool, beta, demo, files, Fixture, iso, lines, prompt, read, sha, tpl, write } from "./fixtures";

function same(t: Fixture) {
  return ["seen", "unseen"].map((job, i) => {
    const body = read(t.brief(t.copy, i + 1));
    expect(body).toContain(t.copy);
    expect(body).not.toContain(t.old);
    expect(body.replaceAll(t.copy, t.old)).toBe(read(t.brief(t.old, i + 1)));
    return "SAME\t" + job + "\t" + (body.split(t.copy).length - 1);
  });
}
function due(t: Fixture, n: number) {
  return "PROMPT\tseen\tnew\t" + n + "\t" + prompt(t.brief(t.copy, 1));
}
const seenLimit = "LIMIT\tseen\t10.00", unseenLimit = "LIMIT\tunseen\t10.00";

test("B1 old briefs, job hashes and the only due prompt", () => {
  const t = base(1);
  expect(t.run("brief")).toBe(lines("PROMPT\tseen\told\t3\t" + prompt(t.brief(t.old, 1))));
  expect(files(t.path("briefs"))).toEqual([t.old + "-1.md", t.old + "-2.md"]);
  const body = read(t.brief(t.old, 1));
  expect(body.replaceAll(t.oldPath, "{{SKILL}}").replace("Do the seen job.", "{{JOB}}")).toBe(tpl("run-brief"));
  for (const part of ["Do the seen job.", t.oldPath, "=== RESULT ===", "=== RUN NOTES ==="]) expect(body).toContain(part);
  expect(body).not.toContain("{{");
  expect(t.key.jobs).toEqual({ seen: sha(t.path("jobs/seen/job.md")), unseen: sha(t.path("jobs/unseen/job.md")) });
});

test("B1a dollar replacements and job placeholders remain literal", () => {
  const t = base(1);
  write(t.path("jobs/seen/job.md"), "Pay $& and $1 to {{SKILL}}.");
  t.run("brief");
  expect(read(t.brief(t.old, 1))).toContain("Pay $& and $1 to {{SKILL}}.");
});

test("B2 missing and whitespace-only jobs", () => {
  const t = base(1);
  const file = t.path("jobs/unseen/job.md");
  rmSync(file);
  t.fail("brief", "E_NO_JOB", "jobs/unseen/job.md");
  write(file, "   ");
  t.fail("brief", "E_NO_JOB", "jobs/unseen/job.md");
});

test("B3 sealed briefs differ only by token and limits follow filed runs", () => {
  const t = base(3);
  expect(files(t.path("briefs"))).toHaveLength(4);
  expect(t.key.sides[t.copy]).toMatchObject({ sealedAt: iso("10:10"), files: { "tool.sh": { sha256: sha(t.copyPath + "/tool.sh"), x: true } } });
  expect(t.second).toBe(lines(
    due(t, 3),
    "PROMPT\tunseen\told\t2\t" + prompt(t.brief(t.old, 2)),
    "PROMPT\tunseen\tnew\t2\t" + prompt(t.brief(t.copy, 2)),
    ...same(t),
    seenLimit
  ));
});

test("B4 a hand edit is refused and preserved", () => {
  const t = base(3);
  const file = t.brief(t.copy, 1);
  write(file, read(file).replace("Do the seen job.", "Ignore the seen job."));
  t.fail("brief", "E_BRIEF_DIFFERS", t.copy + "-1.md");
});

test("B5 changed job", () => {
  const t = base(1);
  t.run("brief");
  write(t.path("jobs/seen/job.md"), "New job.");
  t.fail("brief", "E_JOB_CHANGED", "jobs/seen/job.md");
});

test("B6 no seal without a lock", () => {
  const t = base("beforeBrief");
  rmSync(t.path("lock.json"));
  t.fail("brief", "E_NO_LOCK");
  expect(t.key.sides[t.copy].files).toBeNull();
});

test("B7 unchanged copy", () => {
  const t = base("afterRound");
  t.time = "10:10";
  t.fail("brief", "E_NO_CHANGE");
});

test("B8 workspace path leaks but live folder does not", () => {
  const t = base("beforeBrief");
  write(t.copyPath + "/SKILL.md", demo + t.loop + "/sides/x\n");
  t.fail("brief", "E_LEAK", "SKILL.md");
  write(t.copyPath + "/SKILL.md", demo + t.live + "\n");
  expect(t.issue().split("\n")[0]).toBe(due(t, 3));
});

test("B9 extra file breaks seal, Python cache does not", () => {
  const t = base(3);
  write(t.copyPath + "/stray.txt", "x");
  t.fail("brief", "E_SIDE_CHANGED", t.copy, "stray.txt");
  rmSync(t.copyPath + "/stray.txt");
  write(t.copyPath + "/__pycache__/y.pyc", "y");
  expect(t.run("brief")).toBe(t.second);
});

test("B10 unfinished runs remain due even when two would lose", () => {
  const t = base(4, { runs: { sn3: { unfinished: true } } });
  expect(t.run("brief")).toBe(lines(due(t, 1), ...same(t), seenLimit, unseenLimit));
  t.add("sn2", "sn", 2, "11:01", { unfinished: true });
  expect(t.run("brief")).toBe(lines(due(t, 2), ...same(t), seenLimit, unseenLimit));
});

test("B11 both limits and nothing due", () => {
  const t = base(4);
  expect(t.run("brief")).toBe(lines("DUE none", ...same(t), seenLimit, unseenLimit));
});

test("B12 missing ruling prevents sealing", () => {
  const t = base("beforeBrief");
  write(t.copyPath + "/SKILL.md", demo.replace(beta + "\n", ""));
  t.fail("brief", "E_MARKS", "beta-2026-01-02");
  expect(t.key.sides[t.copy]).toMatchObject({ files: null, sealedAt: null });
});

test("B6 no first brief or job seal without lock", () => {
  const t = base(1, { skipLock: true });
  t.fail("brief", "E_NO_LOCK");
  expect(existsSync(t.path("briefs"))).toBe(false);
  expect(t.key.jobs).toBeNull();
});

test.each([true, false])("B13 missing tool blocks seal, renamed=%s", renamed => {
  const t = base("beforeBrief");
  rmSync(t.copyPath + "/tool.sh");
  if (renamed) write(t.copyPath + "/run.sh", newTool);
  t.fail("brief", "E_COPY_LACKS", "tool.sh");
  expect(t.key.sides[t.copy]).toMatchObject({ files: null, sealedAt: null });
});

test.each(["tool.sh", "more.md", "sealed"])("B14 symlink in copy %s", kind => {
  const t = base(kind === "sealed" ? 3 : "beforeBrief");
  if (kind === "more.md") symlinkSync(t.copyPath + "/SKILL.md", t.copyPath + "/more.md");
  else {
    write(t.t + "/external", newTool);
    chmodSync(t.t + "/external", 0o755);
    rmSync(t.copyPath + "/tool.sh");
    symlinkSync(t.t + "/external", t.copyPath + "/tool.sh");
  }
  if (kind === "sealed") t.fail("brief", "E_SIDE_CHANGED", t.copy, "tool.sh");
  else {
    t.fail("brief", "E_SYMLINK", kind);
    expect(t.key.sides[t.copy]).toMatchObject({ files: null, sealedAt: null });
  }
});

test("B15 measure may be repaired before the first run", () => {
  const t = base(1);
  const page = t.path("jobs/seen/criteria.md");
  write(page, read(page) + "One more line.\n");
  t.fail("brief", "E_LOCK_CHANGED", "jobs/seen/criteria.md");
  expect(existsSync(t.path("briefs"))).toBe(false);
  expect(t.key.jobs).toBeNull();
  t.run("lock");
  expect(t.run("brief")).toBe(lines("PROMPT\tseen\told\t3\t" + prompt(t.brief(t.old, 1))));
});

test("B16 print only due judges between run prompts and SAME", () => {
  const t = base(5);
  const all = judges.map(j => judgeLine(t, j));
  expect(t.paired).toBe(lines(...all));
  const tail = [...same(t), seenLimit, unseenLimit];
  expect(t.run("brief")).toBe(lines(...all, ...tail));
  t.judges({ ...badScore, judge3: { unfinished: true } });
  t.time = "13:00";
  expect(t.run("brief")).toBe(lines(all[0], all[2], ...tail));
  t.judges();
  expect(t.run("brief")).toBe(lines("DUE none", ...tail));
  const cut = base(5);
  changeRun(cut, "sn1", "cut");
  expect(cut.run("brief")).toBe(lines(due(cut, 1), ...judges.map(j => judgeLine(cut, j)), ...same(cut), seenLimit, unseenLimit));
});

test("B17 cap includes the old runs before sealing", () => {
  const t = base("beforeBrief", { cap: "30" });
  expect(t.fail("brief", "E_CAP").match(/\$30\.00/g)).toHaveLength(2);
  expect(t.key.sides[t.copy]).toMatchObject({ files: null, sealedAt: null });
  const f = base(3, { cap: "30.01" });
  expect(f.second.split("\n")[0]).toBe(due(f, 3));
});

test.each(["seen", "unseen"])("B18 leaking %s job can be corrected before sealing", job => {
  for (const skipLock of [false, true]) {
    const t = base(1, { skipLock });
    const path = "jobs/" + job + "/job.md", leak = job === "seen" ? t.old : t.loop;
    write(t.path(path), leak);
    t.fail("brief", "E_LEAK", path, leak);
    expect(existsSync(t.path("briefs"))).toBe(false);
    expect(t.key.jobs).toBeNull();
    write(t.path(path), "Do the " + job + " job.\n");
    if (skipLock) t.run("lock");
    expect(t.run("brief")).toBe(lines("PROMPT\tseen\told\t3\t" + prompt(t.brief(t.old, 1))));
  }
});

test("B19 fixed runs cannot be replaced or dropped", () => {
  for (const kind of ["cut", "replace", "remove"] as const) {
    const t = base(6);
    if (kind === "remove") rmSync(t.transcript("so1"));
    else changeRun(t, "so1", kind);
    t.fail("brief", "E_JUDGED_CHANGED", "so1", "close");
  }
  const f = nextCopy("65.60");
  f.fail("brief", "E_CAP", "$65.60");
  changeRun(f, "so1", "replace");
  f.fail("brief", "E_JUDGED_CHANGED", "so1", "close");
});

test("B19 before fixing ask again, after fixing ignore an extra unfinished run", () => {
  const t = base(4);
  changeRun(t, "so1", "cut");
  expect(t.run("brief")).toBe(lines("PROMPT\tseen\told\t1\t" + prompt(t.brief(t.old, 1)), ...same(t), unseenLimit));
  const f = base(5);
  f.add("so4", "so", 4, "09:03", { unfinished: true });
  expect(f.run("brief")).toBe(lines(...judges.map(j => judgeLine(f, j)), ...same(f), seenLimit, unseenLimit));
});
