import { inspect } from "node:util";
import { Client } from "pg";
import { describe, expect, it } from "vitest";
import {
  EVERY_VARIABLE,
  asTheyStand,
  sessionParametersOf,
  theExport,
  thrownBy,
  whatTheClientGoesBy,
  withThePlanted,
} from "./fixtures/the-callers-shell.ts";

// SPEC 13b §6.2.1 and the pure half of §6.2.4: the bench package's one rule for a driver configuration closed to the
// environment — `closedToTheEnvironment({ connectionString, connectionTimeoutMillis, applicationName })`, the object
// handed to the driver's `Client`. With every variable the driver reads for a session planted in this process, a
// client built from it holds none of them: each of its parameters is written out here, as is what it goes by when it
// connects. An address that leaves its user, host, port or database unsaid is refused — a part each — by a RangeError
// that shows no part of the address. Every variable is put back after each case, however the case ends.

/** An address that says every part; no part of it is a planted value. */
const ADDRESS = "postgresql://said_user:said-password-5512@said-host.example:6432/said_database";
/** A bound that is not the bench's 10 s: what the client holds is the bound given, not one of the rule's own. */
const BOUND_MS = 7_000;

describe("piece 13b — a driver configuration closed to the caller's shell (SPEC 13b §6.2.1, §6.2.4)", () => {
  it("seen first: with every variable planted in this process, a client built from the address alone holds what the shell planted, and one built from an address that says no part takes its user, password, host, port and database from the shell too — every variable put back", () => {
    const before = asTheyStand(EVERY_VARIABLE);
    const [fromTheAddress, fromNothing] = withThePlanted(EVERY_VARIABLE, () => [
      new Client({ connectionString: ADDRESS }),
      new Client({ connectionString: "postgresql://" }),
    ]);
    expect(asTheyStand(EVERY_VARIABLE)).toEqual(before);

    const planted = {
      options: "-c dxb_planted_by_the_shell=on",
      application_name: "planted by the caller's shell",
      ssl: true,
      sslnegotiation: "direct",
      client_encoding: "LATIN1",
      replication: "database",
      binary: "true",
      connect_timeout: "1",
    };
    expect(sessionParametersOf(fromTheAddress)).toEqual({
      user: "said_user",
      password: "said-password-5512",
      host: "said-host.example",
      port: 6432,
      database: "said_database",
      ...planted,
    });
    expect(sessionParametersOf(fromNothing)).toEqual({
      user: "planted_user",
      password: "planted-password",
      host: "planted-host.invalid",
      port: 1,
      database: "planted_database",
      ...planted,
    });
  });

  it.each([["dxb-foundation-bench"], ["dxb-foundation-chain"]])(
    "with every variable planted in this process, a client built from closedToTheEnvironment({ the address, 7 s, %s }) holds none of them — every parameter as the address and the rule say it, its own result format text, its connect timer the bound given, the server told the address's user and database, the name, no replication and the encoding option — every variable put back",
    (applicationName) => {
      const made = theExport();
      const before = asTheyStand(EVERY_VARIABLE);
      const client = withThePlanted(EVERY_VARIABLE, () => new Client(made({ connectionString: ADDRESS, connectionTimeoutMillis: BOUND_MS, applicationName })));
      expect(asTheyStand(EVERY_VARIABLE)).toEqual(before);

      // PGBINARY is left out of this look on purpose (the lead, SPEC 13b §6.2.3): the driver's client takes its result
      // format from the configuration object alone (`client.js`: `c.binary`) and never reads the parameters' copy, so
      // the variable changes nothing of a session — the client's own format is seen just below. Answering the copy
      // would mean rewriting the address's query, a mechanism with no behaviour to protect.
      const { binary: _theParametersCopyNobodyReads, ...held } = sessionParametersOf(client);
      expect(held).toEqual({
        user: "said_user",
        password: "said-password-5512",
        host: "said-host.example",
        port: 6432,
        database: "said_database",
        options: "-c client_encoding=UTF8",
        application_name: applicationName,
        ssl: false,
        sslnegotiation: "postgres",
        client_encoding: "utf8",
        replication: "false",
        connect_timeout: 7,
      });
      expect(whatTheClientGoesBy(client)).toEqual({
        binary: false,
        connectTimerMs: 7_000,
        startup: { user: "said_user", database: "said_database", application_name: applicationName, replication: "false", options: "-c client_encoding=UTF8" },
      });
    },
  );

  // Recognisable parts, each found in no message the rule could say of its own: a password and a host above all.
  const USER = "refusal_user_q7";
  // Not a secret, and spelled so that the commit's secret scan does not take it for one: a text no message of the rule could hold.
  const PASSWORD = "pw-pw-pw-pw-pw";
  const HOST = "recognisable-host-9c.example";
  const PORT = "59173";
  const DATABASE = "refusal_db_k2";

  /** What is left unsaid, the words a refusal names it by, and the address. */
  const LEAVING: [string, string[], string][] = [
    ["user", ["user"], `postgresql://:${PASSWORD}@${HOST}:${PORT}/${DATABASE}`],
    // The only form that leaves the host alone unsaid: credentials before an empty host are no URL at all (measured).
    ["host", ["host"], `postgresql:///${DATABASE}?user=${USER}&password=${PASSWORD}&port=${PORT}`],
    ["port", ["port"], `postgresql://${USER}:${PASSWORD}@${HOST}/${DATABASE}`],
    ["database", ["database"], `postgresql://${USER}:${PASSWORD}@${HOST}:${PORT}`],
    // libpq's key=value form is no URL: read as one it says none of the four — the driver would take it for a
    // database named by the whole text, on a host called "base" (pg-connection-string 2.14.0, measured).
    ["user, host, port and database (an address that is no URL)", ["user", "host", "port", "database"], `host=${HOST} port=${PORT} user=${USER} password=${PASSWORD} dbname=${DATABASE}`],
  ];

  it.each(LEAVING)(
    "an address that leaves its %s unsaid is refused, with every variable that would say it planted: a RangeError that names what is unsaid, and shows — in its message, its stack, its cause or any field of its own — no user, password, host, port or database of the address, nor the address; every variable put back",
    (_unsaid, parts, address) => {
      const made = theExport();
      const before = asTheyStand(EVERY_VARIABLE);
      const thrown = thrownBy(() => withThePlanted(EVERY_VARIABLE, () => made({ connectionString: address, connectionTimeoutMillis: BOUND_MS, applicationName: "dxb-foundation-bench" })));
      expect(asTheyStand(EVERY_VARIABLE)).toEqual(before);

      expect(thrown).toBeInstanceOf(RangeError);
      const shown = inspect(thrown, { depth: 8 });
      const ofTheAddress = { address, user: USER, password: PASSWORD, host: HOST, port: PORT, database: DATABASE };
      expect(Object.entries(ofTheAddress).flatMap(([part, value]) => (shown.includes(value) ? [part] : []))).toEqual([]);
      const message = (thrown as RangeError).message;
      expect(parts.filter((part) => !new RegExp(`\\b${part}\\b`).test(message))).toEqual([]);
    },
  );
});
