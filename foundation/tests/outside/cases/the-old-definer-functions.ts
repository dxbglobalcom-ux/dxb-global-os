import { expect } from "vitest";
import { chainCommand } from "../../chain/fixtures/command.ts";
import type { Step } from "../../roles/fixtures/the-run.ts";
import { asTheInstaller, expectChainSaid } from "../../snapshot/fixtures/changes.ts";
import {
  HANDED_TO_THE_16, OPEN_TO_PUBLIC, THE_22,
  differing, refusalToTheOwner, rootBeforeTheThirdFile, routineAclsOutside, thirdFileText,
} from "../fixtures/the-old-definer-functions.ts";
import { COMMAND_MS, inventoryPrinted, keptAside, printedBy } from "../fixtures/the-outside.ts";
import type { TheRun } from "./the-build.ts";

// Piece 7b's SPEC §5 T1.5, T1.7 and T1.8, around B.2 (cases/the-build.ts): the real chain's third file is the first
// that changes anything outside os. Before it — the chain as it stood changes nothing, and the file said by the
// wrong role fails by name and changes nothing. After it — every line B.2 accepts in expected/real.outside.txt has
// its case here, read from pg_proc by the test itself (piece 6c §7); and the file said again changes nothing.

/** What the file raises when a routine is still open after its loop, before the names (SPEC §4). */
const STILL_OPEN = "PUBLIC may still execute a SECURITY DEFINER routine outside the new side: ";

/** `outside --before <inventory>` prints its first line alone, exit 0: nothing outside os changed since the inventory. */
async function expectNothingOutsideSince(inventory: string): Promise<void> {
  const printed = await printedBy(["outside", "--before", inventory]);
  expect(printed.stdout, printed.stderr.slice(-1_500)).toBe("outside-format 1\n");
  expect(printed.code).toBe(0);
}

export function beforeTheThirdFile(step: Step, run: TheRun): void {
  step("B.1b (piece 7b) the real chain as it stood before its third file: chain up --root <0001, 0002> → CHAIN_GREEN applied=2 standing=2; outside --before <fresh> prints the first line alone; each of the 22 is PUBLIC's by its owner's default, no ACL stored", 4 * COMMAND_MS, async () => {
    run.freshAcls = await routineAclsOutside();
    expectChainSaid(await chainCommand(["up", "--root", rootBeforeTheThirdFile()], COMMAND_MS), "CHAIN_GREEN applied=2 standing=2", 0);
    await expectNothingOutsideSince(run.fresh);
    const standing = await routineAclsOutside();
    expect(differing(run.freshAcls, standing)).toEqual([]);
    for (const routine of THE_22) expect(standing.get(routine), routine).toEqual(OPEN_TO_PUBLIC);
  });

  step("B.1c (piece 7b §5 T1.8) the wrong role fails and changes nothing: the third file's text as os_owner, in a transaction rolled back → refused, naming public.fn_task_awaiting_approval_bridge(); outside still the first line alone, no routine's ACL moved", 4 * COMMAND_MS, async () => {
    const refusal = await refusalToTheOwner(thirdFileText());
    expect(refusal.slice(0, STILL_OPEN.length)).toBe(STILL_OPEN);
    expect(refusal).toContain("public.fn_task_awaiting_approval_bridge()");
    await expectNothingOutsideSince(run.fresh);
    expect(differing(run.freshAcls, await routineAclsOutside())).toEqual([]);
  });
}

export function afterTheThirdFile(step: Step, run: TheRun): void {
  step("B.2b (piece 7b §5 T1.5) every line B.2 accepts, by a query of the test's own: each of the 22 stores an ACL of exactly the 16 roles — EXECUTE alone, no grant option, granted by postgres, no item of PUBLIC; the routines whose ACL differs from the fresh instance's are the 22 and no other", 2 * COMMAND_MS, async () => {
    const closed = await routineAclsOutside();
    for (const routine of THE_22) expect(closed.get(routine), routine).toEqual(HANDED_TO_THE_16);
    expect(differing(run.freshAcls, closed)).toEqual([...THE_22]);
  });

  step("B.2c (piece 7b §5 T1.7) again, nothing: the third file's text a second time, by the installer; outside against the inventory taken just before prints the first line alone, no routine's ACL moved", 4 * COMMAND_MS, async () => {
    const justBefore = keptAside("after-the-real-chain.inventory.txt", await inventoryPrinted());
    const aclsJustBefore = await routineAclsOutside();
    await asTheInstaller(thirdFileText());
    await expectNothingOutsideSince(justBefore);
    expect(differing(aclsJustBefore, await routineAclsOutside())).toEqual([]);
  });
}
