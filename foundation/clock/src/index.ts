// The one place that says how the foundation's clock is opened (B85 stage 0, piece 10).
// The library's objects stand in os_clock, made by the chain (db/schema/0006-clock.sql) at the library's schema
// version; the engine's login runs the library and never installs or migrates it: with migration on, a login
// that meets a newer schema or a missing version row starts as if nothing were wrong (measured, piece 10 §2.7).
// So the options take the connection and nothing else. This is the one place of the options, not a wall: code in
// the same process can reach the library itself — what holds then is the login's rights (it owns nothing here).
import { PgBoss, type ConstructorOptions } from "pg-boss";

/** The clock's schema. The chain makes it; the library is never asked to. */
export const CLOCK_SCHEMA = "os_clock";

/** The library's schema version the chain installs. A test holds it equal to the installed library's. */
export const CLOCK_SCHEMA_VERSION = 36;

/** The URL parser's reading of an address as the driver asks for it — relative to `postgres://base`, then once more with a host put after `@` — or undefined when it reads none. */
function urlOf(address: string): URL | undefined {
  for (const form of [address, address.replace("@/", "@___DUMMY___/")]) {
    try {
      return new URL(form, "postgres://base");
    } catch {
      // The next form, or none.
    }
  }
  return undefined;
}

/**
 * The query words of an address, decoded, as the driver reads them and as the address is written (piece 14's SPEC §6.2
 * item 7); undefined when either reading cannot be made. The driver is pg 8.22.0 under pg-boss 12.25.1: its parser of a
 * connection string (pg-connection-string 2.14.0) first encodes again an address that holds a space or a `%` not
 * followed by two hexadecimal digits, then reads it with the URL parser, and lays every query word it decodes over the
 * options.
 */
function queryWordsOf(address: string): string[] | undefined {
  let asTheDriverEncodesIt = address;
  if (/ |%[^a-f0-9]|%[a-f0-9][^a-f0-9]/i.test(address)) {
    try {
      asTheDriverEncodesIt = encodeURI(address).replace(/%25(\d\d)/g, "%$1");
    } catch {
      return undefined;
    }
  }
  const words: string[] = [];
  for (const reading of [address, asTheDriverEncodesIt]) {
    const url = urlOf(reading);
    if (url === undefined) return undefined;
    for (const [word] of url.searchParams) words.push(word);
  }
  return words;
}

/** The library's options for the foundation's clock: exactly these, whoever opens it. */
export function clockOptions(connectionString: string): ConstructorOptions {
  // The driver lays the address's query words over the options below, and a word given empty leaves the name to the
  // caller's shell. The clock's sessions are told apart from every other session by this name, so an address with a
  // word that reads as application_name — decoded, in any letter case, with a value or none — is refused, and an
  // address that cannot be read is refused with it.
  const words = queryWordsOf(connectionString);
  if (words === undefined) throw new Error("the clock's connection names itself os_clock: the address must be one the driver can read");
  if (words.some((word) => word.toLowerCase() === "application_name")) {
    throw new Error("the clock's connection names itself os_clock: the address must not carry application_name");
  }
  return {
    connectionString,
    schema: CLOCK_SCHEMA,
    migrate: false,
    createSchema: false,
    application_name: CLOCK_SCHEMA,
  };
}

/** The clock, not started. */
export function openClock(connectionString: string): PgBoss {
  return new PgBoss(clockOptions(connectionString));
}
