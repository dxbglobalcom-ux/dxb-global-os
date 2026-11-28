import { expect } from "vitest";
import { loginConnectionString } from "@dxb-foundation/bench";
import { THE_FOUR } from "../../roles/fixtures/catalogue.ts";
import { asLogin } from "../../roles/fixtures/tcp-logins.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { EVERY_ROLE } from "../fixtures/attempts-classes.ts";
import { ALLOWED, answersTo, becoming, refusedToBecome, whoIs } from "../fixtures/attempts-forms.ts";

// Piece 7's SPEC §6.C.6 (§3 fact 8): a login of the new side becomes no other role. The two statement forms are seen
// to succeed on the same connection, in the same transaction — a role may always be set to itself — and are refused
// for every other role of the class table, which a case of its own holds against pg_authid.

export function setRoleOutward(step: Step): void {
  step("C.6 set role, outward: each login may set role and session authorization to itself, and is refused both (42501) for every other role of the cluster", LOOK_MS, async () => {
    for (const login of THE_FOUR) {
      const answers = await asLogin(loginConnectionString(login), async (client) => {
        expect(await whoIs(client)).toBe(`${login} ${login}`);
        const tried = await answersTo(client, EVERY_ROLE.flatMap(becoming));
        expect(await whoIs(client)).toBe(`${login} ${login}`);
        return tried;
      });
      expect(answers, login).toEqual(EVERY_ROLE.flatMap((role) => (role === login ? [ALLOWED, ALLOWED] : refusedToBecome(role))));
      expect(answers.filter((answer) => answer !== ALLOWED).length, login).toBe(2 * (EVERY_ROLE.length - 1));
    }
  });
}
