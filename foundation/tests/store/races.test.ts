import assert from "node:assert/strict";
import { lstatSync, readdirSync, rmSync, truncateSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect } from "vitest";
import { plant, traps } from "./cases/entries.ts";
import { intact, snapshot, verifyCopy, type Site } from "./fixtures/disk.ts";
import { both, clean, large, movieDigest } from "./fixtures/lists.ts";
import { observe, one, together } from "./fixtures/peers.ts";
import { refused, trial } from "./fixtures/trial.ts";

function movie(s: Site) {
  const name = join(s.source, "movie");
  writeFileSync(name, "");
  truncateSync(name, 64 << 20);
  return name;
}

for (const mixed of [false, true]) {
  trial("grows during a witnessed read" + (mixed ? " beside every Q4 trap" : ""), async (s, open) => {
    const store = await open(s.root);
    const file = movie(s);
    if (!mixed) rmSync(join(s.source, "ok.html"));
    assert.deepEqual(await store.take(s.room, s.place), mixed ? both : large);
    const expected = mixed ? plant(s, traps) : [];
    const { answer, trace } = await one(s, { action: "grow" });
    assert.deepEqual(trace, ["grew after data"], "writer never met a successful source read");
    assert.equal(lstatSync(file).size, (64 << 20) + 1);
    assert(answer);
    refused(answer, [...expected, { path: "movie", why: "changed" }]);
    intact(s);
  });
}

for (const action of ["swap", "link swap"] as const) {
  trial("judges the opened file after a last-moment " + action, async (s, open) => {
    const store = await open(s.root);
    assert.deepEqual(await store.take(s.room, s.place), clean);
    const { answer, trace } = await one(s, { action });
    assert.deepEqual(trace, ["swapped"]);
    assert(answer && "refused" in answer);
    assert(["changed", action === "swap" ? "hard_link" : "link"].includes(answer.refused[0].why));
    refused(answer, [{ path: "ok.html", why: answer.refused[0].why }]);
  });
}

trial("an open parent survives redirection of its name", async (s, open) => {
  const store = await open(s.root);
  assert.deepEqual(await store.take(s.room, s.place), clean);
  const { answer, code, trace } = await one(s, { action: "redirect" });
  assert.deepEqual(trace, ["redirected"]);
  if (code) expect(code).toBe("store.bad_place");
  else if (answer && "refused" in answer) refused(answer, [{ path: "ok.html", why: "changed" }]);
  else expect(answer).toStrictEqual(clean);
});

trial("file size limit interrupts a write and keeps its cause", async (s, open) => {
  const store = await open(s.root);
  assert.deepEqual(await store.take(s.room, s.place), clean);
  movie(s);
  const result = await one(s, { action: "limited" });
  assert.equal(result.code, "store.failed");
  expect(result.cause).toBe("EFBIG");
  intact(s);
  assert(!readdirSync(s.objects).includes(movieDigest));
  await store.layOut(clean.files, clean.hash, s.into);
  verifyCopy(s, clean);
  assert.deepEqual(await store.take(s.room, s.place), both);
  intact(s);
});

function inventory(s: Site) {
  return new Map(readdirSync(s.incoming).map(name => [name, snapshot(join(s.incoming, name), s.marker)]));
}

for (let round = 1; round <= 3; round++) {
  trial("kill with incoming present, keep old bytes and retry " + round, async (s, open) => {
    const store = await open(s.root);
    assert.deepEqual(await store.take(s.room, s.place), clean);
    const old = join(s.objects, clean.files.split("\n")[1].split(" ")[0]);
    const prior = snapshot(old, s.marker);
    assert.deepEqual(readdirSync(s.incoming), []);
    rmSync(join(s.source, "ok.html"));
    movie(s);
    await together(s, [{ action: "take" }], async ([p]) => {
      await observe("an incoming file", () => readdirSync(s.incoming).some(name =>
        lstatSync(join(s.incoming, name), { throwIfNoEntry: false })?.isFile()), [p]);
      p.stop();
      assert.equal((await p.done).signal, "SIGKILL");
    });
    const abandoned = inventory(s);
    assert(abandoned.size, "missed the kill window");
    intact(s);
    assert.deepEqual(snapshot(old, s.marker), prior);
    const reopened = await open(s.root);
    await reopened.layOut(clean.files, clean.hash, s.into);
    verifyCopy(s, clean);
    expect(await reopened.take(s.room, s.place)).toStrictEqual(large);
    assert.deepEqual(inventory(s), abandoned);
    assert.deepEqual(snapshot(old, s.marker), prior);
    intact(s);
  });

  trial("two writers of the same new bytes " + round, async (s, open) => {
    const store = await open(s.root);
    movie(s);
    const results = await together(s, [{ action: "take" }, { action: "take" }],
      group => Promise.all(group.map(p => p.result())));
    for (const result of results) expect(result.answer).toStrictEqual(both);
    intact(s);
    assert.deepEqual(readdirSync(s.incoming), []);
    await store.layOut(both.files, both.hash, s.into);
    verifyCopy(s, both);
  });

  trial("one destination has one whole winner " + round, async (s, open) => {
    const store = await open(s.root);
    assert.deepEqual(await store.take(s.room, s.place), clean);
    movie(s);
    assert.deepEqual(await store.take(s.room, s.place), both);
    const versions = [both, clean];
    const results = await together(s, versions.map(version => ({ action: "layout", version })),
      group => Promise.all(group.map(p => p.result())));
    const winner = results.findIndex(r => !r.code);
    assert(winner >= 0);
    expect(results[1 - winner].code).toBe("store.bad_place");
    verifyCopy(s, versions[winner]);
    assert.deepEqual(readdirSync(s.parent), ["copy"]);
    intact(s);
  });
}

trial("layOut appears whole while take runs", async (s, open) => {
  const store = await open(s.root);
  movie(s);
  assert.deepEqual(await store.take(s.room, s.place), both);
  await together(s, [{ action: "layout", version: both }, { action: "take" }], async ([reader, writer]) => {
    await observe("destination publication", () => !!lstatSync(s.into, { throwIfNoEntry: false }), [reader]);
    verifyCopy(s, both);
    const [laid, taken] = await Promise.all([reader.result(), writer.result()]);
    assert.equal(laid.code, undefined);
    expect(taken.answer).toStrictEqual(both);
  });
  assert.deepEqual(readdirSync(s.parent), ["copy"]);
  intact(s);
});

trial("file size limit during layOut leaves no partial delivery", async (s, open) => {
  const store = await open(s.root);
  movie(s);
  assert.deepEqual(await store.take(s.room, s.place), both);
  const result = await one(s, { action: "limited layout", version: both });
  assert.equal(result.code, "store.failed");
  expect(result.cause).toBe("EFBIG");
  assert.deepEqual(readdirSync(s.parent), []);
  intact(s);
  await store.layOut(both.files, both.hash, s.into);
  verifyCopy(s, both);
});
