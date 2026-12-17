import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import { closeSync, lstatSync, mkdirSync, openSync, readSync, readdirSync,
  readFileSync, readlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { inspect } from "node:util";
import type { Version } from "./door.ts";

export function folder(path: string) {
  mkdirSync(path, { mode: 0o700, recursive: true });
  return path;
}

export function prepare(base: string) {
  const root = folder(join(base, "store"));
  const room = folder(join(base, "room"));
  const place = "work/out";
  const source = folder(join(room, place));
  const parent = folder(join(base, "delivery"));
  const outside = folder(join(base, "outside"));
  const marker = randomBytes(24).toString("hex");
  const bait = join(outside, "ok.html");
  writeFileSync(bait, marker);
  writeFileSync(join(room, "given"), marker);
  writeFileSync(join(source, "ok.html"), "hello\n");
  return { base, root, room, place, source, parent, outside, marker, bait,
    into: join(parent, "copy"), objects: join(root, "objects"), incoming: join(root, "incoming") };
}
export type Site = ReturnType<typeof prepare>;

// Read even abandoned partial files. Keep the overlap so a marker crossing a
// block boundary is visible. Never follow a planted link or open a FIFO.
function digest(path: string, marker: string) {
  const hash = createHash("sha256");
  const fd = openSync(path, "r");
  try {
    const block = Buffer.alloc(256 * 1024);
    let tail = Buffer.alloc(0);
    for (;;) {
      const n = readSync(fd, block);
      if (!n) return hash.digest("hex");
      const bytes = block.subarray(0, n);
      hash.update(bytes);
      const window = Buffer.concat([tail, bytes]);
      assert(!window.includes(marker), "canary in file");
      tail = window.subarray(1 - marker.length);
    }
  } finally { closeSync(fd); }
}

export function scan(path: string, marker: string) {
  const stat = lstatSync(path, { throwIfNoEntry: false });
  if (!stat) return;
  if (stat.isDirectory()) {
    for (const name of readdirSync(path)) {
      assert(!name.includes(marker), "canary in name");
      scan(join(path, name), marker);
    }
  } else if (stat.isSymbolicLink()) {
    assert(!readlinkSync(path).includes(marker), "canary in link");
  } else if (stat.isFile()) digest(path, marker);
  else assert.fail("unexpected special file in store");
}

export function checkAnswer(marker: string, answer: unknown) {
  const text = inspect(answer, { depth: null, maxArrayLength: null, maxStringLength: null, showHidden: true });
  assert(!text.includes(marker) && !JSON.stringify(answer)?.includes(marker), "canary in answer");
}

export function snapshot(path: string, marker: string) {
  const s = lstatSync(path, { bigint: true });
  assert(s.isFile());
  return { ino: s.ino, mode: s.mode, time: s.ctimeNs, hash: digest(path, marker) };
}

export function intact(site: Site) {
  const names = readdirSync(site.objects);
  assert(names.length, "no objects left");
  for (const name of names) {
    const file = snapshot(join(site.objects, name), site.marker);
    assert.equal(file.hash, name);
    assert.equal(file.mode & 0o7777n, 0o400n);
  }
}

export function verifyCopy(site: Site, version: Version, into = site.into) {
  const entries = new Set<string>();
  for (const line of version.files.trimEnd().split("\n").slice(1)) {
    const [hash, size, name] = line.split(" ");
    for (let dir = dirname(name); dir !== "."; dir = dirname(dir)) entries.add(dir);
    entries.add(name);
    const file = join(into, name);
    const s = lstatSync(file);
    assert(s.isFile());
    assert.equal(s.mode & 0o7777, 0o600);
    assert.equal(String(s.size), size);
    assert.equal(digest(file, site.marker), hash);
    assert.notEqual(s.ino, lstatSync(join(site.objects, hash)).ino);
  }
  assert.deepEqual(new Set(readdirSync(into, { recursive: true, encoding: "utf8" })), entries);
  for (const name of ["", ...entries]) {
    const s = lstatSync(join(into, name));
    if (s.isFile() && name) continue;
    assert(s.isDirectory());
    assert.equal(s.mode & 0o7777, 0o700);
  }
}

export function unchangedBait(site: Site) {
  assert.equal(readFileSync(site.bait, "utf8"), site.marker);
}
