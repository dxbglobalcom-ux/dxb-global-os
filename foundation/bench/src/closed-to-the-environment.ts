// A driver configuration closed to the environment (piece 13's SPEC §6.2.1): the one rule by which the bench's own
// connections and the chain's sessions are made, so that the caller's shell chooses nothing of a session.
import type { ClientConfig } from "pg";

// The driver (pg 8.22, connection-parameters.js) fills what a configuration leaves unsaid from variables of the
// process's environment, and takes a value given here only when it is truthy. So each variable that can reach a
// session is answered by a truthy value — these, which change nothing of it, and the name the caller gives (piece 3's
// SPEC §12.4): the caller's shell chooses nothing of a session.
const SAID_HERE_NOT_BY_THE_ENVIRONMENT = {
  options: "-c client_encoding=UTF8", // PGOPTIONS — the encoding the driver asks of every session anyway
  ssl: false, // PGSSLMODE — read only when this is left undefined
  sslnegotiation: "postgres", // PGSSLNEGOTIATION — the driver's own default, spelled
  client_encoding: "utf8", // PGCLIENT_ENCODING — the driver's own default, spelled
  replication: "false", // PGREPLICATION — sent as it is spelled, and the server reads it as no
};

// The driver lays every query word of an address over the configuration given beside it (pg-connection-string 2.14.0
// copies each word into the configuration it answers; connection-parameters.js lays that over the one it is given): a
// word with a value is the address's own say and holds — a caller may ask a session of its own so, as the snapshot's
// and the rows' proofs do with `options` — and an empty one leaves its key empty, which the driver then fills from the
// environment. So an address gives each of these a value or leaves it out (piece 13's SPEC §9.3 item 1).
const WORDS_THE_RULE_ANSWERS = [
  "application_name", // PGAPPNAME
  "options", // PGOPTIONS
  "replication", // PGREPLICATION
  "client_encoding", // PGCLIENT_ENCODING
  "sslnegotiation", // PGSSLNEGOTIATION — and `direct` turns TLS on
  // PGSSLMODE: `ssl`, and the five words by which the parser turns the configuration's `ssl` from what the rule says —
  // the three files among them it reads from the disk as it parses.
  "ssl",
  "sslmode",
  "sslcert",
  "sslkey",
  "sslrootcert",
  "uselibpqcompat",
  "connectionTimeoutMillis", // PGCONNECT_TIMEOUT — the parameters' bound; the client's own timer is the configuration's
];

/** The schemes the driver reads by the rule below: another — `socket:` — takes its port from the environment. */
const THE_DRIVERS_SCHEMES = ["postgresql:", "postgres:"];

const REFUSED_BECAUSE = ": the environment says nothing of a session";

/**
 * An address as the driver reads it (pg-connection-string 2.14.0, `parse`): an address holding a space or an escape
 * that is not one is encoded first, as the driver encodes it; one that is no URL with credentials before an empty host
 * is read with a host put in for the empty one, as the driver reads it — and its host is then the empty text. Nothing
 * when it is no URL even so.
 */
function readAsTheDriverReadsIt(connectionString: string): { url: URL; hostname: string } | undefined {
  const prepared = / |%[^a-f0-9]|%[a-f0-9][^a-f0-9]/i.test(connectionString) ? encodeURI(connectionString).replace(/%25(\d\d)/g, "%$1") : connectionString;
  if (URL.canParse(prepared)) {
    const url = new URL(prepared);
    return { url, hostname: url.hostname };
  }
  const withAHostPutIn = prepared.replace("@/", "@___DUMMY___/");
  return URL.canParse(withAHostPutIn) ? { url: new URL(withAHostPutIn), hostname: "" } : undefined;
}

/**
 * Why an address must be refused, read by the driver's own rule — or nothing when it says every part itself and
 * leaves to the rule what the rule says: no URL (its four parts unsaid), another scheme, a query word given twice (the
 * driver takes the last), a word the rule answers given empty, then a part the driver would take from the environment — a word of
 * the query first, then the part of the URL; the database from the path alone.
 */
function whyRefused(connectionString: string): string | undefined {
  const read = readAsTheDriverReadsIt(connectionString);
  if (read === undefined) return `the target's address must itself say its user, host, port, database${REFUSED_BECAUSE}`;
  const { url, hostname } = read;
  if (!THE_DRIVERS_SCHEMES.includes(url.protocol)) return `the target's address must be a postgresql: or postgres: URL${REFUSED_BECAUSE}`;
  const words = [...url.searchParams.keys()];
  const twice = words.find((word, at) => words.indexOf(word) !== at);
  if (twice !== undefined) return `the target's address must give the query word ${twice} once${REFUSED_BECAUSE}`;
  const empty = words.find((word) => WORDS_THE_RULE_ANSWERS.includes(word) && url.searchParams.get(word) === "");
  if (empty !== undefined) return `the target's address must give the query word ${empty} a value or leave it out${REFUSED_BECAUSE}`;
  const said = {
    user: url.searchParams.get("user") || url.username,
    host: url.searchParams.get("host") || hostname,
    port: url.searchParams.get("port") || url.port,
    database: url.pathname.slice(1),
  };
  const unsaid = Object.entries(said).flatMap(([part, value]) => (value === "" ? [part] : []));
  return unsaid.length === 0 ? undefined : `the target's address must itself say its ${unsaid.join(", ")}${REFUSED_BECAUSE}`;
}

/**
 * The configuration handed to the driver's `Client` for a session on `connectionString`: each variable the driver
 * reads for a session is answered here — the name the server is to see and the connect bound among them — or by the
 * address itself, which must say its user, host, port and database, in a scheme the driver reads so, giving no query
 * word twice and none the rule answers empty (piece 13's SPEC §9.3 item 1). Any other address is refused when this is
 * called, by a RangeError that names what is wrong in words and nothing of the address: the address carries a
 * password. Left open, as piece 3 left them (piece 13's SPEC §6.2.3): PGBINARY, which reaches only a copy in the
 * driver's parameters that its client never reads — the result format is the configuration's, which says none;
 * NODE_PG_FORCE_NATIVE; and PGPASSWORD and `~/.pgpass`, for an address that says no password.
 */
export function closedToTheEnvironment(said: { connectionString: string; connectionTimeoutMillis: number; applicationName: string }): ClientConfig {
  const { connectionString, connectionTimeoutMillis, applicationName } = said;
  const refused = whyRefused(connectionString);
  if (refused !== undefined) throw new RangeError(refused);
  return {
    ...SAID_HERE_NOT_BY_THE_ENVIRONMENT,
    application_name: applicationName, // PGAPPNAME
    connectionString,
    connectionTimeoutMillis, // PGCONNECT_TIMEOUT — read only when no bound is given
  };
}
