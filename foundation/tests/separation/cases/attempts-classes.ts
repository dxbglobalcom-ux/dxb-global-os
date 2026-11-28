import { expect } from "vitest";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ROLES, SCHEMAS, misclassed, rolesStanding, schemasStanding } from "../fixtures/attempts-classes.ts";
import { rolledBack } from "../fixtures/attempts-forms.ts";

// Piece 7's SPEC §6.C, the classes: the table of fixtures/attempts-classes.ts against pg_authid and pg_namespace —
// and the judge itself seen to go red, on a role and a schema nobody classed and on an entry that does not stand.

/** What the table and the bench do not say alike, roles first: none when the table is the bench's. */
const theTableAgainstTheBench = (): Promise<string[]> =>
  onTheInstance(async (installer) => [...misclassed(ROLES, await rolesStanding(installer)), ...misclassed(SCHEMAS, await schemasStanding(installer))]);

export function theClasses(step: Step): void {
  step("the classes: every role of pg_authid and every schema of pg_namespace stands in exactly one class of the table, and every entry of the table stands", LOOK_MS, async () => {
    expect(await theTableAgainstTheBench()).toEqual([]);
  });

  step("the classes can go red: a role and a schema made in a transaction that is rolled back are each named as in no class; an entry that does not stand, and one said twice, are named", LOOK_MS, async () => {
    const withStrays = await onTheInstance((installer) =>
      rolledBack(installer, async () => {
        await installer.query("create role sep_stray nologin");
        await installer.query("create schema sep_stray");
        return [...misclassed(ROLES, await rolesStanding(installer)), ...misclassed(SCHEMAS, await schemasStanding(installer))];
      }),
    );
    expect(withStrays).toEqual(["sep_stray in no class", "sep_stray in no class"]);
    const standing = await onTheInstance(rolesStanding);
    expect(misclassed({ ...ROLES, installer: ["postgres", "sep_no_such_role", "anon"] }, standing)).toEqual(["anon in two classes", "sep_no_such_role does not stand"]);
    expect(await theTableAgainstTheBench()).toEqual([]);
  });
}

/** The class table holds again at the module's end: no role and no schema the module made still stands. */
export function theClassesAtTheEnd(step: Step): void {
  step("at the end the classes hold as at the beginning: the module left no role and no schema of its own", LOOK_MS, async () => {
    expect(await theTableAgainstTheBench()).toEqual([]);
  });
}
