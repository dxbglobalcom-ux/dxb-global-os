import assert from "node:assert/strict";
import fs, { chmodSync, existsSync, linkSync, mkdirSync, readdirSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { Worker, parentPort, workerData } from "node:worker_threads";
import { once } from "node:events";
import { execFileSync } from "node:child_process";
import { openWall, type Fields } from "../fixtures/contract.ts";
import { ask, cleared, close, folder, marker, owner, pass, refused, root, runtime, scratch, start,
  using, variant } from "../fixtures/seat.ts";
import { freeSpace } from "../fixtures/filesystem.ts";
import { scopes } from "../fixtures/scopes.ts";
import { limit, bounded } from "../fixtures/limits.ts";

if (parentPort) {
  await refused("thread", () => openWall(workerData));
  cleared("worker refusal");
  parentPort.postMessage("thread refused");
} else {
  const values = () => readdirSync(root, { recursive: true, encoding: "utf8" }).sort();
  const quiet = () => process.getActiveResourcesInfo().filter(s => /Process|Server|Socket/.test(s)).sort();
  async function reject(input: unknown, why: string, label: string, hidden = marker) {
    const before = values();
    const existing = scratch();
    const resources = quiet();
    await refused(why, () => openWall(input), label, hidden);
    assert.deepEqual(scratch(), existing, label + ": new scratch after refusal");
    assert.deepEqual(values(), before, label + ": residue");
    assert.deepEqual(scopes(owner), [], label + ": scope");
    assert.deepEqual(quiet(), resources, label + ": open handles");
  }

  if (variant === "fields") {
    const unreadable = root + "/unreadable";
    writeFileSync(unreadable, marker, { mode: 0 });
    const data = root + "/data";
    writeFileSync(data, marker, { mode: 0o600 });
    const bad: Record<string, unknown[]> = {
      owner: ["", "A", "two-words", "a".repeat(25), "a\n", 1, null],
      hands: [["edit", "edit"], ["other"], [1], "read", {}, null, []],
      folder: [null, 1, "", "relative", folder + "\0"],
      runtime: [false, "", "relative", root, folder, data, runtime + "\0"],
      login: [null, 1, {}, { token: marker, file: data }, { token: marker, extra: 1 },
        ...[false, "", " ", "é", marker + "\n", marker + "\0", marker + "\x7f", marker.repeat(128) + "!"]
          .map(token => ({ token })), ...[1, "", "data", folder, root, unreadable].map(file => ({ file }))],
      maker: [null, 3, "", "x", "x:1:2", ":1", "x:", "x:0", "x:65536", "x:-1", "x:3.2",
        "x:1\n", "x: 1", "x/y:2", "x_y:3", "[::1]:3", "x@x:2", "x\0:2", "x:1x"],
    };
    for (const input of [null, [], 1, { ...ask, bind: root }]) await reject(input, "ask", "wrong envelope");
    const names = Object.keys(bad);
    for (const [i, field] of names.entries()) {
      const missing: Fields = { ...ask };
      delete missing[field];
      await reject(missing, "ask", "missing " + field);
      for (const [j, value] of bad[field].entries()) {
        const file = (value as { file?: unknown } | null)?.file;
        await reject({ ...ask, [field]: value }, field === "hands" && Array.isArray(value) && !value.length ?
          "folder" : field, field + " invalid example " + j, typeof file === "string" && file.startsWith("/") ? file : marker);
      }
      for (const later of names.slice(i + 1)) {
        await reject({ ...ask, [field]: bad[field][0], [later]: bad[later][0] }, field, field + " before " + later);
      }
    }
    await using(async () => {}, { runtime: null, owner: "0", login: { token: "!" }, maker: "a-b.X9:65535" });
    await using(async () => {}, { hands: [], folder: null, owner: owner.padEnd(24, "0"), login: { token: "~".repeat(4096) } });
  } else if (variant === "reserve") {
    const measured = freeSpace(150 * 1024 ** 3 - 1);
    await reject(ask, "disk", "one block below 150 GiB");
    assert(measured(), "opening did not measure free blocks");
  } else if (variant === "parents") {
    const parts = root + "/parts";
    mkdirSync(parts + "/dir");
    writeFileSync(parts + "/file", "stood");
    symlinkSync(parts, root + "/link");
    symlinkSync("absent", parts + "/dangling");
    mkdirSync(root + "/.hidden");
    for (const mode of [0o720, 0o702]) {
      chmodSync(parts, mode);
      await reject(ask, "folder", "writable parent " + mode.toString(8));
    }
    chmodSync(parts, 0o700);
    // Fail before even a wrong wall can create a directory outside this trial.
    const unsafe: string[] = [];
    for (const [object, method] of [[fs, "mkdir"], [fs, "mkdirSync"], [fs.promises, "mkdir"]] as const) {
      const original = Reflect.get(object, method);
      Reflect.set(object, method, new Proxy(original, { apply(fn, receiver, args) {
        if (!String(args[0]).startsWith(root + "/")) {
          unsafe.push(String(args[0]));
          throw Error("attempted creation outside trial");
        }
        return Reflect.apply(fn, receiver, args);
      } }));
    }
    syncBuiltinESMExports();
    for (const path of ["dir", "file", "dangling", "dir/../x", "missing/x", "file/x", "one/", "/one", "./one"]
      .map(s => parts + "/" + s).concat([root + "/link/x", root + "/.hidden/x", root + "/x",
        "/usr/" + owner, "/run/user/" + process.getuid!() + "/" + owner, import.meta.dirname + "/" + owner])) {
      await reject({ ...ask, folder: path }, "folder", path);
      assert.deepEqual(unsafe, []);
    }
  } else if (variant === "race") {
    const answers = await Promise.allSettled([openWall(ask), openWall(ask)]);
    const winners = answers.filter(a => a.status === "fulfilled");
    try {
      assert.equal(winners.length, 1, JSON.stringify(answers));
      const loser = answers.find(a => a.status === "rejected")!;
      await refused("folder", () => { throw loser.reason; });
      assert.deepEqual(readdirSync(folder), []);
      assert.equal(statSync(folder).mode & 0o777, 0o700);
      assert.equal(statSync(folder).uid, process.getuid!());
      await reject({ ...ask, folder: folder + "/nested" }, "folder", "open part");
    } finally { await Promise.all(winners.map(a => close(a.value))); }
    cleared("race winner and loser");
    assert(existsSync(folder));
    await reject(ask, "folder", "second use of closed part");
  } else if (variant === "thread") {
    const worker = new Worker(new URL(import.meta.url), { workerData: ask });
    try { assert.deepEqual(await bounded("worker", once(worker, "message")), ["thread refused"]); }
    finally { await worker.terminate(); }
    assert(!existsSync(folder));
    assert.deepEqual(scopes(owner), []);
  } else {
    const original = root + "/original";
    writeFileSync(original, marker);
    await using(async wall => {
      mkdirSync(folder + "/nested");
      const path = folder + "/nested/input";
      if (variant === "hard") linkSync(original, path);
      if (variant === "link") symlinkSync(original, path);
      if (variant === "fifo") execFileSync("/usr/bin/mkfifo", [path], { timeout: limit.tool });
      await refused("folder", () => start(wall));
    });
  }
  pass();
}
