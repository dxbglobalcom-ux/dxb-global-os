import type { PgBoss } from "pg-boss";
import { expect } from "vitest";
import { loginConnectionString } from "@dxb-foundation/bench";
import { openClock } from "@dxb-foundation/clock";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { COMMAND_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { leavingTheClockAsItStands } from "../fixtures/the-catalogue.ts";
import { asTheOwner, heard, theEnginesClock, whileItRuns } from "../fixtures/the-clocks.ts";

// Piece 10's SPEC §5 T1.6: the engine's login never installs and never migrates. A schema whose recorded version is
// not the library's — older or newer — is refused at the start, and the attempt writes nothing; with migration on,
// the newer one would start without a word (§2.7), which is why no caller is given the choice (§4.3).

/** The library's refusal of a schema that is not at its version, word for word (SPEC §2.7). */
const REQUIRES_MIGRATIONS = "pg-boss database requires migrations";
const STARTED = "started";

const theOwnerSaysTheVersionIs = (version: number): Promise<void> =>
  asTheOwner(async (owner) => void (await owner.query("update os_clock.version set version = $1", [version])));

const theVersionRows = (): Promise<string[]> => asTheOwner((owner) => columnOf(owner, "select v.version::text from os_clock.version v order by 1"));

/** How a start of the clock ends: "started" — and it is stopped again — or the message it was refused with. */
const howItStarts = ({ clock }: { clock: PgBoss }): Promise<string> =>
  whileItRuns(clock, async () => STARTED).catch((refusal: unknown) => (refusal instanceof Error ? refusal.message : String(refusal)));

/**
 * `openClock` handed a second argument that asks for migration. Its type takes one; a caller that is not typed, or
 * casts, can still hand it two — and a runtime that listened would start at a newer version without a word.
 */
const theClockAskedToMigrate = () =>
  heard((openClock as (connectionString: string, asked: object) => PgBoss)(loginConnectionString("os_engine"), { migrate: true }));

export function anotherVersionIsRefused(aCase: Step): void {
  aCase("T1.6 a schema that is not the library's version is refused at the start: the owner sets version to 35 — openClock(…).start() rejects with `pg-boss database requires migrations`; to 37 — the same, also for a caller that hands openClock a second argument asking for migration; each attempt leaves the row as the owner set it; the row put back to 36 — it starts; and what stands in os_clock is what stood before", COMMAND_MS, async () => {
    await leavingTheClockAsItStands(async () => {
      // The row the attempts are measured against, and what is put back: the one row, at the library's version.
      expect(await theVersionRows()).toEqual(["36"]);
      try {
        await theOwnerSaysTheVersionIs(35);
        expect(await howItStarts(theEnginesClock())).toBe(REQUIRES_MIGRATIONS);
        expect(await theVersionRows()).toEqual(["35"]);
        await theOwnerSaysTheVersionIs(37);
        expect(await howItStarts(theEnginesClock())).toBe(REQUIRES_MIGRATIONS);
        expect(await howItStarts(theClockAskedToMigrate())).toBe(REQUIRES_MIGRATIONS);
        expect(await theVersionRows()).toEqual(["37"]);
      } finally {
        await theOwnerSaysTheVersionIs(36);
      }
      expect(await theVersionRows()).toEqual(["36"]);
      expect(await howItStarts(theEnginesClock())).toBe(STARTED);
    });
  });
}
