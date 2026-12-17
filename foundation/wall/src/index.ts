import { chmodSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { boxes } from "./boxes.ts";
import { WallRefused, type Ask, type End, type Report, type Wall } from "./contract.ts";
import { hands } from "./hands.ts";
import { startHead } from "./head.ts";
import { check, checkInputs, reserve } from "./opening.ts";
import { configure } from "./options.ts";
import { probe } from "./probe.ts";
import { road } from "./road.ts";

export { HANDS, WallRefused } from "./contract.ts";
export type { Ask, Edit, End, Failure, Given, Hand, Read, Report, Shell, Stop, Wall, Write } from "./contract.ts";
export { RUNTIME_OPTIONS } from "./policy.ts";
export { tight } from "./probe.ts";

export async function openWall(input: Ask): Promise<Wall> {
  const ask = check(input);
  const { folder } = ask;
  const group = boxes(ask.owner);
  let release: (() => void) | undefined;
  let temp: string | undefined;
  let closeRoad: () => Promise<Report>;
  let state: "closed" | "not_yet" | "working" = "not_yet";
  let settle!: (result: End | Promise<End>) => void;
  const ended = new Promise<End>(resolve => { settle = resolve; });
  let closing: Promise<Report> | undefined;
  let configured = false, started = false;
  let signal: AbortSignal | undefined;
  const abort = () => end("closed");
  const { stop, ...methods } = hands(ask, group, () => state, () => end("disk"));

  async function cleanup() {
    const [report] = await Promise.all([closeRoad(), group.drain()]);
    rmSync(temp!, { recursive: true, force: true });
    release?.();
    return report;
  }

  function end(by: End["by"], said: string | Promise<string> = "", exit: number | null = null, signalCode: NodeJS.Signals | null = null) {
    if (state === "closed") return;
    state = "closed";
    signal?.removeEventListener("abort", abort);
    settle(Promise.resolve(said).then(value => ({ by, said: value, exit, signal: signalCode })));
    stop(by === "disk");
    closing = cleanup();
    // The owner can observe ended long before it asks for the collection barrier.
    void closing.catch(() => {});
  }

  try {
    if (folder) {
      try {
        mkdirSync(folder, 0o700);
        release = reserve(folder);
        chmodSync(folder, 0o700);
      } catch { throw new WallRefused("folder"); }
    }
    temp = mkdtempSync("/tmp/dxb-seat-");
    await probe(group, folder, temp);
    const socket = temp + "/road";
    closeRoad = await road(socket, ask.maker, () => end("start"), "token" in ask.login ? ask.login.token : "");
    return {
      ...methods,
      ended,
      get working() { return state === "working"; },
      options(given) {
        if (state === "closed") throw new WallRefused("closed");
        if (configured) throw new WallRefused("used");
        const options = configure(given, (request, offer) => {
          if (state === "closed") throw new WallRefused("closed");
          if (started) throw new WallRefused("used");
          started = true;
          checkInputs(folder);
          return startHead(group, ask, socket, request, offer, {
            closed: () => state === "closed",
            working: () => state === "working",
            accept: () => { if (state !== "closed") state = "working"; },
            end,
          });
        });
        configured = true;
        signal = given.abortController?.signal;
        signal?.addEventListener("abort", abort, { once: true });
        if (signal?.aborted) abort();
        return options;
      },
      close() {
        end("closed");
        return closing!;
      },
    };
  } catch (error) {
    await group.drain();
    if (temp) rmSync(temp, { recursive: true, force: true });
    if (release && folder) {
      release();
      rmSync(folder, { recursive: true, force: true });
    }
    throw error instanceof WallRefused ? error : new WallRefused("not_started");
  }
}
