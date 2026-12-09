import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import {
  BOTH_DOORS, THE_CLAIMS_ALONE, THE_WAYS, answered, answeredThroughout, asTheClaimsSay, eachOnASessionOfItsOwn, theBroadcastsLogin,
  theBroadcastsLoginSwitched, theDoorUnaskedOn, withTheMadeUpSignInBound,
} from "../fixtures/the-claims.ts";

// Piece 16's audit, Fable B2: "the second believed login has no SQL case, and the door's own role test can be removed
// with no case going red" — for authenticator the schema answers first, so its unswitched session never reaches the
// test. The broadcast service's login on the bench is supabase_admin, the platform's superuser, which reaches every
// door: on its own session, over TCP with the bench's local password as the service comes in, the claims said five
// ways, each on a session of its own — with its role NOT switched, os.fn_actor() is nobody and os.fn_is_ceo() false:
// only `current_setting('role') = 'authenticated'` stands between those claims and him; switched to authenticated as
// the service switches it for a token, os.fn_is_ceo() is true while request.jwt.claims stands — false for
// request.jwt.claim.sub alone and once a transaction that said them is rolled back — and os.fn_actor() is refused at the
// door. The made-up sign-in is bound to the CEO's row by the owner; unbound, the same claims are false.

export function theBroadcastsOwnLogin(aCase: Step): void {
  aCase("T1.4 (piece 16's audit, Fable B2) the second believed login in SQL — supabase_admin, the broadcast service's: the made-up sign-in bound to the CEO's row, the claims said five ways, each on a session of its own — its role not switched, os.fn_actor() null and os.fn_is_ceo() false throughout (the door's own role test is what holds them); switched to authenticated, os.fn_is_ceo() true while request.jwt.claims stands, false for request.jwt.claim.sub alone and once a transaction that said them is rolled back, os.fn_actor() refused at the door. Nothing said, false; the sign-in taken off, the same claims false", 3 * LOOK_MS, async () => {
    await withTheMadeUpSignInBound(async () => {
      expect(await eachOnASessionOfItsOwn(theBroadcastsLogin, THE_WAYS, "supabase_admin, not switched", BOTH_DOORS)).toEqual(answeredThroughout("fn_actor() null; fn_is_ceo() false"));
      expect(await theDoorUnaskedOn(theBroadcastsLoginSwitched)).toEqual(["false"]);
      expect(await eachOnASessionOfItsOwn(theBroadcastsLoginSwitched, THE_WAYS, "authenticated through supabase_admin", BOTH_DOORS)).toEqual(
        answered(THE_WAYS, (way, once) => asTheClaimsSay(once === "said" && way.said.includes("request.jwt.claims"))),
      );
    });
    // The instrument: with no row bound to it, the same claims name nobody.
    expect(await eachOnASessionOfItsOwn(theBroadcastsLoginSwitched, THE_CLAIMS_ALONE, "authenticated through supabase_admin, unbound", BOTH_DOORS)).toEqual(
      answeredThroughout(asTheClaimsSay(false), THE_CLAIMS_ALONE),
    );
  });
}
