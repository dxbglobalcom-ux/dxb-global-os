import { once } from "node:events";
import { createServer } from "node:net";
import { ClockRefused } from "./clock.ts";
import { checked, tell, type Ask } from "./contract.ts";
import { code, rule } from "./database.ts";
import { bell, loop } from "./loop.ts";
import { clearOwner } from "./scopes.ts";
import { seats } from "./seats.ts";

export { EngineRefused, type Ask } from "./contract.ts";
export { serve, type Given } from "./frame.ts";

export function runEngine(input: Ask) {
  const ask = checked(input);
  const name = createServer(socket => socket.destroy());
  const ending = new AbortController();
  const wakes = bell();
  const workers = seats(ask, wakes.wake, fatal);
  let status = 0;
  let draining: Promise<void> | undefined;

  function stop() {
    if (ending.signal.aborted) return;
    ending.abort();
    draining = workers.close(status === 0).catch(error => {
      status = 1;
      console.error(code(error));
    });
  }

  function fatal(error: unknown) {
    if (ending.signal.aborted) return;
    const value = code(error);
    const refusedClock = error instanceof ClockRefused && !/^(28...|3D000)$/.test(value);
    status = refusedClock ? 3 : rule(error) === "engine.life_over" ? 5 : 1;
    tell(status === 3 ? "clock refused" : "refused", { status, code: value });
    if (status === 1) console.error(value);
    stop();
  }

  async function run() {
    process.on("SIGTERM", stop);
    process.on("SIGINT", stop);
    try {
      name.listen("\0dxb-engine-" + ask.name);
      try { await once(name, "listening"); }
      catch (error) {
        if (code(error) !== "EADDRINUSE") throw error;
        status = 4;
        tell("name refused");
        return;
      }
      name.on("error", fatal);
      if (ending.signal.aborted) return;
      await clearOwner(ask.name);
      await loop(ask.connection, workers, wakes, ending.signal, fatal);
    } catch (error) { fatal(error); }
    finally {
      stop();
      await draining;
      if (name.listening) await new Promise<void>(resolve => name.close(() => resolve()));
      process.off("SIGTERM", stop);
      process.off("SIGINT", stop);
    }
  }

  const ended = run().then(() => {
    tell("ended", { status });
    return status;
  }).catch(() => 1);
  return { stop, ended };
}
