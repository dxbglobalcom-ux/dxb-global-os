import { setTimeout as delay } from "node:timers/promises";

export const limit = {
  test: 190_000, event: 45_000, long: 145_000, exit: 20_000, tool: 12_000,
  idleRound: 30_250, progress: 10_000, burst: 120_000, poll: 25, minute: 60_000, rest: 125_000, slack: 5_000, early: 80,
};

export async function until(label: string, test: () => boolean | Promise<boolean>, ms = limit.event) {
  const end = performance.now() + ms;
  while (!await test()) {
    if (performance.now() > end) throw new Error(`Timed out after ${ms} ms waiting for ${label}`);
    await delay(limit.poll);
  }
}

export function interval(label: string, elapsed: number, target: number, slack = limit.slack) {
  if (elapsed < target - limit.early || elapsed > target + slack) {
    throw new Error(`${label}: expected ${target} ms, observed ${Math.round(elapsed)} ms`);
  }
}
