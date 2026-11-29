import { expect } from "vitest";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { leavingTheClockAsItStands } from "../fixtures/the-catalogue.ts";
import { aMark, aWorkerOn, eventually, jobsIn, statesOf, takeOut, theEnginesClock, theOwnerPlaces, whileItRuns, type Job } from "../fixtures/the-clocks.ts";

// Piece 10's SPEC §5 T1.4: the seventeen rights are enough. The routine is placed as the chain will place one — by
// the installer acting as os_owner — and run by os_engine's own login through `openClock`, with nothing of the
// library shortened: its cron loop looks when it will, and the wait is real. The queue and what came into it are
// taken out again, so that the cases after this one meet no schedule of this one's.

const QUEUE = "p10.routine";

/** SPEC §5 T1.4: "within two minutes". */
const WITHIN_MS = 120_000;

/** Every session that is os_engine's or calls itself os_clock, as `<login> <application_name>`, each said once. */
const THE_CLOCKS_SESSIONS = `
select distinct a.usename::text || ' ' || a.application_name from pg_catalog.pg_stat_activity a
 where a.usename = 'os_engine' or a.application_name = 'os_clock' order by 1`;

export function aRoutineFiresAndFinishes(aCase: Step): void {
  aCase("T1.4 a scheduled routine fires and finishes under the login's rights: the owner places a queue and a `* * * * *` schedule row carrying a mark; os_engine opens the clock by openClock and starts it; within two minutes its worker receives a job with the mark and that job is completed; a job the login sent is completed, one made to fail is failed, a supervision pass runs; every session of it is os_engine's under the name os_clock; the library raised no error event; and what stands in os_clock is what stood before", WITHIN_MS + LOOK_MS, async () => {
    const marks = { scheduled: aMark("scheduled"), sent: aMark("sent"), failing: aMark("failing") };
    const states = (jobs: readonly Job[]) => ({
      scheduled: statesOf(jobs, QUEUE, marks.scheduled),
      sent: statesOf(jobs, QUEUE, marks.sent),
      failing: statesOf(jobs, QUEUE, marks.failing),
    });
    const { clock, errors } = theEnginesClock();
    await leavingTheClockAsItStands(async () => {
      try {
        await theOwnerPlaces(QUEUE, marks.scheduled);
        await whileItRuns(clock, async () => {
          const received = await aWorkerOn(clock, QUEUE, marks.failing);
          await clock.send(QUEUE, { mark: marks.sent });
          await clock.send(QUEUE, { mark: marks.failing }, { retryLimit: 0 });
          await clock.supervise();
          expect(await onTheInstance((installer) => columnOf(installer, THE_CLOCKS_SESSIONS))).toEqual(["os_engine os_clock"]);
          const allThreeEnded = (jobs: readonly Job[]): boolean => {
            const { scheduled, sent, failing } = states(jobs);
            return scheduled.includes("completed") && sent.join() === "completed" && failing.join() === "failed";
          };
          const jobs = await eventually(() => jobsIn("os_clock"), allThreeEnded, WITHIN_MS);
          expect(received).toContain(marks.scheduled);
          // The schedule is due again in every minute: a second job of it may stand beside the one that ended.
          expect(states(jobs).scheduled).toContain("completed");
          expect(states(jobs)).toMatchObject({ sent: ["completed"], failing: ["failed"] });
        });
      } finally {
        await takeOut("os_clock", QUEUE);
      }
    });
    expect(errors).toEqual([]);
  });
}
