import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ALLOWED } from "../../separation/fixtures/attempts-forms.ts";
import { inAScene } from "../fixtures/delivery-scene.ts";
import { aMessage, aTopicName } from "../fixtures/delivery-senders.ts";
import { expectAliveAndWithout, expectDelivered, ready } from "../fixtures/delivery-subscriber.ts";

// Piece 9's SPEC §5 T2 item 3: the new topics beside the old. A dxb: message is sent the old system's way —
// realtime.send, said by the installer — and read under the old policy, which the chain's fifth file does not touch;
// an os: message goes through the door. The two topics of a case carry the same name after their prefix, so that
// nothing but the prefix holds them apart.

export function deliveryOsAndDxbApart(aCase: Step): void {
  // The half that rests on nothing of the chain's fifth file: it is green without it, and says the instrument works.
  aCase("T2.3 the old half by itself: a signed-in client on a private dxb: topic, once ready, receives what realtime.send wrote on it as the installer — by its mark, under its event, with a payload equal to what was sent and one key more, `id`, of a uuid's form", LOOK_MS, () =>
    inAScene(async (scene) => {
      const topic = `dxb:${aTopicName()}`;
      const reader = await scene.signedIn(topic, "private");
      await ready(reader, scene.byThePlatform("private"));
      const message = aMessage(topic, "INSERT", { table: "task_events", record: { status: "done" } });
      expect(await scene.byThePlatform("private")(message)).toBe(ALLOWED);
      await expectDelivered(reader, message);
    }),
  );

  aCase("T2.3 a dxb: message reaches its subscriber and not the os: one: it arrives at the ready dxb: reader; the ready os: reader then receives a message of its own through the door, is watched, and holds nothing sent on the dxb: topic — the message, and every mark of the dxb: reader's readiness", LOOK_MS, () =>
    inAScene(async (scene) => {
      const name = aTopicName();
      const os = await scene.signedIn(`os:${name}`, "private");
      await ready(os, scene.throughTheDoor);
      const dxb = await scene.signedIn(`dxb:${name}`, "private");
      const marks = await ready(dxb, scene.byThePlatform("private"));
      const message = aMessage(dxb.topic, "look", { of: "the old system" });
      expect(await scene.byThePlatform("private")(message)).toBe(ALLOWED);
      await expectDelivered(dxb, message);
      await expectAliveAndWithout(os, scene.throughTheDoor, [...marks, message.mark]);
    }),
  );

  aCase("T2.3 an os: message reaches its subscriber and not the dxb: one: it arrives at the ready os: reader, whole and with its row's id; the ready dxb: reader then receives a message of its own by realtime.send, is watched, and holds nothing the door sent — the message, and every mark of the os: reader's readiness", LOOK_MS, () =>
    inAScene(async (scene) => {
      const name = aTopicName();
      // The dxb: reader stands ready before the door sends anything on the os: topic of the same name.
      const dxb = await scene.signedIn(`dxb:${name}`, "private");
      await ready(dxb, scene.byThePlatform("private"));
      const os = await scene.signedIn(`os:${name}`, "private");
      const marks = await ready(os, scene.throughTheDoor);
      const message = aMessage(os.topic, "look", { of: "the foundation" });
      expect(await scene.throughTheDoor(message)).toBe(ALLOWED);
      await expectDelivered(os, message, await scene.rowIdOf(message));
      await expectAliveAndWithout(dxb, scene.byThePlatform("private"), [...marks, message.mark]);
    }),
  );
}
