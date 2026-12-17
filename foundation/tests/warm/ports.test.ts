import { once } from "node:events";
import { watch } from "node:fs";
import { connect, createServer } from "node:net";
import { basename, dirname } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { acquireHostLock, defaultStatePath, LockRefused } from "@dxb-foundation/bench";
import { command, expectNothingStands, PROVED_GONE_MS, removeTheInstanceAndProveItGone } from "../bench/fixtures/real-bench.ts";

// Neither end of the reserved range is published by Docker. A successful
// Docker start cannot stand in for proof that the CLI checked the whole range.
const host = "127.0.0.1";
const bound = 75_000;
const destroy = 60_000;

async function hold(port: number) {
  const server = createServer((socket) => socket.end("still here"));
  server.listen({ host, port, exclusive: true });
  await once(server, "listening");
  return async () => {
    if (!server.listening) return;
    const closed = once(server, "close");
    server.close();
    await closed;
  };
}

async function expectListenerAlive(port: number) {
  const socket = connect({ host, port });
  socket.setTimeout(3_000, () => socket.destroy(new Error("listener did not answer")));
  try {
    const [answer] = await once(socket, "data");
    expect(answer.toString()).toBe("still here");
  } finally {
    socket.destroy();
  }
}

// The pending record precedes even the network. Watch the directory so that
// an atomic replacement followed by cleanup is visible too.
function watchList() {
  const file = defaultStatePath();
  const name = basename(file);
  let changed = false;
  const watcher = watch(dirname(file), (_event, entry) => {
    if (entry === name || entry?.startsWith(name + ".")) changed = true;
  });
  return { changed: () => changed, close: () => watcher.close() };
}

describe("piece 26b — the cold CLI waits before it makes anything", () => {
  beforeEach(async () => {
    await removeTheInstanceAndProveItGone(destroy);
    await expectNothingStands();
  }, destroy + PROVED_GONE_MS + 30_000);

  afterAll(async () => {
    await removeTheInstanceAndProveItGone(destroy);
  }, destroy + PROVED_GONE_MS);

  it("holds the host lock without a pending record on 54520, then makes the instance after release", { timeout: 240_000 }, async () => {
    const list = watchList();
    try {
      const release = await hold(54520);
      const up = command("up", 210_000);
      let result;
      try {
        await delay(3_000);
        expect(() => acquireHostLock().release()).toThrow(LockRefused);
        await expectNothingStands();
        await expectListenerAlive(54520);
        expect(list.changed()).toBe(false);
      } finally {
        await release();
        result = await up;
      }
      expect(result.code).toBe(0);
      expect(result.lastLine).toMatch(/^INSTANCE_UP sysid=\d+ db=127\.0\.0\.1:54522 seconds=\d+(\.\d+)?$/);
      expect(list.changed()).toBe(true);
    } finally {
      list.close();
    }
  });

  it("refuses after a single 75 second wait on 54529, leaving the listener alive and no pending record or resources", { timeout: 135_000 }, async () => {
    const list = watchList();
    try {
      const release = await hold(54529);
      try {
        const start = performance.now();
        const result = await command("up", bound + 15_000);
        const elapsed = performance.now() - start;
        expect(result.code).not.toBe(0);
        expect(result.output.includes("54529")).toBe(true);
        expect(elapsed).toBeGreaterThanOrEqual(bound - 500);
        expect(elapsed).toBeLessThan(bound + 10_000);
        await expectListenerAlive(54529);
        await expectNothingStands();
        expect(list.changed()).toBe(false);
      } finally {
        await release();
      }
    } finally {
      list.close();
    }
  });
});
