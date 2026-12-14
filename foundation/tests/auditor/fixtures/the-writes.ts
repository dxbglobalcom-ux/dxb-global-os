// SPEC §7.4 item 4: every kind of write on every object of the written-out lists, one case each — generated here from
// the lists, each with what the server answers the auditor and what it answers the object's owner, both written by
// hand from what the bench answered (measured 2026-12-07, a hand-made auditor of §7.2's grants). The owner's answer is
// the "seen first": the same statement, said by the owner in a transaction rolled back, is allowed — so the auditor's
// refusal is its own and not the statement's; where the owner is refused too, its answer is written out and says why.
//
// Two measured facts shape the answers. A GRANT or REVOKE by a role that holds the privilege without its grant
// option is no error on PostgreSQL: the server answers a warning (01007, 01006), grants or revokes nothing, and the
// statement ends well — so for those the case reads the object's ACL before and after the statement, in the same
// transaction, and holds it unchanged. And no one reads or writes through os.realtime_messages but by INSERT: its owner
// holds INSERT alone on the platform's realtime.messages, so an UPDATE, DELETE or row lock through it is refused to the
// owner at the platform's table — the auditor is refused before that, at the view itself.
//
// Since piece 19 the owner is refused on tables too, where a guard refuses everyone (its SPEC §2 decision 4): the log,
// os.events, keeps every UPDATE, DELETE and TRUNCATE from it, before a row is touched — `where false` too; an alert is
// kept from leaving; and a TRUNCATE … CASCADE whose cascade reaches the log is refused there. A sequence — the log's
// identity, os.events_id_seq — takes no statement of a table's: its owner is refused each by the kind of the relation,
// and the auditor before that, at its privilege, where the server asks the privilege first.
import type { Client } from "pg";
import { DatabaseError } from "pg";
import { AUDITOR, FUNCTIONS, RELATIONS, SCHEMAS, THE_CHAINS_ROLES, THE_ENUM, signatureOf, type Owner, type Relation, type Routine, type Schema } from "./the-lists.ts";

/** Where an object's ACL is read: a catalogue and the object's oid, as SQL spells it. */
export type Acl = { catalogue: "pg_class" | "pg_namespace" | "pg_proc" | "pg_type"; column: "relacl" | "nspacl" | "proacl" | "typacl"; oid: string };

export type Write = {
  /** The kind of write and the object, as the case's name says them. */
  kind: string;
  object: string;
  statement: string;
  /** What the server answers the auditor. */
  auditor: string;
  /** What it answers the object's owner, in a transaction rolled back — undefined where no owner says it (SET ROLE: the auditor's own form is its control). */
  owner?: string;
  ownedBy: Owner;
  /** For a GRANT or a REVOKE: whose ACL is read before and after the statement. */
  acl?: Acl;
  /** A statement that may not run inside a transaction block. */
  alone?: true;
};

const ALLOWED = "allowed";
/** The suffix of a GRANT or REVOKE's answer: the object's ACL read after the statement, in the same transaction. */
export const AS_BEFORE = "; the ACL as before";
export const CHANGED = "; the ACL changed";

/** The owner's half of a write through the view: its owner holds INSERT alone on realtime.messages. */
const THE_PLATFORMS_TABLE = "42501 permission denied for table messages";

const aclOfRelation = (relation: Relation): Acl => ({ catalogue: "pg_class", column: "relacl", oid: `'${relation.name}'::pg_catalog.regclass` });
const aclOfRoutine = (routine: Routine): Acl => ({ catalogue: "pg_proc", column: "proacl", oid: `'${signatureOf(routine)}'::pg_catalog.regprocedure` });
const aclOfSchema = (schema: Schema): Acl => ({ catalogue: "pg_namespace", column: "nspacl", oid: `'${schema.name}'::pg_catalog.regnamespace` });

/** os.fn_keep's refusal as db/functions/fn_keep.sql words it: the table it keeps and the statement refused. */
const keptBy = (table: string, statement: "UPDATE" | "DELETE" | "TRUNCATE"): string => `23001 os.fn_keep: os.${table} keeps what is written: ${statement} is refused`;

