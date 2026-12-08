// Servers a case makes on a free port of the loopback address (piece 13's SPEC §9.5 item 2): each plays a PostgreSQL
// server's side of a connection's start up to one step, then says nothing more — so that a connect is seen to stop
// there, never against the bench. Each counts, by its own hand, what it was sent and what it sent, and the port each
// connection came from: what the client says of itself is held against these. The protocol is PostgreSQL's version
// 3.0 start (a StartupMessage, then typed messages); its SCRAM-SHA-256 is RFC 5802's and RFC 7677's, for one password
// the case gives — no secret: a text no server outside this process ever sees.
import { createHmac, pbkdf2Sync, randomBytes } from "node:crypto";
import { createServer, type Server, type Socket } from "node:net";

/** Where the server stops: after which of its own messages it says nothing more — `ready` says them all, and a connect ends well. */
export type StopsAfter =
  | "nothing" // TCP accepted, not one byte sent
  | "the-authentication-request" // AuthenticationSASL, offering SCRAM-SHA-256
  | "sasl-continue" // AuthenticationSASLContinue, the server's first SCRAM message
  | "sasl-final" // AuthenticationSASLFinal, the server's signature the client checks
  | "authentication-ok" // AuthenticationOk, sent at once: the start of a trusted login
  | "a-refusal" // AuthenticationSASL, then an ErrorResponse to the client's first SCRAM message: 28P01
  | "ready"; // AuthenticationOk and ReadyForQuery: a connect that ends well

/** What one connection was, as the server saw it: the port it came from, the bytes it sent the server and was sent. */
export type Seen = { remotePort: number | undefined; read: number; written: number };

export type AServerThatStops = { port: number; connections: Seen[]; close: () => Promise<void> };

/** The password the case's client answers SCRAM with. */
export const THE_CASES_PASSWORD = "the-cases-own-password-7f3";
const ITERATIONS = 4096;

const int32 = (value: number): Buffer => {
  const bytes = Buffer.alloc(4);
  bytes.writeInt32BE(value);
  return bytes;
};

/** A typed message of the server's: its type byte, its length (itself included), its body. */
const message = (type: string, ...body: Buffer[]): Buffer => {
  const payload = Buffer.concat(body);
  return Buffer.concat([Buffer.from(type), int32(payload.length + 4), payload]);
};

const cString = (text: string): Buffer => Buffer.from(`${text}\0`);
const authentication = (code: number, data = ""): Buffer => message("R", int32(code), Buffer.from(data));
const SASL_OFFERED = message("R", int32(10), cString("SCRAM-SHA-256"), Buffer.from("\0"));
const AUTHENTICATION_OK = authentication(0);
const READY_FOR_QUERY = message("Z", Buffer.from("I"));
const REFUSED = message("E", cString("SFATAL"), cString("VFATAL"), cString("C28P01"), cString('Mpassword authentication failed for user "the_cases_user"'), Buffer.from("\0"));

const hmac = (key: Buffer, text: string): Buffer => createHmac("sha256", key).update(text).digest();

/** The server's side of one connection: the client's messages read whole as they come, each answered as `stopsAfter` says. */
function playTheServer(socket: Socket, stopsAfter: StopsAfter, seen: Seen): void {
  let pending = Buffer.alloc(0);
  let started = false;
  let scram: { clientFirstBare: string; serverFirst: string; salted: Buffer } | undefined;
  const send = (bytes: Buffer): void => {
    seen.written += bytes.length;
    socket.write(bytes);
  };

  const onStartup = (): void => {
    if (stopsAfter === "nothing") return;
    if (stopsAfter === "authentication-ok") send(AUTHENTICATION_OK);
    else if (stopsAfter === "ready") send(Buffer.concat([AUTHENTICATION_OK, READY_FOR_QUERY]));
    else send(SASL_OFFERED);
  };

  // The client's first SCRAM message: the mechanism, then `n,,n=*,r=<its nonce>`.
  const onInitialResponse = (body: Buffer): void => {
    if (stopsAfter === "a-refusal") return send(REFUSED);
    if (stopsAfter !== "sasl-continue" && stopsAfter !== "sasl-final") return;
    const mechanismEnds = body.indexOf(0);
    const clientFirst = body.subarray(mechanismEnds + 5).toString();
    const clientFirstBare = clientFirst.slice(clientFirst.indexOf("n=*"));
    const clientNonce = clientFirstBare.slice("n=*,r=".length);
    const salt = randomBytes(16);
    const serverFirst = `r=${clientNonce}${randomBytes(18).toString("base64")},s=${salt.toString("base64")},i=${ITERATIONS}`;
    scram = { clientFirstBare, serverFirst, salted: pbkdf2Sync(THE_CASES_PASSWORD, salt, ITERATIONS, 32, "sha256") };
    send(authentication(11, serverFirst));
  };

  // The client's final SCRAM message: `c=biws,r=<nonce>,p=<proof>` — answered with the server's signature.
  const onFinalResponse = (body: Buffer): void => {
    if (stopsAfter !== "sasl-final" || scram === undefined) return;
    const withoutProof = body.toString().replace(/,p=[^,]*$/, "");
    const authMessage = `${scram.clientFirstBare},${scram.serverFirst},${withoutProof}`;
    send(authentication(12, `v=${hmac(hmac(scram.salted, "Server Key"), authMessage).toString("base64")}`));
  };

  let responses = 0;
  socket.on("data", (chunk: Buffer) => {
    seen.read += chunk.length;
    pending = Buffer.concat([pending, chunk]);
    for (;;) {
      if (!started) {
        if (pending.length < 4 || pending.length < pending.readInt32BE(0)) return;
        pending = pending.subarray(pending.readInt32BE(0));
        started = true;
        onStartup();
        continue;
      }
      if (pending.length < 5 || pending.length < 1 + pending.readInt32BE(1)) return;
      const type = String.fromCharCode(pending[0] ?? 0);
      const body = pending.subarray(5, 1 + pending.readInt32BE(1));
      pending = pending.subarray(1 + pending.readInt32BE(1));
      if (type === "X") socket.end();
      else if (type === "p") (responses++ === 0 ? onInitialResponse : onFinalResponse)(body);
    }
  });
  socket.on("error", () => undefined);
}

/** A server on a free port of 127.0.0.1 that stops after `stopsAfter`. `close` ends every connection it holds, then the server. */
export async function aServerThatStops(stopsAfter: StopsAfter): Promise<AServerThatStops> {
  const connections: Seen[] = [];
  const sockets = new Set<Socket>();
  const server: Server = createServer((socket) => {
    const seen: Seen = { remotePort: socket.remotePort, read: 0, written: 0 };
    connections.push(seen);
    sockets.add(socket);
    socket.on("close", () => sockets.delete(socket));
    playTheServer(socket, stopsAfter, seen);
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (address === null || typeof address === "string") throw new Error("the server listens on no port");
  const close = async (): Promise<void> => {
    for (const socket of sockets) socket.destroy();
    await new Promise<void>((resolve) => server.close(() => resolve()));
  };
  return { port: address.port, connections, close };
}

/** A port of 127.0.0.1 that was free a moment ago and on which nothing listens now: a connect to it is refused. */
export async function aClosedPort(): Promise<number> {
  const server = createServer();
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  await new Promise<void>((resolve) => server.close(() => resolve()));
  if (address === null || typeof address === "string") throw new Error("the server listened on no port");
  return address.port;
}
