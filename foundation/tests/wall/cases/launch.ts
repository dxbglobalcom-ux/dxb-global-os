import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { folder, marker, owner, pass, ready, using, waitFor } from "../fixtures/seat.ts";
import { live, members } from "../fixtures/scopes.ts";
import { observe } from "../fixtures/observe.ts";
import { gate } from "../fixtures/orders.ts";
import { until } from "../fixtures/limits.ts";

const word = "plantedOrder" + owner;
const rooms: string[] = [];
const clean = (args: string) => {
  for (const canary of [marker, folder, word]) assert(!args.includes(canary), "launch disclosed " + canary.slice(0, 3));
};
observe(({ args, envPairs }, room) => {
  rooms.push(room);
  clean(args.join("\0"));
  for (const pair of envPairs ?? []) {
    assert(["XDG_RUNTIME_DIR", "DBUS_SESSION_BUS_ADDRESS"].includes(pair.split("=")[0]), "excess launch environment");
    clean(pair);
  }
});
await using(async wall => {
  assert(rooms.some(s => s.startsWith("hand-")), "missing opening hand");
  await ready(wall);
  const running = wall.shell(`# ${word}\n` + gate(0));
  await waitFor("entered0");
  for (const kind of ["head", "hand"]) {
    const [scope] = live(owner, kind);
    assert(scope, kind + " missing scope");
    const get = (file: string) => readFileSync(scope + "/" + file, "utf8").trim();
    assert.equal(Number(get("memory.max")), (kind === "head" ? 1 : 2) * 1024 ** 3);
    assert.equal(get("memory.swap.max"), "0");
    assert.equal(Number(get("pids.max")), kind === "head" ? 128 : 256);
    const [quota, period] = get("cpu.max").split(" ").map(Number);
    assert.equal(quota / period, 2);
    for (const pid of members(scope)) {
      try { clean(readFileSync(`/proc/${pid}/cmdline`, "utf8")); }
      catch (e) { if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e; }
    }
  }
  await until("two periodic looks while running", () => rooms.filter(s => s.startsWith("look-")).length >= 2);
  const before = rooms.length;
  writeFileSync(folder + "/release0", "");
  assert.equal((await running).exit, 0);
  assert(rooms.slice(before).some(s => s.startsWith("look-")), "missing final look");
});
pass();
