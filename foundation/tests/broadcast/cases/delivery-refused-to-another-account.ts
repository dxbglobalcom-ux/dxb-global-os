import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ALLOWED } from "../../separation/fixtures/attempts-forms.ts";
import { inAScene } from "../fixtures/delivery-scene.ts";
import { aMessage, aTopicName } from "../fixtures/delivery-senders.ts";
import { ANSWERED_WITHIN_MS, expectDelivered, expectWatchedWithout, ready, saw } from "../fixtures/delivery-subscriber.ts";

// Piece 16's SPEC §1 ("the broadcast's read rule admits him alone on a private os: topic") and §5 T2: the one case
// added beside the delivery cases. An account that is not his — made by the test with the admin key, signed in with
// its own password: a session the platform's auth issued, a token it signed — asks for the private topic his client
// reads. The read rule asks os.fn_is_ceo(), which answers it false. Its refusal is read off the status and the reason
// the subscription was given, never off a silence, and every moment it "received nothing" is a moment in which his
// client, ready on that topic, received the message — as T2.2 holds the anonymous client (delivery-refused-to-an-
// anonymous-client.ts).

// The stable part of the service's sentence (measured whole: "Unauthorized: You do not have permissions to read from
// this Channel topic: <the topic>").
const MAY_NOT_READ = /Unauthorized.*permissions to read/;

export function deliveryRefusedToAnotherAccount(aCase: Step): void {
  aCase("T2+ (piece 16) a signed-in client that is not his — an account the test made with the admin key, signed in with its own password — on his private os: topic is refused: its subscription is answered CHANNEL_ERROR, for the reason that it may not read the topic, and is never acknowledged within 8 s of subscribing; a message through the door arrives at his ready client while it stands refused, and another after the 8 s, each whole and with its row's id; the other account's client is then watched, was given nothing meanwhile but the same refusal again, holds neither message nor any mark of his client's readiness — and received nothing at all", LOOK_MS, () =>
    inAScene(async (scene) => {
      const topic = `os:${aTopicName()}`;
      const control = await scene.signedIn(topic, "private");
      const marks = await ready(control, scene.throughTheDoor);

      const refused = await scene.signedInAsAnother(topic, "private");
      const answer = await refused.status(() => true, ANSWERED_WITHIN_MS);
      expect(answer?.status, `${refused.name} saw ${saw(refused)}`).toBe("CHANNEL_ERROR");
      expect(answer?.reason).toMatch(MAY_NOT_READ);

      const meanwhile = aMessage(topic, "look", { while: "another account refused" });
      expect(await scene.throughTheDoor(meanwhile)).toBe(ALLOWED);
      await expectDelivered(control, meanwhile, await scene.rowIdOf(meanwhile));

      // Waiting FOR the acknowledgement it must not get, to the end of the 8 s that began when it subscribed.
      expect(await refused.status(({ status }) => status === "SUBSCRIBED", ANSWERED_WITHIN_MS), `${refused.name} saw ${saw(refused)}`).toBeUndefined();
      const afterwards = aMessage(topic, "look", { while: "another account still refused" });
      expect(await scene.throughTheDoor(afterwards)).toBe(ALLOWED);
      await expectDelivered(control, afterwards, await scene.rowIdOf(afterwards));

      await expectWatchedWithout(refused, [...marks, meanwhile.mark, afterwards.mark]);
      expect([...new Set(refused.statuses.map(({ status }) => status))], saw(refused)).toEqual(["CHANNEL_ERROR"]);
      expect(refused.received).toEqual([]);
    }),
  );
}
