import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { base, criteria, Fixture, iso, json, sha, write } from "./fixtures";

const page = "jobs/seen/criteria.md", other = "jobs/unseen/criteria.md";
function lock(t: Fixture, time: string) {
  t.time = time;
  expect(t.run("lock")).toBe("LOCKED " + iso(time) + "\n");
  expect(json(t.path("lock.json"))).toEqual({ at: iso(time), files: { [page]: sha(t.path(page)), [other]: sha(t.path(other)) } });
}
test("L1 time and both page hashes", () => lock(base(1), "10:00"));
test("L2 each malformed page is refused before writing", () => {
  const t = base(1, { skipLock: true });
  for (const bad of [
    "# Measure\n",
    criteria + "## true · weight 3\n",
    criteria.replace("true ·", "true -"),
    criteria.replace("weight 1", "weight 0"),
    criteria + "{{WHAT}}"
  ]) {
    write(t.path(page), bad);
    t.fail("lock", "E_CRITERIA", page);
    expect(existsSync(t.path("lock.json"))).toBe(false);
  }
});

test("L3 re-lock until the first run, then preserve the lock", () => {
  const t = base(1);
  lock(t, "10:00");
  write(t.path(page), criteria + "Revised.\n");
  lock(t, "10:30");
  base(4).fail("lock", "E_LOCK_LATE", "so1");
});

test("L4 decimal weights", () => {
  const t = base(1);
  write(t.path(page), criteria.replace("weight 3", "weight 2.5"));
  lock(t, "10:00");
});

test.each([false, true])("L3 first old run fixes the measure even if unfinished=%s", unfinished => {
  const t = base("firstBrief");
  t.add("so1", "so", 1, "09:00", { unfinished });
  t.time = "10:00";
  t.fail("lock", "E_LOCK_LATE", "so1");
});

test.each([page, other])("L5 reject leaks on %s after checking criteria", file => {
  const t = base(1, { skipLock: true });
  const leak = file === page ? t.old : t.loop;
  write(t.path(file), criteria + leak);
  t.fail("lock", "E_LEAK", file, leak);
  expect(existsSync(t.path("lock.json"))).toBe(false);
  write(t.path(file), leak);
  t.fail("lock", "E_CRITERIA", file);
  write(t.path(file), criteria);
  lock(t, "08:15");
});
