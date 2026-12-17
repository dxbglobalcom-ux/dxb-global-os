import assert from "node:assert/strict";
import { join } from "node:path";
import { rmSync, writeFileSync } from "node:fs";
import { expect } from "vitest";
import { plant, traps } from "./cases/entries.ts";
import { checkAnswer, folder, scan } from "./fixtures/disk.ts";
import { clean } from "./fixtures/lists.ts";
import { one } from "./fixtures/peers.ts";
import { refused, trial } from "./fixtures/trial.ts";

for (const group of [...traps.map(t => [t]), traps]) {
  const label = group.length === 1 ? JSON.stringify(group[0].name) : "all Q4 entries";
  trial((group.length === 1 ? "refuses alone — " : "refuses the whole beside ok.html — ") + label, async (site, open) => {
    const store = await open(site.root);
    assert.deepEqual(await store.take(site.room, site.place), clean);
    const expected = plant(site, group);
    // A blocked synchronous open must not immobilise the test runner.
    const { answer } = await one(site);
    assert(answer);
    refused(answer, expected);
    if (group.length === 1) {
      rmSync(join(site.source, "ok.html"));
      const alone = await one(site);
      assert(alone.answer);
      refused(alone.answer, expected);
    }
  });
}

trial("names exactly 100 distinct bad entries and counts the rest", async (s, open) => {
  const store = await open(s.root);
  assert.deepEqual(await store.take(s.room, s.place), clean);
  const names = new Set(Array.from({ length: 137 }, (_, i) => ".bad" + i));
  for (const name of names) writeFileSync(join(s.source, name), "");
  const answer = await store.take(s.room, s.place);
  assert("refused" in answer);
  assert.deepEqual(answer, { refused: answer.refused, more: 37 });
  expect(answer.refused).toHaveLength(100);
  for (const entry of answer.refused) {
    assert(names.delete(entry.path));
    assert.deepEqual(entry, { path: entry.path, why: "bad_name" });
  }
});

trial("an empty subfolder contributes nothing and empty input has no version", async (s, open) => {
  const store = await open(s.root);
  folder(join(s.source, "empty"));
  assert.deepEqual(await store.take(s.room, s.place), clean);
  rmSync(join(s.source, "ok.html"));
  const answer = await store.take(s.room, s.place);
  assert("refused" in answer);
  assert.equal(answer.refused.length, 1);
  assert.equal(typeof answer.refused[0].path, "string");
  refused(answer, [{ path: answer.refused[0].path, why: "empty" }]);
});

trial("canary control finds a split marker and a nested answer", async s => {
  const path = join(folder(join(s.root, "incoming")), "part");
  writeFileSync(path, Buffer.concat([Buffer.alloc(262143), Buffer.from(s.marker)]));
  try {
    expect(() => scan(s.root, s.marker)).toThrow(/canary in file/);
    expect(() => checkAnswer(s.marker, { refused: [{ path: s.marker }] })).toThrow(/canary in answer/);
  } finally { rmSync(path); }
});
