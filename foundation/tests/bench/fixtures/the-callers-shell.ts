// The caller's shell, planted (SPEC 13b §6.2.4): the variables the driver reads for a session — pg 8.22.0,
// `connection-parameters.js`: `val` takes a value of the configuration only when it is truthy, and fills what it
// leaves from PG<NAME>, PGAPPNAME, PGSSLNEGOTIATION and PGSSLMODE; PGCONNECT_TIMEOUT when no bound is given — each with
// a value that would change a session or end it. And the export of §6.2.1, read by its name: this file and the cases
// that use it typecheck before the export stands, and a case that calls it is red, saying the export is missing,
// until it does.
import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";
import type { Client, ClientConfig } from "pg";
import { expect } from "vitest";
import * as bench from "@dxb-foundation/bench";
import { repositoryRoot } from "./real-bench.ts";

/**
 * Each planted alone (§6.2.4), as a case names it. Piece 3 measured each ending a connection to this bench before a
 * statement is sent — by a login without REPLICATION. As the bench's `postgres`, which holds it, PGREPLICATION=database
 * ends none: the session is a walsender, refusing only what carries a parameter (measured 2026-12-07).
 */
export const ALONE: [string, Readonly<Record<string, string>>][] = [
  ["PGSSLMODE=require", { PGSSLMODE: "require" }],
  ["PGSSLNEGOTIATION=direct", { PGSSLNEGOTIATION: "direct" }],
  ["PGREPLICATION=database", { PGREPLICATION: "database" }],
];

/**
 * Every variable the driver reads for a session, planted together. PGOPTIONS asks for a setting the server does not
 * know, so a session that took it is refused at its start; PGHOST, PGPORT and PGCONNECT_TIMEOUT would send a session
 * nowhere. No value here is a value a closed configuration holds: a value of a client seen equal to the one written
 * out in a case was not taken from here.
 */
export const EVERY_VARIABLE: Readonly<Record<string, string>> = {
  PGUSER: "planted_user",
  PGPASSWORD: "planted-password",
  PGHOST: "planted-host.invalid",
  PGPORT: "1",
  PGDATABASE: "planted_database",
  PGOPTIONS: "-c dxb_planted_by_the_shell=on",
  PGAPPNAME: "planted by the caller's shell",
  PGSSLMODE: "require",
  PGSSLNEGOTIATION: "direct",
  PGCLIENT_ENCODING: "LATIN1",
  PGREPLICATION: "database",
  PGBINARY: "true",
  PGCONNECT_TIMEOUT: "1",
};

/** What the real command meets (§6.2.4): each of the three alone, then every variable together. */
export const PLANTINGS: [string, Readonly<Record<string, string>>][] = [
  ...ALONE,
  ["every variable the driver reads (PGOPTIONS one the server refuses, PGAPPNAME, PGCLIENT_ENCODING and PGBINARY among them)", EVERY_VARIABLE],
];

/** What each of `planted` is in this process now — `undefined` for one that is not set. */
export const asTheyStand = (planted: Readonly<Record<string, string>>): Record<string, string | undefined> =>
  Object.fromEntries(Object.keys(planted).map((name) => [name, process.env[name]]));

/** `call` with `planted` set in this process's environment; every variable put back as it stood, however `call` ends. */
export function withThePlanted<T>(planted: Readonly<Record<string, string>>, call: () => T): T {
  const before = asTheyStand(planted);
  Object.assign(process.env, planted);
  try {
    return call();
  } finally {
    for (const [name, value] of Object.entries(before)) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  }
}

/** The input of §6.2.1's export: an address, a bound and the name the server is to see. */
export type Said = { connectionString: string; connectionTimeoutMillis: number; applicationName: string };

/** §6.2.1's export, as this test hand fixed its shape: the configuration handed to the driver's `Client`. */
export type ClosedToTheEnvironment = (said: Said) => ClientConfig;

