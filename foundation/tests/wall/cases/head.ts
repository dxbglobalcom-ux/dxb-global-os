import assert from "node:assert/strict";
import { copyFileSync, writeFileSync } from "node:fs";
import { bounded } from "../fixtures/limits.ts";
import { desk } from "../fixtures/sdk.ts";
import { ask, folder, root, good, pass, refused, start, toolChange, using, variant } from "../fixtures/seat.ts";

if (variant === "stream") {
  for (const fault of ["none", "throw", "reject"]) {
    const errors: string[] = [];
    const args = ["a b", "line\nend", "€", "'$"];
    await using(async wall => {
      const head = start(wall, { stderr: (s: string) => {
        errors.push(s);
        if (fault === "throw") throw Error("planted callback fault");
        if (fault === "reject") return Promise.reject(Error("planted asynchronous stderr failure"));
      } }, args);
      const again = () => head.options.spawnClaudeCodeProcess!(head.request);
      await refused("used", again);
      assert.deepEqual(await head.receive({ args: true }), args);
      assert.deepEqual(await head.receive({ emit: good }), good);
      const text = "é€😀\n".repeat(30000);
      assert.equal(await head.receive({ emit: text }), text);
      head.send({ raw: "not JSON\n" });
      assert.equal(await head.next(), "not JSON");
      const err = "e".repeat(80000) + "last";
      head.send({ exit: 17, err });
      assert.deepEqual(await bounded("runtime exit", head.exited), { exit: 17, signal: null });
      assert.deepEqual(await wall.ended, { by: "session", exit: 17, signal: null, said: err.slice(-2000) });
      assert.equal(errors.join(""), err);
      assert.equal(wall.working, false);
      await refused("closed", again);
    }, { folder: folder + fault });
  }
} else if (variant === "noise") {
  await using(async wall => {
    const head = start(wall);
    head.send({ noise: 32_000_001 });
    assert.equal((await bounded("unterminated line", wall.ended)).by, "noise");
    await head.done;
    assert.deepEqual(head.lines, []);
  });
} else if (variant === "inputs") {
  await using(async wall => {
    writeFileSync(root + "/original", "ordinary");
    copyFileSync(root + "/original", folder + "/copy");
    for (const name of ask.hands) {
      await refused("not_yet", () => wall[name as "shell"](""), name);
    }
    const head = start(wall);
    assert.deepEqual(await head.receive({ emit: good }), good);
    assert.equal(wall.working, true);
    assert.deepEqual(await wall.read("copy"), { ok: true, kind: "text", from: 1, total: 1,
      text: "ordinary", lines: 1, more: null, cut: false });
    head.send({ exit: 0 });
    assert.equal((await wall.ended).exit, 0);
  });
} else {
  const name = "mcp__desk__touch";
  const server = { name: "desk", status: "connected" };
  const init = { ...good, tools: [name], mcp_servers: [server] };
  const changes = [
    { tools: [name, "Bash"] }, { tools: [] }, { tools: [name, name] },
    { mcp_servers: [server, { ...server, name: "other" }] }, { mcp_servers: [] },
    { mcp_servers: [{ ...server, status: "failed" }] }, { permissionMode: "default" },
    { cwd: "/" }, { model: "another" },
  ];
  for (const [i, change] of changes.entries()) await using(async wall => {
    const head = start(wall, { model: "standin", tools: [name], mcpServers: { desk: desk(() => {}) } });
    assert.deepEqual(head.options.allowedTools, [name]);
    assert.deepEqual(await head.receive({ emit: init }), init);
    assert(wall.working);
    head.send({ emit: { ...init, ...change } });
    const report = await bounded(JSON.stringify(change), wall.ended);
    assert.equal(report.by, "offers_more", JSON.stringify(change));
    if (change.tools) {
      if (!change.tools.length) toolChange(report.said, "-", name);
      else toolChange(report.said, "+", change.tools[1]);
    } else assert.match(report.said, new RegExp(Object.keys(change)[0] + "|Bash|desk|other|standin|another|default", "i"));
    await head.done;
    assert.deepEqual(head.lines, [], "bad init handed to SDK");
    assert.equal(wall.working, false);
  }, { folder: folder + i });
}
pass();
