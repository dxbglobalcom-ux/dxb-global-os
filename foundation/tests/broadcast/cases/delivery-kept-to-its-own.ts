import { expect } from "vitest";
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ALLOWED } from "../../separation/fixtures/attempts-forms.ts";
import { OS_WAKE, notify, withAListener } from "../fixtures/delivery-listeners.ts";
import { inAScene } from "../fixtures/delivery-scene.ts";
import { aMark, aMessage, aTopicName } from "../fixtures/delivery-senders.ts";
import { expectAliveAndWithout, expectDelivered, ready } from "../fixtures/delivery-subscriber.ts";

// Added to piece 9's SPEC §5 T2 by the audits: what is sent on one name reaches that name's own and nobody beside it.
// Two private os: topics, each with a signed-in client of its own: a message through the door on either reaches its
// client and not the other's — and each client then receives a closing message on its own topic, so that what it does
// not hold was not merely still on its way. The same for the wake: a listener on os_wake and a listener on a channel of
// the case's own, each hearing its own channel's notification and not the other's, closed the same way.

export function deliveryKeptToItsOwn(aCase: Step): void {
  aCase("T2+ two signed-in clients, each ready on a private os: topic of its own, receive only their own topic's messages: a message through the door on the first topic arrives at the first, whole and with its row's id, and one on the second at the second; each then receives a closing message of its own on its own topic, is watched, and holds nothing of the other topic — its message, nor any mark of its readiness", LOOK_MS, () =>
    inAScene(async (scene) => {
      const [firstTopic, secondTopic] = [`os:${aTopicName()}`, `os:${aTopicName()}`];
      const first = await scene.signedIn(firstTopic, "private");
      const firstMarks = await ready(first, scene.throughTheDoor);
      const second = await scene.signedIn(secondTopic, "private");
      const secondMarks = await ready(second, scene.throughTheDoor);

      const toTheFirst = aMessage(firstTopic, "look", { for: "the first topic" });
      expect(await scene.throughTheDoor(toTheFirst)).toBe(ALLOWED);
      await expectDelivered(first, toTheFirst, await scene.rowIdOf(toTheFirst));
      const toTheSecond = aMessage(secondTopic, "look", { for: "the second topic" });
      expect(await scene.throughTheDoor(toTheSecond)).toBe(ALLOWED);
      await expectDelivered(second, toTheSecond, await scene.rowIdOf(toTheSecond));

      await expectAliveAndWithout(first, scene.throughTheDoor, [...secondMarks, toTheSecond.mark]);
      await expectAliveAndWithout(second, scene.throughTheDoor, [...firstMarks, toTheFirst.mark]);
    }),
  );

  aCase("T2+ a listener on os_wake and a listener on a channel of the case's own — two sessions of os_executor's — each hear only their own channel: os_engine's NOTIFY on os_wake is heard by the first, its NOTIFY on the other channel by the second; then each channel is sent a closing notification, after both, and each listener has heard its own two notifications and nothing else", LOOK_MS, () =>
    withAListener("os_executor", OS_WAKE, (wake) => {
      const ownChannel = `delivery_${aMark()}`;
      return withAListener("os_executor", ownChannel, (own) =>
        asItself("os_engine", async (engine) => {
          const [onTheWake, onItsOwn, closingTheWake, closingItsOwn] = [aMark(), aMark(), aMark(), aMark()];
          expect(await notify(engine, OS_WAKE, onTheWake)).toBe(ALLOWED);
          expect(await wake.hearing(onTheWake)).toBeDefined();
          expect(await notify(engine, ownChannel, onItsOwn)).toBe(ALLOWED);
          expect(await own.hearing(onItsOwn)).toBeDefined();

          // A notification is handed on in the order of its commit: a closing one heard means one sent before it was not withheld.
          expect(await notify(engine, OS_WAKE, closingTheWake)).toBe(ALLOWED);
          expect(await notify(engine, ownChannel, closingItsOwn)).toBe(ALLOWED);
          expect(await wake.hearing(closingTheWake)).toBeDefined();
          expect(await own.hearing(closingItsOwn)).toBeDefined();
          expect(wake.heard).toEqual([onTheWake, closingTheWake].map((payload) => ({ channel: OS_WAKE, payload })));
          expect(own.heard).toEqual([onItsOwn, closingItsOwn].map((payload) => ({ channel: ownChannel, payload })));
        }),
      );
    }),
  );
}