// Once the export stands, its type must be this one: the typecheck fails on the next line when it is not. Until then
// `Exported` is the contract itself, and the typecheck passes.
type Exported = typeof bench extends { closedToTheEnvironment: infer Made } ? Made : ClosedToTheEnvironment;
type AsTheContractSaysIt<Made extends ClosedToTheEnvironment> = Made;
export type TheExport = AsTheContractSaysIt<Exported>;

/** `closedToTheEnvironment` as @dxb-foundation/bench exports it — a failed expectation, naming it, while the package exports no such function. */
export function theExport(): TheExport {
  const exported: unknown = Reflect.get(bench, "closedToTheEnvironment");
  expect(typeof exported, "@dxb-foundation/bench exports closedToTheEnvironment (SPEC 13b §6.2.1)").toBe("function");
  return exported as TheExport;
}

/** What `call` threw; a failure of the case when it threw nothing. */
export function thrownBy(call: () => unknown): unknown {
  try {
    call();
  } catch (thrown) {
    return thrown;
  }
  throw new Error("the call threw nothing");
}

/** The client as pg 8.22.0 builds it, beyond what its type declares: read off the client, never computed here. */
type AsBuilt = {
  connectionParameters: Record<string, unknown> & { password?: unknown };
  binary: unknown;
  _connectionTimeoutMillis: unknown;
  getStartupConf(): Record<string, unknown>;
};

/** The client's own connection parameters, one for each variable the driver reads for a session (the variable beside it). */
export function sessionParametersOf(client: Client): Record<string, unknown> {
  const { connectionParameters: held } = client as unknown as AsBuilt;
  return {
    user: held.user, // PGUSER
    password: held.password, // PGPASSWORD — held apart from the others, not enumerable
    host: held.host, // PGHOST
    port: held.port, // PGPORT
    database: held.database, // PGDATABASE
    options: held.options, // PGOPTIONS
    application_name: held.application_name, // PGAPPNAME
    ssl: held.ssl, // PGSSLMODE
    sslnegotiation: held.sslnegotiation, // PGSSLNEGOTIATION
    client_encoding: held.client_encoding, // PGCLIENT_ENCODING
    replication: held.replication, // PGREPLICATION
    binary: held.binary, // PGBINARY
    connect_timeout: held.connect_timeout, // PGCONNECT_TIMEOUT
  };
}

/**
 * What the client itself goes by when it connects and queries, beside its parameters: the result format it asks for
 * (the configuration's own `binary`, which the parameters' does not reach), the bound of its own connect timer, and
 * the startup message — what the server is told of the session.
 */
export function whatTheClientGoesBy(client: Client): Record<string, unknown> {
  const built = client as unknown as AsBuilt;
  return { binary: built.binary, connectTimerMs: built._connectionTimeoutMillis, startup: built.getStartupConf() };
}

const A_SESSION_NOBODY_GUARDS = fileURLToPath(new URL("./a-session-nobody-guards.ts", import.meta.url));

/**
 * `node fixtures/a-session-nobody-guards.ts` with PATH and `planted` alone in its environment: a session on the bench's
 * own address opened with no care taken. Answers the line it printed — `CAME_IN <application name>` or `ENDED <why>`.
 */
export function aSessionNobodyGuards(planted: Readonly<Record<string, string>>, timeoutMs: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const options = { cwd: repositoryRoot, timeout: timeoutMs, env: { PATH: process.env.PATH, ...planted } };
    execFile(process.execPath, [A_SESSION_NOBODY_GUARDS], options, (error, stdout, stderr) => {
      const said = stdout.split("\n").filter((line) => line.trim() !== "").at(-1)?.trimEnd() ?? "";
      if (error === null) resolve(said);
      else reject(new Error(`the session nobody guards did not end by itself, or ended ${String(error.code)}: ${stderr.slice(-800)}`));
    });
  });
}
