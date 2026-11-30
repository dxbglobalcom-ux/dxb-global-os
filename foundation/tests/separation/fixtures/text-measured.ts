// SPEC §3 fact 4, as it was measured on the bench — copied here by hand from the evidence, so that §6 B.3 holds the
// real text to the measurement and not to itself. Nothing here is read from the real text. The bench is the platform's
// stack and nothing else (stage 3's `facts-before.txt`): the schema public holds no relation and no routine.

/**
 * PUBLIC's items outside the new side, types left out, counted by the grant line's kind and the object's schema
 * (`m3.out`, "compact counts", for the platform's schemas — counts the bare bench prints alike, stage 3's
 * `separation.txt`; none in public, `facts-before.txt` a2): a table, a view and a sequence are one kind, `relation` —
 * in net 8 privileges on each of two tables and 3 on the queue's sequence.
 */
export const PUBLIC_OUTSIDE = {
  database: 6,
  language: 4,
  schema: 2,
  "function auth": 4,
  "function extensions": 54,
  "function graphql_public": 1,
  "function net": 10,
  "function realtime": 15,
  "relation extensions": 2,
  "relation net": 19,
} as const;

/** Their sum. */
export const PUBLIC_OUTSIDE_TOTAL = 117;

/** The ten functions of net PUBLIC may execute (`m3.out`, "net functions executable"); `http_get` and `http_post` are closed to it (`m3def.out`). */
export const NET_FUNCTIONS = [
  "net._await_response(bigint)",
  "net._encode_url_with_params_array(text,text[])",
  "net._http_collect_response(bigint,boolean)",
  "net._urlencode_string(character varying)",
  "net.check_worker_is_up()",
  "net.http_collect_response(bigint,boolean)",
  "net.http_delete(text,jsonb,jsonb,integer,jsonb)",
  "net.wait_until_running()",
  "net.wake()",
  "net.worker_restart()",
] as const;

/** §3 fact 1, counted in `m1.out`: the roles of the cluster and the rows of `pg_auth_members`. */
export const ROLES = 36;
export const MEMBERSHIPS = 29;

/** The roles `m1.out` shows with the attribute REPLICATION (its column `repl`): the one superuser, and four more. */
export const THE_SUPERUSER = "supabase_admin";
export const HOLD_REPLICATION = ["dashboard_user", "postgres", "supabase_admin", "supabase_etl_admin", "supabase_replication_admin"] as const;

/**
 * The six event triggers of the bench (`m7g.out`: name, event, function, owner, each enabled `O`), as an
 * `event-trigger` line spells them — every function stands in the schema `extensions` (`m7g2.out`).
 */
export const EVENT_TRIGGERS = [
  "event-trigger issue_graphql_placeholder on sql_drop enabled O executes extensions.set_graphql_placeholder() owner supabase_admin",
  "event-trigger issue_pg_cron_access on ddl_command_end enabled O executes extensions.grant_pg_cron_access() owner supabase_admin",
  "event-trigger issue_pg_graphql_access on ddl_command_end enabled O executes extensions.grant_pg_graphql_access() owner supabase_admin",
  "event-trigger issue_pg_net_access on ddl_command_end enabled O executes extensions.grant_pg_net_access() owner supabase_admin",
  "event-trigger pgrst_ddl_watch on ddl_command_end enabled O executes extensions.pgrst_ddl_watch() owner supabase_admin",
  "event-trigger pgrst_drop_watch on sql_drop enabled O executes extensions.pgrst_drop_watch() owner supabase_admin",
] as const;
