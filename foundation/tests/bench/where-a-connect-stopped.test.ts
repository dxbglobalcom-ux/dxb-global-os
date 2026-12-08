import { Client, DatabaseError } from "pg";
import { afterEach, describe, expect, it } from "vitest";
import { THE_CASES_PASSWORD, aClosedPort, aServerThatStops, type AServerThatStops, type StopsAfter } from "./fixtures/a-server-that-stops.ts";
import { connectSayingWhereItStopped } from "./fixtures/where-a-connect-stopped.ts";

// Piece 13's SPEC §9.5 item 2: the connect that says where it stopped — the one helper through which the tests open a
// connection in their own process. Against servers each case makes on a free port of the loopback address, never the
// bench: when a connect fails, the driver's own error is thrown — the same object, its class and every field its own,
// its message beginning with the driver's message unchanged — with one line added that says how long the connect
// waited, from which local port, whether TCP was established, the bytes written and read, the last message of the
// start seen, and how late the process's event loop ran at most meanwhile; no password, no address but that port. It
// retries nothing, lengthens nothing, and a connect that succeeds is untouched. What the line says is held against the
// server's own count of the connection, and against the plain driver's answer to the same server.

/** The bound each case gives: short, for a server that will never answer. */
const BOUND_MS = 600;
/** What a connect may take beyond its bound on a busy machine — the room of the timer, never a second try. */
const MARGIN_MS = 2_000;
/** A timer of the platform may fire a little before its time, as the process's clock reads it (measured 2026-12-08: a 600 ms bound waited 599). */
const EARLY_MS = 5;

const servers: AServerThatStops[] = [];
afterEach(async () => {
  for (const server of servers.splice(0)) await server.close();
});

async function aServer(stopsAfter: StopsAfter): Promise<AServerThatStops> {
  const server = await aServerThatStops(stopsAfter);
  servers.push(server);
  return server;
}

/** A client of the case's own for `port` — the user, database and password written out; TLS and the bound said. */
const aClient = (port: number, bound = BOUND_MS): Client =>
  new Client({ host: "127.0.0.1", port, user: "the_cases_user", database: "the_cases_database", password: THE_CASES_PASSWORD, ssl: false, connectionTimeoutMillis: bound });

/** What a connect threw, and how long it took — a connect that did not fail fails the case. */
async function thrownBy(connect: () => Promise<unknown>): Promise<{ thrown: unknown; tookMs: number }> {
  const started = performance.now();
  try {
    await connect();
  } catch (thrown) {
    return { thrown, tookMs: performance.now() - started };
  }
  throw new Error("the connect did not fail");
}

/** The line's fields, as `name=value`; the line must be of this one shape, and hold nothing else. */
const LINE = /^CONNECT_STOPPED waited_ms=(\d+) local_port=(\d+|none) tcp=(established|not-established) written=(\d+) read=(\d+) last=([a-z-]+) loop_delay_max_ms=(\d+)$/;
type Said = { waitedMs: number; localPort: string; tcp: string; written: number; read: number; last: string; loopDelayMaxMs: number };

/** The message as two lines — the driver's, and the one added — the second read by its fields. */
function splitTheMessage(thrown: unknown): { driversLine: string; said: Said } {
  expect(thrown).toBeInstanceOf(Error);
  const lines = (thrown as Error).message.split("\n");
  expect(lines.length, (thrown as Error).message).toBe(2);
  const fields = LINE.exec(lines[1] ?? "");
  expect(fields, lines[1]).not.toBeNull();
  const [, waitedMs, localPort, tcp, written, read, last, loopDelayMaxMs] = fields ?? [];
  return { driversLine: lines[0] ?? "", said: { waitedMs: Number(waitedMs), localPort: String(localPort), tcp: String(tcp), written: Number(written), read: Number(read), last: String(last), loopDelayMaxMs: Number(loopDelayMaxMs) } };
}

/** What the plain driver throws for the same server: the error the helper must throw as its own. */
async function thePlainDriversAnswer(stopsAfter: StopsAfter): Promise<Error> {
  const twin = await aServer(stopsAfter);
  const { thrown } = await thrownBy(() => aClient(twin.port).connect());
  expect(thrown).toBeInstanceOf(Error);
  return thrown as Error;
}

