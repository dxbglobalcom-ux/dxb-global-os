// What piece 13c's proof is held against (SPEC §7.4), written out here by hand — never read from the code, never
// computed the way the code would. The chain's objects come from its committed expected text,
// `foundation/tests/snapshot/expected/real.snapshot.txt` (the relation, function, type, enum-label, schema and policy
// lines); a case without the bench holds these lists against that text, and a case on the bench holds them against the
// server's catalogue, so a relation, function or type the chain adds turns the proof red until it is named here.
// What the platform leaves open to every login was measured on the bench (2026-12-07, a throwaway login with no grant
// at all, each statement in a transaction rolled back) and is written out below with the server's own answers.

/** The auditor's name (SPEC §7.1 [choice]): not `os_…` — the chain's names are the chain's. */
export const AUDITOR = "dxb_bench_auditor";

/** The three schemas the chain makes, by code unit — "os whole" (SPEC §3 decision 2). */
export const THE_THREE = ["os", "os_chain", "os_clock"] as const;

/** Who owns what the chain made: the owner of os for os and os_clock, the installer for the ledger's schema. */
export type Owner = "os_owner" | "postgres";

export type Schema = { name: (typeof THE_THREE)[number]; owner: Owner };
export const SCHEMAS: readonly Schema[] = [
  { name: "os", owner: "os_owner" },
  { name: "os_chain", owner: "postgres" },
  { name: "os_clock", owner: "os_owner" },
];

/**
 * A relation of the three schemas: its name as a statement spells it, its bare name as the server's refusals name it,
 * the word those refusals and the readings of a role's reach use, its kind as pg_class says it (`r` table, `p`
 * partitioned table, `v` view, `S` sequence — the identities of events, desk reads, memory reads, rulings, screenings, artifact checks, questions, verdicts, requests and outbox items), the column an UPDATE
 * form names, and its owner.
 */
export type Relation = { name: string; schema: string; bare: string; word: "table" | "view" | "sequence"; kind: "r" | "p" | "v" | "S"; column: string; owner: Owner };

const WORD_OF_A_KIND = { r: "table", p: "table", v: "view", S: "sequence" } as const;
const ofOs = (bare: string, kind: Relation["kind"], column: string): Relation => ({ name: `os.${bare}`, schema: "os", bare, word: WORD_OF_A_KIND[kind], kind, column, owner: "os_owner" });
const ofTheClock = (bare: string, kind: "r" | "p", column: string): Relation => ({ name: `os_clock.${bare}`, schema: "os_clock", bare, word: "table", kind, column, owner: "os_owner" });

/**
 * The 103 relations (real.snapshot.txt, `relation` lines), in the text's order of bytes: os — 81 tables (piece 17
 * brought twelve: nine of the holding's shape and three vocabularies; piece 18 ten: who works, the menu and the register;
 * piece 19 three: the catalogue of event types, the log of events and its alerts; piece 20 three: jobs, parts and
 * dependencies; piece 21 four for the engine and its runs; piece 22 three for the desk; piece 23 five for memory;
 * piece 24 five for birth; piece 25 five for screening; piece 26 seven for versions and answers;
 * piece 27 twenty-two for deliveries, corrections and completion),
 * 1 view and 10 sequences.
 * os_chain holds the ledger and os_clock has 8 tables and 2 partitioned tables. The column is `id` where a table
 * has one, else the first column of its key. A sequence's column is `last_value`.
 */
