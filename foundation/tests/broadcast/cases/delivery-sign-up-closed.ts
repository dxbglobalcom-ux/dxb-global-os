import { expect } from "vitest";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ALLOWED } from "../../separation/fixtures/attempts-forms.ts";
import { inAScene } from "../fixtures/delivery-scene.ts";
import { aMessage, aTopicName } from "../fixtures/delivery-senders.ts";
import { ANSWERED_WITHIN_MS, expectDelivered, expectWatchedWithout, ready, saw } from "../fixtures/delivery-subscriber.ts";

// Turned by piece 16 (its SPEC §1 and §4: `[auth] enable_signup = false` on the bench; §5 T2). Until then this case —
// delivery-open-sign-up.ts — held an open condition as it stood: sign-up was open, so a client that held only the anon
// key made itself an account, was answered a session, and read every private os: topic. Now the auth service refuses
// the sign-up, no account is made, and the client stays one of the anon key alone: on the private topic it is refused
// as T2.2's anonymous client is, while his client, ready there, receives what the door sends. That the read rule
// admits him alone among the signed-in is delivery-refused-to-another-account.ts.

/** The auth service's word for a closed sign-up, as the platform's library hands it on (MEASURED.md §A: 422 signup_disabled). */
const SIGN_UP_CLOSED = "refused: Signups not allowed for this instance";

// The stable part of the service's sentence (measured whole: "Unauthorized: You do not have permissions to read from
// this Channel topic: <the topic>").
const MAY_NOT_READ = /Unauthorized.*permissions to read/;

/** How many accounts the instance's auth holds under an address, read by the installer. */
const ACCOUNTS_UNDER = "select pg_catalog.count(*)::int from auth.users where email = $1";

export function deliverySignUpClosed(aCase: Step): void {
  aCase("T2+ (turned by piece 16) sign-up is closed on this bench: a client that holds only the anon key asks to sign itself up with an address of its own making and is refused — \"Signups not allowed for this instance\" — and no account stands under that address; on the private os: topic it is refused as an anonymous client is: CHANNEL_ERROR, for the reason that it may not read the topic, never acknowledged within 8 s of subscribing; a message through the door reaches his ready client meanwhile, whole and with its row's id; the refused client is then watched, holds neither that message nor any mark of his client's readiness — and received nothing at all", LOOK_MS, () =>
    inAScene(async (scene) => {
      const topic = `os:${aTopicName()}`;
      const control = await scene.signedIn(topic, "private");
      const marks = await ready(control, scene.throughTheDoor);

      const { answered, address, subscriber: refused } = await scene.selfSignedUp(topic, "private");
      expect(answered).toBe(SIGN_UP_CLOSED);
      expect(await onTheInstance((installer) => valueOf(installer, ACCOUNTS_UNDER, [address])), "accounts under the address it drew").toBe(0);
      const answer = await refused.status(() => true, ANSWERED_WITHIN_MS);
      expect(answer?.status, `${refused.name} saw ${saw(refused)}`).toBe("CHANNEL_ERROR");
      expect(answer?.reason).toMatch(MAY_NOT_READ);

      const meanwhile = aMessage(topic, "look", { while: "a sign-up was refused" });
      expect(await scene.throughTheDoor(meanwhile)).toBe(ALLOWED);
      await expectDelivered(control, meanwhile, await scene.rowIdOf(meanwhile));

      // Waiting FOR the acknowledgement it must not get, to the end of the 8 s that began when it subscribed.
      expect(await refused.status(({ status }) => status === "SUBSCRIBED", ANSWERED_WITHIN_MS), `${refused.name} saw ${saw(refused)}`).toBeUndefined();
      await expectWatchedWithout(refused, [...marks, meanwhile.mark]);
      expect([...new Set(refused.statuses.map(({ status }) => status))], saw(refused)).toEqual(["CHANNEL_ERROR"]);
      expect(refused.received).toEqual([]);
    }),
  );
}
