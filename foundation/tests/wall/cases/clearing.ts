import assert from "node:assert/strict";
import { existsSync, rmSync } from "node:fs";
import { openWall } from "../fixtures/contract.ts";
import { intercept } from "../fixtures/filesystem.ts";
import { bounded, until } from "../fixtures/limits.ts";
import { observe } from "../fixtures/observe.ts";
import { launchText } from "../fixtures/reply.ts";
import { ask, cleared, folder, owner, pass, refused } from "../fixtures/seat.ts";

const resources = () => process.getActiveResourcesInfo().filter(s => /Process|Server|Socket/.test(s)).sort();
const before = resources();
const temporary = new Set<string>();
let refusedLaunch = false;
let injected = "";
intercept(["mkdtemp", "mkdir"], (path, result) => {
  const name = typeof result === "string" ? result : path;
  if (name.startsWith("/tmp/")) temporary.add(name);
  return result;
});
// Report an I/O failure *after* removing the first directory. Thus nothing
// obstructs any later step, and there is no unreachable residue on failure.
intercept(["rm", "rmdir"], (path, value) => {
  if (refusedLaunch && !injected && (path === folder || temporary.has(path))) {
    injected = path;
    throw Object.assign(Error("planted clearing failure"), { code: "EIO" });
  }
  return value;
});
observe((launch, room) => {
  if (!room.startsWith("hand-")) return;
  refusedLaunch = true;
  launch.file = "/bin/sh";
  launch.args = [launch.file, "-c", 'printf %s "$1" >&2; exit 23', "launch", launchText];
});
try {
  const message = await bounded("original launch refusal during clearing", refused("not_cleared", () => openWall(ask)));
  assert(injected, "first directory removal never reported EIO");
  assert(/^wall\.not_cleared (?:folder|place) wall\.not_started /.test(message), "the failed removal is not said: " + message);
  assert(message.endsWith(launchText.slice(-300)), "lost launch cause: " + message);
  assert(!existsSync(folder), "part folder left after clearing " + injected);
  for (const path of temporary) {
    assert(path.startsWith("/tmp/dxb-seat-" + owner + "-"), "scratch lacks owner");
    assert(!existsSync(path), "scratch left after clearing " + injected);
  }
  cleared("failed clearing " + injected);
  await until("process, socket and listener cleanup", () => JSON.stringify(resources()) === JSON.stringify(before));
} finally {
  for (const path of temporary) {
    if (path.startsWith("/tmp/dxb-seat-" + owner + "-")) rmSync(path, { force: true, recursive: true });
  }
}
pass();
