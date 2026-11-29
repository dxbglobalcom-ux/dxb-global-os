import { PgBoss } from "pg-boss";
import { expect } from "vitest";
import { connectionString } from "@dxb-foundation/bench";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { inOrder } from "../fixtures/the-catalogue.ts";
import { EVERY_MINUTE, THE_RELAY, aMark, aWorkerOn, eventually, heard, jobsIn, marksScheduledIn, takeOut, theEnginesClock, theOwnerPlaces, whileItRuns, type Heard, type Job } from "../fixtures/the-clocks.ts";

// Piece 10's SPEC §5 T1.8: every fresh bench already holds the old system's clock in schema pgboss (§2.8). The two
// run on one database with the same queue name, and each takes only its own work. The old clock's cron loop is off,
// so the schedule row placed in pgboss is fired by nobody of its own: it stands there for the new clock to pass by.

/** The one queue name, in both schemas. */
const QUEUE = "p10.same";

/**
 * How long the new schedule's job may take. A clock started within 30 s of the schema's last cron pass waits for
 * its loop's next look (30 s); the library's relay then polls every 5 s and the worker every second.
 */
const WITHIN_MS = 90_000;

/**
 * The old clock as the bench holds it: schema pgboss on the installer's connection, its cron loop off — and its
 * supervision too, which would write to rows of pgboss this case did not put there.
 */
const theOldClock = (): Heard => heard(new PgBoss({ connectionString: connectionString(), schema: "pgboss", migrate: false, schedule: false, supervise: false }));

/** What stands in the old clock's schema: every queue, schedule and version row whole, its jobs counted, its relations. */
const WHAT_THE_OLD_CLOCK_HOLDS = `
select held.said from (
  select 'queue ' || q::text as said from pgboss.queue q
  union all
  select 'schedule ' || s::text from pgboss.schedule s
  union all
  select 'version ' || v::text from pgboss.version v
  union all
  select 'jobs ' || j.name || ' ' || j.state::text || ' ' || count(*)::text from pgboss.job j group by j.name, j.state
  union all
  select 'relation ' || c.relname::text || ' ' || c.relkind::text from pg_catalog.pg_class c where c.relnamespace = 'pgboss'::pg_catalog.regnamespace
) held`;

const theOldClockHolds = (): Promise<string[]> => onTheInstance((installer) => inOrder(installer, WHAT_THE_OLD_CLOCK_HOLDS));

const ENDED = new Set(["completed", "failed", "cancelled"]);

/** Each once, in order. */
const once = (marks: readonly (string | null)[]): (string | null)[] => [...new Set(marks)].sort();

export function twoClocksOneDatabase(aCase: Step): void {
  aCase("T1.8 two clocks, one database: the old clock (pgboss, the installer's connection, its cron loop off) and the new (os_engine, openClock) run with the same queue name; a job is sent into each with its own mark, a schedule row stands with the new mark in os_clock and one with the old mark in pgboss; each worker receives its own sent job; the new worker receives the new schedule's job and never a job with an old mark, the old worker never one with a new mark, and neither clock's table holds a job of the other's; what the case put into pgboss it takes out again", WITHIN_MS + LOOK_MS, async () => {
    const marks = { newScheduled: aMark("new-scheduled"), newSent: aMark("new-sent"), oldScheduled: aMark("old-scheduled"), oldSent: aMark("old-sent") };
    const ofThisCase = new Set<string | null>(Object.values(marks));
    const marksCarried = (jobs: readonly Job[]) => once(jobs.map((job) => job.mark).filter((mark) => ofThisCase.has(mark)));
    const [theNew, theOld] = [theEnginesClock().clock, theOldClock().clock];
    const heldBefore = await theOldClockHolds();
    try {
      await theOwnerPlaces(QUEUE, marks.newScheduled);
      await whileItRuns(theOld, () =>
        whileItRuns(theNew, async () => {
          await theOld.createQueue(QUEUE);
          await theOld.schedule(QUEUE, EVERY_MINUTE, { mark: marks.oldScheduled });
          const received = { new: await aWorkerOn(theNew, QUEUE), old: await aWorkerOn(theOld, QUEUE) };
          await theNew.send(QUEUE, { mark: marks.newSent });
          await theOld.send(QUEUE, { mark: marks.oldSent });
          // Both schedule rows stand while the new clock looks: "never an old mark" of no old row would say nothing.
          expect({ new: await marksScheduledIn("os_clock", QUEUE), old: await marksScheduledIn("pgboss", QUEUE) }).toEqual({ new: [marks.newScheduled], old: [marks.oldScheduled] });
          // Every job of the queue ended, and every job of the new clock's relay: whatever its cron pass fired has by then been sent on.
          const allCame = (jobs: { new: Job[]; old: Job[] }): boolean =>
            [marks.newScheduled, marks.newSent].every((mark) => received.new.includes(mark)) &&
            received.old.includes(marks.oldSent) &&
            [...jobs.new.filter((job) => job.queue === QUEUE || job.queue === THE_RELAY), ...jobs.old.filter((job) => job.queue === QUEUE)].every((job) => ENDED.has(job.state));
          const jobs = await eventually(async () => ({ new: await jobsIn("os_clock"), old: await jobsIn("pgboss") }), allCame, WITHIN_MS);
          expect({ new: once(received.new), old: once(received.old) }).toEqual({ new: [marks.newScheduled, marks.newSent], old: [marks.oldSent] });
          expect({ new: marksCarried(jobs.new), old: marksCarried(jobs.old) }).toEqual({ new: [marks.newScheduled, marks.newSent], old: [marks.oldSent] });
        }),
      );
    } finally {
      await takeOut("pgboss", QUEUE);
      await takeOut("os_clock", QUEUE);
    }
    expect(await theOldClockHolds()).toEqual(heldBefore);
  });
}