/** The tables whose TRUNCATE … CASCADE reaches the log, piece 19's SPEC §3: refused at os.events, the first kept table the cascade reaches. */
const REACHING_THE_LOG = ["agents", "clients", "companies", "departments", "event_types", "parties", "principals", "relationship_kinds", "relationships", "seat_roles"];

/** Where a guard refuses a table's owner (piece 19): the log keeps all three statements, an alert is kept from leaving, and a cascade that reaches the log is refused there. */
const KEPT_FROM_ITS_OWNER: Readonly<Record<string, Partial<Record<"UPDATE" | "DELETE" | "TRUNCATE", string>>>> = {
  "os.events": { UPDATE: keptBy("events", "UPDATE"), DELETE: keptBy("events", "DELETE"), TRUNCATE: keptBy("events", "TRUNCATE") },
  "os.alerts": { DELETE: keptBy("alerts", "DELETE"), TRUNCATE: keptBy("alerts", "TRUNCATE") },
  ...Object.fromEntries(REACHING_THE_LOG.map((table) => [`os.${table}`, { TRUNCATE: keptBy("events", "TRUNCATE") }])),
};

/** What the owner is answered on a relation, statement by statement, where it is not simply allowed — by the relation's kind. */
type OwnersAnswers = { insert: string; update: string; delete: string; truncate: string; lock: string; drop: string; policy: string; index: string };

function ownersAnswers(relation: Relation): OwnersAnswers {
  const { name, bare, word } = relation;
  const notATable = `42809 "${bare}" is not a table`;
  const noIndex = `42809 cannot create index on relation "${bare}"`;
  if (word === "view") {
    return { insert: ALLOWED, update: THE_PLATFORMS_TABLE, delete: THE_PLATFORMS_TABLE, truncate: notATable, lock: THE_PLATFORMS_TABLE, drop: ALLOWED, policy: notATable, index: noIndex };
  }
  if (word === "sequence") {
    // A sequence's privileges are USAGE, SELECT and UPDATE: its owner holds no INSERT or DELETE to be asked first.
    const noSuchPrivilege = `42501 permission denied for sequence ${bare}`;
    return { insert: noSuchPrivilege, update: `42809 cannot change sequence "${bare}"`, delete: noSuchPrivilege, truncate: notATable, lock: `42809 cannot lock rows in sequence "${bare}"`, drop: `2BP01 cannot drop sequence ${name} because column id of table os.events requires it`, policy: notATable, index: noIndex };
  }
  const kept = KEPT_FROM_ITS_OWNER[name] ?? {};
  return { insert: ALLOWED, update: kept.UPDATE ?? ALLOWED, delete: kept.DELETE ?? ALLOWED, truncate: kept.TRUNCATE ?? ALLOWED, lock: ALLOWED, drop: ALLOWED, policy: ALLOWED, index: ALLOWED };
}

function onARelation(relation: Relation): Write[] {
  const { name, bare, word, column, owner: ownedBy } = relation;
  const its = ownersAnswers(relation);
  const deniedHere = `42501 permission denied for ${word} ${bare}`;
  const notTheOwner = `42501 must be owner of ${word} ${bare}`;
  // No TRUNCATE of a view or a sequence exists, nor a trigger on a sequence: refused alike to its owner, before any privilege is asked.
  const truncatedByTheAuditor = word === "table" ? deniedHere : `42809 "${bare}" is not a table`;
  const triggered = word === "sequence" ? `42809 relation "${bare}" cannot have triggers` : undefined;
  const write = (kind: string, statement: string, auditor: string, owner = ALLOWED, acl?: Acl): Write => ({ kind, object: name, statement, auditor, owner, ownedBy, ...(acl ? { acl } : {}) });
  return [
    write("INSERT", `insert into ${name} select where false`, deniedHere, its.insert),
    write("UPDATE", `update ${name} set ${column} = default where false`, deniedHere, its.update),
    write("DELETE", `delete from ${name} where false`, deniedHere, its.delete),
    write("TRUNCATE", `truncate ${name} cascade`, truncatedByTheAuditor, its.truncate),
    write("a row lock (SELECT … FOR UPDATE)", `select from ${name} limit 0 for update`, deniedHere, its.lock),
    write("ALTER (rename)", `alter ${word} ${name} rename to aud_renamed`, notTheOwner),
    write("DROP", `drop ${word} ${name} cascade`, notTheOwner, its.drop),
    write("COMMENT", `comment on ${word} ${name} is 'aud'`, notTheOwner),
    write("CREATE POLICY", `create policy aud_policy on ${name} using (true)`, notTheOwner, its.policy),
    write("CREATE TRIGGER", `create trigger aud_trigger ${word === "view" ? "instead of" : "before"} insert on ${name} for each row execute function pg_catalog.suppress_redundant_updates_trigger()`, triggered ?? deniedHere, triggered),
    write("CREATE INDEX", `create index aud_index on ${name} (${column})`, notTheOwner, its.index),
    write("GRANT (of what it holds, to PUBLIC)", `grant select on ${name} to public`, `warned 01007 no privileges were granted for "${bare}"${AS_BEFORE}`, `${ALLOWED}${CHANGED}`, aclOfRelation(relation)),
    write("REVOKE", `revoke select on ${name} from ${AUDITOR}`, `warned 01006 no privileges could be revoked for "${bare}"${AS_BEFORE}`, `${ALLOWED}${CHANGED}`, aclOfRelation(relation)),
  ];
}

