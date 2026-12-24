import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { base, Fixture, initArgs, iso, yes } from "./fixtures";

test("X1 usage errors take precedence", () => {
  const t = new Fixture();
  for (const args of [
    [],
    ["unknown"],
    initArgs.slice(0, -2),
    ["lock", "--loop", t.loop, "--colour", "red"],
    ["measure", "--agent", "a", "--transcript", "b"]
  ])
    t.command(args, "usage");
});

test("X2 an empty directory is not a loop", () => {
  const t = new Fixture();
  t.command(["lock", "--loop", t.t + "/loops"], "E_NO_LOOP");
});

test("X3 closure precedes every other check", () => {
  const t = base(1);
  expect(t.run("close", "--why", "done")).toBe("CLOSED\n");
  expect(t.info.closed).toEqual({ at: iso("08:10"), why: "done" });
  for (const cmd of ["round", "brief", "lock", "pairs", "verdict", "marks"]) t.fail(cmd, "E_CLOSED");
  t.command(["install", "--loop", t.loop, "--ledger-id", yes], "E_CLOSED");
  t.command(["close", "--loop", t.loop, "--why", "again"], "E_CLOSED");
});

test("X4 root flag overrides environment", () => {
  const t = new Fixture();
  const other = t.t + "/other";
  const out = t.ok(...initArgs, "--root", other);
  expect(out.split("\n")[0]).toBe("LOOP " + other + "/demo-20270101");
  expect(existsSync(other + "/demo-20270101/loop.json")).toBe(true);
  expect(existsSync(t.loop)).toBe(false);
});

test("X5 invalid caps and misplaced check flags change nothing", () => {
  const t = new Fixture();
  for (const cap of ["0", "-5", "ten", "1.234"]) t.command([...initArgs, "--cap", cap], "usage");
  t.command(["verdict", "--loop", t.loop, "--check", "yes"], "usage");
  t.command(["brief", "--loop", t.loop, "--check"], "usage");
  // Positive controls: a parser rejecting both flags unconditionally also exits 2 above.
  t.init("--cap", "1.23");
  expect(t.info.cap).toBe(1.23);
  t.command(["verdict", "--loop", t.loop, "--check"], "E_NO_ROUND");
});
