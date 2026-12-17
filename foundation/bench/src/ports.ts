import { once } from "node:events";
import { createServer } from "node:net";
import { performance } from "node:perf_hooks";
import { setTimeout as delay } from "node:timers/promises";
import { BENCH } from "./bench.ts";
import { assertNotToldToStop } from "./run.ts";
import { WarmRefusal } from "./warm-refusal.ts";

// A connection check misses outgoing sockets. Ask the kernel to bind so a
// non-reusable TIME_WAIT counts, but a reusable one need not delay the make.
async function canBind(port: number): Promise<boolean> {
  const probe = createServer((socket) => socket.destroy());
  try {
    probe.listen({ host: BENCH.bind, port, exclusive: true });
    await once(probe, "listening");
    return true;
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "EADDRINUSE") return false;
    throw new WarmRefusal("port-probe-failed");
  } finally {
    if (probe.listening) {
      const closed = once(probe, "close");
      probe.close();
      await closed;
    }
  }
}

/** Recheck the whole range after contention. Only the eventual make can claim the ports. */
export async function waitForBenchPorts(): Promise<void> {
  const deadline = performance.now() + 75_000;
  for (;;) {
    assertNotToldToStop();
    let port = 54520;
    while (port <= 54529 && (await canBind(port))) port++;
    assertNotToldToStop();
    if (port > 54529) return;
    const remaining = deadline - performance.now();
    if (remaining <= 0) throw new WarmRefusal(`port-${port}`);
    await delay(Math.min(250, remaining));
  }
}