export const RELATIONS: readonly Relation[] = [
  ofOs("action_handlers", "r", "slug"),
  ofOs("action_requests", "r", "id"),
  ofOs("action_requests_number_seq", "S", "last_value"),
  ofOs("action_rules", "r", "effect"),
  ofOs("action_voids", "r", "request_id"),
  ofOs("agents", "r", "id"),
  ofOs("alerts", "r", "id"),
  ofOs("approvals", "r", "ask_id"),
  ofOs("artifact_checks", "r", "number"),
  ofOs("artifact_checks_number_seq", "S", "last_value"),
  ofOs("artifacts", "r", "job_id"),
  ofOs("ask_versions", "r", "ask_id"),
  ofOs("asks", "r", "id"),
  ofOs("asks_number_seq", "S", "last_value"),
  ofOs("book_tools", "r", "book_id"),
  ofOs("books", "r", "id"),
  ofOs("channel_kinds", "r", "slug"),
  ofOs("channel_uses", "r", "id"),
  ofOs("channels", "r", "id"),
  ofOs("choices", "r", "ask_id"),
  ofOs("clients", "r", "id"),
  ofOs("commission_terms", "r", "deal_id"),
  ofOs("companies", "r", "id"),
  ofOs("company_legal_homes", "r", "company_id"),
  ofOs("completion_profiles", "r", "id"),
  ofOs("contact_authorities", "r", "id"),
  ofOs("contacts", "r", "id"),
  ofOs("correction_inputs", "r", "job_id"),
  ofOs("correction_returns", "r", "correction_id"),
  ofOs("deals", "r", "id"),
  ofOs("delivery_accounts", "r", "company_id"),
  ofOs("delivery_faults", "r", "run_id"),
  ofOs("delivery_reads", "r", "run_id"),
  ofOs("delivery_receipts", "r", "request_id"),
  ofOs("departments", "r", "id"),
  ofOs("desk_entries", "r", "job_id"),
  ofOs("desk_inputs", "r", "job_id"),
  ofOs("desk_reads", "r", "id"),
  ofOs("desk_reads_id_seq", "S", "last_value"),
  ofOs("engines", "r", "principal_id"),
  ofOs("event_types", "r", "slug"),
  ofOs("events", "r", "id"),
  ofOs("events_id_seq", "S", "last_value"),
  ofOs("job_births", "r", "job_id"),
  ofOs("job_completion_terms", "r", "job_id"),
  ofOs("job_completions", "r", "job_id"),
  ofOs("job_corrections", "r", "id"),
  ofOs("job_type_part_needs", "r", "job_type_id"),
  ofOs("job_type_parts", "r", "job_type_id"),
  ofOs("job_types", "r", "id"),
  ofOs("jobs", "r", "id"),
  ofOs("liveness", "r", "id"),
  ofOs("memory_decisions", "r", "proposal_id"),
  ofOs("memory_entries", "r", "proposal_id"),
  ofOs("memory_kinds", "r", "slug"),
  ofOs("memory_proposals", "r", "id"),
  ofOs("memory_reads", "r", "id"),
  ofOs("memory_reads_id_seq", "S", "last_value"),
  ofOs("message_sources", "r", "id"),
  ofOs("model_makers", "r", "id"),
  ofOs("models", "r", "id"),
  ofOs("outbox", "r", "request_id"),
  ofOs("outbox_number_seq", "S", "last_value"),
  ofOs("part_dependencies", "r", "part_id"),
  ofOs("parties", "r", "id"),
  ofOs("parts", "r", "id"),
  ofOs("platforms", "r", "slug"),
  ofOs("principals", "r", "id"),
  ofOs("program_cases", "r", "id"),
  ofOs("program_executions", "r", "call_id"),
  ofOs("program_inputs", "r", "job_id"),
  ofOs("realtime_messages", "v", "id"),
  ofOs("relationship_kinds", "r", "slug"),
  ofOs("relationships", "r", "id"),
  ofOs("releases", "r", "request_id"),
  ofOs("reply_dispositions", "r", "source_id"),
  ofOs("reply_holds", "r", "source_id"),
  ofOs("ruling_terms", "r", "ruling_id"),
  ofOs("rulings", "r", "id"),
  ofOs("rulings_number_seq", "S", "last_value"),
  ofOs("run_attempts", "r", "id"),
  ofOs("runs", "r", "id"),
  ofOs("screening_answers", "r", "screening_id"),
  ofOs("screening_rulings", "r", "screening_id"),
  ofOs("screenings", "r", "id"),
  ofOs("screenings_number_seq", "S", "last_value"),
  ofOs("seat_role_tools", "r", "seat_role_id"),
  ofOs("seat_roles", "r", "id"),
  ofOs("tool_calls", "r", "id"),
  ofOs("tools", "r", "id"),
  ofOs("verdicts", "r", "number"),
  ofOs("verdicts_number_seq", "S", "last_value"),
  { name: "os_chain.ledger", schema: "os_chain", bare: "ledger", word: "table", kind: "r", column: '"position"', owner: "postgres" },
  ofTheClock("bam", "r", "id"),
  ofTheClock("job", "p", "id"),
  ofTheClock("job_common", "r", "id"),
  ofTheClock("job_dependency", "r", "child_name"),
  ofTheClock("queue", "r", "name"),
  ofTheClock("queue_stats", "p", "id"),
  ofTheClock("schedule", "r", "name"),
  ofTheClock("subscription", "r", "event"),
  ofTheClock("version", "r", "version"),
  ofTheClock("warning", "r", "id"),
];

