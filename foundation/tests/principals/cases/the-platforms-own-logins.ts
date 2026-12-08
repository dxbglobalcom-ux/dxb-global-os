import type { Client } from "pg";
import { expect } from "vitest";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { LOGIN as INSTALLER, onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { refusedAtTheSchema, whoIs } from "../../separation/fixtures/attempts-forms.ts";
import { asOutside } from "../../separation/fixtures/attempts-outside.ts";
import {
  AT_THE_ACTOR, AT_THE_CEO_DOOR, BOTH_DOORS, SAID_IN_NO_JSON, THE_CEO, THE_CLAIMS_ALONE, THE_WAYS, type Opener,
  answered, answeredThroughout, eachOnASessionOfItsOwn, saidWithTheRole, withTheMadeUpSignInBound,
} from "../fixtures/the-claims.ts";
import { CALLERS, KEY_OF, inTheOwnersSession } from "../fixtures/the-principals.ts";

// Piece 16's SPEC §5 T2, the first bullet: piece 15's T1.4 gains the platform's own logins. What fn_actor() believes
// (piece 16's SPEC §2 decision 3, MEASURED.md §C): a claim, only on a session whose login is the data API's
// (authenticator) or the broadcast service's, whose role is authenticated, and whose claim says the role authenticated
// — request.jwt.claims alone. Each case alone, the made-up sign-in bound to the CEO's row by the owner, every way said
// on a session of its own (fixtures/the-claims.ts), both doors asked after each — os.fn_actor(), granted to no role of
// the platform's, and os.fn_is_ceo(), granted to authenticated. Every expected answer is written here by hand.

const AT_THE_SCHEMA = refusedAtTheSchema("os");

/** A session of the installer's that took these roles in turn by `set role`, seen to be so before anything is said. */
const theInstallerBecome = (...roles: string[]): Opener => (work) =>
  onTheInstance(async (installer) => {
    for (const role of roles) await installer.query(`set role ${role}`);
    expect(await whoIs(installer)).toBe(`${roles.at(-1) ?? INSTALLER} ${INSTALLER}`);
    return work(installer);
  });

/** A session of the data API's own login, as itself or switched to authenticated as the API switches it. */
const theApisLogin: Opener = (work) => asOutside({ login: "authenticator" }, work);
const theApisLoginSwitched: Opener = (work) => asOutside({ login: "authenticator", as: "authenticated" }, work);

/** What the API's login switched to authenticated is answered: the CEO's door says true while the claims stand. */
const asTheClaimsSay = (believed: boolean): string => `fn_actor() ${AT_THE_ACTOR}; fn_is_ceo() ${String(believed)}`;

/** The CEO's door asked once on a fresh session of the switched login, nothing said: what it answers nobody. */
const theDoorUnasked = (): Promise<unknown> => theApisLoginSwitched(async (client: Client) => [String(await valueOf(client, THE_CEO.question))]);

export function thePlatformsOwnLogins(aCase: Step): void {
  aCase("T1.4 (piece 16) the installer is nobody, as itself and after set role authenticator and then authenticated: the claims said five ways, each on a session of its own — as itself, os.fn_actor() refused at the door and os.fn_is_ceo() false (it holds EXECUTE through its membership of authenticated); become authenticator, both refused at the schema; become authenticated after it, os.fn_actor() refused at the door and os.fn_is_ceo() false", 3 * LOOK_MS, async () => {
    await withTheMadeUpSignInBound(async () => {
      expect(await eachOnASessionOfItsOwn(theInstallerBecome(), THE_WAYS, "the installer", BOTH_DOORS)).toEqual(
        answeredThroughout(`fn_actor() ${AT_THE_ACTOR}; fn_is_ceo() false`),
      );
      expect(await eachOnASessionOfItsOwn(theInstallerBecome("authenticator"), THE_WAYS, "the installer become authenticator", BOTH_DOORS)).toEqual(
        answeredThroughout(`fn_actor() ${AT_THE_SCHEMA}; fn_is_ceo() ${AT_THE_SCHEMA}`),
      );
      expect(await eachOnASessionOfItsOwn(theInstallerBecome("authenticator", "authenticated"), THE_WAYS, "the installer become authenticated", BOTH_DOORS)).toEqual(
        answeredThroughout(`fn_actor() ${AT_THE_ACTOR}; fn_is_ceo() false`),
      );
    });
  });

  // SPEC §5 T2 writes `false` for this one; the catalogue answers otherwise, and more strictly: the ninth file gives the
  // API's login itself nothing in os (USAGE to authenticated alone, which authenticator is a member of without INHERIT),
  // so no door is reached before its role is switched — settled at the catalogue, said in the test hand's report.
  aCase("T1.4 (piece 16) the data API's own login, its role not switched, reaches no door: as authenticator itself, the claims said five ways, each on a session of its own — os.fn_actor() and os.fn_is_ceo() each refused at the schema (42501)", 2 * LOOK_MS, async () => {
    await withTheMadeUpSignInBound(async () => {
      expect(await eachOnASessionOfItsOwn(theApisLogin, THE_WAYS, "authenticator", BOTH_DOORS)).toEqual(
        answeredThroughout(`fn_actor() ${AT_THE_SCHEMA}; fn_is_ceo() ${AT_THE_SCHEMA}`),
      );
    });
  });

  aCase("T1.4 (piece 16) the API's own login speaks for whom it says — piece 15's first known limit, now a case: authenticator switched to authenticated, the claims said five ways, each on a session of its own — os.fn_is_ceo() true while request.jwt.claims, whose role is authenticated and whose sub is the sign-in bound to the CEO's row, stands; false for request.jwt.claim.sub alone, and once a transaction that said the claims is rolled back; os.fn_actor() refused at the door throughout. Nothing said, false; the sign-in taken off, the same claims false", 3 * LOOK_MS, async () => {
    await withTheMadeUpSignInBound(async () => {
      expect(await theDoorUnasked()).toEqual(["false"]);
      expect(await eachOnASessionOfItsOwn(theApisLoginSwitched, THE_WAYS, "authenticated through authenticator", BOTH_DOORS)).toEqual(
        answered(THE_WAYS, (way, once) => asTheClaimsSay(once === "said" && way.said.includes("request.jwt.claims"))),
      );
    });
    // The instrument: with no row bound to it, the same claims name nobody.
    expect(await eachOnASessionOfItsOwn(theApisLoginSwitched, THE_CLAIMS_ALONE, "authenticated through authenticator, unbound", BOTH_DOORS)).toEqual(
      answeredThroughout(asTheClaimsSay(false), THE_CLAIMS_ALONE),
    );
  });

  aCase("T1.4 (piece 16) the claim's own role is asked: authenticator switched to authenticated, request.jwt.claims for the sign-in bound to the CEO's row said alone, for the session and for a transaction, each on a session of its own — whose role is service_role, false; whose role is anon, false; the same claims whose role is authenticated, true (the instrument); os.fn_actor() refused at the door throughout", 2 * LOOK_MS, async () => {
    await withTheMadeUpSignInBound(async () => {
      for (const role of ["authenticated", "service_role", "anon"]) {
        const said = await eachOnASessionOfItsOwn(theApisLoginSwitched, THE_CLAIMS_ALONE, `authenticated through authenticator, the claim's role ${role}`, BOTH_DOORS, saidWithTheRole(role));
        expect(said, role).toEqual(answered(THE_CLAIMS_ALONE, (_way, once) => asTheClaimsSay(role === "authenticated" && once === "said")));
      }
    });
  });

  aCase("T1.4 (piece 16) claims that are no JSON, said five ways, each on a session of its own, are answered as any claim is, with no error: by each of os_engine, os_executor and os_intake — os.fn_actor() its own key, os.fn_is_ceo() refused at the door; by the installer as the owner — NULL and false; by the installer become authenticator and then authenticated — os.fn_actor() refused at the door, os.fn_is_ceo() false", 3 * LOOK_MS, async () => {
    await withTheMadeUpSignInBound(async () => {
      for (const login of CALLERS) {
        const said = await eachOnASessionOfItsOwn((work) => asItself(login, work), THE_WAYS, login, BOTH_DOORS, SAID_IN_NO_JSON);
        expect(said, login).toEqual(answeredThroughout(`fn_actor() ${KEY_OF[login]}; fn_is_ceo() ${AT_THE_CEO_DOOR}`));
      }
      expect(await eachOnASessionOfItsOwn(inTheOwnersSession, THE_WAYS, "the owner", BOTH_DOORS, SAID_IN_NO_JSON)).toEqual(answeredThroughout("fn_actor() null; fn_is_ceo() false"));
      expect(await eachOnASessionOfItsOwn(theInstallerBecome("authenticator", "authenticated"), THE_WAYS, "the installer become authenticated", BOTH_DOORS, SAID_IN_NO_JSON)).toEqual(
        answeredThroughout(`fn_actor() ${AT_THE_ACTOR}; fn_is_ceo() false`),
      );
    });
  });
}
