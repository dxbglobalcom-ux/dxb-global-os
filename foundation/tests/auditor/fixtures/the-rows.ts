// SPEC §7.4 item 3, the rows: the plant that separate sessions can read — as its owner, the
// owner of os through `set role`, the installer for the ledger — and taken out again by the same hands; and the count
// of every relation, as a session reads it. A count of 0 equal to 0 proves nothing: the kept tables get a second reading
// on the planting session. os_clock.queue_stats has no partition as the chain leaves it, so the case
// gives it one of its own for the length of the reading (a partition of a day in 2000), and drops it with its row.
// The holding's shape (piece 17): a row in each of its nine tables that is no vocabulary, each passing its checks and
// keys, written in the order the keys ask — a brand of the module's own, its legal home naming none, a party, the
// brand's client relationship with it and its os.clients row under the same key (the relationship's deferred key onto
// os.clients is asked at commit: both in the one transaction), a contact, its authority in that relationship, a
// mailbox the brand holds and the brand's use of it for that client. The three vocabularies hold the rows of their
// files and take no plant. Taken out in the keys' reverse order, in one transaction: os.clients before its
// relationship — the relationship's key onto it is deferred, the other way round is not — and the seeded holding's
// row of os.companies is never touched. Every take-out is by key, so it takes what stands of a plant that was only
// partly made — the owner's transaction without the installer's, or nothing — and the installer's half runs whatever
// the owner's did. The installer's own count of the planted rows counts each thing planted once: as many as the plant
// has statements, each of which plants one row or one table.
// Who works, the menu and the register (piece 18): a removable row in nine of its ten tables, none a vocabulary, each passing its
// checks and keys, written in the order the keys ask — a department, a door's tool, a walled seat role, the role's grant
// of the tool carrying the role's wall and the tool's reach as their own rows say them, an active agent in that seat
// homed in that department, a job type the seat role owns, the type's first book without needs; a
// maker, and a model of it in testing, which needs no tier. The principal planted above is a human and names no
// agent. Taken out in the keys' reverse order, in the same transaction as the rest.
// A kept row is never committed (§5 M). The job, parts, dependency, event, word, alert, engine, runs, attempt, call,
// desk entries, inputs, desk read, memory proposal, decision, entry and memory read are planted and read
// in the rollback-only transaction in the-kept-rows.ts while their parents here stand. The reference pass
// already populated memory_kinds. Piece 24 keeps book_tools, so the rollback also covers the version
// signed with its need, the contact's principal, deal, source, birth, type parts and dependency.
// The same transaction signs a ruling with its term, plants the run’s question and records the answer.
// It also offers two versions and keeps a check, a choice, an approval and a verdict.
import type { Client } from "pg";
import { DatabaseError } from "pg";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { asTheInstaller, asTheOwner } from "../../snapshot/fixtures/changes.ts";
import { RELATIONS } from "./the-lists.ts";

/** The partition the case makes so that os_clock.queue_stats can take a row: the module's own, by its prefix. */
export const QUEUE_STATS_PARTITION = "os_clock.aud_queue_stats_planted";

/** The key of the principal the case plants: a human with no sign-in, not the CEO — a row os.principals takes as it stands. */
const PLANTED_PRINCIPAL = "a0d0a0d0-0000-4000-8000-000000000001";

/** The keys of the rows the case plants in the holding's shape (piece 17), each the module's own. */
const PLANTED_COMPANY = "a0d0a0d0-0000-4000-8000-000000000011";
const PLANTED_PARTY = "a0d0a0d0-0000-4000-8000-000000000012";
/** The client relationship's key, which its os.clients row and its own client_id carry too. */
const PLANTED_CLIENT = "a0d0a0d0-0000-4000-8000-000000000013";
const PLANTED_CONTACT = "a0d0a0d0-0000-4000-8000-000000000014";
const PLANTED_AUTHORITY = "a0d0a0d0-0000-4000-8000-000000000015";
const PLANTED_CHANNEL = "a0d0a0d0-0000-4000-8000-000000000016";
const PLANTED_USE = "a0d0a0d0-0000-4000-8000-000000000017";

/** The keys of the rows the case plants in who works, the menu and the register (piece 18), each the module's own. */
const PLANTED_DEPARTMENT = "a0d0a0d0-0000-4000-8000-000000000021";
const PLANTED_TOOL = "a0d0a0d0-0000-4000-8000-000000000022";
const PLANTED_SEAT_ROLE = "a0d0a0d0-0000-4000-8000-000000000023";
const PLANTED_AGENT = "a0d0a0d0-0000-4000-8000-000000000024";
const PLANTED_JOB_TYPE = "a0d0a0d0-0000-4000-8000-000000000025";
const PLANTED_BOOK = "a0d0a0d0-0000-4000-8000-000000000026";
const PLANTED_MAKER = "a0d0a0d0-0000-4000-8000-000000000027";
const PLANTED_MODEL = "a0d0a0d0-0000-4000-8000-000000000028";