/** The one view: a write through it would reach the platform's realtime.messages (BUILD.md 554–556). */
export const THE_VIEW = "os.realtime_messages";

/** The one partition (real.snapshot.txt, `partition-of`): os_clock.job_common, the DEFAULT partition of os_clock.job. */
export const THE_PARTITION = { name: "os_clock.job_common", of: "os_clock.job" };

export { FUNCTIONS, signatureOf, type Routine } from "./the-routines.ts";

/** The one enum (real.snapshot.txt, `type` and `enum-label` lines), os_owner's, and its labels in their order. */
export const THE_ENUM = { name: "os_clock.job_state", bare: "job_state", labels: ["created", "retry", "active", "completed", "cancelled", "failed"] } as const;

/** The chain's five roles (piece 5): SET ROLE to each is one of the writes the auditor is refused. */
export const THE_CHAINS_ROLES = ["os_owner", "os_engine", "os_executor", "os_intake", "os_reader"] as const;

/**
 * The three policies the chain makes (real.snapshot.txt, `policy`, `policy-check`, `policy-using` lines) — all on the
 * platform's realtime.messages, none on a relation of the three schemas — as `<name> on <relation> <command>: using
 * <expression or -> check <expression or ->`. The read one as the ninth file leaves it: it asks os.fn_is_ceo() (piece 16).
 */
const SENDS = "((topic ~~ 'os:_%'::text) AND (extension = 'broadcast'::text) AND private AND (event <> ''::text) AND (jsonb_typeof(payload) = 'object'::text) AND ((payload ->> 'id'::text) = (id)::text))";
export const THE_CHAINS_POLICIES = [
  "os_broadcast_read on realtime.messages r: using ((realtime.topic() ~~ 'os:_%'::text) AND (extension = 'broadcast'::text) AND os.fn_is_ceo()) check -",
  `os_broadcast_send on realtime.messages a: using - check ${SENDS}`,
  `os_broadcast_send_only on realtime.messages a: using - check ${SENDS}`,
];

/** The view's definition as the server gives it (real.snapshot.txt, `view` lines), its lines joined. */
export const THE_VIEWS_DEFINITION = [" SELECT id,", "    payload,", "    event,", "    topic,", "    private,", "    extension", "   FROM realtime.messages;"].join("\n");

/**
 * What the auditor holds in the three schemas, and nothing else there (SPEC §7.2 items 2 and 4), as the separation's
 * `reachOf` says it: USAGE on each schema, SELECT on each relation — granted by the owner of each (measured: the
 * installer cannot grant on os_owner's objects, "no privileges were granted"; it grants through `set role os_owner`),
 * none with a grant option. A sequence is said as one, a view as a table.
 */
const cellOf = (relation: Relation): string => (relation.word === "sequence" ? "sequence" : "table");

export const HELD_IN_THE_THREE: readonly string[] = [
  ...SCHEMAS.map((schema) => `${AUDITOR} schema ${schema.name} USAGE`),
  ...RELATIONS.map((relation) => `${AUDITOR} ${cellOf(relation)} ${relation.name} SELECT`),
].sort();

export const ITEMS_IN_THE_THREE: readonly string[] = [
  ...SCHEMAS.map((schema) => `schema ${schema.name} USAGE to ${AUDITOR} by ${schema.owner} grantable=false`),
  ...RELATIONS.map((relation) => `${cellOf(relation)} ${relation.name} SELECT to ${AUDITOR} by ${relation.owner} grantable=false`),
].sort();

/** Every dependency of the cluster on the auditor (pg_shdepend): an ACL entry on each schema and relation, in this database, and nothing else — no owner's, no policy's, no other database's. */
export const ITS_SHARED_DEPENDENCIES: readonly string[] = [
  ...SCHEMAS.map((schema) => `a schema ${schema.name}`),
  ...RELATIONS.map((relation) => `a ${relation.word} ${relation.name}`),
].sort();

// ——— What PUBLIC leaves open to every login on this platform (SPEC §7.4 item 5), measured 2026-12-07 ———

