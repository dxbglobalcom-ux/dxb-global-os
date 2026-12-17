import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { openClock } from "@dxb-foundation/clock";
import { away, code, fault, timeout } from "./database.ts";
import { tell } from "./contract.ts";

type Notice = { event: "started" | "stopped" | "error" | "refused" | "lost"; code?: string };

// A partial start can leave timers and a pool that stop() cannot reach.
// A thread keeps those handles disposable without changing the clock's options.
async function keepTime() {
  const port = parentPort!;
  try {
    const clock = openClock(workerData.connection);
    clock.on("error", error => port.postMessage({ event: "error", code: code(error) }));
    await clock.start();
    port.once("message", async () => {
      try { await clock.stop(); port.postMessage({ event: "stopped" }); }
      catch (error) { port.postMessage({ event: "refused", code: code(error) }); }
    });
    port.postMessage({ event: "started" });
  } catch (error) {
    port.postMessage({ event: away(error) ? "lost" : "refused", code: code(error) });
  }
}
if (!isMainThread && workerData?.engineClock === true) void keepTime();

export class ClockRefused extends Error {}

export async function startClock(connection: string, signal: AbortSignal, failed: (error: Error) => void) {
  const worker = new Worker(new URL("./clock.ts", import.meta.url), {
    workerData: { engineClock: true, connection }, execArgv: [], stdout: true, stderr: true,
  });
  worker.stdout.resume();
  worker.stderr.resume();
  let active = false;
  let finish: (error?: Error) => void;
  function wait(ms: number, signal?: AbortSignal) {
    return new Promise<void>((resolve, reject) => {
      const cancel = () => finish(timeout());
      const timer = setTimeout(cancel, ms);
      finish = error => {
        clearTimeout(timer);
        signal?.removeEventListener("abort", cancel);
        if (error) reject(error);
        else resolve();
      };
      signal?.addEventListener("abort", cancel, { once: true });
      if (signal?.aborted) cancel();
    });
  }
  const crash = () => active ? failed(fault("ENGINE_CLOCK_ENDED")) : finish(new ClockRefused());
  worker.on("error", crash);
  worker.on("exit", crash);
  worker.on("message", ({ event, code }: Notice) => {
    if (event === "error") tell("clock error", { code });
    else if (event === "lost") finish(Object.assign(new Error("Connection terminated"), { code }));
    else if (event === "refused") finish(Object.assign(new ClockRefused(), { code }));
    else finish();
  });
  try {
    await wait(30_000, signal);
    active = true;
  } catch (error) {
    await worker.terminate();
    throw error;
  }
  return async () => {
    active = false;
    try {
      worker.postMessage("stop");
      await wait(5000);
    } finally { await worker.terminate(); }
  };
}
