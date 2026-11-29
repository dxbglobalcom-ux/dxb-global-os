import { expect } from "vitest";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { FORMS, answersTo } from "../../separation/fixtures/attempts-forms.ts";
import { leavingTheClockAsItStands } from "../fixtures/the-catalogue.ts";
import { asTheEngine, takeOut, theEnginesClock, whileItRuns } from "../fixtures/the-clocks.ts";

// Piece 10's SPEC §5 T1.5: what the engine's login cannot do, holding only the seventeen. Each statement is
// os_engine's own on a plain session over TCP, in a savepoint of one transaction that is rolled back: one that was
// not refused answers "allowed" and leaves nothing. Each answer is the server's SQLSTATE and its words, as the
// measuring hand read them (§2.6) — the words say where the refusal stood: at the schema, at ownership, at the object.

const AT_THE_CLOCKS_SCHEMA = "42501 permission denied for schema os_clock";
const AT_THE_OLD_CLOCKS_SCHEMA = "42501 permission denied for schema pgboss";
const notTheOwnerOf = (table: string): string => `42501 must be owner of table ${table}`;
const atTheTable = (table: string): string => `42501 permission denied for table ${table}`;
const atTheFunction = (name: string): string => `42501 permission denied for function ${name}`;

/** SPEC §5 T1.5, in its order: each statement with the server's refusal of it. */
const REFUSED: readonly (readonly [statement: string, refusal: string])[] = [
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

/**
 * How the library's call ended: "allowed", or the server's `<SQLSTATE> <message>` — known by the SQLSTATE it carries,
 * since the error is thrown by the library's own driver. Any other failure is the case's own.
 */
const answerOfTheLibrary = (call: Promise<unknown>): Promise<string> =>
  call.then(
    () => "allowed",
    (refusal: unknown) => {
      const { code, message } = refusal as { code?: unknown; message?: unknown };
      if (typeof code === "string") return `${code} ${String(message)}`;
      throw refusal;
    },
  );

export function whatTheLoginIsRefused(aCase: Step): void {
  aCase("T1.5 what the login is refused, as os_engine on a plain connection, each 42501: create a table, a function, a partition of job in os_clock; alter, drop, index, comment a table of it; TRUNCATE job_common; DELETE on queue, version, schedule; INSERT and UPDATE on schedule; SELECT on warning, bam, subscription, queue_stats; EXECUTE delete_queue, job_table_run; SET ROLE os_owner; SELECT on pgboss.job — it holds no USAGE of pgboss; CREATE SCHEMA", LOOK_MS, async () => {
    await asTheEngine(async (engine) => {
      const answers = await answersTo(engine, REFUSED.map(([statement]) => statement));
      expect(REFUSED.map(([statement], nth) => `${statement} → ${answers[nth]}`)).toEqual(REFUSED.map(([statement, refusal]) => `${statement} → ${refusal}`));
      expect(await valueOf(engine, USAGE_OF_THE_TWO)).toBe("os_clock usage=true create=false · pgboss usage=false create=false");
    });
  });

  aCase("T1.5 and through the library: os_engine's started clock is refused createQueue with partition: true — 42501 at the schema — and nothing is made in os_clock", LOOK_MS, async () => {
    const { clock } = theEnginesClock();
    await leavingTheClockAsItStands(async () => {
      try {
        const answer = await whileItRuns(clock, () => answerOfTheLibrary(clock.createQueue(A_PARTITIONED_QUEUE, { partition: true })));
        expect(answer).toBe(AT_THE_CLOCKS_SCHEMA);
      } finally {
        // A queue that was allowed is taken out with its table: the cases after this one meet the schema as it stood.
        await takeOut("os_clock", A_PARTITIONED_QUEUE);
      }
    });
  });
}