/**
 * A statement every login may say, each in a savepoint of a transaction rolled back, and what the server answers —
 * the same for a throwaway login with no grant at all as for the auditor. `touches` names the schema of the three a
 * statement that is allowed writes into, where it does: the contract's "nothing on that list touches the three
 * schemas" does not hold on this platform (the lead is told, by the test hand's report).
 */
export type Open = { what: string; statement: (self: string) => string; answer: string; touches?: string };

const ALLOWED = "allowed";

export const WHAT_PUBLIC_LEAVES_OPEN: readonly Open[] = [
  { what: "a temporary table", statement: () => "create temporary table aud_temporary (n integer)", answer: ALLOWED },
  { what: "a temporary view", statement: () => "create temporary view aud_temporary_view as select 1 as n", answer: ALLOWED },
  { what: "a temporary sequence", statement: () => "create temporary sequence aud_temporary_sequence", answer: ALLOWED },
  { what: "a function in its temporary schema", statement: () => "create function pg_temp.aud_temporary_function() returns integer language sql as $f$ select 1 $f$", answer: ALLOWED },
  { what: "a type in its temporary schema", statement: () => "create type pg_temp.aud_temporary_type as (n integer)", answer: ALLOWED },
  { what: "its own password", statement: () => "alter role current_user password null", answer: ALLOWED },
  { what: "a setting of its own", statement: () => "alter role current_user set work_mem = '8MB'", answer: ALLOWED },
  { what: "a setting of its own in this database", statement: () => "alter role current_user in database postgres set work_mem = '8MB'", answer: ALLOWED },
  { what: "default privileges of its own", statement: () => "alter default privileges grant select on tables to public", answer: ALLOWED },
  { what: "default privileges of its own in os", statement: () => "alter default privileges in schema os grant select on tables to public", answer: ALLOWED, touches: "os" },
  { what: "default privileges of its own in os_clock", statement: () => "alter default privileges in schema os_clock grant select on tables to public", answer: ALLOWED, touches: "os_clock" },
  { what: "default privileges of its own in os_chain", statement: () => "alter default privileges in schema os_chain grant select on tables to public", answer: ALLOWED, touches: "os_chain" },
  { what: "LISTEN", statement: () => "listen aud_channel", answer: ALLOWED },
  { what: "NOTIFY", statement: () => "notify aud_channel, 'aud'", answer: ALLOWED },
  { what: "pg_notify", statement: () => "select pg_catalog.pg_notify('aud_channel', 'aud')", answer: ALLOWED },
  { what: "a large object", statement: () => "select pg_catalog.lo_create(0)", answer: ALLOWED },
  { what: "a large object from bytes", statement: () => "select pg_catalog.lo_from_bytea(0, '\\x00'::bytea)", answer: ALLOWED },
  { what: "an advisory lock", statement: () => "select pg_catalog.pg_advisory_xact_lock(1)", answer: ALLOWED },
  { what: "a transaction id assigned", statement: () => "select pg_catalog.pg_current_xact_id()", answer: ALLOWED },
  { what: "a message written to the WAL", statement: () => "select pg_catalog.pg_logical_emit_message(true, 'aud', 'aud')", answer: ALLOWED },
  // The platform's supautils runs CREATE, ALTER and DROP EXTENSION of a "privileged extension" as its superuser, for
  // any login, into any schema (measured: hstore, pg_trgm, dblink, citext; the list is `supautils.privileged_extensions`).
  { what: "an extension's objects put into os", statement: () => "create extension hstore schema os", answer: ALLOWED, touches: "os" },
  { what: "an extension's objects put into os_clock", statement: () => "create extension hstore schema os_clock", answer: ALLOWED, touches: "os_clock" },
  { what: "an extension's objects put into os_chain", statement: () => "create extension hstore schema os_chain", answer: ALLOWED, touches: "os_chain" },
  { what: "an extension's objects put into public", statement: () => "create extension hstore schema public", answer: ALLOWED },
  { what: "the platform's pgcrypto moved into os", statement: () => "alter extension pgcrypto set schema os", answer: ALLOWED, touches: "os" },
  { what: "the platform's pgcrypto dropped", statement: () => "drop extension pgcrypto", answer: ALLOWED },
  // What PUBLIC does not leave open — the same statements' neighbours, refused alike to every login.
  { what: "a table in public", statement: () => "create table public.aud_table (n integer)", answer: "42501 permission denied for schema public" },
  { what: "a table in extensions", statement: () => "create table extensions.aud_table (n integer)", answer: "42501 permission denied for schema extensions" },
  { what: "a schema", statement: () => "create schema aud_schema", answer: "42501 permission denied for database postgres" },
  { what: "a role", statement: () => "create role aud_role", answer: "42501 permission denied to create role" },
  { what: "a publication", statement: () => "create publication aud_publication", answer: "42501 permission denied for database postgres" },
  { what: "an event trigger", statement: () => "create event trigger aud_event_trigger on ddl_command_start execute function pg_catalog.now()", answer: '42501 permission denied to create event trigger "aud_event_trigger"' },
  { what: "a comment on itself", statement: (self) => `comment on role "${self}" is 'aud'`, answer: "42501 permission denied" },
  { what: "a security label on itself", statement: (self) => `security label on role "${self}" is 'aud'`, answer: "42501 permission denied" },
  ...[
    ["its connection limit", "connection limit 1"],
    ["its expiry", "valid until 'infinity'"],
    ["NOLOGIN on itself", "nologin"],
    ["CREATEDB on itself", "createdb"],
    ["CREATEROLE on itself", "createrole"],
    ["REPLICATION on itself", "replication"],
    ["BYPASSRLS on itself", "bypassrls"],
    ["SUPERUSER on itself", "superuser"],
  ].map(([what, attribute]): Open => ({ what: String(what), statement: () => `alter role current_user ${attribute}`, answer: "42501 permission denied to alter role" })),
  { what: "default privileges for os_owner", statement: () => "alter default privileges for role os_owner grant select on tables to public", answer: "42501 permission denied to change default privileges" },
  { what: "default privileges for the installer", statement: () => "alter default privileges for role postgres grant select on tables to public", answer: "42501 permission denied to change default privileges" },
  { what: "a setting of the database", statement: () => "alter database postgres set work_mem = '8MB'", answer: "42501 must be owner of database postgres" },
  { what: "the statistics reset", statement: () => "select pg_catalog.pg_stat_reset()", answer: "42501 permission denied for function pg_stat_reset" },
  { what: "a WAL switch", statement: () => "select pg_catalog.pg_switch_wal()", answer: "42501 permission denied for function pg_switch_wal" },
  { what: "the configuration reloaded", statement: () => "select pg_catalog.pg_reload_conf()", answer: "42501 permission denied for function pg_reload_conf" },
  { what: "a checkpoint", statement: () => "checkpoint", answer: "42501 permission denied to execute CHECKPOINT command" },
];

