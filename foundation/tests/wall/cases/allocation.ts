import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { limit } from "../fixtures/limits.ts";
import { fixture, pass, ready, shell, source, using } from "../fixtures/seat.ts";

const control = execFileSync("/usr/bin/python3", ["-B", fixture("allocation.py"), "control"],
  { timeout: limit.tool, encoding: "utf8" });
assert.equal(control, "allocated\n", "ordinary allocation control");

await using(async wall => {
  const errors: string[] = [];
  const head = await ready(wall, { stderr: (chunk: string) => errors.push(chunk) });
  const probe = source("allocation.py");
  assert.equal(await shell(wall, "python3 -B - hand <<'PY'\n" + probe + "\nPY"), "allocated\n", "hand allocation");
  try {
    assert.equal(await head.receive({ probe }), "allocated", "head allocation");
  } catch (cause) {
    throw Error("head allocation: " + errors.join(""), { cause });
  }
});
pass();
