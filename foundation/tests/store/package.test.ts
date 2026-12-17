import assert from "node:assert/strict";
import { readFileSync, readdirSync, rmSync, truncateSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { dependencies, forbidden, mutations, publicationSource, sources } from "./cases/reading.ts";
import { intact } from "./fixtures/disk.ts";
import { large } from "./fixtures/lists.ts";
import { one } from "./fixtures/peers.ts";
import { trial } from "./fixtures/trial.ts";

const directory = join(import.meta.dirname, "../../store");
const files = sources(directory);

it("no runtime packages", () => {
  for (const field of ["dependencies", "peerDependencies", "optionalDependencies"])
    assert.deepEqual(dependencies(JSON.stringify({ [field]: { pg: "*" } })), [field]);
  expect(dependencies(readFileSync(join(directory, "package.json"), "utf8"))).toStrictEqual([]);
});

it("no database, network or child process imports", () => {
  const imports = [
    'import db from "pg"', 'export * from "node:sqlite"', 'import("node:dns/promises")',
    'require("net")', 'import { spawn as run } from "node:child_process"', 'import "https"',
  ];
  for (const text of imports) assert.equal(forbidden(text).length, 1, text);
  assert.deepEqual(forbidden('// require("pg")\nimport fs from "node:fs"'), []);
  expect(files.flatMap(forbidden)).toStrictEqual([]);
});

it("no removal or rewriting of stored objects", () => {
  for (const text of [
    'rm(join(root, "objects", hash))', 'fs.renameSync(temp, join(objects, digest))',
    'import { unlink as erase } from "node:fs"; const p = join(root, "objects", hash); erase(p)',
    'const p = root + "/objects/" + hash; fs.writeFile(p, bytes)',
    'const f = await open(join(objects, hash), "r"); await f.truncate(0)',
    'open(join(root, "objects", hash), constants.O_TRUNC | constants.O_WRONLY)',
  ]) assert.equal(mutations(text).length, 1, text);
  assert.deepEqual(mutations('await link(tmp, join(objects, hash)); await unlink(tmp)'), []);
  assert.deepEqual(mutations(`
    function lookup() { const path = join(objects, hash); return readFile(path); }
    function cleanup() { const path = join(incoming, temp); unlink(path); }
  `), []);
  expect(files.flatMap(mutations)).toStrictEqual([]);
});

it("reads copy, sync and hard link calls in the package", () => {
  const required = { operations: new Set(["copy", "sync", "link"]), inverted: [] };
  const calls = ["await file.write(buf)", "await file.sync()", "await fs.link(tmp, path)", "await dir.sync()"];
  const [copy, sync, link, dir] = calls;
  assert.deepEqual(publicationSource([calls.join(";")]), required);
  for (const bad of [[copy, link, sync, dir], [sync, copy, link, dir], [copy, sync, dir, link],
    [copy, link], [sync, link, dir], [copy, sync, dir]]) {
    assert.notDeepEqual(publicationSource([bad.join(";")]), required);
  }
  expect(publicationSource(files)).toStrictEqual(required);
});

function publication(trace: string[]) {
  assert(!trace.includes("second copy"));
  const link = trace.findIndex(step => step.startsWith("link "));
  assert(link >= 0, "missing hard link");
  const [, inode, mode] = trace[link].split(" ");
  assert.equal(Number(mode), 0o400);
  const sync = trace.lastIndexOf("sync " + inode + " " + (64 << 20), link);
  assert(sync >= 0, "no completed sync of the full incoming inode before publication");
  const reads = trace.flatMap((step, index) => step.startsWith("read ") ? [index] : []);
  assert.equal(reads.reduce((sum, i) => sum + Number(trace[i].slice(5)), 0), 64 << 20, "one source pass");
  assert(reads.every(i => i < sync));
  assert(trace.indexOf("directory sync", link + 1) > link, "no completed directory sync after link");
}

it("publication control rejects reordered, incomplete and double reads", () => {
  const read = "read 67108864", sync = "sync 9 67108864", link = "link 9 256", dir = "directory sync";
  publication([read, sync, link, dir]);
  for (const wrong of [[sync, read, link, dir], [read, link, sync, dir], [read, sync, dir, link],
    [read, "second copy", sync, link, dir], [read, sync, link], [read, "sync 9 1", link, dir], [read, read, sync, link, dir]])
    expect(() => publication(wrong)).toThrow();
});

trial("one source pass, full file sync, hard link, directory sync before reply and on reuse", async (s, open) => {
  await open(s.root);
  rmSync(join(s.source, "ok.html"));
  const file = join(s.source, "movie");
  writeFileSync(file, "");
  truncateSync(file, 64 << 20);
  const first = await one(s, { action: "trace" });
  assert.deepEqual(first.answer, large);
  publication(first.trace!);
  const repeat = await one(s, { action: "trace" });
  assert.deepEqual(repeat.answer, large);
  expect(repeat.trace, "winner's name reused without directory sync").toContain("directory sync");
  assert.deepEqual(readdirSync(s.incoming), []);
  intact(s);
});
