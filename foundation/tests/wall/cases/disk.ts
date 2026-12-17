import assert from "node:assert/strict";
import fs, { writeFileSync } from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { dirname } from "node:path";
import { freeSpace } from "../fixtures/filesystem.ts";
import { bounded, limit } from "../fixtures/limits.ts";
import { openWall } from "../fixtures/contract.ts";
import { gate } from "../fixtures/orders.ts";
import { live } from "../fixtures/scopes.ts";
import { ask, cleared, folder, owner, pass, ready, refused, shell, using, variant, waitFor } from "../fixtures/seat.ts";

// Keep reporting just this box's observed scope after its real disappearance.
// No other scope is touched. Restore the real observation in finally.
function lingering(path: string) {
  const { existsSync: exists, statSync: stat } = fs;
  let observed = false;
  const stays = () => !exists(path) && (observed = true);
  fs.existsSync = candidate => exists(candidate) || (candidate === path && stays());
  Reflect.set(fs, "statSync", (candidate: fs.PathLike, options?: fs.StatSyncOptions) =>
    stat(candidate === path && stays() ? dirname(path) : candidate, options));
  syncBuiltinESMExports();
  return () => {
    fs.existsSync = exists;
    Reflect.set(fs, "statSync", stat);
    syncBuiltinESMExports();
    assert(observed, "the ended box's absent scope was never checked");
  };
}

async function stuckAtClose() {
  const wall = await openWall(ask);
  let restore = () => {};
  try {
    await ready(wall);
    const heads = live(owner, "head");
    assert.equal(heads.length, 1, "control: expected one live head");
    restore = lingering(heads[0]);
    const began = performance.now();
    await bounded("close with a lingering scope", refused("still_alive", () => wall.close()));
    const elapsed = performance.now() - began;
    assert(elapsed >= limit.lingering - limit.clockSlack, "premature wall.still_alive after " + elapsed + " ms");
  } finally { restore(); }
  cleared("first wall.still_alive");
  // Even with the real scope gone, a later caller cannot collect the part.
  await bounded("second close after restoring scope", refused("still_alive", () => wall.close()));
  cleared("repeated wall.still_alive");
}

if (variant === "stuck") await stuckAtClose();
else await using(async wall => {
  await ready(wall);
  assert.equal(await shell(wall, "echo control"), "control\n");
  const running = wall.shell(gate(0));
  await waitFor("entered0");
  let restore = () => {};
  if (variant === "free") {
    const measured = freeSpace(0);
    restore = () => assert(measured(), "no free-space measurement intercepted");
  } else {
    const hands = live(owner, "hand");
    assert.equal(hands.length, 1, "control: expected one live hand");
    restore = lingering(hands[0]);
    writeFileSync(folder + "/release0", "");
  }
  try {
    const end = await bounded("disk cause " + variant, wall.ended);
    assert.equal(end.by, "disk", JSON.stringify(end));
    assert.equal(end.said, variant, JSON.stringify(end));
  } finally { restore(); }
  const answer = await bounded("hand after " + variant, running);
  if (variant === "free") assert.equal(answer.stopped, "disk", JSON.stringify(answer));
});
pass();
