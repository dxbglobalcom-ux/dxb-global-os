import { existsSync, mkdirSync, renameSync, symlinkSync } from "node:fs";
import { expect, test } from "vitest";
import { Fixture, demo, oldTool, lines, read, write, files, executable, sha, iso, tpl, initArgs } from "./fixtures";

test("S1 snapshot, executable bit, seal, project facts and templates", () => {
  const t = new Fixture();
  const out = t.init();
  expect(files(t.t + "/loops")).toEqual(["demo-20270101"]);
  expect(files(t.path("sides"))).toEqual([t.old]);
  expect(t.old).toMatch(/^[a-z][a-z0-9]{7}$/);
  expect(t.old).not.toMatch(/old|new/);
  expect(files(t.oldPath)).toEqual(["SKILL.md", "tool.sh"]);
  expect(read(t.oldPath + "/SKILL.md")).toBe(demo);
  expect(read(t.oldPath + "/tool.sh")).toBe(oldTool);
  expect(executable(t.oldPath + "/tool.sh")).toBe(true);
  expect(executable(t.oldPath + "/SKILL.md")).toBe(false);
  expect(t.key).toEqual({
    sides: {
      [t.old]: {
        side: "old",
        round: 0,
        sealedAt: iso("08:00"),
        files: {
          "SKILL.md": { sha256: sha(t.live + "/SKILL.md"), x: false },
          "tool.sh": { sha256: sha(t.live + "/tool.sh"), x: true }
        }
      }
    },
    jobs: null,
    pairs: {}, judges: {}
  });
  expect(t.info).toEqual({
    skill: "demo",
    live: t.live,
    commit: null,
    createdAt: iso("08:00"),
    runner: { model: "m-run", effort: "high" },
    round: 0,
    closed: null, cap: null
  });
  for (const job of ["seen", "unseen"]) expect(read(t.path("jobs/" + job + "/criteria.md"))).toBe(tpl("criteria"));
  expect(out).toBe(lines("LOOP " + t.loop, "OLD " + t.oldPath, "FILES 2", "COMMIT none", "CAP none"));
});

test("S2 record the live repository commit", () => {
  const t = new Fixture();
  const head = t.repository();
  expect(t.init()).toContain("COMMIT " + head + "\n");
  expect(t.info.commit).toBe(head);
});

test("S3 same-day init never overwrites a snapshot", () => {
  const t = new Fixture();
  t.init();
  write(t.live + "/SKILL.md", "changed");
  t.command(initArgs, "E_EXISTS");
});

test("S4 missing skill leaves no workspace", () => {
  const t = new Fixture();
  t.command(["init", "--skill", "nothere", "--model", "m-run", "--effort", "high"], "E_NO_SKILL");
  expect(files(t.t + "/loops")).toEqual([]);
});

test("S5 unknown runner leaves no workspace", () => {
  const t = new Fixture();
  t.command(
    ["init", "--skill", "demo", "--model", "m-none", "--effort", "high"],
    "E_PRICE_UNKNOWN",
    ["m-none"]
  );
  expect(existsSync(t.loop)).toBe(false);
});

test("S6 separate loops draw distinct tokens", () => {
  const t = new Fixture();
  for (const path of ["one", "two"]) t.ok(...initArgs, "--loop", t.t + "/" + path);
  const a = files(t.t + "/one/sides"), b = files(t.t + "/two/sides");
  expect(a).toHaveLength(1);
  expect(b).toHaveLength(1);
  expect(a[0]).not.toBe(b[0]);
});

test.each(["link.md", "pages", "gone.md", "x.pyc", "demo"])("S7 refuse live symlink %s", name => {
  const t = new Fixture();
  const path = name === "demo" ? t.live : t.live + "/" + name;
  let target = t.live + "/SKILL.md";
  if (name === "pages") mkdirSync(target = t.t + "/pages");
  if (name === "gone.md") target = t.t + "/missing";
  if (name === "demo") renameSync(t.live, target = t.t + "/actual");
  symlinkSync(target, path);
  t.command(initArgs, "E_SYMLINK", [name]);
  expect(files(t.t + "/loops")).toEqual([]);
});

test("S8 cap is numeric in the loop and printed to cents", () => {
  const t = new Fixture();
  expect(t.init("--cap", "40.5").split("\n").slice(-2)).toEqual(["CAP $40.50", ""]);
  expect(t.info.cap).toBe(40.5);
});
