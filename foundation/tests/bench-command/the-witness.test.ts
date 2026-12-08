import { execFile } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { createServer, type Server, type Socket } from "node:net";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, afterEach, describe, expect, it } from "vitest";
import { repositoryRoot } from "../bench/fixtures/real-bench.ts";
import { aTemporaryDirectory, removeTheRepositories } from "../upgrade/fixtures/a-repository.ts";
import { expectExported, theWitness, type WitnessSummary } from "./fixtures/the-package.ts";

// Piece 13's SPEC §8.3 "The witness" (13b §6.1) and §8.7 A.14: `theWitness(logFile, at?)`, against servers the case
// makes on a free local port — never the bench's. Every `everyMs`: a TCP connect, a startup message for a login that
// does not exist, the time to the server's first byte bounded at `boundMs`; one line per try in the form of
// 13b-timeout/probe.mjs — `<time> <state> tcp=<ms|-> first=<ms> load=<n.nn> lag=<ms>`. The summary, as this test hand
// fixed it: `answered` the ANSWERED tries, `slowestMs` the largest first= among them (0 when none), `timeouts` the
// TIMEOUT_ tries, `lagMaxMs` the largest lag=, and `notKept` the lines it could not write to its log (§9.1 item 14). It
// reads no secret, logs in to nothing, judges nothing, throws on no failure of a try or of its log, and once stopped
// holds nothing of the process open.

const LINE = /^(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z) (ANSWERED|TIMEOUT_TCP|TIMEOUT_FIRST_BYTE|CLOSED_UNANSWERED|ERROR_[A-Z0-9_?]+) tcp=(\d+|-) first=(\d+) load=(\d+\.\d\d) lag=(-?\d+)$/;
const STOPPED_IN_A_PROCESS = fileURLToPath(new URL("./fixtures/a-witness-stopped.ts", import.meta.url));
/** The logins of the bench and the chain: the witness's startup message names none of them. */
const REAL_LOGINS = ["postgres", "supabase_admin", "os_owner", "os_reader", "os_engine", "os_executor", "os_intake", "dxb_bench_auditor", "authenticator"];

const servers: Server[] = [];
const sockets: Socket[] = [];
afterEach(async () => {
  for (const socket of sockets.splice(0)) socket.destroy();
  await Promise.all(servers.splice(0).map((server) => new Promise((resolve) => server.close(resolve))));
});
afterAll(() => removeTheRepositories());

type Made = { port: number; received: Buffer[] };

/** A server on a free local port: `answering` writes a byte once it has read the client's first message; else it says nothing. */
async function aServer(answering: boolean): Promise<Made> {
  const received: Buffer[] = [];
  const server = createServer((socket) => {
    sockets.push(socket);
    socket.on("error", () => undefined);
    socket.once("data", (data: Buffer) => {
      received.push(Buffer.from(data));
      if (answering) socket.end(Buffer.from("E"));
    });
  });
  servers.push(server);
  return { port: await listening(server), received };
}

/** The bench's two ports: never the case's (both lie in the range the system gives free ports from). */
const THE_BENCHS = new Set([54521, 54522]);

/** `server` listening on a free local port that is not the bench's; the port. */
async function listening(server: Server): Promise<number> {
  for (;;) {
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const address = server.address();
    if (address === null || typeof address === "string") throw new Error("no port");
    if (!THE_BENCHS.has(address.port)) return address.port;
    await new Promise((resolve) => server.close(resolve));
  }
}

/** A local port nothing listens on: one a server was given, then closed. */
async function aClosedPort(): Promise<number> {
  const server = createServer();
  const port = await listening(server);
  await new Promise((resolve) => server.close(resolve));
  return port;
}

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));
const aLogFile = (): string => join(aTemporaryDirectory("dxb-foundation-bench-command-witness-"), "witness.log");

/** The witness on `port`, every 100 ms, bounded at 300 ms, for `ms`; its summary and the lines it logged. */
async function witnessed(port: number, ms: number, at: { everyMs?: number; boundMs?: number } = { everyMs: 100, boundMs: 300 }): Promise<{ summary: WitnessSummary; lines: string[]; logFile: string }> {
  const logFile = aLogFile();
  const witness = theWitness()(logFile, { host: "127.0.0.1", port, ...at });
  await sleep(ms);
  const summary = await witness.stop();
  const lines = existsSync(logFile) ? readFileSync(logFile, "utf8").split("\n").filter((line) => line !== "") : [];
  return { summary, lines, logFile };
}

const parts = (lines: readonly string[]): RegExpExecArray[] => lines.map((line) => LINE.exec(line)).filter((found): found is RegExpExecArray => found !== null);

/** The startup message's parameters (protocol 3.0): the length, the version 196608, then name and value pairs, each ended by a zero byte. */
function startupOf(message: Buffer): { length: number; version: number; parameters: Record<string, string> } {
  const words = message.subarray(8).toString("utf8").split("\0");
  const parameters: Record<string, string> = {};
  for (let at = 0; at + 1 < words.length && words[at] !== ""; at += 2) parameters[words[at] ?? ""] = words[at + 1] ?? "";
  return { length: message.readInt32BE(0), version: message.readInt32BE(4), parameters };
}

