import assert from "node:assert/strict";
import { closeSync, openSync } from "node:fs";
import { bounded, limit } from "../fixtures/limits.ts";
import { pass, ready, shell, using, variant } from "../fixtures/seat.ts";

await using(async wall => {
  await ready(wall);
  assert.equal(await shell(wall, "printf before"), "before");
  const spare = Number(variant);
  const held: number[] = [];
  function release() {
    while (held.length) closeSync(held.pop()!);
  }
  // The enclosing trial owns an independent process with a hard limit of 120.
  try {
    assert.throws(() => {
      for (let i = 0; i < 120; i++) held.push(openSync("/dev/null", "r"));
    }, { code: "EMFILE" });
    assert(held.length > spare, "could not plant the descriptor limit");
    for (let i = 0; i < spare; i++) closeSync(held.pop()!);
    const restored = new Promise<void>(resolve => setTimeout(() => { release(); resolve(); }, limit.restore));
    const answer = await bounded("launch with " + spare + " descriptors", wall.shell("printf unexpected"));
    await restored;
    assert.equal(answer.stopped, "start", JSON.stringify(answer));
    assert.equal(answer.exit, null);
    assert.equal(answer.out, "");
    if (wall.working) assert.equal(await shell(wall, "printf recovered"), "recovered");
    else await bounded("end after descriptor shortage", wall.ended);
  } finally { release(); }
});
pass();
