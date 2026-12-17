import assert from "node:assert/strict";
import { chmodSync, existsSync } from "node:fs";
import { bounded, limit } from "../fixtures/limits.ts";
import { folder, pass, ready, shell, using, variant } from "../fixtures/seat.ts";

try {
  await using(async wall => {
    await ready(wall);
    const path = "outer/inner/note";
    assert.deepEqual(await wall.write(path, "kept"), { ok: true, bytes: 4 });
    await shell(wall, "chmod 750 outer && chmod 711 outer/inner && chmod 640 " + path);
    if (variant === "over") {
      // Only the last allocation crosses the limit. The directory is already
      // closed when it happens, but the order still has its open descriptor.
      const fill = wall.shell(`set -e
cd outer/inner
for i in {1..4}; do fallocate -l 220M file$i; done
exec 3>last
chmod 000 .
fallocate -l 220M /proc/self/fd/3
echo filled
sleep ${limit.case / 1000}`);
      const end = await bounded("over 1 GiB behind a closed directory", Promise.race([
        wall.ended,
        fill.then(async result => {
          assert.equal(result.stopped, "disk", "writer failed before disk stop: " + JSON.stringify(result));
          return wall.ended;
        }),
      ]));
      const result = await bounded("writer after disk stop", fill);
      assert.equal(result.out, "filled\n", JSON.stringify(result));
      assert.equal(end.by, "disk", JSON.stringify(end));
      assert.equal(end.said, "bytes", JSON.stringify(end));
      assert.equal(result.stopped, "disk");
      return;
    }
    const recursive = variant === "recursive";
    const root = variant === "root";
    // From the deepest up: chmod -R shuts itself out after the first folder.
    const command = recursive ? "find outer -depth -exec chmod 644 {} +" : "chmod 000 " + (root ? "/work" : "outer/inner");
    assert.equal(await shell(wall, command + " && printf changed"), "changed");
    assert(wall.working, command + " ended the wall");
    const result = await bounded("next read after " + command, wall.read(path));
    assert(result.ok && result.text === "kept", command + " " + JSON.stringify(result));
    const modes = await shell(wall, "stat -c %a /work outer outer/inner " + path);
    assert.equal(modes, recursive ? "700\n744\n744\n644\n" :
      root ? "700\n750\n711\n640\n" : "700\n750\n700\n640\n", command);
  });
} finally {
  for (const dir of [folder, folder + "/outer", folder + "/outer/inner"]) {
    if (existsSync(dir)) chmodSync(dir, 0o700);
  }
}
pass();
