import { fileURLToPath } from "node:url";
import { inspect } from "node:util";
import { Client } from "pg";
import { describe, expect, it } from "vitest";
import { applyChain, snapshotOf } from "@dxb-foundation/chain";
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

// Recognisable parts, each found in no message the rule could say of its own: a password and a host above all.
const USER = "refusal_user_q7";
// Not a secret, and spelled so that the commit's secret scan does not take it for one: a text no message of the rule could hold.
const PASSWORD = "pw-pw-pw-pw-pw";
const HOST = "recognisable-host-9c.example";
const PORT = "59173";
const DATABASE = "refusal_db_k2";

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

// Piece 13's SPEC §9.3 item 1: an address is read as the driver reads it — pg 8.22.0 (`connection-parameters.js`) and
// pg-connection-string 2.14.0 (`index.js`), read in node_modules. The driver lays every query word of the address over
// the configuration given beside it, the last of a word given twice winning; an empty word leaves its key empty, and
// the driver then fills it from the environment. Another scheme is read by another rule: `socket:` takes its host from
// the path, its database from the word `db`, and its port from the environment. Every refusal is a RangeError whose
// words are written out here, naming words and never a value of the address.
describe("piece 13 §9.3 item 1 — an address read as the driver reads it", () => {
  const AN_ADDRESS = `postgresql://${USER}:${PASSWORD}@${HOST}:${PORT}/${DATABASE}`;
  const TAIL = ": the environment says nothing of a session";
  const ANOTHER_SCHEME = `the target's address must be a postgresql: or postgres: URL${TAIL}`;
  const ONCE = (word: string): string => `the target's address must give the query word ${word} once${TAIL}`;
  const A_VALUE_OR_NONE = (word: string): string => `the target's address must give the query word ${word} a value or leave it out${TAIL}`;

  /** The words the rule answers itself, each a key the driver lays an address's word over (the variable it would read beside it). */
  const THE_RULES_WORDS = [
    "application_name", // PGAPPNAME
    "options", // PGOPTIONS
    "replication", // PGREPLICATION
    "client_encoding", // PGCLIENT_ENCODING
    "sslnegotiation", // PGSSLNEGOTIATION
    "ssl", // PGSSLMODE — and the five words after it, each of which turns the configuration's TLS from what the rule says
    "sslmode",
    "sslcert",
    "sslkey",
    "sslrootcert",
    "uselibpqcompat",
    "connectionTimeoutMillis", // PGCONNECT_TIMEOUT — the parameters' bound
  ];

  it.each<[string, Record<string, unknown>, string, unknown]>([
    ["gives options empty", { options: "-c client_encoding=UTF8", connectionString: `${ADDRESS}?options=` }, "options", "-c dxb_planted_by_the_shell=on"],
    ["gives application_name empty", { application_name: "dxb-foundation-bench", connectionString: `${ADDRESS}?application_name=` }, "application_name", "planted by the caller's shell"],
    ["gives replication empty", { replication: "false", connectionString: `${ADDRESS}?replication=` }, "replication", "database"],
    ["gives client_encoding empty", { client_encoding: "utf8", connectionString: `${ADDRESS}?client_encoding=` }, "client_encoding", "LATIN1"],
    ["gives application_name a name of its own", { application_name: "dxb-foundation-bench", connectionString: `${ADDRESS}?application_name=named-by-the-address` }, "application_name", "named-by-the-address"],
    ["gives user twice", { connectionString: `${ADDRESS}?user=first_user&user=second_user` }, "user", "second_user"],
    ["is a socket: URL with its database in a word", { connectionString: "socket://said_user:said-password-5512@/var/run/said?db=said_database" }, "port", 1],
  ])("seen first, with every variable planted: the driver given an address that %s, and the rule's own answer beside it → %s is what the address or the shell says, not the rule", (_what, config, parameter, held) => {
    const client = withThePlanted(EVERY_VARIABLE, () => new Client(config));
    expect(sessionParametersOf(client)[parameter]).toEqual(held);
  });

  /** What an address is refused with: what makes it so, the address, and the refusal's words. */
  const REFUSED: [string, string, string][] = [
    ["a socket: URL — its host from its path, its port from the environment", `socket://${USER}:${PASSWORD}@/var/run/${HOST}?db=${DATABASE}`, ANOTHER_SCHEME],
    ["an http: URL", `http://${USER}:${PASSWORD}@${HOST}:${PORT}/${DATABASE}`, ANOTHER_SCHEME],
    ["a URL of a scheme the driver does not know", `mysql://${USER}:${PASSWORD}@${HOST}:${PORT}/${DATABASE}`, ANOTHER_SCHEME],
    ["user given twice — the rule would read the first, the driver takes the last", `${AN_ADDRESS}?user=${USER}&user=${USER}_two`, ONCE("user")],
    ["password given twice", `${AN_ADDRESS}?password=${PASSWORD}&password=${PASSWORD}-two`, ONCE("password")],
    ["a word the rule does not answer, given twice", `${AN_ADDRESS}?statement_timeout=1000&statement_timeout=2000`, ONCE("statement_timeout")],
    ["a word the rule answers, given twice — said as given twice", `${AN_ADDRESS}?options=&options=`, ONCE("options")],
    ...THE_RULES_WORDS.map((word): [string, string, string] => [`${word} given empty`, `${AN_ADDRESS}?${word}=`, A_VALUE_OR_NONE(word)]),
    ["a word the rule answers given empty behind one given a value", `${AN_ADDRESS}?application_name=said-by-the-address&options=`, A_VALUE_OR_NONE("options")],
  ];

  // A word the rule answers, given a value, is the address's own say: the driver lays it over the rule's, and the
  // caller's shell still says nothing — so it is taken, and the address goes to the driver as it was given.
  it.each(THE_RULES_WORDS)("an address that gives %s a value is taken as it stands, every variable planted", (word) => {
    const made = theExport();
    const address = `${AN_ADDRESS}?statement_timeout=1000&${word}=said-by-the-address`;
    const config = withThePlanted(EVERY_VARIABLE, () => made({ connectionString: address, connectionTimeoutMillis: BOUND_MS, applicationName: "dxb-foundation-bench" }));
    expect(config.connectionString).toBe(address);
  });

  it.each(REFUSED)(
    "an address with %s is refused, every variable planted: a RangeError of these words, showing no part of the address; every variable put back",
    (_what, address, words) => {
      const made = theExport();
      const before = asTheyStand(EVERY_VARIABLE);
      const thrown = thrownBy(() => withThePlanted(EVERY_VARIABLE, () => made({ connectionString: address, connectionTimeoutMillis: BOUND_MS, applicationName: "dxb-foundation-bench" })));
      expect(asTheyStand(EVERY_VARIABLE)).toEqual(before);
      expect(thrown).toBeInstanceOf(RangeError);
      expect((thrown as RangeError).message).toBe(words);
      const shown = inspect(thrown, { depth: 8 });
      const ofTheAddress = { address, user: USER, password: PASSWORD, host: HOST, port: PORT, database: DATABASE };
      expect(Object.entries(ofTheAddress).flatMap(([part, value]) => (shown.includes(value) ? [part] : []))).toEqual([]);
    },
  );

  it.each<[string, string, Record<string, unknown>]>([
    ["a word the rule does not answer, once — statement_timeout", `${ADDRESS}?statement_timeout=5000`, { user: "said_user", host: "said-host.example", port: 6432, database: "said_database", statement_timeout: "5000", options: "-c client_encoding=UTF8" }],
    ["its user, password, host and port in words, its database in its path", `postgresql:///said_database?host=said-host.example&port=6432&user=said_user&password=said-password-5512`, { user: "said_user", host: "said-host.example", port: 6432, database: "said_database", password: "said-password-5512", options: "-c client_encoding=UTF8" }],
    ["a space in its password, which the driver encodes before it reads", "postgresql://said_user:said password@said-host.example:6432/said_database", { user: "said_user", host: "said-host.example", port: 6432, database: "said_database", password: "said password", options: "-c client_encoding=UTF8" }],
    ["the scheme postgres:", "postgres://said_user:said-password-5512@said-host.example:6432/said_database", { user: "said_user", host: "said-host.example", port: 6432, database: "said_database", options: "-c client_encoding=UTF8" }],
  ])("an address with %s is taken: every variable planted, the client holds what the address and the rule say", (_what, address, held) => {
    const made = theExport();
    const client = withThePlanted(EVERY_VARIABLE, () => new Client(made({ connectionString: address, connectionTimeoutMillis: BOUND_MS, applicationName: "dxb-foundation-bench" })));
    const parameters: Record<string, unknown> = { ...sessionParametersOf(client), statement_timeout: (client as unknown as { connectionParameters: Record<string, unknown> }).connectionParameters["statement_timeout"] };
    expect(Object.fromEntries(Object.keys(held).map((key) => [key, parameters[key]]))).toEqual(held);
  });
});