/** Parents of the kept rows, committed before the rollback-only transaction begins. */
export const JOB_PARENTS = {
  principal: PLANTED_PRINCIPAL,
  company: PLANTED_COMPANY,
  client: PLANTED_CLIENT,
  seatRole: PLANTED_SEAT_ROLE,
  agent: PLANTED_AGENT,
  jobType: PLANTED_JOB_TYPE,
  contact: PLANTED_CONTACT,
  authority: PLANTED_AUTHORITY,
  party: PLANTED_PARTY,
  channel: PLANTED_CHANNEL,
  use: PLANTED_USE,
  model: PLANTED_MODEL,
  tool: PLANTED_TOOL,
} as const;

/** What the owner of os plants, in one transaction: the rows we can later remove, the clock's held together by one queue. */
const AS_THE_OWNER = [
  "insert into os.liveness (id, kind) values ('aud_planted', 'lane')",
  `insert into os.principals (id, kind) values ('${PLANTED_PRINCIPAL}', 'human')`,
  `insert into os_clock.queue (name, policy, retry_limit, retry_delay, retry_backoff, expire_seconds, retention_seconds, deletion_seconds, partition, table_name)
     values ('aud_queue', 'standard', 2, 0, false, 900, 1209600, 604800, false, 'job_common')`,
  // Through the partitioned table: its DEFAULT partition, os_clock.job_common, takes the row.
  "insert into os_clock.job (name, data) values ('aud_queue', '{}')",
  "insert into os_clock.job_dependency (child_name, child_id, parent_name, parent_id) values ('aud_queue', gen_random_uuid(), 'aud_queue', gen_random_uuid())",
  "insert into os_clock.bam (name, version, table_name, command) values ('aud_bam', 1, 'job_common', 'select 1')",
  "insert into os_clock.schedule (name, cron) values ('aud_queue', '0 0 * * *')",
  "insert into os_clock.subscription (event, name) values ('aud_event', 'aud_queue')",
  "insert into os_clock.version (version) values (999999)",
  "insert into os_clock.warning (type, message) values ('aud_warning', 'planted by the auditor''s test')",
  `create table ${QUEUE_STATS_PARTITION} partition of os_clock.queue_stats for values from ('2000-01-01') to ('2000-01-02')`,
  "insert into os_clock.queue_stats (name, captured_on) values ('aud_queue', '2000-01-01 12:00:00+00')",
  `insert into os.companies (id, slug, name, kind) values ('${PLANTED_COMPANY}', 'aud-planted', 'Aud planted', 'brand')`,
  `insert into os.company_legal_homes (company_id, company_kind, starts_on, legal_company_id) values ('${PLANTED_COMPANY}', 'brand', '2000-01-01', null)`,
  `insert into os.parties (id, kind, name) values ('${PLANTED_PARTY}', 'organisation', 'Aud planted')`,
  `insert into os.relationships (id, company_id, party_id, kind, client_id) values ('${PLANTED_CLIENT}', '${PLANTED_COMPANY}', '${PLANTED_PARTY}', 'client', '${PLANTED_CLIENT}')`,
  `insert into os.clients (id, company_id, party_id) values ('${PLANTED_CLIENT}', '${PLANTED_COMPANY}', '${PLANTED_PARTY}')`,
  `insert into os.contacts (id, party_id, name, email) values ('${PLANTED_CONTACT}', '${PLANTED_PARTY}', 'Aud planted', 'aud@planted.invalid')`,
  `insert into os.contact_authorities (id, contact_id, relationship_id, party_id) values ('${PLANTED_AUTHORITY}', '${PLANTED_CONTACT}', '${PLANTED_CLIENT}', '${PLANTED_PARTY}')`,
  `insert into os.channels (id, platform, platform_ref, kind, holder_company_id) values ('${PLANTED_CHANNEL}', 'mail', 'aud@planted.invalid', 'mailbox', '${PLANTED_COMPANY}')`,
  `insert into os.channel_uses (id, channel_id, company_id, serves, client_id, role) values ('${PLANTED_USE}', '${PLANTED_CHANNEL}', '${PLANTED_COMPANY}', 'client', '${PLANTED_CLIENT}', 'manager')`,
  `insert into os.departments (id, slug, name) values ('${PLANTED_DEPARTMENT}', 'aud-planted', 'Aud planted')`,
  `insert into os.tools (id, slug, reach) values ('${PLANTED_TOOL}', 'aud_planted', 'door')`,
  `insert into os.seat_roles (id, slug, name, does, wall) values ('${PLANTED_SEAT_ROLE}', 'aud-planted', 'Aud planted', 'planted by the auditor''s test', 'walled')`,
  `insert into os.seat_role_tools (seat_role_id, seat_role_wall, tool_id, tool_reach) values ('${PLANTED_SEAT_ROLE}', 'walled', '${PLANTED_TOOL}', 'door')`,
  `insert into os.agents (id, slug, name, seat_role_id, home_department_id, status) values ('${PLANTED_AGENT}', 'aud-planted', 'Aud planted', '${PLANTED_SEAT_ROLE}', '${PLANTED_DEPARTMENT}', 'active')`,
  `insert into os.job_types (id, slug, name_en, name_tr, owner_seat_role_id) values ('${PLANTED_JOB_TYPE}', 'aud-planted', 'Aud planted', 'Aud planted', '${PLANTED_SEAT_ROLE}')`,
  `insert into os.books (id, job_type_id, version, path, hash) values ('${PLANTED_BOOK}', '${PLANTED_JOB_TYPE}', 1, 'aud/planted.md', repeat('a', 64))`,
  `insert into os.model_makers (id, slug) values ('${PLANTED_MAKER}', 'aud-planted')`,
  `insert into os.models (id, maker_id, maker_ref, status) values ('${PLANTED_MODEL}', '${PLANTED_MAKER}', 'aud-planted', 'testing')`,
];