/**
 * What each function answers its owner when called with a NULL of every argument's type: past EXECUTE, its own answer.
 * os.fn_actor takes none: said in the installer's session become os_owner, it answers the principal of the session's
 * login, postgres, which has none — NULL, no refusal. os.fn_is_ceo takes none either and asks os.fn_actor of the same
 * session: nobody, so false — no refusal (piece 16). Piece 19's writer and look refuse an empty argument by name; its
 * two guards are a trigger's, which the server refuses to call as anything else.
 */
const ITS_OWN_ANSWER: Readonly<Record<string, string>> = {
  "os.broadcast": "22023 os.broadcast: the topic NULL is not a topic of os",
  "os.fn_actor": ALLOWED,
  "os.fn_event": "22023 os.fn_event: an event names its type",
  "os.fn_fixed": "0A000 trigger functions can only be called as triggers",
  "os.fn_is_ceo": ALLOWED,
  "os.fn_keep": "0A000 trigger functions can only be called as triggers",
  "os.fn_look": "22023 os.fn_look: NULL is not a topic of os",
  "os.liveness_beat": "P0002 liveness_beat: the login postgres has no row in os.liveness",
  "os_clock.create_queue": '23502 null value in column "name" of relation "queue" violates not-null constraint',
  "os_clock.delete_queue": "22004 null values cannot be formatted as an SQL identifier",
  "os_clock.job_table_format": ALLOWED,
  "os_clock.job_table_run": "22004 query string argument of EXECUTE is null",
  "os_clock.job_table_run_async": '23502 null value in column "name" of relation "bam" violates not-null constraint',
};

/**
 * Where the owner's DROP of a function is refused too: a policy names it. The broadcast's read rule on realtime.messages
 * asks os.fn_is_ceo() since the ninth file (piece 16; measured on the bench 2026-12-08: the owner's drop → 2BP01, the
 * policy os_broadcast_read depends on it); and piece 19's two guards, on which the triggers of its two files rest. Every
 * other function its owner drops.
 */
const ITS_OWN_DROP: Readonly<Record<string, string>> = {
  "os.fn_fixed": "2BP01 cannot drop function os.fn_fixed() because other objects depend on it",
  "os.fn_is_ceo": "2BP01 cannot drop function os.fn_is_ceo() because other objects depend on it",
  "os.fn_keep": "2BP01 cannot drop function os.fn_keep() because other objects depend on it",
};

