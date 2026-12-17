import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { folder, pass, present, ready, refused, shell, using, variant, waitFor, owner } from "../fixtures/seat.ts";
import { bounded } from "../fixtures/limits.ts";
import { gate, hidden } from "../fixtures/orders.ts";
import { live } from "../fixtures/scopes.ts";

await using(async wall => {
  await ready(wall);
  if (variant === "script") {
    const script = "printf '%s' 'quoted \"$HOME\"\n€'; if read -r line; then exit 93; fi\nprintf done; printf err >&2; exit 27";
    const answer = await wall.shell(script);
    const out = 'quoted "$HOME"\n€done';
    assert.deepEqual(answer, { exit: 27, signal: null, stopped: null, out, err: "err",
      outBytes: Buffer.byteLength(out), errBytes: 3, ms: answer.ms });
    assert(Number.isFinite(answer.ms) && answer.ms >= 0);
    const signalled = await wall.shell("bash -c 'kill -TERM $$'; exit $?");
    assert.equal(signalled.exit, 143);
    assert.equal(signalled.signal, null);
    assert.equal(signalled.stopped, null);
    const full = "printf ok\n#" + "x".repeat(200000 - Buffer.byteLength("printf ok\n#€")) + "€";
    assert.equal(await shell(wall, full), "ok");
    assert.equal((await wall.shell(":", { seconds: 600 })).exit, 0);
    for (const bad of [false, null, "", "\0", "a\0b", full + "x", "é".repeat(100001)]) {
      await refused("shape", () => wall.shell(bad), "bad script " + String(bad).length);
    }
    for (const seconds of [0, -1, 1.1, 601, Infinity, NaN, "1", null]) {
      await refused("shape", () => wall.shell(":", { seconds }), "seconds " + seconds);
    }
    assert.equal(await shell(wall, "printf 'a\\0b\\377c'"), "ab�c");
  } else if (variant === "lifetime") {
    assert.equal(await shell(wall, "pwd; echo kept >kept; touch /tmp/gone;\n" + hidden(false)), "/work\nhidden\n");
    assert.equal(readFileSync(folder + "/kept", "utf8"), "kept\n");
    assert.equal(live(owner, "hand").length, 0);
    assert.equal(await shell(wall, "test ! -e /tmp/gone && cat kept"), "kept\n");
    await shell(wall, "rm hidden");
    const result = await bounded("timeout with double fork", wall.shell(hidden(true), { seconds: 2 }));
    assert.equal(result.out, "hidden\n");
    assert.equal(result.exit, null);
    assert.equal(result.stopped, "time");
    assert(result.ms >= 1900);
    assert.equal(live(owner, "hand").length, 0);
  } else if (variant === "edges") {
    for (const [stream, left, right, redirect] of [["out", 8000, 16000, ""], ["err", 2000, 8000, " >&2"]] as const) {
      for (const letter of ["é", "€", "😀"]) {
        const first = "a".repeat(left - 1);
        const last = "z".repeat(right - 1);
        const data = first + letter + "middle" + letter + last;
        const total = Buffer.byteLength(data);
        const result = await wall.shell("printf %s '" + data + "'" + redirect);
        assert.equal(result[stream + "Bytes" as "outBytes" | "errBytes"], total);
        const gap = Buffer.byteLength(letter + "middle" + letter);
        assert.equal(result[stream], first + "\n[… " + gap + " bytes left out …]\n" + last, stream + " " + letter);
      }
    }
    const exact = await wall.shell("printf '%024000d' 0; printf '%010000d' 0 >&2");
    assert.equal(exact.out, "0".repeat(24000));
    assert.equal(exact.err, "0".repeat(10000));
  } else if (variant === "retained") {
    const run = () => wall.shell("yes x | head -c 7900000");
    function used() {
      global.gc!();
      global.gc!();
      const { heapUsed, arrayBuffers } = process.memoryUsage();
      return heapUsed + arrayBuffers;
    }
    await run();
    const before = used();
    const held = [];
    for (let i = 0; i < 6; i++) held.push(await run());
    const growth = used() - before;
    assert(held.every(r => r.exit === 0 && r.outBytes === 7900000 && r.out.length < 24100));
    assert(growth < 16000000, "six bounded answers retained " + growth + " bytes");
  } else if (variant === "output") {
    const script = "yes q | head -c 4000000; yes z | head -c 4000000 >&2";
    const kept = await wall.shell(script);
    assert.equal(kept.exit, 0);
    assert.equal(kept.outBytes, 4000000);
    assert.equal(kept.errBytes, 4000000);
    assert(kept.out.length < 24100 && kept.err.length < 10100);
    assert.match(kept.out, /3976000 bytes left out/);
    assert.match(kept.err, /3990000 bytes left out/);
    const over = await bounded("combined output limit", wall.shell(script + "; echo x; sleep 60"));
    assert.equal(over.stopped, "output");
    assert.equal(over.exit, null);
    assert(over.outBytes + over.errBytes > 8000000);
  } else {
    const first = Array.from({ length: 4 }, (_, i) => wall.shell(gate(i)));
    await waitFor("entered0", "entered1", "entered2", "entered3");
    const fifth = wall.shell(gate(4));
    const sixth = wall.shell(gate(5));
    const rest = Array.from({ length: 14 }, () => wall.shell(":"));
    await refused("busy", () => wall.read("unused"));
    await refused("shape", () => wall.shell(""));
    assert.deepEqual(await wall.read(""), { ok: false, why: "shape" });
    assert(!present("entered4"));
    writeFileSync(folder + "/release0", "");
    await waitFor("entered4");
    assert(!present("entered5"));
    assert.equal(live(owner, "hand").length, 4);
    for (let i = 1; i <= 5; i++) writeFileSync(folder + "/release" + i, "");
    const results = await Promise.all([...first, fifth, sixth, ...rest]);
    assert.deepEqual(results.map(r => r.exit), Array(20).fill(0));
    assert.deepEqual(results.slice(0, 6).map(r => r.out), ["0\n", "1\n", "2\n", "3\n", "4\n", "5\n"]);
  }
  assert.equal(await shell(wall, "printf alive"), "alive");
});
pass();
