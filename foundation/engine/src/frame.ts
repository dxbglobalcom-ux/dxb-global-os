import { setTimeout as delay } from "node:timers/promises";
import type { Doors } from "@dxb-foundation/chain/doors";
import { away, backoff, collision, Line, loginRefused, rule } from "./database.ts";

type Taken = Doors["run_claim"]["returns"][number];
export type Claim = { [K in "run" | "job" | "part" | "agent"]: NonNullable<Taken[K]> };
export type Given = Claim & { name: string; connection: string };
type Result = "done" | "failed";
type Work = (given: Given, signal: AbortSignal) => Result | Promise<Result>;

async function assignment(stop: () => void): Promise<Given> {
  if (!process.connected || !process.send) process.exit(1);
  const given = await new Promise<Given>(resolve => {
    process.once("message", first => {
      if (!first || (first as { parent?: number }).parent !== process.ppid) process.exit(1);
      // Stop can already be in the same IPC batch as the assignment.
      process.on("message", message => {
        if ((message as { stop?: boolean })?.stop !== true) process.exit(1);
        stop();
      });
      const { name, connection, run, job, part, agent } = first as Given;
      resolve({ name, connection, run, job, part, agent });
    });
  });
  await new Promise<void>((resolve, reject) =>
    process.send!({ begun: true }, error => error ? reject(error) : resolve()));
  return given;
}

// This frame owns the seat process. Work may leave handles alive or ignore cancellation.
export async function serve(work: Work): Promise<never> {
  const ending = new AbortController();
  const finished = new AbortController();
  let working = false;
  let line: Line | undefined;

  function leave(status: number): never {
    ending.abort();
    line?.close();
    process.exit(status);
  }

  function stop() {
    if (ending.signal.aborted) return;
    if (!working) leave(0);
    setTimeout(() => leave(0), 9000);
    ending.abort();
  }

  process.once("disconnect", () => leave(1));
  process.once("error", () => leave(1));
  const given = await assignment(stop).catch(() => leave(1));
  const { connection, run } = given;
  if (run === null) leave(0);

  async function report(outcome?: Result | "broken") {
    let wait = 0;
    for (;;) {
      try {
        if (!line) {
          const opening = new Line(connection, error => {
            if (loginRefused(error)) leave(3);
            opening.close();
          });
          line = opening;
          await line.connect("seat");
        }
        if (ending.signal.aborted) return;
        if (outcome) await line.end(run, outcome);
        else await line.renew(run);
        return;
      } catch (error) {
        if (ending.signal.aborted) return;
        if (loginRefused(error)) leave(3);
        const refusal = rule(error);
        if (refusal === "run.not_current" || (!outcome && refusal === "run.not_yours")) leave(0);
        if (away(error)) {
          line?.close();
          line = undefined;
        } else if (!collision(error)) leave(1);
        await delay(wait = backoff(wait));
      }
    }
  }

  await report();
  working = true;
  let result: Result | "broken" = "broken";
  // Keep at most one renewal in flight, including while work settles.
  void (async () => {
    try {
      const answer = await work(given, ending.signal);
      if (answer === "done" || answer === "failed") result = answer;
    } catch { result = "broken"; }
    finally {
      working = false;
      if (ending.signal.aborted) leave(0);
      finished.abort();
    }
  })();
  while (!finished.signal.aborted) {
    await delay(30_000, undefined, { signal: finished.signal }).catch(() => {});
    if (!finished.signal.aborted && !ending.signal.aborted) await report();
  }
  await report(result);
  process.exit(0);
}