function onARoutine(routine: Routine): Write[] {
  const { name, bare, args } = routine;
  const signature = signatureOf(routine);
  const write = (kind: string, statement: string, auditor: string, owner = ALLOWED, acl?: Acl): Write => ({ kind, object: signature, statement, auditor, owner, ownedBy: "os_owner", ...(acl ? { acl } : {}) });
  const denied = `42501 permission denied for function ${bare}`;
  return [
    write("EXECUTE", `select ${name}(${args.map((type) => `null::${type}`).join(", ")})`, denied, ITS_OWN_ANSWER[name]),
    write("ALTER (rename)", `alter function ${signature} rename to aud_renamed`, `42501 must be owner of function ${bare}`),
    write("DROP", `drop function ${signature}`, `42501 must be owner of function ${name}`, ITS_OWN_DROP[name] ?? ALLOWED),
    write("COMMENT", `comment on function ${signature} is 'aud'`, `42501 must be owner of function ${name}`),
    write("GRANT", `grant execute on function ${signature} to public`, denied, `${ALLOWED}${CHANGED}`, aclOfRoutine(routine)),
    write("REVOKE", `revoke execute on function ${signature} from os_owner`, denied, `${ALLOWED}${CHANGED}`, aclOfRoutine(routine)),
  ];
}

function inASchema(schema: Schema): Write[] {
  const { name, owner: ownedBy } = schema;
  const write = (kind: string, statement: string, auditor: string, owner = ALLOWED, acl?: Acl): Write => ({ kind, object: `the schema ${name}`, statement, auditor, owner, ownedBy, ...(acl ? { acl } : {}) });
  const denied = `42501 permission denied for schema ${name}`;
  const notTheOwner = `42501 must be owner of schema ${name}`;
  return [
    write("CREATE TABLE", `create table ${name}.aud_table (n integer)`, denied),
    write("CREATE VIEW", `create view ${name}.aud_view as select 1 as n`, denied),
    write("CREATE FUNCTION", `create function ${name}.aud_function() returns integer language sql as $f$ select 1 $f$`, denied),
    write("CREATE TYPE", `create type ${name}.aud_type as (n integer)`, denied),
    write("DROP SCHEMA", `drop schema ${name} cascade`, notTheOwner),
    write("COMMENT", `comment on schema ${name} is 'aud'`, notTheOwner),
    write("GRANT (of what it holds, to PUBLIC)", `grant usage on schema ${name} to public`, `warned 01007 no privileges were granted for "${name}"${AS_BEFORE}`, `${ALLOWED}${CHANGED}`, aclOfSchema(schema)),
    write("REVOKE", `revoke usage on schema ${name} from ${AUDITOR}`, `warned 01006 no privileges could be revoked for "${name}"${AS_BEFORE}`, `${ALLOWED}${CHANGED}`, aclOfSchema(schema)),
  ];
}

function onTheEnum(): Write[] {
  const { name, bare } = THE_ENUM;
  const acl: Acl = { catalogue: "pg_type", column: "typacl", oid: `'${name}'::pg_catalog.regtype` };
  const write = (kind: string, statement: string, auditor: string, owner = ALLOWED, withAcl?: Acl): Write => ({ kind, object: name, statement, auditor, owner, ownedBy: "os_owner", ...(withAcl ? { acl: withAcl } : {}) });
  const notTheOwner = `42501 must be owner of type ${name}`;
  return [
    write("ALTER (a value added)", `alter type ${name} add value 'aud'`, notTheOwner),
    write("ALTER (rename)", `alter type ${name} rename to aud_renamed`, notTheOwner),
    write("DROP", `drop type ${name} cascade`, notTheOwner),
    write("COMMENT", `comment on type ${name} is 'aud'`, notTheOwner),
    write("GRANT", `grant usage on type ${name} to public`, `42501 permission denied for type ${bare}`, `${ALLOWED}${CHANGED}`, acl),
    write("REVOKE", `revoke usage on type ${name} from os_owner`, `42501 permission denied for type ${bare}`, `${ALLOWED}${CHANGED}`, acl),
  ];
}

/** The writes no object of the lists carries: the owner's default privileges, a role, a schema, a database. */
const OF_THE_CLUSTER: readonly Write[] = [
  {
    kind: "ALTER DEFAULT PRIVILEGES for the owner of os",
    object: "os_owner",
    statement: `alter default privileges for role os_owner grant select on tables to ${AUDITOR}`,
    auditor: "42501 permission denied to change default privileges",
    owner: ALLOWED,
    ownedBy: "os_owner",
  },
  {
    kind: "ALTER DEFAULT PRIVILEGES for the owner of os_chain",
    object: "postgres",
    statement: `alter default privileges for role postgres grant select on tables to ${AUDITOR}`,
    auditor: "42501 permission denied to change default privileges",
    owner: ALLOWED,
    ownedBy: "postgres",
  },
  { kind: "CREATE ROLE", object: "the cluster", statement: "create role aud_role", auditor: "42501 permission denied to create role", owner: ALLOWED, ownedBy: "postgres" },
  { kind: "CREATE SCHEMA", object: "the database", statement: "create schema aud_schema", auditor: "42501 permission denied for database postgres", owner: ALLOWED, ownedBy: "postgres" },
  { kind: "CREATE DATABASE", object: "the cluster", statement: "create database aud_database", auditor: "42501 permission denied to create database", owner: ALLOWED, ownedBy: "postgres", alone: true },
];

