import { expect } from "vitest";
import { loginConnectionString } from "@dxb-foundation/bench";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { THE_FOUR } from "../../roles/fixtures/catalogue.ts";
import { asLogin } from "../../roles/fixtures/tcp-logins.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { asTheInstaller } from "../../snapshot/fixtures/changes.ts";
import { mismatches, said } from "../fixtures/attempts-catalogue.ts";
import {
  EVERYTHING_GRANTED, FIXTURE_SCHEMA, ITS_OBJECTS_TAKEN_BACK, ITS_SCHEMA_TAKEN_BACK, ONE_PRIVILEGE_ALONE, type FixtureState, makeTheFixture, removeTheFixture,
} from "../fixtures/attempts-fixtures.ts";
import { rolledBack, whoIs } from "../fixtures/attempts-forms.ts";
import { formsOnTheFixture } from "../fixtures/attempts-sweep.ts";

// Piece 7's SPEC §6.C.1: every statement form, as each login, on the fixture granted to it — and the same forms with
// the grant taken back: the object's first, then the schema's, so that the sweep is seen to tell "allowed" from a
// refusal at the object and from one at the schema. What each form answers in each state is written by hand
// (fixtures/attempts-fixtures.ts); the catalogue's prediction is held against the same answers.

const schemasNamed = (name: string): Promise<string[]> =>
  onTheInstance((installer) => columnOf(installer, "select nspname::text from pg_catalog.pg_namespace where nspname = $1", [name]));

/** The fixture put into each state in turn: every form, as each login, answers what the state wrote down — and what the catalogue predicts. */
async function expectTheAnswersOf(states: readonly FixtureState[]): Promise<void> {
  for (const state of states) {
    await asTheInstaller(...state.statements);
    for (const role of THE_FOUR) {
      const attempts = await asLogin(loginConnectionString(role), async (login) => {
        expect(await whoIs(login)).toBe(`${role} ${role}`);
        return rolledBack(login, () => formsOnTheFixture(login, role));
      });
      expect(attempts.map(said), `${role}, after: ${state.statements.at(-1)}`).toEqual(state.answers);
      expect(mismatches(attempts), role).toEqual([]);
    }
  }
}

export function theFormControls(step: Step): void {
  step("the fixture sep_fx is made by the installer and granted to the four: a table whose first column is an identity column, a view that takes no write, a sequence, a function", LOOK_MS, async () => {
    expect(await schemasNamed(FIXTURE_SCHEMA)).toEqual([]);
    await makeTheFixture();
    expect(await schemasNamed(FIXTURE_SCHEMA)).toEqual([FIXTURE_SCHEMA]);
  });

  step("C.1 the form controls, each login: with the grant every form is allowed (a write to the view that takes none: 55000); the objects' grant taken back: 42501 at each object; the schema's taken back: 42501 at the schema; given again: allowed — the catalogue's prediction agreeing each time", 2 * LOOK_MS, async () => {
    await expectTheAnswersOf([EVERYTHING_GRANTED, ITS_OBJECTS_TAKEN_BACK, ITS_SCHEMA_TAKEN_BACK, EVERYTHING_GRANTED]);
  });

  step("C.1 one privilege at a time, each login: SELECT, INSERT, UPDATE, DELETE or TRUNCATE alone on the table allows its own form and no other — the update names one column and reads none, the insert asks nothing of the identity's sequence; on the sequence SELECT alone allows the read, USAGE alone nextval, UPDATE alone nextval and setval; everything given again: allowed", 3 * LOOK_MS, async () => {
    await expectTheAnswersOf([...ONE_PRIVILEGE_ALONE, EVERYTHING_GRANTED]);
  });
}

export function theFormFixtureRemoved(step: Step): void {
  step("the fixture sep_fx is removed: no schema of that name stands", LOOK_MS, async () => {
    await removeTheFixture();
    expect(await schemasNamed(FIXTURE_SCHEMA)).toEqual([]);
  });
}
