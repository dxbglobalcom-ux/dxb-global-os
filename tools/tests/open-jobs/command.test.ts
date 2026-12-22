import { beforeEach, expect, it } from "vitest";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { a, b, cli, day, first, job, read, temp } from "./support/fixtures";

let path: string;
beforeEach(() => {
  path = join(temp(), "jobs.json");
});
function run(status: number, args: string[], session?: string) {
  const result = cli(path, args, session);
  expect(result.status, result.stderr).toBe(status);
  if (status) {
    expect(result.stderr.trim()).toMatch(/^[^\r\n]+$/);
    expect(result.stderr).not.toContain("node:internal");
  }
  return (status ? result.stderr : result.stdout).trim();
}
const jobs = () => JSON.parse(read(path)).jobs;
const seed = () => writeFileSync(path, JSON.stringify({ version: 1, jobs: [job] }));

it("11. all help forms succeed and describe the commands", () => {
  for (const args of [[], ["--help"], ["help"]]) {
    const help = run(0, args);
    for (const word of ["list", "show", "add", "link", "set", "ready"]) expect(help).toContain(word);
  }
});
it("11. incorrect usage exits 2, rule failures exit 1 with a one-line explanation", () => {
  seed();
  for (const args of [["other"], ["list", "--other"], ["show"], ["set"], ["link"], ["ready"], ["add"]])
    run(2, args);
  run(1, ["show", "missing"]);
  for (const args of [
    ["done", "atlas"],
    ["set", "atlas", "--state", "done"],
  ]) {
    const reason = run(1, args);
    expect(reason).toMatch(/only/i);
    expect(reason).toMatch(/click/i);
    expect(jobs()).toEqual([job]);
  }
});
it("11. listing separates completed jobs, show includes history in both formats", () => {
  expect(run(0, ["list"])).toMatch(/^[^\n]+$/);
  expect(JSON.parse(run(0, ["list", "--json"]))).toEqual([]);
  const done = {
    ...job,
    id: "closed",
    title: "Closed",
    state: "done",
    log: [...job.log, { who: "ceo", at: first, change: "finished", from: "open" }],
  };
  writeFileSync(path, JSON.stringify({ version: 1, jobs: [job, done] }));
  const line = run(0, ["list"]);
  expect(line).not.toMatch(/closed|\n/i);
  for (const word of ["atlas", "Atlas", "open", "later", "diger"]) expect(line).toContain(word);
  expect(run(0, ["list", "--all"]).split("\n")).toHaveLength(2);
  expect(JSON.parse(run(0, ["list", "--json"]))).toEqual([job]);
  expect(JSON.parse(run(0, ["list", "--all", "--json"]))).toEqual([job, done]);
  expect(JSON.parse(run(0, ["show", "closed", "--json"]))).toEqual(done);
  expect(run(0, ["show", "closed"])).toMatch(/finished/);
});
it("12. link needs an explicit talk when there is no session variable", () => {
  seed();
  run(2, ["link", "atlas"]);
  expect(jobs()).toEqual([job]);
  run(0, ["link", "atlas", b]);
  expect(jobs()[0].talks).toEqual([b]);
});
it("13. every record command fails on broken bytes without rewriting them", () => {
  const broken = '{"version":1,"jobs":[\n  ';
  writeFileSync(path, broken);
  for (const args of [
    ["list"],
    ["show", "atlas"],
    ["add", "Item"],
    ["set", "atlas", "--left", "Check"],
    ["link", "atlas", a],
    ["ready", "atlas"],
    ["done", "atlas"],
  ]) {
    run(1, args);
    expect(read(path)).toBe(broken);
  }
});
it("14. changes are visible on return, flags and writer attribution survive across calls", () => {
  expect(
    run(
      0,
      [
        "add",
        "Sample job",
        "--id",
        "sample",
        "--area",
        "temel",
        "--what",
        "Build",
        "--left",
        "Check",
        "--next",
        "Ask",
        "--turn",
        "ours",
        "--started",
        day,
        "--last-talked",
        first,
        "--source",
        "a.md",
        "--source",
        "docs/b.md",
      ],
      "not-a-session",
    ),
  ).toBe("sample");
  expect(jobs()).toEqual([
    {
      ...job,
      id: "sample",
      title: "Sample job",
      area: "temel",
      what: "Build",
      left: "Check",
      next: "Ask",
      turn: "ours",
      sources: ["a.md", "docs/b.md"],
      log: [{ who: "session", at: expect.any(String), change: "added" }],
    },
  ]);
  run(0, ["set", "sample", "--source", "c.md", "--title", "New", "--state", "waits_for_his_eye"], a);
  expect(jobs()[0]).toMatchObject({ sources: ["c.md"], title: "New", state: "waits_for_his_eye" });
  expect(jobs()[0].log.at(-1)).toMatchObject({ who: a, change: "changed" });
  run(0, ["link", "sample"], b);
  expect(jobs()[0].talks).toEqual([b]);
  run(0, ["ready", "sample"]);
  expect(jobs()[0]).toMatchObject({ turn: "his", state: "waits_for_his_eye" });
  expect(jobs()[0].log.at(-1)).toMatchObject({ change: "ready", who: "session" });
});
