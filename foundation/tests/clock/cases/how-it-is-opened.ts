import { realpathSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { PgBoss } from "pg-boss";
import { expect } from "vitest";
import { CLOCK_SCHEMA, clockOptions, openClock } from "@dxb-foundation/clock";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";

// Piece 10's SPEC §5 T1.7: the one place that says how the clock is opened gives nobody a choice (§4.3). The address
// here leads nowhere and is never connected to: the options are looked at, and a clock that is opened is not started.

const AN_ADDRESS = "postgresql://nobody@127.0.0.1:1/nowhere";

/** SPEC §4.3, by hand: the library's constructor options for the foundation's clock — these five, with these values. */
const THE_FIVE = { connectionString: AN_ADDRESS, schema: "os_clock", migrate: false, createSchema: false, application_name: "os_clock" };

/** What §4.3 gives no caller: migration, the library creating the schema, another schema or name, the two kinds of statistics. */
const ASKED_FOR = { schema: "pgboss", migrate: true, createSchema: true, application_name: "pgboss", persistQueueStats: true, persistWarnings: true };

/** SPEC §9.3: the driver lets a name in the address win over the option — so an address that carries one is refused, in these words. */
const ITS_OWN_NAME_REFUSED = "the clock's connection names itself os_clock: the address must not carry application_name";

/** Addresses that bring a name of their own: as the only parameter, after another, and spelled in capitals. */
const NAMING_THEMSELVES = [
  "postgres://u@h/d?application_name=pgboss",
  "postgres://u@h/d?sslmode=disable&application_name=pgboss",
  "postgres://u@h/d?APPLICATION_NAME=pgboss",
];

/** The message a call threw — or "did not throw". */
function thrownBy(call: () => unknown): string {
  try {
    call();
  } catch (thrown) {
    return thrown instanceof Error ? thrown.message : String(thrown);
  }
  return "did not throw";
}

// Piece 14's SPEC §6.2 item 7 (Sol A12): the address's query words are judged as the driver reads them — decoded. The
// driver is pg 8.22.0, the one pg-boss 12.25.1 runs on: it lays the words its connection-string parser reads over the
// clock's options, and a word given empty leaves the name to the caller's shell (PGAPPNAME).

/** The refusal of an address no parser can read, in these words. */
const UNREADABLE_REFUSED = "the clock's connection names itself os_clock: the address must be one the driver can read";

/** `foundation/`, from this file's place. */
const foundation = fileURLToPath(new URL("../../../", import.meta.url));

/** The driver the clock's library runs on, as the file system resolves it from the clock's package — and the case's own. */
const theClocksDriver = (): string => realpathSync(join(realpathSync(join(foundation, "clock/node_modules/pg-boss")), "..", "pg"));
const theCasesDriver = (): string => realpathSync(join(foundation, "tests/node_modules/pg"));

/** PGAPPNAME as the case plants it in its own process: the name the caller's shell would give. */
const FROM_THE_SHELL = "from-the-shell";

/** The name the driver gives a session whose options say os_clock and whose address is this — read connecting nowhere. */
function nameTheDriverGives(address: string): string {
  const client = new pg.Client({ connectionString: address, application_name: CLOCK_SCHEMA });
  return String((client as unknown as { connectionParameters: { application_name?: string } }).connectionParameters.application_name);
}

/** Each address with the name the driver gives the clock's session on it, PGAPPNAME planted — written out. */
const DECODING_TO_THE_WORD: [string, string][] = [
  ["postgres://u@h/d?%61pplication_name=other", "other"],
  ["postgres://u@h/d?application%5Fname=other", "other"],
  ["postgres://u@h/d?app%6Cication_name=other", "other"],
  // The driver reads the word in its own letters only; another case of them is refused all the same.
  ["postgres://u@h/d?sslmode=disable&%41PPLICATION_NAME=other", "os_clock"],
  ["postgres://u@h/d?Application_Name=other", "os_clock"],
  // Given empty, with or without `=`: the name falls to the caller's shell.
  ["postgres://u@h/d?application_name=", FROM_THE_SHELL],
  ["postgres://u@h/d?application_name", FROM_THE_SHELL],
  // A space makes the driver encode the address again before it reads it; the word is still read.
  ["postgres://u@h/d?x=a b&%61pplication_name=other", "other"],
  // A stray `%` makes it encode `%6C` again, and so not decode it; the address as written does — refused all the same.
  ["postgres://u@h/d?x=a%zz&app%6Cication_name=other", "os_clock"],
  ["?application_name=other", "other"],
  ["socket:/var/run/postgresql?db=d&application_name=other", "other"],
  ["postgres://u@h/d?application_name=x&application_name=y", "y"],
];

/** Addresses no parser can read: a port beyond 65535, a bracket never closed. */
const UNREADABLE = ["postgres://u@h:99999/d", "postgres://u@[::1/d"];

/** Addresses that hold the word where the driver does not read it as one: the password, the path, a value, a longer word, after `#`. */
const NOT_THE_WORD = [
  "postgres://u:application_name=x@h/d",
  "postgres://u@h/application_name=x",
  "postgres://u@h/d?x=application_name",
  "postgres://u@h/d?application_namex=1",
  "postgres://u@h/d#?application_name=x",
];

/** `work` with PGAPPNAME planted in the case's own process, put back as it was after. */
function withTheShellsName<T>(work: () => T): T {
  const before = process.env.PGAPPNAME;
  process.env.PGAPPNAME = FROM_THE_SHELL;
  try {
    return work();
  } finally {
    if (before === undefined) delete process.env.PGAPPNAME;
    else process.env.PGAPPNAME = before;
  }
}

export function howItIsOpened(aLook: Step): void {
  aLook("T1.7 how it is opened: clockOptions(x) is exactly the five keys of §4.3 with their values — connectionString x, schema os_clock, migrate false, createSchema false, application_name os_clock — also when a second argument asks for more; clockOptions and openClock take one parameter; CLOCK_SCHEMA is os_clock; openClock(x) is the library's clock", LOOK_MS, async () => {
    expect(clockOptions(AN_ADDRESS)).toStrictEqual(THE_FIVE);
    // A parameter with a default, or a rest parameter, is not counted by `length`: the second argument is handed over too.
    expect((clockOptions as (connectionString: string, asked: object) => unknown)(AN_ADDRESS, ASKED_FOR)).toStrictEqual(THE_FIVE);
    expect({ clockOptions: clockOptions.length, openClock: openClock.length }).toEqual({ clockOptions: 1, openClock: 1 });
    expect(CLOCK_SCHEMA).toBe("os_clock");
    expect(openClock(AN_ADDRESS)).toBeInstanceOf(PgBoss);
  });

  aLook("T1.7 an address that carries application_name is refused — by clockOptions and by openClock, with the parameter alone, after another parameter, and in capitals — the message exactly `the clock's connection names itself os_clock: the address must not carry application_name`", LOOK_MS, async () => {
    for (const address of NAMING_THEMSELVES) {
      expect({ address, clockOptions: thrownBy(() => clockOptions(address)), openClock: thrownBy(() => openClock(address)) }).toEqual({
        address,
        clockOptions: ITS_OWN_NAME_REFUSED,
        openClock: ITS_OWN_NAME_REFUSED,
      });
    }
  });

  aLook("T1.7 (piece 14) the driver reads the address's query words decoded: the clock's library and this case run the same pg, and on each address below the name it gives the clock's session is the one written out — another name, or PGAPPNAME's when the word is given empty", LOOK_MS, async () => {
    expect(theCasesDriver()).toBe(theClocksDriver());
    const named = withTheShellsName(() => DECODING_TO_THE_WORD.map(([address]) => [address, nameTheDriverGives(address)]));
    expect(named).toEqual(DECODING_TO_THE_WORD);
  });

  aLook("T1.7 (piece 14) an address whose query word decodes to application_name — percent-encoded, given empty, without `=`, in any letter case, relative, of a socket, given twice — is refused by clockOptions and by openClock, the message exactly the one above", LOOK_MS, async () => {
    for (const [address] of DECODING_TO_THE_WORD) {
      expect({ address, clockOptions: thrownBy(() => clockOptions(address)), openClock: thrownBy(() => openClock(address)) }).toEqual({
        address,
        clockOptions: ITS_OWN_NAME_REFUSED,
        openClock: ITS_OWN_NAME_REFUSED,
      });
    }
  });

  aLook("T1.7 (piece 14) an address no parser can read is refused by clockOptions and by openClock — the driver cannot read it either — the message exactly `the clock's connection names itself os_clock: the address must be one the driver can read`", LOOK_MS, async () => {
    for (const address of UNREADABLE) {
      expect({ address, driver: thrownBy(() => nameTheDriverGives(address)), clockOptions: thrownBy(() => clockOptions(address)), openClock: thrownBy(() => openClock(address)) }).toEqual({
        address,
        driver: "Invalid URL",
        clockOptions: UNREADABLE_REFUSED,
        openClock: UNREADABLE_REFUSED,
      });
    }
  });

  aLook("T1.7 (piece 14) an address that holds the word where the driver reads none — in the password, the path, a value, a longer word, after `#` — is not refused: clockOptions is the five keys with that address, and the driver names the clock's session os_clock", LOOK_MS, async () => {
    for (const address of NOT_THE_WORD) {
      expect({ address, options: clockOptions(address), name: withTheShellsName(() => nameTheDriverGives(address)) }).toStrictEqual({
        address,
        options: { ...THE_FIVE, connectionString: address },
        name: "os_clock",
      });
    }
  });
}
