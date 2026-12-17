import assert from "node:assert/strict";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { ask, close, folder, launch, marker, owner, pass, present, ready, refused, root, shell, start,
  using, variant, waitFor } from "../fixtures/seat.ts";
import { live } from "../fixtures/scopes.ts";
import { gate } from "../fixtures/orders.ts";
import { maker } from "../fixtures/maker.ts";
import { bounded, until } from "../fixtures/limits.ts";

if (variant === "two") {
  const first = await maker();
  const second = await maker();
  const other = root + "/parts/second";
  try {
    await using(async a => using(async b => {
      const heads = await Promise.all([ready(a), ready(b)]);
      const places = [folder, other];
      const roads = [first, second];
      for (const [i, wall] of [a, b].entries()) {
        await shell(wall, "echo " + i + " > mine");
        const head = heads[i];
        const responses = await head.receive({ probe:
          "import socket\ndef check(target):\n" +
          " with socket.create_connection(('127.0.0.1',3128)) as s:\n" +
          "  s.sendall(('CONNECT '+target+' HTTP/1.1\\r\\n\\r\\n').encode())\n" +
          "  return int(s.recv(512).split()[1])\n" +
          `send([check('${roads[i].address}'),check('${roads[1-i].address}')])` });
        assert.deepEqual(responses, [200, 403]);
      }
      const running = [a, b].map((wall, i) => wall.shell(
        `test ! -e ${places[1-i]} || exit 33
         readlink /proc/self/ns/pid > namespace
         ${gate(i)}`));
      await Promise.all([waitFor("entered0"), until("second hand", () => readdirSync(other).includes("entered1"))]);
      const ns = places.map(p => readFileSync(p + "/namespace", "utf8"));
      assert.notEqual(ns[0], ns[1], "the two hands share a process namespace");
      for (const o of [owner, owner + "b"]) assert.equal(live(o, "hand").length, 1);
      await close(a);
      assert.equal((await running[0]).stopped, "closed");
      assert.equal(b.working, true);
      writeFileSync(other + "/release1", "");
      assert.equal((await running[1]).exit, 0);
      assert.equal(await shell(b, "cat mine"), "1\n");
    }, { owner: owner + "b", folder: other, maker: second.address }), { maker: first.address });
  } finally { await Promise.all([first.stop(), second.stop()]); }
} else if (variant === "partial") {
  await using(async wall => {
    await ready(wall);
    assert.deepEqual(await wall.write("note", "first"), { ok: true, bytes: 5 });
    await refused("hands", () => wall.shell("printf unexpected"), "ungranted shell");
    await refused("hands", () => wall.edit("note", "first", "second"), "ungranted edit");
    const result = await wall.read("note");
    assert(result.ok && result.text === "first", "granted read after refusals: " + JSON.stringify(result));
  }, { hands: ["write", "read"] });
} else if (variant === "aborted") {
  await using(async wall => {
    const abortController = new AbortController();
    abortController.abort();
    const options = wall.options({ abortController });
    const end = await bounded("controller aborted before options, without close", wall.ended);
    assert.equal(end.by, "closed", JSON.stringify(end));
    assert(!wall.working, "pre-aborted wall still working");
    await refused("closed", () => options.spawnClaudeCodeProcess!(launch(options)), "pre-aborted start");
    await refused("closed", () => wall.shell("true"), "pre-aborted hand");
  });
} else if (variant === "none") {
  await using(async wall => {
    await refused("hands", () => wall.shell(""));
    await ready(wall);
    for (const hand of ask.hands) await refused("hands", () => wall[hand as "shell"]("x"), hand);
    await close(wall);
    assert.equal((await wall.ended).by, "closed");
    await refused("closed", () => wall.read(""));
  }, { hands: [], folder: null });
} else if (variant === "starting") {
  await using(async wall => {
    const head = start(wall);
    head.send({ emit: "a".repeat(200000) });
    await close(wall);
    assert.equal((await wall.ended).by, "closed");
  });
} else {
  const initial = readdirSync(root).sort();
  await using(async wall => {
    writeFileSync(folder + "/keep", marker);
    const abortController = new AbortController();
    const head = await ready(wall, { abortController });
    const running = Array.from({ length: 4 }, (_, i) => wall.shell(gate(i)));
    await waitFor("entered0", "entered1", "entered2", "entered3");
    const waiting = [wall.read("keep"), wall.write("late", "late"), wall.edit("keep", marker, "changed")];
    const queued = wall.shell("touch late");
    if (variant === "killed") {
      assert(head.proc.kill("SIGKILL"));
      const end = await bounded("head exit", wall.ended);
      assert.equal(end.by, "session");
      assert.equal(end.signal, "SIGKILL");
    } else if (variant === "abort") {
      abortController.abort();
      assert.equal((await bounded("abort without close", wall.ended)).by, "closed");
    }
    else if (variant === "race") head.send({ exit: 0 });
    const closes = [close(wall), close(wall)];
    assert.equal(wall.working, false);
    await refused("closed", () => wall.shell(""));
    const [report, again] = await Promise.all(closes);
    assert.deepEqual(report, again);
    assert.deepEqual(await close(wall), report);
    const end = await wall.ended;
    assert.equal(end.by, variant === "killed" ? "session" : "closed");
    assert.deepEqual(await wall.ended, end);
    for (const result of await Promise.all([...running, queued])) {
      assert.equal(result.stopped, "closed");
      assert.equal(result.exit, null);
    }
    for (const result of await Promise.all(waiting)) assert.deepEqual(result, { ok: false, why: "closed" });
    for (const hand of ask.hands) await refused("closed", () => wall[hand as "shell"]("x"), hand);
    assert(!present("late"));
    assert.equal(readFileSync(folder + "/keep", "utf8"), marker);
    assert.deepEqual(readdirSync(root).sort(), initial);
  });
}
pass();
