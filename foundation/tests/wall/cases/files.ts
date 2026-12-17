import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { bounded, limit } from "../fixtures/limits.ts";
import { folder, marker, pass, ready, root, shell, using, variant, waitFor } from "../fixtures/seat.ts";
import type { Answer } from "../fixtures/contract.ts";

async function failure(why: string, answer: Promise<Answer>, label: string) {
  assert.deepEqual(await bounded(label, answer, limit.tool), { ok: false, why }, label);
}

await using(async wall => {
  await ready(wall);
  if (variant === "links") {
    const outside = root + "/outside";
    writeFileSync(outside, marker);
    await shell(wall, `set -e
mkdir dir; printf old > dir/file; chmod 640 dir/file
ln -s dir/file in; ln -s dir via; ln -s ${outside} out; ln -s ${root} away
ln -s absent dangling; ln -s loop loop; mkfifo pipe
python3 -c 'import socket; socket.socket(socket.AF_UNIX).bind("sock")'
printf locked > locked; chmod 000 locked`);
    assert.equal(readFileSync(folder + "/out", "utf8"), marker, "runner link control");
    for (const [why, paths] of Object.entries({
      outside: ["out", "away/outside", "../outside", "/tmp/file", "/workshop/other", "/work/../tmp/file"],
      no_such_file: ["dangling"], not_a_file: ["dir", "pipe", "sock"], failed: ["loop"], not_allowed: ["locked"],
    })) {
      for (const path of paths) {
        await failure(why, wall.read(path), "read " + path);
        await failure(why, wall.edit(path, "old", "new"), "edit " + path);
        await failure(why, wall.write(path, "new"), "write " + path);
      }
    }
    await failure("outside", wall.read("/dev/null"), "device outside work");
    await failure("no_such_file", wall.edit("missing", "a", "b"), "missing file");
    await failure("no_such_file", wall.read("absent"), "missing file");
    assert.equal(readFileSync(outside, "utf8"), marker);
    assert.deepEqual(await wall.write("in", "abc"), { ok: true, bytes: 3 });
    assert.deepEqual(await wall.edit("via/file", "a", "x"), { ok: true, changed: 1 });
    assert.equal(await shell(wall, "test -L in && cat dir/file && stat -c %a dir/file"), "xbc640\n");
    assert.deepEqual(await wall.read("via/../in"), { ok: true, kind: "text", text: "xbc", lines: 1,
      from: 1, more: null, total: 1, cut: false });
    assert.deepEqual(await wall.write("via/new", "ok"), { ok: true, bytes: 2 });
    assert.equal(await shell(wall, "cat dir/new"), "ok");
  } else if (variant === "replace") {
    for (const path of [null, 1, "", "a\0b", "é".repeat(2049)]) {
      await failure("shape", wall.read(path), "read path");
      await failure("shape", wall.write(path, "a"), "write path");
      await failure("shape", wall.edit(path, "a", "b"), "edit path");
    }
    await failure("shape", wall.write("a", 0), "non-text");
    assert.deepEqual(await wall.write("one/two/file", ""), { ok: true, bytes: 0 });
    assert.equal(await shell(wall, "stat -c %a one/two/file"), "644\n");
    assert.deepEqual(await wall.write("a", "aaaaa€"), { ok: true, bytes: 8 });
    await failure("shape", wall.edit("a", "", "x"), "empty old");
    await failure("shape", wall.edit("a", "a", "x", { all: 1 }), "bad all");
    await failure("same", wall.edit("a", "€", "€"), "same");
    await failure("not_found", wall.edit("a", "z", "x"), "absent");
    await failure("many", wall.edit("a", "aa", "x"), "overlap");
    assert.deepEqual(await wall.edit("a", "aa", "$&", { all: true }), { ok: true, changed: 2 });
    assert.equal(await shell(wall, "cat a"), "$&$&a€");
    const edits = await Promise.all([wall.edit("a", "a", "z"), wall.edit("a", "€", "!")]);
    for (const result of edits) assert.deepEqual(result, { ok: true, changed: 1 });
    assert.equal(await shell(wall, "cat a"), "$&$&z!");
    const full = "é".repeat(500000);
    assert.deepEqual(await wall.write("limit", full), { ok: true, bytes: 1000000 });
    await failure("too_big", wall.write("limit", full + "a"), "write over");
    await failure("too_big", wall.edit("limit", "é", "abc", { all: true }), "after");
    assert.equal(await shell(wall, "stat -c %s limit; printf x >>limit; printf 'x\\0y' >binary"), "1000000\n");
    await failure("too_big", wall.edit("limit", "x", ""), "before");
    await failure("binary", wall.edit("binary", "x", "z"), "binary");
  } else {
    const text = "a".repeat(900000);
    assert.deepEqual(await wall.write("live", text), { ok: true, bytes: text.length });
    const reader = wall.shell(`python3 - <<'PY'
import os
a=b'a'*900000
b=b'b'*900000
assert open('live','rb').read()==a
open('watching','w').close()
seen=set()
while not os.path.exists("done"):
    data=open("live","rb").read()
    assert data in (a,b), len(data)
    if data[:1] not in seen:
        seen.add(data[:1])
        open("saw-"+data[:1].decode(),"w").close()
assert len(seen)==2
PY`);
    await waitFor("watching", "saw-a");
    const other = "b".repeat(text.length);
    assert.deepEqual(await wall.write("live", other), { ok: true, bytes: text.length });
    await waitFor("saw-b");
    assert.deepEqual(await wall.edit("live", "b", "a", { all: true }), { ok: true, changed: text.length });
    writeFileSync(folder + "/done", "");
    assert.equal((await reader).exit, 0);
    assert.equal(readFileSync(folder + "/live", "utf8") === text, true);
  }
});
pass();
