import assert from "node:assert/strict";
import { chmodSync, lstatSync, readdirSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { expect } from "vitest";
import { folder, verifyCopy } from "./fixtures/disk.ts";
import { clean } from "./fixtures/lists.ts";
import { fault, trial } from "./fixtures/trial.ts";

const relativeName = (path: string) => relative(process.cwd(), path);

trial("creates private folders and reopens them", async (s, open) => {
  for (let i = 0; i < 2; i++) {
    const store = await open(s.root);
    for (const dir of [s.root, s.objects, s.incoming]) {
      const stat = lstatSync(dir);
      assert(stat.isDirectory());
      assert.equal(stat.uid, process.getuid!());
      expect(stat.mode & 0o7777).toBe(0o700);
    }
    assert.deepEqual(await store.take(s.room, s.place), clean);
    assert.deepEqual(readdirSync(s.incoming), []);
  }
});

for (const part of ["root", "objects", "incoming"] as const) {
  const wrong = ["link", "file", "group", "others"];
  if (part === "root") wrong.push("absent", "relative");
  for (const kind of wrong) trial(part + " refuses " + kind, async (s, open) => {
    const dir = s[part];
    // A successful open must not cache permission or link checks.
    await open(s.root);
    if (kind === "relative") await fault(open(relativeName(dir)), "bad_root");
    else {
      if (kind === "group" || kind === "others") {
        folder(dir);
        chmodSync(dir, kind === "group" ? 0o750 : 0o705);
      } else {
        rmSync(dir, { recursive: true, force: true });
        if (kind === "link") symlinkSync(s.outside, dir);
        if (kind === "file") writeFileSync(dir, "text");
      }
      await fault(open(s.root), "bad_root");
      if (kind === "link") {
        assert(lstatSync(dir).isSymbolicLink());
        assert.deepEqual(readdirSync(s.outside), ["ok.html"]);
      }
      if (kind === "absent") assert.equal(lstatSync(dir, { throwIfNoEntry: false }), undefined);
      rmSync(dir, { recursive: true, force: true });
      folder(dir);
    }
    const store = await open(s.root);
    assert.deepEqual(await store.take(s.room, s.place), clean);
  });
}

for (const kind of ["final link", "middle link", "absent", "file", "escape", "absolute",
  "dot", "double slash", "relative room", "linked room", "inside store"]) {
  trial("place refuses " + kind, async (s, open) => {
    const store = await open(s.root);
    assert.deepEqual(await store.take(s.room, s.place), clean);
    let { place, room } = s;
    if (kind === "escape") place = "../outside";
    if (kind === "absolute") place = s.outside;
    if (kind === "dot") place = "work/./out";
    if (kind === "double slash") place = "work//out";
    if (kind === "relative room") room = relativeName(room);
    if (kind === "linked room") {
      room = join(s.base, "alias");
      symlinkSync(s.room, room);
    }
    if (kind === "inside store") {
      room = s.root;
      place = "objects";
    }
    if (kind === "final link" || kind === "absent" || kind === "file") {
      rmSync(s.source, { recursive: true });
      if (kind === "final link") symlinkSync(s.outside, s.source);
      if (kind === "file") writeFileSync(s.source, "text");
    }
    if (kind === "middle link") {
      const work = dirname(s.source);
      renameSync(work, join(s.base, "old"));
      symlinkSync(s.base + "/old", work);
    }
    await fault(store.take(room, place), "bad_place");
  });
}

for (const kind of ["empty", "occupied", "file", "link", "dangling", "relative", "open parent",
  "inside store", "inside objects", "alias of store"]) {
  trial("into refuses " + kind, async (s, open) => {
    const store = await open(s.root);
    assert.deepEqual(await store.take(s.room, s.place), clean);
    let { into } = s;
    if (kind === "relative") into = relativeName(into);
    if (kind === "open parent") chmodSync(s.parent, 0o705);
    if (kind === "inside store") into = join(s.root, "copy");
    if (kind === "alias of store") {
      const alias = join(s.base, "alias");
      symlinkSync(s.root, alias);
      into = join(alias, "copy");
    }
    if (kind === "inside objects") into = join(s.objects, "copy");
    if (kind === "empty" || kind === "occupied") folder(into);
    if (kind === "occupied") writeFileSync(join(into, "keep"), "stay");
    if (kind === "file") writeFileSync(into, "stay");
    if (kind === "link" || kind === "dangling")
      symlinkSync(kind === "link" ? s.outside : join(s.outside, "missing"), into);
    const parent = dirname(into);
    const before = readdirSync(parent);
    const standing = lstatSync(into, { throwIfNoEntry: false, bigint: true });
    await fault(store.layOut(clean.files, clean.hash, into), "bad_place");
    assert.deepEqual(readdirSync(parent), before);
    const after = lstatSync(into, { throwIfNoEntry: false, bigint: true });
    assert.equal(after?.ino, standing?.ino);
    assert.equal(after?.ctimeNs, standing?.ctimeNs);
    assert.deepEqual(readdirSync(s.outside), ["ok.html"]);
    if (standing) rmSync(into, { recursive: true });
    chmodSync(s.parent, 0o700);
    await store.layOut(clean.files, clean.hash, s.into);
    verifyCopy(s, clean);
  });
}

for (const operation of ["take", "layOut"]) {
  trial(operation + " rejects a different private root until the original returns", async (s, open) => {
    const store = await open(s.root);
    if (operation === "layOut") assert.deepEqual(await store.take(s.room, s.place), clean);
    const original = join(s.base, "original");
    renameSync(s.root, original);
    folder(s.root);
    const act = () => operation === "take"
      ? store.take(s.room, s.place)
      : store.layOut(clean.files, clean.hash, s.into);
    await fault(act(), "bad_root");
    assert.deepEqual(readdirSync(s.root), []);
    assert.deepEqual(readdirSync(s.parent), []);
    renameSync(s.root, join(s.base, "replacement"));
    renameSync(original, s.root);
    if (operation === "take") assert.deepEqual(await act(), clean);
    await store.layOut(clean.files, clean.hash, s.into);
    verifyCopy(s, clean);
  });
}
