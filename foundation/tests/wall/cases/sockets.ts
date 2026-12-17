import assert from "node:assert/strict";
import { once } from "node:events";
import { execFileSync, spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { bounded, limit } from "../fixtures/limits.ts";
import { openWall } from "../fixtures/contract.ts";
import { existsSync } from "node:fs";
import { ask, cleared, fixture, folder, pass, ready, refused, shell, source, using, variant } from "../fixtures/seat.ts";

// Exercise the refusal path separately from the real socket observations.
// Keep the startup handshake and all other findings from the first hand.
// Vary the finding so a fixed "filtered" message cannot pass both.
async function firstTry(field: "filtered" | "confined", value: boolean) {
  const parse = JSON.parse;
  let replaced = false;
  JSON.parse = (text, reviver) => {
    const found = parse(text, reviver);
    if (!replaced && found?.filtered === true && "networks" in found && "userSpace" in found) {
      replaced = true;
      found[field] = value;
    }
    return found;
  };
  try {
    const message = await refused("not_tight", () => openWall({ ...ask, folder: folder + "-probe" }));
    cleared("wall.not_tight " + field);
    assert(!existsSync(folder + "-probe"), "wall.not_tight left the part folder");
    assert(replaced, "opening probe did not report filtered");
    assert.match(message, new RegExp("\\b" + field + "\\b"), "missing " + field + " in " + message);
  } finally { JSON.parse = parse; }
}

const args = ["-B", fixture("sockets.py")];
const listener = spawn("/usr/bin/python3", [...args, "listen", String(limit.case / 1000)],
  { stdio: ["pipe", "pipe", "inherit"], timeout: limit.case, killSignal: "SIGKILL" });
const exit = once(listener, "exit");
try {
  const lines = createInterface({ input: listener.stdout });
  const reply = await bounded("private VSOCK port", Promise.race([once(lines, "line"), exit]), limit.tool);
  const port = Number(reply[0]);
  assert(Number.isInteger(port) && port > 0 && port < 0xffffffff, "VSOCK listener failed: " + reply);
  const seconds = limit.tool / 1000;
  const control = JSON.parse(execFileSync("/usr/bin/python3", [...args, String(port), String(seconds)],
    { encoding: "utf8", timeout: limit.event }));
  for (const cid of [1, 2]) assert.equal(control["echo-" + cid], true, "host VSOCK echo CID " + cid);

  await using(async wall => {
    const head = await ready(wall);
    const probe = `room_probe = (${port}, ${seconds})\n` + source("sockets.py");
    const seen = variant === "head" ? await head.receive({ probe }) :
      JSON.parse(await shell(wall, "python3 - <<'PY'\ndef send(x): print(json.dumps(x))\n" + probe + "\nPY"));
    assert.equal(listener.exitCode, null, "listener exited before negative probe");
    assert.equal(listener.signalCode, null, "listener was killed before negative probe");
    const expected: Record<string, boolean | number> = { "echo-1": false, "echo-2": false };
    for (const family of [1, 2, 10, 16, 40, 29]) {
      const allowed = [1, 2, 10, 16].includes(family);
      for (const call of ["socket", "pair"]) {
        for (const high of [0, 1]) {
          const key = family + "/" + call + "/high=" + high;
          const outside = control[key];
          if (call === "socket" && family !== 29) assert.equal(outside, 0, "host control " + key);
          // Linux itself does not implement pairs for every family. Match
          // its own answer for allowed kinds and require EPERM for the rest.
          assert.notEqual(outside, 1, "host control already refused with EPERM: " + key);
          expected[key] = allowed ? outside : 1;
        }
      }
    }
    assert.deepEqual(seen, expected, variant + " socket results " + JSON.stringify(seen));
  });
  if (variant === "hand") {
    await firstTry("filtered", control["40/socket/high=0"] === 1); // EPERM
    await firstTry("confined", false);
  }
} finally {
  listener.stdin.end();
  try { await bounded("VSOCK listener exit", exit, limit.tool); }
  finally { if (listener.exitCode === null && !listener.signalCode) listener.kill("SIGKILL"); }
}
pass();
