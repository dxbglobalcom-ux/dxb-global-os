import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ALLOWED } from "../../separation/fixtures/attempts-forms.ts";
import { inAScene } from "../fixtures/delivery-scene.ts";
import { aMessage, aTopicName } from "../fixtures/delivery-senders.ts";
import { expectDelivered, ready } from "../fixtures/delivery-subscriber.ts";

// An open condition of the stage, shown and not solved here: the read policy lets every `authenticated` client read
// every os: topic, and on this bench the auth service lets anyone who holds the anon key make itself one. So T2.2's
// "an anonymous client is refused" stands on the auth service's setting, not on the policy. Who may read which topic
// is the identity piece's; what the live system's auth lets in is stage 5's to measure. The case is red the day sign-up
// is closed on the bench — and the record follows then.

export function deliveryOpenSignUp(aCase: Step): void {
  aCase("T2+ OPEN on this bench — SPEC §8 names it for the identity piece and for stage 5, which measures the live system's: sign-up is open, so \"an anonymous client is refused\" stands on the auth service's setting and not on the policy — a client that holds only the anon key signs itself up with an address of its own making, is answered a session, joins the private os: topic, is ready, and receives a door's message whole and with its row's id", LOOK_MS, () =>
    inAScene(async (scene) => {
      const topic = `os:${aTopicName()}`;
      const { answered, subscriber } = await scene.selfSignedUp(topic, "private");
      expect(answered).toBe("a session");
      await ready(subscriber, scene.throughTheDoor);

      const message = aMessage(topic, "look", { for: "whoever signed itself up" });
      expect(await scene.throughTheDoor(message)).toBe(ALLOWED);
      await expectDelivered(subscriber, message, await scene.rowIdOf(message));
    }),
  );
}