const AS_THE_INSTALLER = [
  `insert into os_chain.ledger ("position", file, kind, hash, applied_at, applied_by, runner_version)
     values (1000000, 'aud-planted.sql', 'schema', repeat('a', 64), now(), 'postgres', '1')`,
];

const TAKEN_OUT_BY_THE_OWNER = [
  "delete from os_clock.job where name = 'aud_queue'",
  "delete from os_clock.job_dependency where child_name = 'aud_queue'",
  "delete from os_clock.schedule where name = 'aud_queue'",
  "delete from os_clock.subscription where name = 'aud_queue'",
  "delete from os_clock.queue where name = 'aud_queue'",
  "delete from os_clock.bam where name = 'aud_bam'",
  "delete from os_clock.version where version = 999999",
  "delete from os_clock.warning where type = 'aud_warning'",
  "delete from os.liveness where id = 'aud_planted'",
  `delete from os.principals where id = '${PLANTED_PRINCIPAL}'`,
  `delete from os.channel_uses where id = '${PLANTED_USE}'`,
  `delete from os.channels where id = '${PLANTED_CHANNEL}'`,
  `delete from os.contact_authorities where id = '${PLANTED_AUTHORITY}'`,
  `delete from os.contacts where id = '${PLANTED_CONTACT}'`,
  `delete from os.clients where id = '${PLANTED_CLIENT}'`,
  `delete from os.relationships where id = '${PLANTED_CLIENT}'`,
  `delete from os.company_legal_homes where company_id = '${PLANTED_COMPANY}'`,
  `delete from os.parties where id = '${PLANTED_PARTY}'`,
  `delete from os.companies where id = '${PLANTED_COMPANY}'`,
  `delete from os.books where id = '${PLANTED_BOOK}'`,
  `delete from os.job_types where id = '${PLANTED_JOB_TYPE}'`,
  `delete from os.agents where id = '${PLANTED_AGENT}'`,
  `delete from os.seat_role_tools where seat_role_id = '${PLANTED_SEAT_ROLE}' and tool_id = '${PLANTED_TOOL}'`,
  `delete from os.seat_roles where id = '${PLANTED_SEAT_ROLE}'`,
  `delete from os.tools where id = '${PLANTED_TOOL}'`,
  `delete from os.departments where id = '${PLANTED_DEPARTMENT}'`,
  `delete from os.models where id = '${PLANTED_MODEL}'`,
  `delete from os.model_makers where id = '${PLANTED_MAKER}'`,
  `drop table if exists ${QUEUE_STATS_PARTITION}`,
];

const TAKEN_OUT_BY_THE_INSTALLER = ["delete from os_chain.ledger where file = 'aud-planted.sql'"];

/** How many things the plant makes — each of its statements one row or one table: what `plantedStillStanding` counts once it is made. */
export const PLANTED = AS_THE_OWNER.length + AS_THE_INSTALLER.length;

/** The plant: the owner's transaction, then the installer's. A case calls it inside the `try` whose `finally` takes the rows out. */
export const plantTheRemovableRows = async (): Promise<void> => {
  await asTheOwner(...AS_THE_OWNER);
  await asTheInstaller(...AS_THE_INSTALLER);
};

