import assert from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";
import { openWall } from "../fixtures/contract.ts";
import { bounded, limit } from "../fixtures/limits.ts";
import { scopes } from "../fixtures/scopes.ts";
import { ask, folder, owner, pass, ready, start, variant } from "../fixtures/seat.ts";

let inWindow = 0;
for (let i = 0; inWindow < 30 && i < 60; i++) {
  const offset = (i % 6) * 8;
  const label = `${variant} turn ${i + 1}, close after ${offset} ms`;
  const wall = await openWall({ ...ask, folder: folder + i });
  if (variant === "hand") await ready(wall);
  const started = performance.now();
  const hand = variant === "hand" ? wall.shell("sleep " + limit.case / 1000) : undefined;
  if (!hand) start(wall).send({ hold: true });
  if (offset) await delay(offset);
  const elapsed = Math.round(performance.now() - started);
  const pending = wall.close();
  if (elapsed < 50) inWindow++;
  try {
    await bounded(label + " (actual " + elapsed + " ms)", pending, limit.close);
  } catch (error) {
    throw Error(label + " scopes at failure: " + JSON.stringify(scopes(owner)), { cause: error });
  }
  assert.deepEqual(scopes(owner), [], label + " at close");
  await delay(limit.lateScope);
  assert.deepEqual(scopes(owner), [], label + " half a second later");
  assert.equal((await bounded(label, wall.ended)).by, "closed", label);
  if (hand) assert.equal((await bounded(label, hand)).stopped, "closed", label);
}
assert.equal(inWindow, 30, variant + ": not enough starts within 50 ms");
pass();
