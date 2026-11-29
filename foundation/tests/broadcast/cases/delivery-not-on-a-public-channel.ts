import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ALLOWED } from "../../separation/fixtures/attempts-forms.ts";
import { inAScene } from "../fixtures/delivery-scene.ts";
import { aMessage, aTopicName } from "../fixtures/delivery-senders.ts";
import { expectAliveAndWithout, expectDelivered, ready, saidAndWitnessed } from "../fixtures/delivery-subscriber.ts";

// Piece 9's SPEC §5 T2 item 4: the tenant is not private-only (§3 fact 7), so any client may join the NAME of an os:
// topic as a public channel, and is acknowledged. What it joined carries nothing of ours: os.broadcast writes private
// rows only. The public subscribers are seen to be alive by a public row of the same topic — realtime.send said by
// the installer, the one way to such a row — before and after the door's messages pass them by. And the other way
// (§9): what those two say on the public channel reaches each other — so it was said — and not the private control.
// The name `private:os:<x>`, joined publicly, is asked the same: a private message does not come out under it.

export function deliveryNotOnAPublicChannel(aCase: Step): void {
  aCase("T2.4 a signed-in and an anonymous client that joined the same os: topic as a public channel, and a signed-in and an anonymous client that joined the public channel named private:os:<x>, receive nothing the door sends: the four are acknowledged and ready by public marks; then the private control is made ready through the door and receives a message through it, whole and with its row's id; each of the four public subscribers then receives a public message of its own, is watched, and holds nothing the door sent — the message, and every mark of the control's readiness; the other way, each of the two says a broadcast of its own on the public channel, answered \"ok\" and received by the other, and the private control — which then receives a message of its own through the door and is watched — holds neither", LOOK_MS, () =>
    inAScene(async (scene) => {
      const topic = `os:${aTopicName()}`;
      const publicly = scene.byThePlatform("public");
      const [signedIn, anonymous] = [await scene.signedIn(topic, "public"), scene.anonymous(topic, "public")];
      const named = `private:${topic}`;
      const joined = [signedIn, anonymous, await scene.signedIn(named, "public"), scene.anonymous(named, "public")];
      for (const subscriber of joined) await ready(subscriber, publicly);

      const control = await scene.signedIn(topic, "private");
      const marks = await ready(control, scene.throughTheDoor);
      const message = aMessage(topic, "look", { for: "those who may read" });
      expect(await scene.throughTheDoor(message)).toBe(ALLOWED);
      await expectDelivered(control, message, await scene.rowIdOf(message));

      for (const subscriber of joined) await expectAliveAndWithout(subscriber, publicly, [...marks, message.mark]);

      const saidPublicly = [
        await saidAndWitnessed(signedIn, anonymous, { by: "the signed-in client" }),
        await saidAndWitnessed(anonymous, signedIn, { by: "the anonymous client" }),
      ];
      await expectAliveAndWithout(control, scene.throughTheDoor, saidPublicly);
    }),
  );
}
