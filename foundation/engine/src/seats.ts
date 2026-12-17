import { capacity, tell, type Ask } from "./contract.ts";
import type { Claim } from "./frame.ts";
import { fault } from "./database.ts";
import { launch, removeScope } from "./scopes.ts";

function seat(ask: Ask, claim: Claim | null, failedStart: () => void) {
  const { child, unit } = launch(ask.name, ask.program);
  let begun = false;
  let stopping = false;
  let failed = false;
  let exited = false;
  let disconnected: NodeJS.Timeout | undefined;
  let deadline: NodeJS.Timeout | undefined;

  function fail() {
    if (failed || stopping) return;
    failed = true;
    if (!begun || !claim) failedStart();
  }
  function kill() {
    if (!exited) child.kill("SIGKILL");
  }
  function refuse() {
    if (exited) return;
    fail();
    kill();
  }
  function stop(graceful: boolean) {
    if (stopping || exited) return;
    stopping = true;
    clearTimeout(deadline);
    if (!graceful || !child.connected) return kill();
    deadline = setTimeout(kill, 10_000);
    child.send({ stop: true }, error => { if (error) kill(); });
  }

  child.on("error", refuse);
  child.on("message", message => {
    if (begun || !message || (message as { begun?: unknown }).begun !== true || Object.keys(message).length !== 1) {
      return refuse();
    }
    begun = true;
    if (claim && !stopping) clearTimeout(deadline);
  });
  child.once("disconnect", () => {
    // A normal exit also closes the channel. Its own number says how it ended, however long that takes to arrive.
    if (!exited) disconnected = setTimeout(kill, 2000);
  });
  deadline = setTimeout(refuse, 30_000);
  const end = new Promise<{ code: number | null; signal: NodeJS.Signals | null }>(resolve => {
    child.once("close", (code, signal) => resolve({ code, signal }));
    // The close waits for the channel's last message. It must not keep a dead seat counted for ever.
    child.once("exit", (code, signal) => setTimeout(() => resolve({ code, signal }), 2000));
  }).then(async ({ code, signal }) => {
    exited = true;
    clearTimeout(deadline);
    clearTimeout(disconnected);
    if (!begun || code !== 0) fail();
    tell("seat ended", { run: claim?.run ?? null, code, signal, begun });
    await removeScope(unit, !begun);
    return failed;
  });

  const ids = claim ?? { run: null, job: null, part: null, agent: null };
  child.send({ parent: process.pid, ...ids, name: ask.name, connection: ask.connection },
    error => { if (error) refuse(); });
  return { stop, end };
}

export function seats(ask: Ask, wake: () => void, fatal: (error: unknown) => void) {
  const active = new Map<string, ReturnType<typeof seat>>();
  const broken = new Set<string>();
  let ready = false;
  let closing = false;
  let retry: NodeJS.Timeout | undefined;
  let wait = 0;
  let trial: ReturnType<typeof seat> | undefined;

  function failedStart() {
    ready = false;
    tell("start refused");
  }

  function scheduleTrial() {
    if (closing || ready || retry || trial) return;
    wait = Math.min(wait * 2 || 30_000, 300_000);
    retry = setTimeout(() => {
      retry = undefined;
      void tryProgram(false).catch(fatal);
    }, wait);
  }

  async function tryProgram(first = true) {
    if (closing) return;
    try {
      trial = seat(ask, null, failedStart);
      ready = !await trial.end && !closing;
    } catch (error) {
      if (trial) throw error;
      failedStart();
    }
    trial = undefined;
    if (!ready) scheduleTrial();
    else {
      wait = 0;
      if (!first) wake();
    }
  }

  function start(claim: Claim) {
    if (closing) return;
    const run = claim.run;
    try {
      const current = seat(ask, claim, failedStart);
      active.set(run, current);
      void current.end.then(failed => {
        active.delete(run);
        if (failed && !closing) broken.add(run);
        scheduleTrial();
        wake();
      }).catch(fatal);
    } catch {
      failedStart();
      broken.add(run);
      scheduleTrial();
      wake();
    }
  }

  async function retire(run: string) {
    const current = active.get(run);
    current?.stop(false);
    await current?.end;
  }

  async function close(graceful: boolean) {
    closing = true;
    clearTimeout(retry);
    const all = [...active.values()];
    if (trial) all.push(trial);
    for (const current of all) current.stop(graceful);
    const results = await Promise.allSettled(all.map(current => current.end));
    if (results.some(result => result.status === "rejected")) throw fault("ENGINE_SCOPE_STAYS");
  }

  return {
    tryProgram, start, retire, close, broken,
    live: () => [...active.keys()],
    free: () => !closing && ready && active.size < capacity(ask),
  };
}
export type Seats = ReturnType<typeof seats>;
