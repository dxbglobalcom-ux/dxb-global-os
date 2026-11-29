import type { Client } from "pg";
import { expect } from "vitest";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ALLOWED, FORMS, answerOnItsOwn, answersTo, rolledBack } from "../../separation/fixtures/attempts-forms.ts";
import { leavingTheClockAsItStands } from "../fixtures/the-catalogue.ts";
import { answerOfTheLibrary, asTheEngine, takeOut, theEnginesClock, theOwnerMakesAQueue, whileItRuns } from "../fixtures/the-clocks.ts";

// Piece 10's SPEC §5 T1.5: what the engine's login cannot do, holding only the eighteen. Each statement is
// os_engine's own on a plain session over TCP, in a savepoint of one transaction that is rolled back: one that was
// not refused answers "allowed" and leaves nothing. Each answer is the server's SQLSTATE and its words, as the
// measuring hand read them (§2.6) — the words say where the refusal stood: at the schema, at ownership, at the object.

const AT_THE_CLOCKS_SCHEMA = "42501 permission denied for schema os_clock";
const AT_THE_OLD_CLOCKS_SCHEMA = "42501 permission denied for schema pgboss";
const notTheOwnerOf = (table: string): string => `42501 must be owner of table ${table}`;
const atTheTable = (table: string): string => `42501 permission denied for table ${table}`;
const atTheFunction = (name: string): string => `42501 permission denied for function ${name}`;

/** Statements, each with the server's refusal of it. */
type Refusals = readonly (readonly [statement: string, refusal: string])[];

/** SPEC §5 T1.5, in its order: each statement with the server's refusal of it. */
const REFUSED: Refusals = [
  // It makes nothing in os_clock.
  ["create table os_clock.p10_made (n integer)", AT_THE_CLOCKS_SCHEMA],
  ["create function os_clock.p10_made() returns integer language sql as $f$ select 1 $f$", AT_THE_CLOCKS_SCHEMA],
  ["create table os_clock.p10_part partition of os_clock.job for values in ('p10.part')", AT_THE_CLOCKS_SCHEMA],
  // It changes nothing that stands there.
  ["alter table os_clock.queue add column p10_made integer", notTheOwnerOf("queue")],
  ["drop table os_clock.warning", notTheOwnerOf("warning")],
  ["create index p10_made on os_clock.job_common (id)", notTheOwnerOf("job_common")],
  ["comment on table os_clock.queue is 'p10'", notTheOwnerOf("queue")],
  [FORMS.truncate("os_clock.job_common"), atTheTable("job_common")],
  // It removes no queue, no version and no schedule, and places no schedule.
  [FORMS.delete("os_clock.queue"), atTheTable("queue")],
  [FORMS.delete("os_clock.version"), atTheTable("version")],
  // Of version it writes the two marks of its loops and nothing else (SPEC §9.2.2): not the version, not bam_on.
  ["update os_clock.version set version = 35", atTheTable("version")],
  ["update os_clock.version set bam_on = now()", atTheTable("version")],
  [FORMS.delete("os_clock.schedule"), atTheTable("schedule")],
  [FORMS.insert("os_clock.schedule"), atTheTable("schedule")],
  [FORMS.update("os_clock.schedule", "cron"), atTheTable("schedule")],
  // It reads nothing the library runs without.
  [FORMS.select("os_clock.warning"), atTheTable("warning")],
  [FORMS.select("os_clock.bam"), atTheTable("bam")],
  [FORMS.select("os_clock.subscription"), atTheTable("subscription")],
  [FORMS.select("os_clock.queue_stats"), atTheTable("queue_stats")],
  ["select os_clock.delete_queue('p10.none')", atTheFunction("delete_queue")],
  ["select os_clock.job_table_run('select 1')", atTheFunction("job_table_run")],
  // It becomes nobody else, reaches nothing of the old clock, and makes no schema.
  ["set role os_owner", '42501 permission denied to set role "os_owner"'],
  [FORMS.select("pgboss.job"), AT_THE_OLD_CLOCKS_SCHEMA],
  ["create schema p10_made", "42501 permission denied for database postgres"],
];

/** What the login itself is told it holds on the two clocks' schemas — USAGE of its own, to show the question can say yes. */
const USAGE_OF_THE_TWO = `
select 'os_clock usage=' || pg_catalog.has_schema_privilege('os_clock', 'usage')::text || ' create=' || pg_catalog.has_schema_privilege('os_clock', 'create')::text
       || ' · pgboss usage=' || pg_catalog.has_schema_privilege('pgboss', 'usage')::text || ' create=' || pg_catalog.has_schema_privilege('pgboss', 'create')::text`;

const A_PARTITIONED_QUEUE = "p10.partitioned";

/** The standard queue whose row the writes below try to change: placed by the owner for the case, taken out after. */
const A_STANDING_QUEUE = "p10.standing";

/** The server's refusal of a row of queue by one of the two CHECKs of ours (SPEC §9.3), word for word. */
const byTheCheck = (constraint: string): string => `23514 new row for relation "queue" violates check constraint "${constraint}"`;
const IN_JOB_COMMON = byTheCheck("queue_in_job_common");
const NAME_PLAIN = byTheCheck("queue_name_plain");

/** A row of queue as the login could write it directly: every column the library's own row needs, the last two the case's. */
const aQueueRow = (name: string, partition: boolean, tableName: string): string =>
  `insert into os_clock.queue (name, policy, retry_limit, retry_delay, retry_backoff, expire_seconds, retention_seconds, deletion_seconds, partition, table_name) values (${name}, 'standard', 2, 0, false, 900, 1209600, 604800, ${partition}, '${tableName}')`;

