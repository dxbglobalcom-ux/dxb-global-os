import assert from "node:assert/strict";
import { ask, folder, owner, pass, ready, refused, using, variant, waitFor } from "../fixtures/seat.ts";
import { openWall } from "../fixtures/contract.ts";
import { existsSync } from "node:fs";
import { scopes } from "../fixtures/scopes.ts";
import { fault } from "../fixtures/reply.ts";
import { gate } from "../fixtures/orders.ts";
import { bounded } from "../fixtures/limits.ts";

if (variant === "opening") {
  const reached = fault("start");
  await refused("not_started", () => openWall(ask));
  assert(reached(), "initial probe never launched");
  assert(!existsSync(folder), "failed first probe left the part folder");
  assert.deepEqual(scopes(owner), []);
} else {
  await using(async wall => {
    await ready(wall);
    const reached = fault("start", "look");
    if (variant === "file") {
      const stalled = fault("time");
      const answer = await bounded("active file hand under disk stop", wall.write("file", "held"));
      assert.deepEqual(answer, { ok: false, why: "disk" });
      assert(stalled() && reached());
      assert.equal((await wall.ended).by, "disk");
      return;
    }
    const running = [0, 1, 2, 3].map(i => wall.shell(gate(i)));
    await waitFor("entered0", "entered1", "entered2", "entered3");
    const file = wall.write("late", "late");
    assert.equal((await bounded("unanswered disk look", wall.ended)).by, "disk");
    assert(reached(), "no periodic look started");
    for (const result of await Promise.all(running)) assert.equal(result.stopped, "disk");
    const answer = await file;
    assert(!answer.ok && ["disk", "closed"].includes(answer.why), JSON.stringify(answer));
    assert(!existsSync(folder + "/late"));
  });
}
pass();
