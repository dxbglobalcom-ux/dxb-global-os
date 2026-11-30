// The classes of piece 7's SPEC §6.C: every role and every schema of the bench stands in exactly one. Written here by
// hand from §3 facts 1 and 3 and from the bench as it is, the platform's stack and nothing else (stage 3's
// `facts-before.txt` and `facts-after.txt`, a1 and b1) — the test's own table, never read from the code or from the
// catalogue — and held against pg_authid and pg_namespace by a case: a name in no class is red, and so is an entry
// that does not stand.
import type { Client } from "pg";
import { columnOf } from "../../chain/fixtures/looking.ts";

export type Classes = Readonly<Record<string, readonly string[]>>;

export const ROLES = {
  new: ["os_engine", "os_executor", "os_intake", "os_owner", "os_reader"],
  /** The platform's API roles: the login its API comes in as, and the three it sets role to. */
  api: ["anon", "authenticated", "authenticator", "service_role"],
  platform: [
    "dashboard_user", "pgbouncer", "supabase_admin", "supabase_auth_admin", "supabase_etl_admin", "supabase_functions_admin",
    "supabase_privileged_role", "supabase_read_only_user", "supabase_realtime_admin", "supabase_replication_admin", "supabase_storage_admin",
  ],
  installer: ["postgres"],
  predefined: [
    "pg_checkpoint", "pg_create_subscription", "pg_database_owner", "pg_execute_server_program", "pg_maintain", "pg_monitor",
    "pg_read_all_data", "pg_read_all_settings", "pg_read_all_stats", "pg_read_server_files", "pg_signal_backend", "pg_stat_scan_tables",
    "pg_use_reserved_connections", "pg_write_all_data", "pg_write_server_files",
  ],
} as const satisfies Classes;

export const SCHEMAS = {
  new: ["os", "os_chain", "os_clock"],
  // public is the database's own, and stands empty: no relation and no routine is in it.
  platform: ["_realtime", "auth", "extensions", "graphql", "graphql_public", "net", "pgbouncer", "public", "realtime", "storage", "supabase_functions", "vault"],
  system: ["information_schema", "pg_catalog", "pg_toast"],
} as const satisfies Classes;

/** Every role of the table, in one list. */
export const EVERY_ROLE: readonly string[] = Object.values(ROLES).flat();

/** The schemas outside the new side and the system's: what the sweep enumerates. */
export const OUTSIDE: readonly string[] = SCHEMAS.platform;

/** The two schemas outside that PUBLIC may use (§3 fact 4), and so every login of the new side. */
export const USABLE_OUTSIDE: readonly string[] = ["net", "public"];

// A session's temporary schema and its toast schema come and stay as sessions use them: of the class system by their
// names, which no table can list beforehand.
const TEMPORARY = /^pg_(toast_)?temp_\d+$/;

/**
 * Pure. What a class table and the names that stand do not say alike, sorted: `<name> in no class`,
 * `<name> does not stand`, `<name> in two classes`.
 */
export function misclassed(classes: Classes, standing: readonly string[]): string[] {
  const entries = Object.values(classes).flat();
  return [
    ...standing.filter((name) => !entries.includes(name)).map((name) => `${name} in no class`),
    ...entries.filter((name) => !standing.includes(name)).map((name) => `${name} does not stand`),
    ...entries.filter((name, at) => entries.indexOf(name) !== at).map((name) => `${name} in two classes`),
  ].sort();
}

/** Every role of the cluster, as the session reads pg_authid. */
export const rolesStanding = (client: Client): Promise<string[]> => columnOf(client, "select rolname::text from pg_catalog.pg_authid order by 1");

/** Every schema of the database but the sessions' temporary ones. */
export const schemasStanding = async (client: Client): Promise<string[]> =>
  (await columnOf(client, "select nspname::text from pg_catalog.pg_namespace order by 1")).filter((name) => !TEMPORARY.test(name));
