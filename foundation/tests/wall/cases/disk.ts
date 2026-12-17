import assert from "node:assert/strict";
import fs, { writeFileSync } from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { dirname } from "node:path";
import { intercept } from "../fixtures/filesystem.ts";
import { bounded } from "../fixtures/limits.ts";
import { gate } from "../fixtures/orders.ts";
import { live } from "../fixtures/scopes.ts";
import { folder, owner, pass, ready, shell, using, variant, waitFor } from "../fixtures/seat.ts";

// Keep reporting just this hand's observed scope after its real disappearance.
// No other scope is touched. Undo the observation before close.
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
    assert(observed, "the ended hand's absent scope was never checked");
  };
}

await using(async wall => {
  await ready(wall);
  assert.equal(await shell(wall, "echo control"), "control\n");
  const running = wall.shell(gate(0));
  await waitFor("entered0");
  let restore = () => {};
  if (variant === "free") {
    let measured = false;
    intercept(["statfs"], (_path, result) => {
      measured = true;
      const stats = result as fs.StatsFs | fs.BigIntStatsFs;
      const zero = typeof stats.bavail === "bigint" ? 0n : 0;
      return { ...stats, bavail: zero, bfree: zero };
    });
    restore = () => assert(measured, "no free-space measurement intercepted");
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
