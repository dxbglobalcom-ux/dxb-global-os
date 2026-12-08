import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ALLOWED } from "../../separation/fixtures/attempts-forms.ts";
import { inAScene } from "../fixtures/delivery-scene.ts";
import { aMessage, aTopicName } from "../fixtures/delivery-senders.ts";
import { expectAliveAndWithout, expectDelivered, ready, timesReceived } from "../fixtures/delivery-subscriber.ts";

// Piece 9's SPEC §5 T2 item 1: delivery itself. The sender is the trial door — a door of os_owner — called by
// os_engine on its own session; the reader is his client — since piece 16 the identity the bench's `ceo` bound to the CEO's row — on a private channel, as the dashboard joins.
// The send's answer and the row it wrote are read in SQL and stand beside the arrival; neither stands for it. What
// arrives is compared whole: the payload as it was sent and exactly one key more — `id`, the id of the row.

export function deliveryToASignedInClient(aCase: Step): void {
  aCase("T2.1 a signed-in client on a private os: topic receives what a door of os_owner sent from os_engine's own session: once ready — acknowledged, and a mark sent after that arrived — it receives the message by its mark, under its event, with a payload equal to what was sent and one key more, `id`, the id of the row the send wrote — no other key more, none less; the send answered without error and wrote one row, and the arrival is asked apart from both", LOOK_MS, () =>
    inAScene(async (scene) => {
      const topic = `os:${aTopicName()}`;
      const reader = await scene.signedIn(topic, "private");
      const marks = await ready(reader, scene.throughTheDoor);
      // The instrument is seen to count: every mark of the readiness is a row of this topic, and of no other.
      expect(await scene.rowsOn(topic), "rows on the topic, one for each mark of the readiness").toBe(marks.length);
      const message = aMessage(topic, "look", { row: "engine", observed: "answers", beats: 3, parts: ["a", { deep: true }] });
      expect(await scene.throughTheDoor(message)).toBe(ALLOWED);
      expect(await scene.rowsOn(topic), "rows on the topic, the message's one more").toBe(marks.length + 1);
      await expectDelivered(reader, message, await scene.rowIdOf(message));
    }),
  );

  aCase("T2.1 five sends through the door, one after another, each reach both of two signed-in clients on the topic — the second of them joined after the first was ready — whole, with its row's id, and exactly once: each client then receives a closing message, is watched, and holds each of the five marks one time", LOOK_MS, () =>
    inAScene(async (scene) => {
      const topic = `os:${aTopicName()}`;
      const first = await scene.signedIn(topic, "private");
      await ready(first, scene.throughTheDoor);
      const second = await scene.signedIn(topic, "private");
      await ready(second, scene.throughTheDoor);
      const sent: string[] = [];
      for (let nth = 1; nth <= 5; nth += 1) {
        const message = aMessage(topic, "look", { nth });
        expect(await scene.throughTheDoor(message)).toBe(ALLOWED);
        const rowId = await scene.rowIdOf(message);
        await expectDelivered(first, message, rowId);
        await expectDelivered(second, message, rowId);
        sent.push(message.mark);
      }
      for (const client of [first, second]) {
        // Nothing is forbidden here: the closing message and the watch give a second copy the time to arrive.
        await expectAliveAndWithout(client, scene.throughTheDoor, []);
        expect(sent.map((mark) => timesReceived(client, mark)), client.name).toEqual([1, 1, 1, 1, 1]);
      }
    }),
  );
}