describe("piece 13d — the witness (SPEC §8.3, §8.7 A.14)", () => {
  it("the package exports what this file uses: theWitness", () => {
    expectExported(["theWitness"]);
  });

  it("a server that answers: ANSWERED lines in probe.mjs's form, and the summary counts them — answered, the slowest first byte, no timeout, the largest lag; each try a startup message of protocol 3.0 for a login that is none of the bench's or the chain's", async () => {
    const server = await aServer(true);
    const { summary, lines } = await witnessed(server.port, 900);
    const found = parts(lines);
    expect(found.length, `every line in the form:\n${lines.join("\n")}`).toBe(lines.length);
    expect(lines.length).toBeGreaterThanOrEqual(3);
    expect(found.map((line) => line[2])).toEqual(lines.map(() => "ANSWERED"));
    expect(found.every((line) => /^\d+$/.test(line[3] ?? ""))).toBe(true);
    expect(summary).toEqual({
      answered: found.length,
      slowestMs: Math.max(...found.map((line) => Number(line[4]))),
      timeouts: 0,
      lagMaxMs: Math.max(...found.map((line) => Number(line[6]))),
      notKept: 0,
    });
    expect(server.received.length).toBeGreaterThanOrEqual(found.length);
    for (const message of server.received) {
      const { length, version, parameters } = startupOf(message);
      expect([length, version]).toEqual([message.length, 196608]);
      expect(typeof parameters.user).toBe("string");
      expect(REAL_LOGINS, "the startup message's login").not.toContain(parameters.user);
    }
  });

  it("a server that accepts and says nothing: a timeout at the bound the case gives (300 ms) — TIMEOUT_FIRST_BYTE, tcp= a time, first= the bound — and the summary counts the timeouts, none answered", async () => {
    const server = await aServer(false);
    const { summary, lines } = await witnessed(server.port, 1_000);
    const found = parts(lines);
    expect(found.length, `every line in the form:\n${lines.join("\n")}`).toBe(lines.length);
    expect(lines.length).toBeGreaterThanOrEqual(2);
    expect(found.map((line) => line[2])).toEqual(lines.map(() => "TIMEOUT_FIRST_BYTE"));
    for (const line of found) {
      expect(line[3]).toMatch(/^\d+$/);
      // A timer of the platform may fire a little before its time, as the process's clock reads it (measured 2026-12-08 on the tests' own connect helper: a 600 ms bound waited 599).
      expect(Number(line[4]), "first= at the bound, a timer's few milliseconds early at most").toBeGreaterThanOrEqual(300 - 5);
      expect(Number(line[4]), "first= at the bound, not long after").toBeLessThan(2_000);
    }
    expect({ answered: summary.answered, timeouts: summary.timeouts, slowestMs: summary.slowestMs }).toEqual({ answered: 0, timeouts: found.length, slowestMs: 0 });
  });

  it("a closed port: ERROR_ lines (ECONNREFUSED), tcp=-, and no throw; nothing answered, no timeout", async () => {
    const port = await aClosedPort();
    const { summary, lines } = await witnessed(port, 600);
    const found = parts(lines);
    expect(found.length, `every line in the form:\n${lines.join("\n")}`).toBe(lines.length);
    expect(lines.length).toBeGreaterThanOrEqual(2);
    expect(found.map((line) => [line[2], line[3]])).toEqual(lines.map(() => ["ERROR_ECONNREFUSED", "-"]));
    expect({ answered: summary.answered, timeouts: summary.timeouts }).toEqual({ answered: 0, timeouts: 0 });
  });

  it("§9.1 item 14: a log that cannot be written (its directory does not stand) loses its lines, never the run: no throw, the tries still counted, and notKept says how many lines were lost — every one", async () => {
    const server = await aServer(true);
    const logFile = join(aTemporaryDirectory("dxb-foundation-bench-command-witness-"), "no-such-directory", "witness.log");
    const witness = theWitness()(logFile, { host: "127.0.0.1", port: server.port, everyMs: 100, boundMs: 300 });
    await sleep(700);
    const summary = await witness.stop();
    expect(existsSync(logFile)).toBe(false);
    expect(summary.answered, "tries answered all the same").toBeGreaterThanOrEqual(3);
    expect(summary.notKept, "every line lost is counted: one per try, each answered here").toBe(summary.answered);
  });

  it("stopped, it tries no more: the log does not grow after stop", async () => {
    const server = await aServer(true);
    const { lines, logFile } = await witnessed(server.port, 400);
    await sleep(500);
    expect(readFileSync(logFile, "utf8").split("\n").filter((line) => line !== "")).toEqual(lines);
  });

  it("every 500 ms unless told otherwise: over 1.25 s, two to four tries", async () => {
    const server = await aServer(true);
    const { lines } = await witnessed(server.port, 1_250, { boundMs: 300 });
    expect(lines.length).toBeGreaterThanOrEqual(2);
    expect(lines.length).toBeLessThanOrEqual(4);
  });

  it("stop ends it and nothing of it holds the process open: in a process of its own, started, stopped, its summary said — the process then ends by itself", { timeout: 20_000 }, async () => {
    theWitness();
    const server = await aServer(true);
    const logFile = aLogFile();
    const began = Date.now();
    const ended = await new Promise<{ code: number | string | undefined; stdout: string; stderr: string }>((resolve) => {
      execFile(process.execPath, [STOPPED_IN_A_PROCESS, logFile, String(server.port)], { cwd: repositoryRoot, timeout: 15_000, killSignal: "SIGKILL", env: { PATH: process.env.PATH } }, (error, stdout, stderr) =>
        resolve({ code: error === null ? 0 : (error.code ?? error.signal ?? "killed"), stdout, stderr }),
      );
    });
    expect(ended.code, ended.stderr).toBe(0);
    expect(ended.stdout).toMatch(/^STOPPED \{.*"answered":\d+.*\}\n$/);
    expect(Date.now() - began, "ended by itself, soon after its stop").toBeLessThan(10_000);
    expect(readFileSync(logFile, "utf8").split("\n").filter((line) => line.includes(" ANSWERED ")).length).toBeGreaterThan(0);
  });
});
