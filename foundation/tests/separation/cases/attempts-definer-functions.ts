import { expect } from "vitest";
import { loginConnectionString } from "@dxb-foundation/bench";
import { THE_FOUR } from "../../roles/fixtures/catalogue.ts";
import { asLogin } from "../../roles/fixtures/tcp-logins.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { asTheInstaller } from "../../snapshot/fixtures/changes.ts";
import { CLOSED_DEFINERS, RESTRICTED_BY_THE_OLD_CHAIN as PLANTED, definersOpenTo, storedAclOf } from "../fixtures/attempts-cells.ts";
import { OUTSIDE } from "../fixtures/attempts-classes.ts";
import { ALLOWED, FORMS, answersTo, whoIs } from "../fixtures/attempts-forms.ts";

// Piece 7's SPEC §6.C.5 as piece 7b leaves it (its SPEC §5 T2.2): the chain's third file closed the 22 SECURITY
// DEFINER functions of the old application PUBLIC could execute, so no definer routine outside is open to a login of
// the new side. The two that return no trigger are called here, and refused. The twenty that do are called by the
// sweep, which now predicts their refusal (attempts-sweep.ts), and one is bound to a temporary table — the path that
// ran it before — by attempts-corrections.ts. The count is the contract's: a first open one is red.

/** The two of the 22 that are no trigger functions, as `definersOpenTo` spells a function. */
const NO_TRIGGER_FUNCTIONS = ["public.fn_org_actor()", "public.fn_setting_numeric(text, numeric)"];

/** The 22 as `definersOpenTo` says them for a role that holds each by name: closed to PUBLIC, and its own. */
const THE_22_HELD_BY_NAME = CLOSED_DEFINERS.map((closed) => `${closed} returns ${NO_TRIGGER_FUNCTIONS.includes(closed) ? "another type" : "trigger"} public=false role=true`);

// The fixture's function, called as the sweep calls one: the permitted statement a refused call is counted after (§6.C (ii)).
const A_PERMITTED_CALL = FORMS.call("sep_fx.sep_echo", ["integer", "text"]);
const THE_TWO_CALLED = ["select public.fn_org_actor()", "select public.fn_setting_numeric('no.such.key', 7)"];
const THE_TWO_REFUSED = ["42501 permission denied for function fn_org_actor", "42501 permission denied for function fn_setting_numeric"];

export function theDefinerFunctions(step: Step): void {
  step("C.5 the definer functions, each login: no definer routine outside is open to it or to PUBLIC — the 22 stand, closed to PUBLIC, the installer's by name; on its own connection, after a call of the fixture's function is allowed, fn_org_actor() and fn_setting_numeric('no.such.key', 7) are each refused with 42501, in a read-only transaction", 2 * LOOK_MS, async () => {
    for (const role of THE_FOUR) {
      expect(await definersOpenTo(role, OUTSIDE), role).toEqual([]);
      const answers = await asLogin(loginConnectionString(role), async (login) => {
        expect(await whoIs(login)).toBe(`${role} ${role}`);
        return answersTo(login, [A_PERMITTED_CALL, ...THE_TWO_CALLED], "begin transaction read only");
      });
      expect(answers, role).toEqual([ALLOWED, ...THE_TWO_REFUSED]);
    }
    // Nothing enumerated proves nothing: the same instrument names the 22 where they are held.
    expect(await definersOpenTo("postgres", OUTSIDE)).toEqual(expect.arrayContaining(THE_22_HELD_BY_NAME));
  });

  step(`a first is red: EXECUTE on ${PLANTED} granted to PUBLIC by the installer — one definer function is open to os_engine and to PUBLIC, and it is named; taken back: none, its ACL as it was`, LOOK_MS, async () => {
    const aclBefore = await storedAclOf(PLANTED);
    await asTheInstaller(`grant execute on function ${PLANTED} to public`);
    try {
      expect(await definersOpenTo("os_engine", OUTSIDE)).toEqual([`${PLANTED} returns another type public=true role=true`]);
    } finally {
      await asTheInstaller(`revoke execute on function ${PLANTED} from public`);
    }
    expect(await definersOpenTo("os_engine", OUTSIDE)).toEqual([]);
    expect(await storedAclOf(PLANTED)).toEqual(aclBefore);
    expect(typeof aclBefore).toBe("string");
  });
}
