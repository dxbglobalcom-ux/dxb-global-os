import { expect } from "vitest";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { EQUAL, offencesOfTheForm, theBaselineComparedOn, theExpectedText, type Comparison } from "../fixtures/the-baseline.ts";

// Piece 16's SPEC §5 T1.8 (PLAN.md §12 row 14: "the platform's baseline that no committed text holds — per-role
// settings (authenticated's 8 s statement timeout among them), the extension set and its versions, an event trigger's
// filter"): expected/platform.baseline.txt, written by hand and settled at the catalogue (its line forms are said at
// the top of fixtures/the-baseline.ts). It is equal on a fresh instance with the real chain, the logins and his
// identity; it is red, apart, for a planted role setting and for a changed value of authenticated's statement timeout
// — each said as exactly the lines that moved, each undone inside its case, and equal again after. The installer may
// say both (MEASURED.md §E); `alter role all … set` is never said (the-chain.md §5: it stops the server).

const compared = (): Promise<Comparison> => onTheInstance(theBaselineComparedOn);
const theInstallerSays = (statement: string): Promise<void> => onTheInstance(async (installer) => void (await installer.query(statement)));

/** A setting planted on a role of the platform's that holds one already, and what takes it back. */
const PLANTED = { said: "alter role anon set lock_timeout = '1s'", takenBack: "alter role anon reset lock_timeout", line: "setting anon in * lock_timeout=1s" };
/** authenticated's statement timeout changed, and put back to the value the chain says (0009: 8s). */
const CHANGED = {
  said: "alter role authenticated set statement_timeout = '9s'",
  putBack: "alter role authenticated set statement_timeout = '8s'",
  was: "setting authenticated in * statement_timeout=8s",
  is: "setting authenticated in * statement_timeout=9s",
};

export function thePlatformsBaseline(aCase: Step): void {
  aCase("T1.8 the platform's baseline on a fresh instance with the real chain, the logins and his identity: the committed text keeps its form — `baseline-format 1` first, every line after the one before it by its bytes, one newline at the end, no value of a setting whose name holds `secret` — and its lines are exactly the catalogue's: every per-role and per-database setting outside the chain's five roles (authenticator's pgrst.db_schemas=os and authenticated's statement_timeout=8s among them), the extensions with their versions and schemas, the event triggers with their events and filters, authenticator's memberships", LOOK_MS, async () => {
    expect(offencesOfTheForm(theExpectedText())).toEqual([]);
    expect(await compared()).toEqual(EQUAL);
  });

  aCase(`T1.8 red for a planted role setting — the installer says \`${PLANTED.said}\`: exactly one line the catalogue holds and the text does not, \`${PLANTED.line}\`, and none the other way; equal again once the installer takes it back`, LOOK_MS, async () => {
    expect(await compared(), "before the plant").toEqual(EQUAL);
    let planted = false;
    try {
      await theInstallerSays(PLANTED.said);
      planted = true;
      expect(await compared()).toEqual({ expectedOnly: [], databaseOnly: [PLANTED.line] });
    } finally {
      if (planted) await theInstallerSays(PLANTED.takenBack);
    }
    expect(await compared(), "the plant taken back").toEqual(EQUAL);
  });

  aCase(`T1.8 red for a changed value of authenticated's statement timeout — the installer says \`${CHANGED.said}\`: the text's \`${CHANGED.was}\` alone and the catalogue's \`${CHANGED.is}\` alone; equal again once it is put back to 8s`, LOOK_MS, async () => {
    expect(await compared(), "before the change").toEqual(EQUAL);
    let changed = false;
    try {
      await theInstallerSays(CHANGED.said);
      changed = true;
      expect(await compared()).toEqual({ expectedOnly: [CHANGED.was], databaseOnly: [CHANGED.is] });
    } finally {
      if (changed) await theInstallerSays(CHANGED.putBack);
    }
    expect(await compared(), "put back").toEqual(EQUAL);
  });
}
