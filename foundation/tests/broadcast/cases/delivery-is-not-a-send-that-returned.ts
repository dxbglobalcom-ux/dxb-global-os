import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ALLOWED } from "../../separation/fixtures/attempts-forms.ts";
import { inAScene } from "../fixtures/delivery-scene.ts";
import { aScalarMessage, aTopicName } from "../fixtures/delivery-senders.ts";
import { expectAliveAndWithout, ready } from "../fixtures/delivery-subscriber.ts";

// Piece 9's SPEC §5 T2 item 5: why delivery is never read off a send. The platform's realtime.send answers without
// error for a payload it cannot write (§3 fact 4): nothing is written and nobody is told. Here nobody can be the
// control — no one receives it — so the silence is held by the count of rows, read in SQL, and by the subscriber's
// own message arriving afterwards. os.broadcast, given the same topic, event and payload through the door, fails.

/** os.broadcast's refusal of a payload that is no object, word for word (SPEC §4.2: SQLSTATE 22023). */
const OS_BROADCAST_REFUSES = "22023 os.broadcast: the payload is an object";

export function deliveryIsNotASendThatReturned(aCase: Step): void {
  aCase("T2.5 a send that returns without error is not delivery: realtime.send with a scalar payload on an os: topic answers without error, writes no row, and the ready subscriber of that topic receives nothing of it — it then receives a message of its own and is watched; the door, given the same topic, event and payload, fails with 22023, writes no row and nothing of it is received either, asked the same way", LOOK_MS, () =>
    inAScene(async (scene) => {
      const topic = `os:${aTopicName()}`;
      const reader = await scene.signedIn(topic, "private");
      const marks = await ready(reader, scene.throughTheDoor);
      // The count sees this topic's rows: every mark of the readiness is one.
      expect(await scene.rowsOn(topic), "rows on the topic, one for each mark of the readiness").toBe(marks.length);

      const swallowed = aScalarMessage(topic, "look");
      expect(await scene.byThePlatform("private")(swallowed)).toBe(ALLOWED);
      expect(await scene.rowsOn(topic), "rows on the topic after realtime.send answered").toBe(marks.length);
      await expectAliveAndWithout(reader, scene.throughTheDoor, [swallowed.mark]);
      expect(await scene.rowsOn(topic), "rows on the topic, the reader's own message one more").toBe(marks.length + 1);

      const refused = aScalarMessage(topic, "look");
      expect(await scene.throughTheDoor(refused)).toBe(OS_BROADCAST_REFUSES);
      expect(await scene.rowsOn(topic), "rows on the topic after the door failed").toBe(marks.length + 1);
      await expectAliveAndWithout(reader, scene.throughTheDoor, [swallowed.mark, refused.mark]);
    }),
  );
}
