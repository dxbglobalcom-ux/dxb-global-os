import assert from "node:assert/strict";
import { chmodSync, lstatSync, readdirSync, readlinkSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { folder, intact, snapshot, verifyCopy } from "./fixtures/disk.ts";
import { sample } from "./fixtures/lists.ts";
import { fault, trial } from "./fixtures/trial.ts";

const rows = sample.files.trimEnd().split("\n").slice(1);
for (const [index, position] of ["first", "middle", "last"].entries()) {
  for (const damage of ["changed", "short", "long", "gone", "link to right bytes"]) {
    trial(position + " object " + damage + " leaves no delivery", async (s, open) => {
      const store = await open(s.root);
      folder(join(s.source, "dir"));
      rmSync(join(s.source, "ok.html"));
      const originals = ["aa", "bb", "zz"];
      for (const [i, line] of rows.entries()) writeFileSync(join(s.source, line.split(" ")[2]), originals[i]);
      assert.deepEqual(await store.take(s.room, s.place), sample);
      await store.layOut(sample.files, sample.hash, s.into);
      verifyCopy(s, sample);
      rmSync(s.into, { recursive: true });
      const file = join(s.objects, rows[index].split(" ")[0]);
      const original = originals[index];
      const target = join(s.outside, "twin");
      if (damage === "gone" || damage === "link to right bytes") {
        rmSync(file);
        if (damage !== "gone") {
          writeFileSync(target, original, { mode: 0o400 });
          symlinkSync(target, file);
        }
      } else {
        chmodSync(file, 0o600);
        writeFileSync(file, damage === "changed" ? "!" + original[1] :
          damage === "short" ? original[0] : original + "!");
        chmodSync(file, 0o400);
      }
      const state = () => readdirSync(s.objects).map(name => {
        const path = join(s.objects, name);
        const info = lstatSync(path, { bigint: true });
        return [name, info.isSymbolicLink() ? [info.ino, readlinkSync(path), snapshot(target, s.marker)] :
          snapshot(path, s.marker)];
      });
      const before = state();
      await fault(store.layOut(sample.files, sample.hash, s.into), damage === "gone" ? "missing" : "damaged");
      assert.equal(lstatSync(s.into, { throwIfNoEntry: false }), undefined);
      assert.deepEqual(readdirSync(s.parent), []);
      assert.deepEqual(state(), before);
      if (damage === "gone") {
        assert.deepEqual(await store.take(s.room, s.place), sample);
        intact(s);
      } else {
        await fault(store.take(s.room, s.place), "damaged");
        assert.deepEqual(state(), before, "take repaired or removed an existing object");
      }
    });
  }
}