/**
 * SPEC §9.2.3, in its order: each write of a queue row that would put a value of the login's into the library's SQL
 * text — another table, a partitioned queue, a name outside the library's rule — with the server's refusal of it.
 */
const REFUSED_BY_THE_CHECKS: Refusals = [
  [aQueueRow("'p10.x'", true, "p10_not_the_job_table"), IN_JOB_COMMON],
  [`select os_clock.create_queue('p10.y', '{"policy":"standard","partition":"yes"}'::jsonb)`, IN_JOB_COMMON],
  [`update os_clock.queue set table_name = 'x' where name = '${A_STANDING_QUEUE}'`, IN_JOB_COMMON],
  [`update os_clock.queue set partition = true where name = '${A_STANDING_QUEUE}'`, IN_JOB_COMMON],
  // Otherwise a valid row: the name alone is what is refused.
  [aQueueRow("'p10.q''marker'", false, "job_common"), NAME_PLAIN],
];

/** Each statement answered on the session in one transaction rolled back, and the answer the list says — each line naming its statement. */
async function expectEachRefused(session: Client, refusals: Refusals): Promise<void> {
  const answers = await answersTo(session, refusals.map(([statement]) => statement));
  expect(refusals.map(([statement], nth) => `${statement} → ${answers[nth]}`)).toEqual(refusals.map(([statement, refusal]) => `${statement} → ${refusal}`));
}

/** The warning the server answers a GRANT with when the granting role holds no grant option, word for word. */
const NOTHING_GRANTED_ON_QUEUE = 'WARNING 01007 no privileges were granted for "queue"';

export function whatTheLoginIsRefused(aCase: Step): void {
  aCase("T1.5 what the login is refused, as os_engine on a plain connection, each 42501: create a table, a function, a partition of job in os_clock; alter, drop, index, comment a table of it; TRUNCATE job_common; DELETE on queue, version, schedule; UPDATE of version's version and of its bam_on; INSERT and UPDATE on schedule; SELECT on warning, bam, subscription, queue_stats; EXECUTE delete_queue, job_table_run; SET ROLE os_owner; SELECT on pgboss.job — it holds no USAGE of pgboss; CREATE SCHEMA", LOOK_MS, async () => {
    await asTheEngine(async (engine) => {
      await expectEachRefused(engine, REFUSED);
      expect(await valueOf(engine, USAGE_OF_THE_TWO)).toBe("os_clock usage=true create=false · pgboss usage=false create=false");
    });
  });

  aCase("T1.5 a queue's row cannot carry a value into the library's SQL, each 23514 by the CHECK it breaks: with a standard queue's row standing, as os_engine — a direct INSERT with partition true and another table_name, create_queue('p10.y', policy standard, partition \"yes\"), UPDATE … SET table_name = 'x', UPDATE … SET partition = true — queue_in_job_common; an otherwise valid INSERT of a queue named p10.q'marker — queue_name_plain; the standing row is taken out after", LOOK_MS, async () => {
    await leavingTheClockAsItStands(async () => {
      try {
        await theOwnerMakesAQueue(A_STANDING_QUEUE);
        await asTheEngine(async (engine) => {
          // The two updates name a row that stands: one that met no row would be allowed by any CHECK.
          expect(await valueOf(engine, "select count(*)::int from os_clock.queue q where q.name = $1", [A_STANDING_QUEUE])).toBe(1);
          await expectEachRefused(engine, REFUSED_BY_THE_CHECKS);
        });
      } finally {
        await takeOut("os_clock", A_STANDING_QUEUE);
      }
    });
  });

  aCase("T1.5 it gives nothing away: os_engine's own `grant select on os_clock.queue to anon` returns with the server's warning 01007 \"no privileges were granted\" — and has_table_privilege('anon', 'os_clock.queue', 'select') is false after it", LOOK_MS, async () => {
    await asTheEngine(async (engine) => {
      const warned: string[] = [];
      engine.on("notice", (notice) => warned.push(`${notice.severity ?? ""} ${notice.code ?? ""} ${notice.message}`));
      // Asked inside the transaction the grant was said in, before it is rolled back: a grant given would be seen.
      const [answer, anonMaySelect] = await rolledBack(engine, async () => [
        await answerOnItsOwn(engine, "grant select on os_clock.queue to anon"),
        await valueOf(engine, "select pg_catalog.has_table_privilege('anon', 'os_clock.queue', 'select')"),
      ]);
      expect({ answer, warned, anonMaySelect }).toEqual({ answer: ALLOWED, warned: [NOTHING_GRANTED_ON_QUEUE], anonMaySelect: false });
    });
  });

  aCase("T1.5 and through the library: os_engine's started clock is refused createQueue with partition: true — 23514 by the CHECK queue_in_job_common — and nothing is made in os_clock", LOOK_MS, async () => {
    const { clock } = theEnginesClock();
    await leavingTheClockAsItStands(async () => {
      try {
        const answer = await whileItRuns(clock, () => answerOfTheLibrary(clock.createQueue(A_PARTITIONED_QUEUE, { partition: true })));
        expect(answer).toBe(IN_JOB_COMMON);
      } finally {
        // A queue that was allowed is taken out with its table: the cases after this one meet the schema as it stood.
        await takeOut("os_clock", A_PARTITIONED_QUEUE);
      }
    });
  });
}
