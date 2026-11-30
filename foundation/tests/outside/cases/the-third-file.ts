import { expect } from "vitest";
import { chainCommand } from "../../chain/fixtures/command.ts";
import type { Step } from "../../roles/fixtures/the-run.ts";
import { asTheInstaller, expectChainSaid } from "../../snapshot/fixtures/changes.ts";
import {
  type RoutineSaid, differing, openDefinersOutsideOn, readAfter, refusalToTheOwner, rootBeforeTheThirdFile, routineAclsOutside,
  routinesReadOn, saidOf, theInstallersDefaultOnRoutines, theOwnersDefaultsAround, thirdFileText,
} from "../fixtures/the-routines.ts";
import { COMMAND_MS, inventoryPrinted, keptAside, printedBy } from "../fixtures/the-outside.ts";
import type { TheRun } from "./the-build.ts";

// Piece 7b's SPEC §5 T1.5, T1.7 and T1.8, around B.2 (cases/the-build.ts): the real chain's third file is the first
// that changes anything outside os. Before it — the chain as it stood changes nothing, a routine the installer makes is
// born open to PUBLIC, and the file said by the wrong role fails by name and changes nothing. After it — every line B.2
// accepts from it in expected/real.outside.txt has its case here, read from pg_default_acl by the test itself (piece 6c
// §7); a routine the installer makes is born closed; and the file said again changes nothing. On both sides PUBLIC may
// execute no SECURITY DEFINER routine outside the new side.

/** What the file raises when a routine is still open after its loop, before the names (SPEC §4). */
const STILL_OPEN = "PUBLIC may still execute a SECURITY DEFINER routine outside the new side: ";

/** The two lines the third file adds to the real chain's outside text: the installer's default privileges on routines, database-wide — its row and its one item. */
export const THE_THIRD_FILES_LINES = [
  "added acl pg_default_acl default acl for role postgres on functions has postgres=X/postgres",
  "added row pg_default_acl default acl for role postgres on functions",
] as const;

/** A definer function that answers a number, whatever its name. */
const DEFINER = "language sql security definer set search_path = pg_catalog";

/** A definer function the installer makes outside the new side and opens to PUBLIC by a grant: what the readings below must name. */
const AN_OPEN_DEFINER = "public.out_probe_open()";
const PLANTED_OPEN = [
  `create function ${AN_OPEN_DEFINER} returns integer ${DEFINER} as 'select 1'`,
  `grant execute on function ${AN_OPEN_DEFINER} to public`,
];

/**
 * Two definer functions the installer makes outside the new side, with no grant: one in public, where the platform
 * gives the installer default privileges of the schema's own, and one in a schema of its own, where none stands.
 */
const BORN = [
  "create schema out_probe_born",
  `create function public.out_probe_born() returns integer ${DEFINER} as 'select 1'`,
  `create function out_probe_born.born() returns integer ${DEFINER} as 'select 1'`,
];

/** How the two are born, read on the session that made them; the transaction is rolled back. */
const bornAs = (): Promise<Record<string, RoutineSaid | undefined>> =>
  readAfter(BORN, async (client) => {
    const read = await routinesReadOn(client, "where (n.nspname, p.proname) in (('public', 'out_probe_born'), ('out_probe_born', 'born'))");
    return Object.fromEntries([...read].map(([routine, state]) => [routine, saidOf(state)]));
  });

const theTwoBorn = (state: RoutineSaid): Record<string, RoutineSaid> => ({ "out_probe_born.born()": state, "public.out_probe_born()": state });

/** Before the third file: nothing stored, the owner's built-in default — PUBLIC and the owner may execute. */
const BORN_OPEN = theTwoBorn({ what: "definer function of postgres", stored: false, items: ["PUBLIC EXECUTE option f by postgres", "postgres EXECUTE option f by postgres"] });

/** After it: a stored ACL of the owner's one item — EXECUTE, no grant option, granted by itself — and no item of PUBLIC. */
const BORN_CLOSED = theTwoBorn({ what: "definer function of postgres", stored: true, items: ["postgres EXECUTE option f by postgres"] });

/** `outside --before <inventory>` prints its first line alone, exit 0: nothing outside os changed since the inventory. */
async function expectNothingOutsideSince(inventory: string): Promise<void> {
  const printed = await printedBy(["outside", "--before", inventory]);
  expect(printed.stdout, printed.stderr.slice(-1_500)).toBe("outside-format 1\n");
  expect(printed.code).toBe(0);
}

/**
 * PUBLIC may execute no SECURITY DEFINER routine outside the new side, by the test's own reading — seen first to bite:
 * with one planted open, in a transaction rolled back, the reading names that one alone.
 */
