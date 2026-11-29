import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ALLOWED } from "../../separation/fixtures/attempts-forms.ts";
import { inAScene } from "../fixtures/delivery-scene.ts";
import { aMessage, aTopicName } from "../fixtures/delivery-senders.ts";
import { expectAliveAndWithout, expectDelivered, ready } from "../fixtures/delivery-subscriber.ts";

// Piece 9's SPEC §5 T2 item 4: the tenant is not private-only (§3 fact 7), so any client may join the NAME of an os:
// topic as a public channel, and is acknowledged. What it joined carries nothing of ours: the bridge writes private
// rows only. The public subscribers are seen to be alive by a public row of the same topic — realtime.send said by
// the installer, the one way to such a row — before and after the bridge's messages pass them by.

export function deliveryNotOnAPublicChannel(aCase: Step): void {
  aCase("T2.4 a signed-in and an anonymous client that joined the same os: topic as a public channel receive nothing the bridge sends: both are acknowledged and ready by public marks; then the private control is made ready through the door and receives a message through it; each public subscriber then receives a public message of its own, and holds nothing the door sent — the message, and every mark of the control's readiness", LOOK_MS, () =>
    inAScene(async (scene) => {
      const topic = `os:${aTopicName()}`;
      const publicly = scene.byThePlatform("public");
      const joined = [await scene.signedIn(topic, "public"), scene.anonymous(topic, "public")];
      for (const subscriber of joined) await ready(subscriber, publicly);

      const control = await scene.signedIn(topic, "private");
      const marks = await ready(control, scene.throughTheDoor);
      const message = aMessage(topic, "look", { for: "those who may read" });
      expect(await scene.throughTheDoor(message)).toBe(ALLOWED);
      await expectDelivered(control, message);

      for (const subscriber of joined) await expectAliveAndWithout(subscriber, publicly, [...marks, message.mark]);
    }),
  );
}