describe("piece 13 §9.5 item 2 — a connect that stops says where (servers of the case's own, never the bench)", { timeout: 30_000 }, () => {
  it.each<[StopsAfter, string, string]>([
    ["nothing", "accepts TCP and says nothing", "none"],
    ["the-authentication-request", "asks for SCRAM-SHA-256 and says nothing more", "authentication-request"],
    ["sasl-continue", "sends the first SCRAM message and says nothing more", "sasl-continue"],
    ["sasl-final", "sends the server's signature and says nothing more", "sasl-final"],
    ["authentication-ok", "lets the login in and never says it is ready", "authentication-ok"],
  ])("a server that stops after %s — it %s — at a bound of 600 ms: the driver's own Error, its message `timeout expired` and one line — waited 600 ms, a timer's few milliseconds early at most, the port the server saw, tcp=established, written and read as the server counted them, last=%s; one connection, no second try", async (stopsAfter, _what, last) => {
    const server = await aServer(stopsAfter);
    const { thrown, tookMs } = await thrownBy(() => connectSayingWhereItStopped(aClient(server.port)));
    const plain = await thePlainDriversAnswer(stopsAfter);

    expect(Object.getPrototypeOf(thrown)).toBe(Object.getPrototypeOf(plain));
    expect(plain.message).toBe("timeout expired");
    const { driversLine, said } = splitTheMessage(thrown);
    expect(driversLine).toBe("timeout expired");
    expect(server.connections).toHaveLength(1);
    const [seen] = server.connections;
    expect({ localPort: said.localPort, tcp: said.tcp, written: said.written, read: said.read, last: said.last }).toEqual({
      localPort: String(seen?.remotePort),
      tcp: "established",
      written: seen?.read,
      read: seen?.written,
      last,
    });
    expect(said.waitedMs).toBeGreaterThanOrEqual(BOUND_MS - EARLY_MS);
    expect(said.waitedMs).toBeLessThan(BOUND_MS + MARGIN_MS);
    expect(tookMs).toBeLessThan(BOUND_MS + MARGIN_MS);
  });

  it("a server that refuses the login (28P01, after the client's first SCRAM message): the driver's own DatabaseError — its code, severity and message the server's — and one line, last=authentication-request; no password in it", async () => {
    const server = await aServer("a-refusal");
    const { thrown } = await thrownBy(() => connectSayingWhereItStopped(aClient(server.port)));
    const plain = await thePlainDriversAnswer("a-refusal");

    expect(thrown).toBeInstanceOf(DatabaseError);
    expect(plain).toBeInstanceOf(DatabaseError);
    expect([(thrown as DatabaseError).code, (thrown as DatabaseError).severity]).toEqual(["28P01", "FATAL"]);
    const { driversLine, said } = splitTheMessage(thrown);
    expect(driversLine).toBe('password authentication failed for user "the_cases_user"');
    expect(plain.message).toBe(driversLine);
    expect([said.tcp, said.last, said.written, said.read]).toEqual(["established", "authentication-request", server.connections[0]?.read, server.connections[0]?.written]);
    expect((thrown as Error).message.includes(THE_CASES_PASSWORD)).toBe(false);
  });

  it("a closed port: the driver's own Error — `connect ECONNREFUSED 127.0.0.1:<the port>`, its code and errno kept — and one line: tcp=not-established, the port the attempt was made from, nothing written or read, last=none; at once, not at the bound", async () => {
    const port = await aClosedPort();
    const { thrown, tookMs } = await thrownBy(() => connectSayingWhereItStopped(aClient(port, 10_000)));
    const { thrown: plain } = await thrownBy(() => aClient(port, 10_000).connect());

    expect(Object.getPrototypeOf(thrown)).toBe(Object.getPrototypeOf(plain));
    const { driversLine, said } = splitTheMessage(thrown);
    expect(driversLine).toBe(`connect ECONNREFUSED 127.0.0.1:${port}`);
    expect((plain as Error).message).toBe(driversLine);
    expect([(thrown as { code?: unknown }).code, (thrown as { errno?: unknown }).errno]).toEqual(["ECONNREFUSED", (plain as { errno?: unknown }).errno]);
    expect({ tcp: said.tcp, written: said.written, read: said.read, last: said.last }).toEqual({ tcp: "not-established", written: 0, read: 0, last: "none" });
    expect(said.localPort).toMatch(/^\d+$/);
    expect(tookMs).toBeLessThan(5_000);
  });

  it("the line holds no password and no address but the local port: not the server's host, not its port, not the user or the database", async () => {
    const server = await aServer("sasl-final");
    const { thrown } = await thrownBy(() => connectSayingWhereItStopped(aClient(server.port)));
    const added = (thrown as Error).message.split("\n")[1] ?? "";
    expect(added.length).toBeGreaterThan(0);
    const named = { password: THE_CASES_PASSWORD, host: "127.0.0.1", user: "the_cases_user", database: "the_cases_database" };
    expect(Object.entries(named).flatMap(([what, text]) => (added.includes(text) ? [what] : []))).toEqual([]);
    expect(added.split(" ").some((field) => field.endsWith(`=${server.port}`))).toBe(false);
  });

  it("the event loop held up for 250 ms while the connect waits: the line says the loop ran at least 200 ms late", async () => {
    const server = await aServer("nothing");
    const held = new Promise<void>((resolve) =>
      setTimeout(() => {
        const until = performance.now() + 250;
        while (performance.now() < until);
        resolve();
      }, 100),
    );
    const { thrown } = await thrownBy(() => connectSayingWhereItStopped(aClient(server.port, 1_000)));
    await held;
    expect(splitTheMessage(thrown).said.loopDelayMaxMs).toBeGreaterThanOrEqual(200);
  });

  it("the error thrown is the driver's own object: the stack's first line says the line too, and the stack's frames are the driver's", async () => {
    const server = await aServer("nothing");
    const { thrown } = await thrownBy(() => connectSayingWhereItStopped(aClient(server.port)));
    const stack = String((thrown as Error).stack);
    expect(stack.startsWith(`Error: ${(thrown as Error).message}\n`)).toBe(true);
    expect(stack).toMatch(/node_modules\/.*pg/);
  });

  it("a connect that succeeds is untouched: it answers the client, as the driver's does, and leaves on the client, its connection and its socket the very listeners a plain connect leaves", async () => {
    const server = await aServer("ready");
    const through = aClient(server.port);
    const plain = aClient(server.port);
    expect(await connectSayingWhereItStopped(through)).toBe(through);
    expect(await plain.connect()).toBe(plain);
    try {
      type Emitter = { eventNames(): (string | symbol)[]; listenerCount(name: string | symbol): number };
      const listenersOf = (emitter: Emitter): string[] => emitter.eventNames().map((name) => `${String(name)} ${emitter.listenerCount(name)}`).sort();
      const held = (client: Client): string[][] => [listenersOf(client), listenersOf(client.connection), listenersOf(client.connection.stream)];
      expect(held(through)).toEqual(held(plain));
      expect(server.connections).toHaveLength(2);
    } finally {
      await through.end();
      await plain.end();
    }
  });
});
