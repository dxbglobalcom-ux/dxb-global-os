import { expect, it } from "vitest";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { open, type Entry, type Store, type Answer } from "./door.ts";
import { checkAnswer, prepare, scan, unchangedBait, type Site } from "./disk.ts";

// Generous hang guards, including cold Node startup and a loaded disk.
export const limits = { test: 360_000, child: 120_000, observe: 60_000 };

export function trial(title: string, run: (site: Site, start: typeof open) => Promise<void>) {
  it(title, { timeout: limits.test }, async () => {
    assert.equal(typeof open, "function", "@dxb-foundation/store must export openStore");
    const base = mkdtempSync("/var/tmp/store26-");
    try {
      const site = prepare(base);
      async function checked<T>(call: Promise<T>): Promise<T> {
        assert.equal(typeof call.then, "function");
        const result = await call.catch(error => { checkAnswer(site.marker, error); throw error; });
        checkAnswer(site.marker, result);
        return result;
      }
      const start = async (root: string): Promise<Store> => {
        const opening = open(root);
        assert.equal(typeof opening.then, "function");
        const store = await opening.catch(error => { checkAnswer(site.marker, error); throw error; });
        return {
          take: (...args) => checked(store.take(...args)),
          layOut: (...args) => checked(store.layOut(...args)),
        };
      };
      try { await run(site, start); }
      finally {
        scan(site.root, site.marker);
        unchangedBait(site);
      }
    } finally { rmSync(base, { recursive: true, force: true }); }
  });
}

export function fault(call: Promise<unknown>, code: string) {
  return assert.rejects(call, error => {
    assert(error instanceof Error && "code" in error);
    expect(error.code).toBe("store." + code);
    return true;
  });
}

export function refused(answer: Answer, expected: Entry[]) {
  assert("refused" in answer);
  assert.deepEqual(answer, { refused: answer.refused, more: 0 });
  expect(answer.refused).toHaveLength(expected.length);
  assert.deepEqual(new Set(answer.refused), new Set(expected));
}