// Piece 13's SPEC §9.3 item 1: the chain's own refusal of such an address, its words pinned. The chain's command names
// no target — its one address is the bench's own (`chain/src/cli.ts`) — so no command line can hand it another: the
// address reaches the chain through its run, `applyChain` (what `up` runs), and through `snapshotOf` (what `snapshot`
// runs), and is refused there by the one rule before any connection is opened. No server is needed, and none is asked.
describe("piece 13 §9.3 item 1 — the chain's own refusal of such an address, through its run and its snapshot", () => {
  const ROOT = fileURLToPath(new URL("../../../db", import.meta.url));

  /** What a call ended in — thrown at once or by its promise; a call that did not fail fails the case. */
  async function refusalOf(call: () => Promise<unknown>): Promise<unknown> {
    try {
      await call();
    } catch (thrown) {
      return thrown;
    }
    throw new Error("the call was not refused");
  }

  it.each<[string, string, string]>([
    ["leaves its port unsaid", "postgresql://said_user:said-password-5512@said-host.example/said_database", "the target's address must itself say its port: the environment says nothing of a session"],
    ["is a socket: URL", "socket://said_user:said-password-5512@/var/run/said?db=said_database", "the target's address must be a postgresql: or postgres: URL: the environment says nothing of a session"],
    ["gives user twice", "postgresql://said_user:said-password-5512@said-host.example:6432/said_database?user=a&user=b", "the target's address must give the query word user once: the environment says nothing of a session"],
    ["gives options empty", "postgresql://said_user:said-password-5512@said-host.example:6432/said_database?options=", "the target's address must give the query word options a value or leave it out: the environment says nothing of a session"],
  ])("an address that %s: applyChain and snapshotOf each refused by a RangeError of exactly these words", async (_what, address, words) => {
    const answers = [
      await refusalOf(() => applyChain({ target: { connectionString: address }, root: ROOT })),
      await refusalOf(() => snapshotOf({ connectionString: address })),
    ];
    expect(answers.map((thrown) => [thrown instanceof RangeError, (thrown as Error).message])).toEqual([
      [true, words],
      [true, words],
    ]);
  });
});
