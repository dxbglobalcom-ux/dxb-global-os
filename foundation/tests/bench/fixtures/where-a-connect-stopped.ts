// The one way the tests open a connection in their own process (piece 13's SPEC §9.5 item 2): the driver's own
// connect, watched. A connect that fails throws the driver's own error — the same object, its class and its fields its
// own, its message beginning with the driver's message unchanged — with one line added:
//
//   CONNECT_STOPPED waited_ms=<n> local_port=<n|none> tcp=<established|not-established> written=<n> read=<n>
//                   last=<none|authentication-request|sasl-continue|sasl-final|authentication-ok|ready-for-query>
//                   loop_delay_max_ms=<n>
//
// — how long the connect waited; the port of this end of its socket, taken when the connection was attempted (the
// driver's timeout destroys the socket, and its port with it); whether TCP was established; the bytes the socket wrote
// and read; the last message of the server's side of the start the connection saw; and the most a 10 ms timer of this
// process ran late meanwhile. Nothing of the address but that port, nothing of a password. It changes no bound,
// retries nothing, and a connect that succeeds is untouched: it answers what the driver's connect answers, and every
// listener the watch added is taken away again, however the connect ends.
import { Socket } from "node:net";
import { monitorEventLoopDelay } from "node:perf_hooks";
import type { Client } from "pg";

/** The events the driver's connection emits for the server's side of the start, in a start's order, and how the line names each. */
const THE_START: readonly (readonly [event: string, said: string])[] = [
  ["authenticationCleartextPassword", "authentication-request"],
  ["authenticationMD5Password", "authentication-request"],
  ["authenticationSASL", "authentication-request"],
  ["authenticationSASLContinue", "sasl-continue"],
  ["authenticationSASLFinal", "sasl-final"],
  ["authenticationOk", "authentication-ok"],
  ["readyForQuery", "ready-for-query"],
];

/** The timer the event loop's delay is sampled by: what it runs late beyond this is the loop's delay. */
const RESOLUTION_MS = 10;

type Watched = { localPort: number | undefined; tcp: boolean; last: string };

/** `name` taken by `listener` on `emitter` for the length of a connect: answers how to take it away again. */
function listening(emitter: { on(name: string, listener: () => void): unknown; off(name: string, listener: () => void): unknown }, name: string, listener: () => void): () => void {
  emitter.on(name, listener);
  return () => emitter.off(name, listener);
}

/** The one line, from what was watched and what the socket and the timer hold now. */
function theLine(watched: Watched, socket: Socket | undefined, waitedMs: number, loopDelayMaxNs: number): string {
  return [
    "CONNECT_STOPPED",
    `waited_ms=${Math.round(waitedMs)}`,
    `local_port=${watched.localPort ?? "none"}`,
    `tcp=${watched.tcp ? "established" : "not-established"}`,
    `written=${socket?.bytesWritten ?? 0}`,
    `read=${socket?.bytesRead ?? 0}`,
    `last=${watched.last}`,
    // The histogram records each tick's interval, the timer's own 10 ms in it (measured: an idle loop's least is 10.0 ms).
    `loop_delay_max_ms=${Math.max(0, Math.round(loopDelayMaxNs / 1e6 - RESOLUTION_MS))}`,
  ].join(" ");
}

/** The driver's error with the line added: its message, and the first line of its stack, which repeats the message. */
function withTheLine(failure: unknown, line: string): unknown {
  if (!(failure instanceof Error)) return failure;
  const theDrivers = `${failure.name}: ${failure.message}`;
  failure.message = `${failure.message}\n${line}`;
  if (failure.stack?.startsWith(theDrivers) === true) failure.stack = `${failure.name}: ${failure.message}${failure.stack.slice(theDrivers.length)}`;
  return failure;
}

/**
 * `client.connect()`, and when it fails, the driver's error said where the connect stopped. Answers what the driver's
 * connect answers.
 */
export async function connectSayingWhereItStopped(client: Client): Promise<Client> {
  // The socket the driver made for this client: kept here, for a TLS upgrade puts another in the connection's place.
  const socket = client.connection.stream instanceof Socket ? client.connection.stream : undefined;
  const watched: Watched = { localPort: undefined, tcp: false, last: "none" };
  // Read once the attempt's own call to connect has returned — the kernel has given this end its port by then.
  const takeThePort = (): void => queueMicrotask(() => (watched.localPort ??= socket?.localPort));
  const unwatch = [
    ...(socket === undefined
      ? []
      : [
          listening(socket, "connectionAttempt", takeThePort),
          listening(socket, "connect", () => {
            watched.tcp = true;
            watched.localPort ??= socket.localPort;
          }),
        ]),
    ...THE_START.map(([event, said]) => listening(client.connection, event, () => (watched.last = said))),
  ];
  const loop = monitorEventLoopDelay({ resolution: RESOLUTION_MS });
  loop.enable();
  const started = performance.now();
  try {
    return await client.connect();
  } catch (failure) {
    loop.disable();
    throw withTheLine(failure, theLine(watched, socket, performance.now() - started, loop.max));
  } finally {
    loop.disable();
    for (const off of unwatch) off();
  }
}