/**
 * What PUBLIC holds in the two schemas outside that it may use (piece 7's `USABLE_OUTSIDE`), as `heldBy` says it — the
 * writes of a kind among them: every privilege on net's two tables, the queue's sequence, and EXECUTE on ten functions
 * of net (one sends a request outside; none is ever called: they are judged from the catalogue alone).
 */
const OF_A_TABLE = ["DELETE", "INSERT", "MAINTAIN", "REFERENCES", "SELECT", "TRIGGER", "TRUNCATE", "UPDATE"];
export const HELD_IN_NET_AND_PUBLIC: readonly string[] = [
  "schema net USAGE",
  "schema public USAGE",
  ...OF_A_TABLE.map((privilege) => `table net._http_response ${privilege}`),
  ...OF_A_TABLE.map((privilege) => `table net.http_request_queue ${privilege}`),
  ...["SELECT", "UPDATE", "USAGE"].map((privilege) => `sequence net.http_request_queue_id_seq ${privilege}`),
  ...[
    "net._await_response(bigint)",
    "net._encode_url_with_params_array(text, text[])",
    "net._http_collect_response(bigint, boolean)",
    "net._urlencode_string(character varying)",
    "net.check_worker_is_up()",
    "net.http_collect_response(bigint, boolean)",
    "net.http_delete(text, jsonb, jsonb, integer, jsonb)",
    "net.wait_until_running()",
    "net.wake()",
    "net.worker_restart()",
  ].map((routine) => `function ${routine} EXECUTE`),
].sort();

/** What PUBLIC holds on the cluster's databases (measured): `<database> <privilege>`. */
export const HELD_ON_THE_DATABASES: readonly string[] = ["_supabase CONNECT", "_supabase TEMPORARY", "postgres CONNECT", "postgres TEMPORARY", "template0 CONNECT", "template1 CONNECT"];
