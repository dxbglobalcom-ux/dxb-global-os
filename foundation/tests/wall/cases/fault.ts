import assert from "node:assert/strict";
import { pass, ready, shell, start, using, variant } from "../fixtures/seat.ts";
import { fault, launchText } from "../fixtures/reply.ts";
import { limit, bounded } from "../fixtures/limits.ts";

await using(async wall => {
  if (variant === "head") {
    const applied = fault("start", "head");
    start(wall).send({ emit: "held input" });
    const end = await bounded("head startup", wall.ended);
    assert.equal(end.by, "start");
    assert(end.said.includes(launchText.slice(-300)), "launch diagnostic missing: " + JSON.stringify(end));
    assert(applied());
    return;
  }
  await ready(wall);
  assert.deepEqual(await wall.write("example", "abc"), { ok: true, bytes: 3 });
  const applied = fault(variant === "shell" ? "start" : variant);
  if (variant === "shell") {
    const result = await bounded("shell startup", wall.shell(":"));
    assert.equal(result.stopped, "start");
    assert.equal(result.exit, null);
  } else {
    const why = ["machine", "time", "start"].includes(variant) ? variant : "failed";
    const result = await bounded("file hand " + variant, wall.write("example", "abc"), limit.case - limit.tool);
    assert.deepEqual(result, { ok: false, why }, variant);
  }
  assert(applied(), "test did not reach the " + variant + " seam");
  assert.equal(await shell(wall, "printf alive"), "alive");
});
pass();
