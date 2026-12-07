// A driver configuration closed to the environment (piece 13's SPEC §6.2.1): the one rule by which the bench's own
// connections and the chain's sessions are made, so that the caller's shell chooses nothing of a session.
import type { ClientConfig } from "pg";

// The driver (pg 8.22, connection-parameters.js) fills what a configuration leaves unsaid from variables of the
// process's environment, and takes a value given here only when it is truthy. So each variable that can reach a
// session is answered by a truthy value — these, which change nothing of it, and the name the caller gives (piece 3's
// SPEC §12.4): the caller's shell chooses nothing of a session. What the connection string says still holds — the
// driver lays it over these.
const SAID_HERE_NOT_BY_THE_ENVIRONMENT = {
  options: "-c client_encoding=UTF8", // PGOPTIONS — the encoding the driver asks of every session anyway
  ssl: false, // PGSSLMODE — read only when this is left undefined
  sslnegotiation: "postgres", // PGSSLNEGOTIATION — the driver's own default, spelled
  client_encoding: "utf8", // PGCLIENT_ENCODING — the driver's own default, spelled
  replication: "false", // PGREPLICATION — sent as it is spelled, and the server reads it as no
};

/**
 * The parts of an address that the address itself does not say. The driver would take each of them from the
 * environment (PGUSER, PGHOST, PGPORT, PGDATABASE), and nothing given beside the connection string can stand in
 * for them: the driver lays the string's empty part over it. Read by the driver's own rule — a word of the query
 * first, then the part of the URL.
 */
function leftUnsaidBy(connectionString: string): string[] {
  if (!URL.canParse(connectionString)) return ["user", "host", "port", "database"];
  const { username, hostname, port, pathname, searchParams } = new URL(connectionString);
  const said = {
    user: searchParams.get("user") || username,
    host: searchParams.get("host") || hostname,
    port: searchParams.get("port") || port,
    database: pathname.slice(1),
  };
  return Object.entries(said).flatMap(([part, value]) => (value === "" ? [part] : []));
}

/**
 * The configuration handed to the driver's `Client` for a session on `connectionString`: each variable the driver
 * reads for a session is answered here — the name the server is to see and the connect bound among them — or by the
 * address itself, which must say its user, host, port and database. An address that leaves any of them unsaid is
 * refused when this is called, by a RangeError that names what is unsaid and nothing of the address: the address
 * carries a password. Left open, as piece 3 left them (piece 13's SPEC §6.2.3): PGBINARY, which reaches only a copy
 * in the driver's parameters that its client never reads — the result format is the configuration's, which says
 * none; NODE_PG_FORCE_NATIVE; and PGPASSWORD and `~/.pgpass`, for an address that says no password.
 */
export function closedToTheEnvironment(said: { connectionString: string; connectionTimeoutMillis: number; applicationName: string }): ClientConfig {
  const { connectionString, connectionTimeoutMillis, applicationName } = said;
  const unsaid = leftUnsaidBy(connectionString);
  if (unsaid.length > 0) throw new RangeError(`the target's address must itself say its ${unsaid.join(", ")}: the environment says nothing of a session`);
  return {
    ...SAID_HERE_NOT_BY_THE_ENVIRONMENT,
    application_name: applicationName, // PGAPPNAME
    connectionString,
    connectionTimeoutMillis, // PGCONNECT_TIMEOUT — read only when no bound is given
  };
}
