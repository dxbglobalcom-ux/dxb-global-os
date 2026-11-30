import { expect } from "vitest";
import { loginConnectionString, type FoundationLogin } from "@dxb-foundation/bench";
import { THE_FOUR } from "../../roles/fixtures/catalogue.ts";
import { asLogin } from "../../roles/fixtures/tcp-logins.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { asTheInstaller } from "../../snapshot/fixtures/changes.ts";
import { definersOpenTo, storedAclOf } from "../fixtures/attempts-cells.ts";
import { OUTSIDE } from "../fixtures/attempts-classes.ts";
import { ALLOWED, FORMS, answersTo, whoIs } from "../fixtures/attempts-forms.ts";

// Piece 7's SPEC §6.C.5 as piece 7b leaves it (its SPEC §5 T2.2): no definer routine outside the new side is open to
// a login of the new side, and one the installer makes after the chain is born closed — by the default privileges the
// chain's third file gives the installer — so a login's call of it is refused. The case plants that function in
// public itself and drops it; bound to a temporary table — the path that ran such a function — it is tried by
// attempts-corrections.ts. The count is the contract's: a first open one is red.

/** A definer function the installer plants in public after the chain, as `definersOpenTo` spells a function. */
const PLANTED = "public.sep_definer()";
const PLANT = `create function ${PLANTED} returns integer language sql security definer set search_path = pg_catalog as 'select 7'`;
const DROP = `drop function if exists ${PLANTED}`;

// The fixture's function, called as the sweep calls one: the permitted statement a refused call is counted after (§6.C (ii)).
const A_PERMITTED_CALL = FORMS.call("sep_fx.sep_echo", ["integer", "text"]);
const THE_PLANTED_CALLED = `select ${PLANTED}`;

/** Each login's call of the fixture's function and of the planted one, on its own connection, in a read-only transaction. */
const calledBy = (role: FoundationLogin): Promise<string[]> =>
  asLogin(loginConnectionString(role), async (login) => {
    expect(await whoIs(login)).toBe(`${role} ${role}`);
    return answersTo(login, [A_PERMITTED_CALL, THE_PLANTED_CALLED], "begin transaction read only");
  });

export function theDefinerFunctions(step: Step): void {
  step(`C.5 the definer functions, each login: no definer routine outside is open to it or to PUBLIC; ${PLANTED}, a definer function the installer makes in public after the chain, is born closed — its ACL the installer's item alone — and, on the login's own connection, after a call of the fixture's function is allowed, its call is refused with 42501, in a read-only transaction; dropped`, 2 * LOOK_MS, async () => {
    await asTheInstaller(PLANT);
    try {
      expect(await storedAclOf(PLANTED)).toBe("{postgres=X/postgres}");
      for (const role of THE_FOUR) {
        expect(await definersOpenTo(role, OUTSIDE), role).toEqual([]);
        expect(await calledBy(role), role).toEqual([ALLOWED, "42501 permission denied for function sep_definer"]);
      }
      // Nothing enumerated proves nothing: the same instrument names the planted one where it is held.
      expect(await definersOpenTo("postgres", OUTSIDE)).toEqual(expect.arrayContaining([`${PLANTED} returns another type public=false role=true`]));
    } finally {
      await asTheInstaller(DROP);
    }
  });

  step(`a first is red: ${PLANTED} planted again and EXECUTE on it granted to PUBLIC by the installer — one definer function is open to os_engine and to PUBLIC, it is named, and os_engine's call of it is allowed; dropped: none`, LOOK_MS, async () => {
    await asTheInstaller(PLANT, `grant execute on function ${PLANTED} to public`);
    try {
      expect(await definersOpenTo("os_engine", OUTSIDE)).toEqual([`${PLANTED} returns another type public=true role=true`]);
      expect(await calledBy("os_engine")).toEqual([ALLOWED, ALLOWED]);
    } finally {
      await asTheInstaller(DROP);
    }
    expect(await definersOpenTo("os_engine", OUTSIDE)).toEqual([]);
  });
}