/** Remove by key even if the plant was partial. The installer takes out its half whatever the owner's did. */
export const takeThePlantedRowsOut = async (): Promise<void> => {
  try {
    await asTheOwner(...TAKEN_OUT_BY_THE_OWNER);
  } finally {
    await asTheInstaller(...TAKEN_OUT_BY_THE_INSTALLER);
  }
};

/** How many rows of `relation` the session reads, in a savepoint of the caller's transaction — `refused <SQLSTATE> <message>` when it is refused. */
export async function countOn(client: Client, relation: string): Promise<string> {
  await client.query("savepoint aud_count");
  try {
    const { rows } = await client.query<{ n: string }>(`select count(*)::text as n from ${relation}`);
    return String(rows[0]?.n);
  } catch (refusal) {
    if (refusal instanceof DatabaseError) return `refused ${refusal.code} ${refusal.message}`;
    throw refusal;
  } finally {
    await client.query("rollback to savepoint aud_count; release savepoint aud_count");
  }
}

/** Every relation of the list's count on the session, `<relation> <count>`, in one read-only transaction rolled back. */
export async function countsOn(client: Client): Promise<string[]> {
  await client.query("begin transaction isolation level repeatable read, read only");
  try {
    const counts: string[] = [];
    for (const relation of RELATIONS) counts.push(`${relation.name} ${await countOn(client, relation.name)}`);
    return counts;
  } finally {
    await client.query("rollback");
  }
}

/**
 * The installer's own count of the planted rows, by the marks the plant gave them — each thing the plant makes counted
 * once, the partition of os_clock.queue_stats and its row among them: PLANTED once the plant is made, 0 once the
 * take-out has emptied it.
 */
export const plantedStillStanding = (): Promise<unknown> =>
  onTheInstance(async (installer) => {
    const { rows } = await installer.query<{ n: number }>(
      `select ((select count(*) from os.liveness where id = 'aud_planted') + (select count(*) from os.principals where id = '${PLANTED_PRINCIPAL}')
             + (select count(*) from os_clock.queue where name = 'aud_queue')
             + (select count(*) from os_clock.job where name = 'aud_queue') + (select count(*) from os_clock.job_dependency where child_name = 'aud_queue')
             + (select count(*) from os_clock.bam where name = 'aud_bam')
             + (select count(*) from os_clock.schedule where name = 'aud_queue') + (select count(*) from os_clock.subscription where event = 'aud_event' and name = 'aud_queue')
             + (select count(*) from os_clock.version where version = 999999)
             + (select count(*) from os_clock.warning where type = 'aud_warning') + (select count(*) from os_chain.ledger where file = 'aud-planted.sql')
             + (select count(*) from os_clock.queue_stats where name = 'aud_queue')
             + (select count(*) from os.companies where id = '${PLANTED_COMPANY}') + (select count(*) from os.company_legal_homes where company_id = '${PLANTED_COMPANY}')
             + (select count(*) from os.parties where id = '${PLANTED_PARTY}') + (select count(*) from os.relationships where id = '${PLANTED_CLIENT}')
             + (select count(*) from os.clients where id = '${PLANTED_CLIENT}') + (select count(*) from os.contacts where id = '${PLANTED_CONTACT}')
             + (select count(*) from os.contact_authorities where id = '${PLANTED_AUTHORITY}') + (select count(*) from os.channels where id = '${PLANTED_CHANNEL}')
             + (select count(*) from os.channel_uses where id = '${PLANTED_USE}')
             + (select count(*) from os.departments where id = '${PLANTED_DEPARTMENT}') + (select count(*) from os.tools where id = '${PLANTED_TOOL}')
             + (select count(*) from os.seat_roles where id = '${PLANTED_SEAT_ROLE}')
             + (select count(*) from os.seat_role_tools where seat_role_id = '${PLANTED_SEAT_ROLE}' and tool_id = '${PLANTED_TOOL}')
             + (select count(*) from os.agents where id = '${PLANTED_AGENT}') + (select count(*) from os.job_types where id = '${PLANTED_JOB_TYPE}')
             + (select count(*) from os.books where id = '${PLANTED_BOOK}')
             + (select count(*) from os.model_makers where id = '${PLANTED_MAKER}') + (select count(*) from os.models where id = '${PLANTED_MODEL}')
             + (select count(*) from pg_catalog.pg_class where oid = pg_catalog.to_regclass($1)))::int as n`,
      [QUEUE_STATS_PARTITION],
    );
    return rows[0]?.n;
  });
