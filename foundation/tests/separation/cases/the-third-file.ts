import { expect } from "vitest";
import { chainCommand } from "../../chain/fixtures/command.ts";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { COMMAND_MS, LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { expectChainSaid } from "../../snapshot/fixtures/changes.ts";
import { linesChanged, routineAclsOf, routineAclsOn } from "../fixtures/attempts-cells.ts";
import { OUTSIDE } from "../fixtures/attempts-classes.ts";
import { rolledBack } from "../fixtures/attempts-forms.ts";
import { rootOfTheFirstThree, rootOfTheFirstTwo, theThirdFilesText } from "../fixtures/the-first-files.ts";

// Piece 7b's SPEC §5 T2.5, on the platform's stack: the chain's third file closes to PUBLIC every SECURITY DEFINER
// routine outside the new side that stands open when it runs — and on this bench none does, so it changes no routine's
// ACL outside. Read as the installer, every routine of the schemas outside with its stored ACL, before the file and
// after it. And the comparison is seen to go red: on a definer function made open before the file, the file's own
// text, run in a transaction rolled back, changes that routine's ACL and no other.

/** What the steps hand on: every routine outside and its ACL, as the chain's first two files left them. */
export type TheReadings = { before?: string[] };

function readEarlier(readings: TheReadings): string[] {
  if (readings.before === undefined) throw new Error("the routines outside were read by no earlier step");
  return readings.before;
}

/** A definer function the installer makes in public before the third file: born open to PUBLIC (stage 3, `facts-before.txt` h). */
const BORN_OPEN = "public.sep_born_open()";

/** Who may execute it: PUBLIC, as has_function_privilege asks it by the name `public`. */
const PUBLIC_MAY = `select pg_catalog.has_function_privilege('public', '${BORN_OPEN}'::pg_catalog.regprocedure, 'execute')`;

/** The routines a comparison names — each line `lost: <routine> <acl>` or `gained: <routine> <acl>` — once each, sorted. */
const routinesNamed = (changed: readonly string[]): string[] =>
  [...new Set(changed.map((line) => line.slice(line.indexOf(" ") + 1, line.lastIndexOf(" "))))].sort();

export function theFirstTwoAlone(step: Step, readings: TheReadings): void {
  step("the chain's first two files alone (chain up --root <the first two>) → CHAIN_GREEN applied=2 standing=2; every routine outside the new side read with its ACL — the platform's, none of them in public", COMMAND_MS + LOOK_MS, async () => {
    // A root of schema/ alone has no other pass to count: the verdict ends at the files standing.
    expectChainSaid(await chainCommand(["up", "--root", rootOfTheFirstTwo()], COMMAND_MS), "CHAIN_GREEN applied=2 standing=2", 0);
    const before = await routineAclsOf(OUTSIDE);
    readings.before = before;
    expect(before.length).toBeGreaterThan(0);
    expect(before.filter((line) => line.startsWith("public."))).toEqual([]);
  });
}

export function theComparisonGoesRed(step: Step, readings: TheReadings): void {
  step(`the comparison can go red: ${BORN_OPEN}, a definer function the installer makes before the third file, is born open to PUBLIC — no stored ACL; the third file's text, run by the installer in a transaction rolled back, closes it to PUBLIC, and the comparison names that routine and no other; rolled back: every routine outside as it was read, the function gone`, LOOK_MS, async () => {
    const before = readEarlier(readings);
    const seen = await onTheInstance((installer) =>
      rolledBack(installer, async () => {
        await installer.query(`create function ${BORN_OPEN} returns integer language sql security definer set search_path = pg_catalog as 'select 1'`);
        const planted = await routineAclsOn(installer, OUTSIDE);
        const openBefore = await valueOf(installer, PUBLIC_MAY);
        await installer.query(theThirdFilesText());
        return { planted, openBefore, closed: await routineAclsOn(installer, OUTSIDE), openAfter: await valueOf(installer, PUBLIC_MAY) };
      }),
    );
    expect(linesChanged(before, seen.planted)).toEqual([`gained: ${BORN_OPEN} default`]);
    expect([seen.openBefore, seen.openAfter]).toEqual([true, false]);
    expect(routinesNamed(linesChanged(seen.planted, seen.closed))).toEqual([BORN_OPEN]);
    expect(await routineAclsOf(OUTSIDE)).toEqual(before);
  });
}

export function theThirdFileChangesNothingOutside(step: Step, readings: TheReadings): void {
  step("T2.5 the third file on the platform's stack (chain up --root <the first three>) → CHAIN_GREEN applied=1 standing=3; it changes no routine's ACL outside the new side: every routine read before it stands, with the ACL it had, and none came", COMMAND_MS + LOOK_MS, async () => {
    expectChainSaid(await chainCommand(["up", "--root", rootOfTheFirstThree()], COMMAND_MS), "CHAIN_GREEN applied=1 standing=3", 0);
    expect(linesChanged(readEarlier(readings), await routineAclsOf(OUTSIDE))).toEqual([]);
  });
}
