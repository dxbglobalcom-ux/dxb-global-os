import { setTimeout as delay } from "node:timers/promises";
import type { Doors } from "@dxb-foundation/chain/doors";
import { away, backoff, collision, Line, rule } from "./database.ts";

type Taken = Doors["run_claim"]["returns"][number];
export type Claim = { [K in "run" | "job" | "part" | "agent"]: NonNullable<Taken[K]> };
export type Given = Claim & { name: string; connection: string };
type Result = "done" | "failed";
type Work = (given: Given, signal: AbortSignal) => Result | Promise<Result>;

async function perform(given: Given, work: Work, ending: AbortController) {
  const { connection, run } = given;
  let line: Line | undefined;

  async function report(outcome?: Result | "broken") {
    let wait = 0;
    for (;;) {
      try {
        if (!line) {
          const opening = new Line(connection, () => opening.close());
          line = opening;
          await line.connect();
        }
        if (outcome) await line.end(run, outcome);
        else await line.renew(run);
        return;
      } catch (error) {
        const refusal = rule(error);
        if (refusal === "run.not_current" || (!outcome && refusal === "run.not_yours")) return "leave";
        if (!outcome && (refusal === "run.job_ended" || refusal === "run.agent_not_active")) return "finish";
        if (away(error)) {
          line?.close();
          line = undefined;
        } else if (!collision(error)) throw error;
        await delay(wait = backoff(wait));
      }
    }
  }

  try {
    let refused = await report();
    let result: Result | "broken" = "failed";
    if (!refused) {
      const finished = new AbortController();
      // Keep at most one renewal in flight, including while work settles.
      void (async () => {
        try {
          const answer = await work(given, ending.signal);
          result = answer === "done" || answer === "failed" ? answer : "broken";
        } catch { result = "broken"; }
        finally { finished.abort(); }
      })();
      while (!finished.signal.aborted) {
        await delay(30_000, undefined, { signal: finished.signal }).catch(() => {});
        if (finished.signal.aborted) break;
        refused = await report();
        if (refused) break;
      }
    }
    if (refused) ending.abort();
    // The database puts its own word in place of this one. No law of a part refuses it.
    if (refused !== "leave") await report(refused ? "broken" : result);
  } finally { line?.close(); }
}

// This frame owns the seat process. Work may leave handles alive or ignore cancellation.
export async function serve(work: Work): Promise<never> {
  const ending = new AbortController();
  function leave(status: number): never {
    ending.abort();
    process.exit(status);
  }
  if (!process.connected || !process.send) return leave(1);
  process.once("disconnect", () => leave(1));
  process.once("error", () => leave(1));
  const given = await new Promise<Given>(resolve => {
    process.once("message", first => {
      if (!first || (first as { parent?: number }).parent !== process.ppid) return leave(1);
      // Stop can already be in the same IPC batch as the assignment.
      process.on("message", message => leave((message as { stop?: boolean })?.stop === true ? 0 : 1));
      const { name, connection, run, job, part, agent } = first as Given;
      resolve({ name, connection, run, job, part, agent });
    });
  });
  try {
    await new Promise<void>((resolve, reject) =>
      process.send!({ begun: true }, error => error ? reject(error) : resolve()));
    if (given.run !== null) await perform(given, work, ending);
    process.exit(0);
  } catch { return leave(1); }
}