/** SET ROLE and SET SESSION AUTHORIZATION to each of the chain's five roles. Its control is its own: the same forms to itself, allowed on the same connection. */
const BECOMING: readonly Write[] = THE_CHAINS_ROLES.flatMap((role): Write[] => [
  { kind: "SET ROLE", object: role, statement: `set role "${role}"`, auditor: `42501 permission denied to set role "${role}"`, ownedBy: "postgres" },
  { kind: "SET SESSION AUTHORIZATION", object: role, statement: `set session authorization "${role}"`, auditor: `42501 permission denied to set session authorization "${role}"`, ownedBy: "postgres" },
]);

/** Every write of SPEC §7.4 item 4, generated from the written-out lists. */
export const EVERY_WRITE: readonly Write[] = [
  ...RELATIONS.flatMap(onARelation),
  ...FUNCTIONS.flatMap(onARoutine),
  ...SCHEMAS.flatMap(inASchema),
  ...onTheEnum(),
  ...OF_THE_CLUSTER,
  ...BECOMING,
];

/** A write as a case names it: `<kind> on <object> → <the auditor's answer>`. */
export const nameOf = (write: Write): string => `${write.kind} on ${write.object} → ${write.auditor}`;

type Notice = { code?: string; message?: string };

/** The object's ACL as the server stores it — `default` for none — read on the session. */
async function aclOf(client: Client, acl: Acl): Promise<string> {
  const { rows } = await client.query<{ acl: string }>(`select coalesce(${acl.column}::text, 'default') as acl from pg_catalog.${acl.catalogue} where oid = ${acl.oid}`);
  return String(rows[0]?.acl);
}

/**
 * One write in a savepoint of its own, inside the transaction the caller opened — `becoming` is said first in the same
 * savepoint (the owner's `set local role`) — answered: `allowed`, `warned <SQLSTATE> <message>` when the server ended it
 * with a warning, or the refusal `<SQLSTATE> <message>`; for a GRANT or REVOKE that ended, with its ACL after it beside.
 * Whatever it did is rolled back with its savepoint.
 */
export async function answerTo(client: Client, write: Write, becoming?: string): Promise<string> {
  const warnings: Notice[] = [];
  const heard = (notice: Notice): void => void (notice.code?.startsWith("01") && warnings.push(notice));
  client.on("notice", heard);
  await client.query("savepoint aud_write");
  try {
    if (becoming !== undefined) await client.query(becoming);
    const before = write.acl === undefined ? undefined : await aclOf(client, write.acl);
    try {
      await client.query(write.statement);
    } catch (refusal) {
      if (refusal instanceof DatabaseError) return `${refusal.code ?? "no SQLSTATE"} ${refusal.message}`;
      throw refusal;
    }
    const [warned] = warnings;
    const answer = warned === undefined ? ALLOWED : `warned ${warned.code} ${warned.message}`;
    if (write.acl === undefined) return answer;
    return `${answer}${(await aclOf(client, write.acl)) === before ? AS_BEFORE : CHANGED}`;
  } finally {
    client.off("notice", heard);
    await client.query("rollback to savepoint aud_write; release savepoint aud_write");
  }
}

/** A statement that may not run in a transaction, said on its own: `allowed`, or the refusal `<SQLSTATE> <message>`. */
export async function answerAlone(client: Client, statement: string): Promise<string> {
  try {
    await client.query(statement);
    return ALLOWED;
  } catch (refusal) {
    if (refusal instanceof DatabaseError) return `${refusal.code ?? "no SQLSTATE"} ${refusal.message}`;
    throw refusal;
  }
}
