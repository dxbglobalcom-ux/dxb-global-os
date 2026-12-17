import assert from "node:assert/strict";
import { chmodSync, lstatSync, readFileSync, readdirSync, rmSync, truncateSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect } from "vitest";
import { folder, intact, snapshot, verifyCopy } from "./fixtures/disk.ts";
import { clean, emptyFile, excessHash, limit, longest, malformed, manyHash, order, oversizedHash, wrongSize } from "./fixtures/lists.ts";
import { fault, refused, trial } from "./fixtures/trial.ts";

trial("byte order, exact list and hash, one immutable copy per digest", async (s, open) => {
  const store = await open(s.root);
  rmSync(join(s.source, "ok.html"));
  folder(join(s.source, "Z"));
  const files = { a: "a", A: "A", _: "", "a-": Buffer.of(255, 0), "a.x": "a",
    "Z/x": "é", "Z-": "z", "Z.": "z", Z0: "z" };
  for (const [name, bytes] of Object.entries(files)) writeFileSync(join(s.source, name), bytes);
  chmodSync(join(s.source, "a"), 0o755);
  const names = new Set(order.files.trimEnd().split("\n").slice(1).map(line => line.split(" ")[0]));
  const inventory = () => new Map([...names].map(name => [name, snapshot(join(s.objects, name), s.marker)]));
  expect(await store.take(s.room, s.place)).toStrictEqual(order);
  assert.deepEqual(new Set(readdirSync(s.objects)), names);
  const before = inventory();
  expect(await store.take(s.room, s.place)).toStrictEqual(order);
  assert.deepEqual(inventory(), before);
  writeFileSync(join(s.source, "a"), "changed");
  const into = join(s.room, "input");
  await store.layOut(order.files, order.hash, into);
  verifyCopy(s, order, into);
  for (const [name, bytes] of Object.entries(files))
    assert.deepEqual(readFileSync(join(into, name)), Buffer.from(bytes));
  writeFileSync(join(into, "A"), "another edit");
  assert.deepEqual(inventory(), before);
  intact(s);
  assert.deepEqual(readdirSync(s.incoming), []);
});

trial("200 characters and a zero byte file", async (s, open) => {
  const store = await open(s.root);
  rmSync(join(s.source, "ok.html"));
  writeFileSync(join(folder(join(s.source, "p")), "s".repeat(198)), "");
  expect(await store.take(s.room, s.place)).toStrictEqual(longest);
  await store.layOut(longest.files, longest.hash, s.into);
  verifyCopy(s, longest);
});

const numbered = (n: number) => "f" + String(n).padStart(4, "0");
const many = "artifact 1\n" + Array.from({ length: 2000 }, (_, i) => emptyFile + " 0 " + numbered(i) + "\n").join("");

trial("2000 files fit and one more refuses the whole", async (s, open) => {
  const store = await open(s.root);
  rmSync(join(s.source, "ok.html"));
  for (let i = 0; i < 2000; i++) writeFileSync(join(s.source, numbered(i)), "");
  assert.deepEqual(await store.take(s.room, s.place), { files: many, hash: manyHash });
  await store.layOut(many, manyHash, s.into);
  verifyCopy(s, { files: many, hash: manyHash });
  writeFileSync(join(s.source, numbered(2000)), "");
  const answer = await store.take(s.room, s.place);
  assert("refused" in answer);
  assert.match(answer.refused[0].path, /^f(?:[01]\d{3}|2000)$/);
  refused(answer, [{ path: answer.refused[0].path, why: "too_many" }]);
});

trial("the total fits at 2 GiB and fails one byte later across two files", async (s, open) => {
  const store = await open(s.root);
  const path = join(s.source, "movie");
  writeFileSync(path, "");
  truncateSync(path, 2 ** 31 - 6);
  assert.deepEqual(await store.take(s.room, s.place), limit);
  await store.layOut(limit.files, limit.hash, s.into);
  verifyCopy(s, limit);
  truncateSync(path, 2 ** 31 - 5);
  const answer = await store.take(s.room, s.place);
  assert("refused" in answer);
  const pathOver = answer.refused[0].path;
  assert(["movie", "ok.html"].includes(pathOver));
  refused(answer, [{ path: pathOver, why: "too_large" }]);
});

trial("a sparse file one byte over the limit refuses the whole", async (s, open) => {
  const store = await open(s.root);
  assert.deepEqual(await store.take(s.room, s.place), clean);
  const path = join(s.source, "movie");
  writeFileSync(path, "");
  truncateSync(path, 2 ** 31 + 1);
  refused(await store.take(s.room, s.place), [{ path: "movie", why: "too_large" }]);
});

for (const [title, bad] of [
  ...malformed,
  ["wrong version hash", { files: clean.files, hash: order.hash }],
  ["2001 files", { files: many + emptyFile + " 0 f2000\n", hash: excessHash }],
  ["600001 bytes", { files: "a".repeat(600001), hash: oversizedHash }],
] as const) {
  trial("layOut checks the entire list — " + title, async (s, open) => {
    const store = await open(s.root);
    assert.deepEqual(await store.take(s.room, s.place), clean);
    // Seed the object used by malformed paths so that a missing object
    // cannot mask validation. A valid list still works after rejection.
    writeFileSync(join(s.source, "a"), "aa");
    const seed = await store.take(s.room, s.place);
    assert("files" in seed);
    await fault(store.layOut(bad.files, bad.hash, s.into), "bad_list");
    assert.equal(lstatSync(s.into, { throwIfNoEntry: false }), undefined);
    assert.deepEqual(readdirSync(s.parent), []);
    await store.layOut(clean.files, clean.hash, s.into);
    verifyCopy(s, clean);
  });
}

trial("even a matching object digest cannot excuse a false length", async (s, open) => {
  const store = await open(s.root);
  assert.deepEqual(await store.take(s.room, s.place), clean);
  await fault(store.layOut(wrongSize.files, wrongSize.hash, s.into), "damaged");
  assert.deepEqual(readdirSync(s.parent), []);
  await store.layOut(clean.files, clean.hash, s.into);
  verifyCopy(s, clean);
});
