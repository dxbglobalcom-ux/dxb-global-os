import { expect } from "vitest";
import { connectionString } from "@dxb-foundation/bench";
import { separationOf } from "@dxb-foundation/chain";
import { chainCommand } from "../../chain/fixtures/command.ts";
import { printedBy } from "../../outside/fixtures/the-outside.ts";
import { guarded, logins, tailOf } from "../../roles/fixtures/bench-command.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { expectChainSaid } from "../../snapshot/fixtures/changes.ts";
import { COMMAND_MS, expectEqual, realText } from "../fixtures/text-check.ts";

// SPEC §6 B.1: the bench as the module's first steps leave it — the platform's stack, the real chain, the logins
// given their passwords — reads as the committed real text: by the check, twice by the library, and by the command's
// own stdout, the same bytes each time.

export function clean(step: Step): void {
  step("chain up (the real chain, no --root) → CHAIN_GREEN applied=23 standing=23", COMMAND_MS, async () => {
    expectChainSaid(await chainCommand(["up"], COMMAND_MS), "CHAIN_GREEN applied=23 standing=23 functions=106 reference=6", 0);
  });

  step("instance logins → LOGINS_SET logins=4", COMMAND_MS + LOOK_MS, async () => {
    const said = await guarded(() => logins(COMMAND_MS));
    expect(said.lastLine, tailOf(said)).toMatch(/^LOGINS_SET logins=4 /);
    expect(said.code).toBe(0);
  });

  step("B.1 separation --check expected/real.separation.txt → SEPARATION_EQUAL, its lines counted", COMMAND_MS, async () => {
    await expectEqual();
  });

  step("B.1 read twice by the library, and once by the command's stdout: the same bytes, the committed text's", 3 * COMMAND_MS, async () => {
    const target = { connectionString: connectionString() };
    const first = await separationOf(target);
    const second = await separationOf(target);
    expect(first).toBe(realText());
    expect(second).toBe(first);
    const printed = await printedBy(["separation"]);
    expect(printed.code, printed.stderr.slice(-1_500)).toBe(0);
    expect(printed.stdout).toBe(first);
  });
}
