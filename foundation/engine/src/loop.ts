import { setTimeout as delay } from "node:timers/promises";
import { startClock } from "./clock.ts";
import { tell } from "./contract.ts";
import { away, backoff, code, collision, fault, Line, rule } from "./database.ts";
import type { Seats } from "./seats.ts";

export function bell() {
  let pending = false;
  let interrupt: (() => void) | undefined;
  return {
    wake() { pending = true; interrupt?.(); },
    begin() { pending = false; },
    async wait(until: number, signal: AbortSignal) {
      if (pending || signal.aborted) return;
      await new Promise<void>(resolve => {
        const finish = () => {
          clearTimeout(timer);
          interrupt = undefined;
          signal.removeEventListener("abort", finish);
          resolve();
        };
        const timer = setTimeout(finish, Math.max(0, Math.ceil(until - performance.now())));
        interrupt = finish;
        signal.addEventListener("abort", finish, { once: true });
      });
    },
  };
}

async function begin(line: Line, signal: AbortSignal) {
  let pause = 0;
  for (;;) {
    signal.throwIfAborted();
    try {
      const life = await line.start();
      if (!life) throw fault("ENGINE_DOOR_REPLY");
      return life;
    } catch (error) {
      if (!collision(error)) throw error;
      await delay(pause = backoff(pause), undefined, { signal });
    }
  }
}

async function round(line: Line, life: string, seats: Seats, check: Set<string>, signal: AbortSignal) {
  let again = false;
  async function ask<T>(call: () => Promise<T>) {
    signal.throwIfAborted();
    try { return await call(); }
    catch (error) {
      if (rule(error) === "job.need_unmet") return;
      if (!collision(error)) throw error;
      again = true;
    }
  }

  for (;;) {
    const row = await ask(() => line.sweep(life));
    if (!row || row.answer === "none") break;
    if (row.answer === "again") { again = true; break; }
    if (row.answer !== "ended" || !row.run) throw fault("ENGINE_DOOR_REPLY");
    await seats.retire(row.run);
  }

  for (;;) {
    const row = await ask(() => line.needs());
    if (!row || row.answer === "nothing") break;
    if (row.answer === "again") { again = true; break; }
    if (row.answer !== "waits" && row.answer !== "resumed") throw fault("ENGINE_DOOR_REPLY");
  }

  // A lost sweep reply can leave a live process beside a ready part.
  for (const run of check) {
    if (!seats.live().includes(run)) { check.delete(run); continue; }
    const verified = await ask(async () => {
      try { await line.renew(run); }
      catch (error) {
        const reason = rule(error);
        if (reason !== "run.not_current" && reason !== "run.not_yours"
          && reason !== "run.job_ended" && reason !== "run.agent_not_active") throw error;
        await seats.retire(run);
      }
      return true;
    });
    if (verified) check.delete(run);
  }

  // Only the loop reports a crashed worker. Keep the report until a definite answer.
  for (const run of seats.broken) {
    const reported = await ask(async () => {
      try { await line.end(run, "broken"); }
      catch (error) { if (rule(error) !== "run.not_current") throw error; }
      return true;
    });
    if (reported) seats.broken.delete(run);
  }

  while (!check.size && seats.free()) {
    const row = await ask(() => line.claim(life));
    if (!row || row.answer === "nothing") break;
    if (row.answer === "again") { again = true; break; }
    const { run, job, part, agent } = row;
    if (row.answer !== "taken" || !run || !job || !part || !agent) throw fault("ENGINE_DOOR_REPLY");
    // The claim has committed. Losing the listener now must not cost its part a run.
    tell("taken", { run, job, part, agent });
    seats.start({ run, job, part, agent });
  }
  await ask(() => line.beat());
  return again;
}

export async function loop(connection: string, seats: Seats, wakes: ReturnType<typeof bell>,
  ending: AbortSignal, fatal: (error: unknown) => void) {
  let life: string | undefined;
  let stopClock: (() => Promise<void>) | undefined;
  let retry = 0;
  try {
    while (!ending.aborted) {
      const lost = new AbortController();
      const signal = AbortSignal.any([ending, lost.signal]);
      const failed = (error: Error) => lost.abort(error);
      const line = new Line(connection, failed);
      const ear = new Line(connection, failed, wakes.wake);
      function close() { line.close(); ear.close(); }
      signal.addEventListener("abort", close, { once: true });
      try {
        await line.connect();
        signal.throwIfAborted();
        stopClock ??= await startClock(connection, signal, fatal);
        signal.throwIfAborted();
        await ear.connect();
        await ear.listen();
        const check = new Set(life ? seats.live() : []);
        if (!life) {
          life = await begin(line, signal);
          tell("begun", { life });
          await seats.tryProgram();
        }
        let pause = 0;
        for (;;) {
          signal.throwIfAborted();
          wakes.begin();
          const start = performance.now();
          await ear.probe();
          const again = await round(line, life, seats, check, signal);
          signal.throwIfAborted();
          if (retry) tell("database back");
          retry = 0;
          const end = performance.now();
          pause = again ? backoff(pause) : 0;
          const limit = start + 30_250;
          await wakes.wait(pause ? Math.min(limit, end + pause) : limit, signal);
          const floor = Math.min(limit, end + 200) - performance.now();
          if (floor > 0) await delay(Math.ceil(floor), undefined, { signal });
        }
      } catch (error) {
        if (ending.aborted) return;
        const reason = lost.signal.reason ?? error;
        if (!away(reason)) throw reason;
        if (!retry) tell("database lost", { code: code(reason) });
        retry = backoff(retry);
      } finally {
        signal.removeEventListener("abort", close);
        close();
      }
      await delay(retry, undefined, { signal: ending });
    }
  } catch (error) { fatal(error); }
  finally { await stopClock?.(); }
}
