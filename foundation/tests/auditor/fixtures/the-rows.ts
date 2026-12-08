// SPEC §7.4 item 3, the rows: a row planted in every table of the three schemas that takes one — as its owner, the
// owner of os through `set role`, the installer for the ledger — and taken out again by the same hands; and the count
// of every relation, as a session reads it. A count of 0 equal to 0 proves nothing: after the plant every table holds
// a row. os_clock.queue_stats takes none as the chain leaves it — a partitioned table with no partition — so the case
// gives it one of its own for the length of the reading (a partition of a day in 2000), and drops it with its row.
import type { Client } from "pg";
import { DatabaseError } from "pg";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { asTheInstaller, asTheOwner } from "../../snapshot/fixtures/changes.ts";
import { RELATIONS } from "./the-lists.ts";

/** The partition the case makes so that os_clock.queue_stats can take a row: the module's own, by its prefix. */
export const QUEUE_STATS_PARTITION = "os_clock.aud_queue_stats_planted";

/** The key of the principal the case plants: a human with no sign-in, not the CEO — a row os.principals takes as it stands. */
const PLANTED_PRINCIPAL = "a0d0a0d0-0000-4000-8000-000000000001";

/** What the owner of os plants, in one transaction: a row in each of its tables, the clock's held together by one queue. */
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
  `drop table if exists ${QUEUE_STATS_PARTITION}`,
];

const TAKEN_OUT_BY_THE_INSTALLER = ["delete from os_chain.ledger where file = 'aud-planted.sql'"];

export const plantARowInEveryTable = async (): Promise<void> => {
  await asTheOwner(...AS_THE_OWNER);
  await asTheInstaller(...AS_THE_INSTALLER);
};

export const takeThePlantedRowsOut = async (): Promise<void> => {
  await asTheOwner(...TAKEN_OUT_BY_THE_OWNER);
  await asTheInstaller(...TAKEN_OUT_BY_THE_INSTALLER);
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

/** The installer's own count of the planted rows, by the marks the plant gave them — what the take-out is seen to have emptied. */
export const plantedStillStanding = (): Promise<unknown> =>
  onTheInstance(async (installer) => {
    const { rows } = await installer.query<{ n: number }>(
      `select ((select count(*) from os.liveness where id = 'aud_planted') + (select count(*) from os.principals where id = '${PLANTED_PRINCIPAL}')
             + (select count(*) from os_clock.queue where name = 'aud_queue')
             + (select count(*) from os_clock.job where name = 'aud_queue') + (select count(*) from os_clock.job_dependency where child_name = 'aud_queue')
             + (select count(*) from os_clock.bam where name = 'aud_bam') + (select count(*) from os_clock.version where version = 999999)
             + (select count(*) from os_clock.warning where type = 'aud_warning') + (select count(*) from os_chain.ledger where file = 'aud-planted.sql')
             + (select count(*) from pg_catalog.pg_class where oid = pg_catalog.to_regclass($1)))::int as n`,
      [QUEUE_STATS_PARTITION],
    );
    return rows[0]?.n;
  });
