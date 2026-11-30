import { expect } from "vitest";
import type { Step } from "../../roles/fixtures/the-run.ts";
import { asTheInstaller } from "../../snapshot/fixtures/changes.ts";
import { storedAclOf } from "../fixtures/attempts-cells.ts";
import { anAct } from "./text-red-then-equal.ts";

// Piece 7b's SPEC §5 T2.7 (§3 fact 7, §8.2): the chain's third file is applied once, and a definer routine made open
// after it is closed by nothing — the separation text is the standing guard. Red, then equal again, as
// text-red-then-equal.ts has it: a definer function the installer makes in public is born closed, by the default
// privileges the chain's third file gives the installer, and is no line; opened to PUBLIC it is a line, written down
// here by hand — and, since the audit's correction (SPEC §9.1 C3), a second: the `definer` line of a definer routine
// that a `grant` line names.

const BORN = "public.sep_text_born()";

export function aDefinerFunctionMadeAfterTheChain(step: Step): void {
  anAct(step, "T2.7 a definer function made in public by the installer after the chain is born closed — its ACL the installer's item alone — and adds no line; EXECUTE on it granted to PUBLIC → its grant function … to PUBLIC line and its definer line, SEPARATION_RED; dropped → equal", {
    addingNoLine: async () => {
      await asTheInstaller(`create function ${BORN} returns integer language sql security definer set search_path = pg_catalog as 'select 1'`);
      expect(await storedAclOf(BORN)).toBe("{postgres=X/postgres}");
    },
    act: () => asTheInstaller(`grant execute on function ${BORN} to public`),
    undo: () => asTheInstaller(`drop function if exists ${BORN}`),
    lines: [`grant function ${BORN} to PUBLIC EXECUTE option f by postgres stored`, `definer function ${BORN} owner postgres`],
  });
}
