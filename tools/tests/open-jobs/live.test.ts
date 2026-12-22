import { expect, it } from "vitest";
import { join } from "node:path";
import { unlinkSync, writeFileSync } from "node:fs";
import { a, b, c, d, first, last, liveFixture, load, temp } from "./support/fixtures";

const dirs = () => ({ liveDir: temp(), procDir: temp(), cwd: temp() });
it("24. matches field 22 after a complex process name, cwd and entrypoint", async () => {
  const { openTalks } = await load("live");
  const f = dirs();
  liveFixture(f, 101, a, "busy");
  liveFixture(f, 102, b, "idle", { procStart: 21 });
  liveFixture(f, 103, c, "busy", { cwd: join(f.cwd, "other") });
  liveFixture(f, 104, d, "idle", { entrypoint: "sdk-helper" });
  expect([...openTalks(f).keys()]).toEqual([a]);
  unlinkSync(join(f.procDir, "101", "stat"));
  expect(openTalks(f).size).toBe(0);
});
it("25. missing and half-written files are harmless and later updates win over directory order", async () => {
  const { openTalks } = await load("live");
  const f = dirs();
  expect(openTalks({ ...f, liveDir: join(f.liveDir, "absent") })).toEqual(new Map());
  writeFileSync(join(f.liveDir, "100.json"), '{"pid":');
  liveFixture(f, 101, a, "busy", { updatedAt: Date.parse(last) });
  liveFixture(f, 102, a, "idle");
  liveFixture(f, 103, b, "idle");
  liveFixture(f, 104, c, "waiting");
  liveFixture(f, 105, d, "other");
  const result = openTalks(f);
  expect(result.size).toBe(4);
  expect(result.get(a)).toMatchObject({ pid: 101, status: "working", at: expect.anything() });
  expect(result.get(b)).toMatchObject({ pid: 103, status: "waiting" });
  expect(result.get(c)).toMatchObject({ pid: 104, status: "waiting" });
  expect(result.get(d)).toMatchObject({ pid: 105, status: "open" });
  liveFixture(f, 106, a, "idle", { updatedAt: Date.parse(first) - 1000 });
  expect(openTalks(f).get(a).pid).toBe(101);
});
