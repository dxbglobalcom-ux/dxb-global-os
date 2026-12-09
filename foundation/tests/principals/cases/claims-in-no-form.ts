import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import {
  BOTH_DOORS, SAID_IN_NO_FORM, SAID_TO_BE_HIM, THE_CLAIMS_ALONE, answered, answeredThroughout, asTheClaimsSay, eachOnASessionOfItsOwn,
  theApisLoginSwitched, theBroadcastsLoginSwitched, withTheMadeUpSignInBound,
} from "../fixtures/the-claims.ts";

// Piece 16's audit (Sol and Astra (b): "on a trusted session switched to authenticated, claims that are no JSON raise
// 22P02 — the door answers no boolean"), and the door's new definition (db/functions/fn_actor.sql, the lead's fix): a
// claim is read only when the session's role is authenticated, the setting is JSON, an object, its role is
// authenticated and its sub is a uuid — otherwise nobody, never an error. On the data API's own login switched to
// authenticated, the made-up sign-in bound to the CEO's row by the owner, each form of claims no platform sends is said
// alone, for the session and for a transaction, each way on a session of its own: both doors answer as they answer
// nobody — os.fn_actor() refused at the door (it is granted to no role of the platform's), os.fn_is_ceo() false — and
// no form raises. Beside them, the instrument: the same sign-in in claims of the right form is answered true while they
// stand. The broadcast service's login, switched the same way, is asked the same.

/** The answers of a form no platform sends: nobody, throughout — no 22P02 nor any other error. */
const asNobody = answeredThroughout(asTheClaimsSay(false), THE_CLAIMS_ALONE);
/** The answers of the right form: believed while the claims stand, nobody once a transaction that said them is rolled back. */
const asHim = answered(THE_CLAIMS_ALONE, (_way, once) => asTheClaimsSay(once === "said"));

export function claimsInNoForm(aCase: Step): void {
  aCase(`T1.4 (piece 16's audit) claims in no form are nobody's, and no error, on the data API's own login switched to authenticated: with the made-up sign-in bound to the CEO's row, ${SAID_IN_NO_FORM.map(([name]) => name).join("; ")} — each said alone for the session and for a transaction, each way on a session of its own — os.fn_actor() refused at the door and os.fn_is_ceo() false throughout; the same sign-in in claims of the right form, true while they stand (the instrument). The broadcast service's login (supabase_admin) switched to authenticated is answered the same`, 4 * LOOK_MS, async () => {
    await withTheMadeUpSignInBound(async () => {
      for (const [who, open] of [["authenticated through authenticator", theApisLoginSwitched], ["authenticated through supabase_admin", theBroadcastsLoginSwitched]] as const) {
        const said: Record<string, string[]> = {};
        for (const [name, saying] of SAID_IN_NO_FORM) said[name] = await eachOnASessionOfItsOwn(open, THE_CLAIMS_ALONE, `${who}, ${name}`, BOTH_DOORS, saying);
        expect(said, who).toEqual(Object.fromEntries(SAID_IN_NO_FORM.map(([name]) => [name, asNobody])));
        expect(await eachOnASessionOfItsOwn(open, THE_CLAIMS_ALONE, `${who}, the right form`, BOTH_DOORS, SAID_TO_BE_HIM), `${who}: the instrument`).toEqual(asHim);
      }
    });
  });
}