function noneOpenOutside(step: Step, name: string): void {
  step(name, 2 * COMMAND_MS, async () => {
    expect(await readAfter(PLANTED_OPEN, openDefinersOutsideOn)).toEqual([AN_OPEN_DEFINER]);
    expect(await readAfter([], openDefinersOutsideOn)).toEqual([]);
  });
}

export function beforeTheThirdFile(step: Step, run: TheRun): void {
  step("B.1b (piece 7b) the real chain as it stood before its third file: chain up --root <0001, 0002> → CHAIN_GREEN applied=2 standing=2; outside --before <fresh> prints the first line alone; no routine's ACL outside the new side moved", 4 * COMMAND_MS, async () => {
    run.freshAcls = await routineAclsOutside();
    expectChainSaid(await chainCommand(["up", "--root", rootBeforeTheThirdFile()], COMMAND_MS), "CHAIN_GREEN applied=2 standing=2", 0);
    await expectNothingOutsideSince(run.fresh);
    expect(differing(run.freshAcls, await routineAclsOutside())).toEqual([]);
  });

  step("B.1d (piece 7b) before the third file a routine the installer makes is born open: the installer holds no default privilege of its own on routines; a definer function it makes outside the new side — in public, and in a schema of its own — stores no ACL and takes its owner's default, PUBLIC's EXECUTE among it; rolled back", 2 * COMMAND_MS, async () => {
    expect(await theInstallersDefaultOnRoutines()).toBe("no row");
    expect(await bornAs()).toEqual(BORN_OPEN);
  });

  noneOpenOutside(step, "B.1e (piece 7b) before the third file PUBLIC may execute no SECURITY DEFINER routine outside the new side; the reading bites: one planted open, rolled back, is named alone");

  step("B.1c (piece 7b §5 T1.8) the wrong role fails and changes nothing: an open definer function planted by the installer, then the third file's text as os_owner, in one transaction rolled back → refused, naming that function and no other; outside still the first line alone, no routine's ACL moved", 4 * COMMAND_MS, async () => {
    expect(await refusalToTheOwner(thirdFileText(), PLANTED_OPEN)).toBe(`${STILL_OPEN}${AN_OPEN_DEFINER}`);
    await expectNothingOutsideSince(run.fresh);
    expect(differing(run.freshAcls, await routineAclsOutside())).toEqual([]);
  });

  step("B.1f (piece 7b §5 T1.8) the wrong role fails where nothing is open: the third file's text as os_owner, nothing planted, in one transaction rolled back → refused by the server, 42501, at its default-privilege statement; neither os_owner's nor the installer's database-wide default privileges on routines differ from just before, by pg_default_acl read on the same session", 2 * COMMAND_MS, async () => {
    const around = await theOwnersDefaultsAround(thirdFileText());
    expect({ code: around.code, message: around.message }).toEqual({ code: "42501", message: "permission denied to change default privileges" });
    // Before: the installer holds no row of its own; os_owner's is the one 0002 wrote, PUBLIC's EXECUTE already out of it.
    expect(around.before).toEqual(["os_owner: os_owner EXECUTE option f by os_owner"]);
    expect(around.after).toEqual(around.before);
  });
}

export function afterTheThirdFile(step: Step, run: TheRun): void {
  step("B.2b (piece 7b §5 T1.5) every line B.2 accepts from the third file, by a query of the test's own: the installer's default privileges on routines, in every schema of the database, give EXECUTE to the installer alone — no grant option, granted by itself, no item of PUBLIC; no routine's ACL outside the new side differs from the fresh instance's", 2 * COMMAND_MS, async () => {
    expect(await theInstallersDefaultOnRoutines()).toEqual(["postgres EXECUTE option f by postgres"]);
    expect(differing(run.freshAcls, await routineAclsOutside())).toEqual([]);
  });

  step("B.2e (piece 7b) after the chain a routine the installer makes is born closed: the same two definer functions — in public, and in a schema of its own — store an ACL of the installer's one item, no item of PUBLIC; rolled back", 2 * COMMAND_MS, async () => {
    expect(await bornAs()).toEqual(BORN_CLOSED);
  });

  noneOpenOutside(step, "B.2f (piece 7b) after the chain PUBLIC may execute no SECURITY DEFINER routine outside the new side; the reading bites: one planted open, rolled back, is named alone");

  step("B.2c (piece 7b §5 T1.7) again, nothing: the third file's text a second time, by the installer; outside against the inventory taken just before prints the first line alone, no routine's ACL moved", 4 * COMMAND_MS, async () => {
    const justBefore = keptAside("after-the-real-chain.inventory.txt", await inventoryPrinted());
    const aclsJustBefore = await routineAclsOutside();
    await asTheInstaller(thirdFileText());
    await expectNothingOutsideSince(justBefore);
    expect(differing(aclsJustBefore, await routineAclsOutside())).toEqual([]);
  });
}
