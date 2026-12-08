// The witness (piece 13's SPEC §8.3, from 13b's §6.1 and `evidence/13b-timeout/probe.mjs`): beside a run, in the
// command's own process — so that it cannot outlive it — every 500 ms a TCP connect to the bench's database port, a
// startup message for a login that does not exist, and the time to the server's first byte, bounded at 10 s; one line
// per try in the probe's form. The next connect that stalls is then a measurement at the second it happens. It reads no
// secret, logs in to nothing and judges nothing: its summary is a line of the run, never a verdict. A try that fails
// is a line, never a throw; a line its log cannot take is counted, never thrown (§9.1 item 14); once stopped it tries no
// more and holds nothing of the process open.
import { appendFileSync } from "node:fs";
import { connect, type Socket } from "node:net";
import { loadavg } from "node:os";
import { performance } from "node:perf_hooks";
import { BENCH } from "@dxb-foundation/bench";

/** What a witness saw (§8.9 item 5): the ANSWERED tries, the largest first byte among them, the TIMEOUT_ tries, the largest lag; and the lines of its log it could not write (§9.1 item 14). */
export type WitnessSummary = { answered: number; slowestMs: number; timeouts: number; lagMaxMs: number; notKept: number };
export type Witness = { stop(): Promise<WitnessSummary> };

/** Where and how often it tries: the bench's own address unless told otherwise. */
export type WitnessAt = { host: string; port: number; everyMs?: number; boundMs?: number };

/** The login of its startup message: none of the bench's or the chain's, and none that exists. */
const NO_SUCH_LOGIN = "dxb_witness_no_such_login";

/** A startup message of protocol 3.0: its length, the version, then name and value pairs, each ended by a zero byte. */
const STARTUP = ((): Buffer => {
  const body = Buffer.from(["user", NO_SUCH_LOGIN, "database", "postgres", "", ""].join("\u0000"));
  const head = Buffer.alloc(8);
  head.writeInt32BE(8 + body.length, 0);
  head.writeInt32BE(196608, 4);
  return Buffer.concat([head, body]);
})();

type Tried = { state: string; tcp: number | undefined; first: number };

/**
 * One try: connected, the startup message sent, ended by the server's first byte, by an error, by a close without an
 * answer, or at the bound. `cancelled` hands over how to end it unlogged — a stop does not wait for the bound.
 */
function once(at: WitnessAt, boundMs: number, cancelled: (cancel: () => void) => void): Promise<Tried | undefined> {
  return new Promise((done) => {
    const began = performance.now();
    let tcp: number | undefined;
    let socket: Socket | undefined;
    let ended = false;
    const end = (state: string | undefined): void => {
      if (ended) return;
      ended = true;
      clearTimeout(bound);
      socket?.destroy();
      done(state === undefined ? undefined : { state, tcp, first: Math.round(performance.now() - began) });
    };
    const bound = setTimeout(() => end(tcp === undefined ? "TIMEOUT_TCP" : "TIMEOUT_FIRST_BYTE"), boundMs);
    cancelled(() => end(undefined));
    try {
      socket = connect({ host: at.host, port: at.port });
    } catch (failure) {
      end(`ERROR_${(failure as NodeJS.ErrnoException).code ?? "?"}`);
      return;
    }
    socket.once("connect", () => {
      tcp = Math.round(performance.now() - began);
      socket?.write(STARTUP);
    });
    socket.once("data", () => end("ANSWERED"));
    socket.on("error", (failure: NodeJS.ErrnoException) => end(`ERROR_${failure.code ?? "?"}`));
    socket.once("close", () => end("CLOSED_UNANSWERED"));
  });
}

/** The witness, started; every try logged to `logFile` as it ends. */
export function theWitness(logFile: string, at: WitnessAt = { host: BENCH.bind, port: BENCH.dbPort }): Witness {
  const everyMs = at.everyMs ?? 500;
  const boundMs = at.boundMs ?? 10_000;
  const summary: WitnessSummary = { answered: 0, slowestMs: 0, timeouts: 0, lagMaxMs: 0, notKept: 0 };
  let tries = 0;
  let stopped = false;
  let cancel: (() => void) | undefined;
  let wake: (() => void) | undefined;
  let sleeping: NodeJS.Timeout | undefined;

  const seen = ({ state, tcp, first }: Tried, lag: number): void => {
    if (state === "ANSWERED") {
      summary.answered += 1;
      summary.slowestMs = Math.max(summary.slowestMs, first);
    }
    if (state.startsWith("TIMEOUT_")) summary.timeouts += 1;
    summary.lagMaxMs = tries === 0 ? lag : Math.max(summary.lagMaxMs, lag);
    tries += 1;
    const line = `${new Date().toISOString()} ${state} tcp=${tcp ?? "-"} first=${first} load=${(loadavg()[0] ?? 0).toFixed(2)} lag=${lag}`;
    try {
      appendFileSync(logFile, `${line}\n`);
    } catch {
      // A log that cannot be written loses its line, never the run: the witness judges nothing. The line lost is counted.
      summary.notKept += 1;
    }
  };

  const tryingUntilStopped = async (): Promise<void> => {
    // `due` is when the next try is owed; the lag is how late it began — a busy host shows there first.
    let due = performance.now();
    while (!stopped) {
      const lag = Math.round(performance.now() - due);
      const tried = await once(at, boundMs, (end) => (cancel = end));
      cancel = undefined;
      if (tried === undefined || stopped) return;
      seen(tried, lag);
      due += everyMs * Math.max(1, Math.ceil((performance.now() - due) / everyMs));
      await new Promise<void>((resolve) => {
        wake = resolve;
        sleeping = setTimeout(resolve, Math.max(0, due - performance.now()));
      });
    }
  };
  const trying = tryingUntilStopped();

  return {
    async stop() {
      stopped = true;
      cancel?.();
      clearTimeout(sleeping);
      wake?.();
      await trying;
      return { ...summary };
    },
  };
}
