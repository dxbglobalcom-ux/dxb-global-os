import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ALLOWED } from "../../separation/fixtures/attempts-forms.ts";
import { inAScene } from "../fixtures/delivery-scene.ts";
import { aMessage, aTopicName } from "../fixtures/delivery-senders.ts";
import { expectAliveAndWithout, expectDelivered, ready, saidAndWitnessed } from "../fixtures/delivery-subscriber.ts";

// Piece 9's SPEC §9, added to T2: a client can say a broadcast itself (`channel.send`), and no door of os is asked.
// On the private os: topic nothing lets a client write — the send policies name os_owner alone — so what a signed-in
// client says there reaches nobody and writes no row, though the library answers "ok" (measured: the library answers
// before the service has judged anything). On a public channel a client's send IS delivered, to those joined to that
// public channel: the name `os:<x>`, and `private:os:<x>` beside it, are joined publicly by an anonymous and by a
// signed-in client, each says a broadcast, the other receives it — and the private subscriber of os:<x> does not.

export function deliveryNotByAClientsOwnSend(aCase: Step): void {
  aCase("T2+ a second signed-in client's own send on the private os: topic reaches nobody and writes no row: two signed-in clients are ready on the topic; the second says a broadcast on its channel and is answered \"ok\"; a message through the door then arrives at both — the second stood subscribed, and was given no other status — and the topic holds that one row more and no other; the first then receives a message of its own through the door, and holds nothing of what the second said", LOOK_MS, () =>
    inAScene(async (scene) => {
      const topic = `os:${aTopicName()}`;
      const first = await scene.signedIn(topic, "private");
      const firstMarks = await ready(first, scene.throughTheDoor);
      const second = await scene.signedIn(topic, "private");
      const secondMarks = await ready(second, scene.throughTheDoor);
      const rowsBefore = firstMarks.length + secondMarks.length;
      expect(await scene.rowsOn(topic), "rows on the topic, one for each mark of the two readinesses").toBe(rowsBefore);

      const forged = aMessage(topic, "look", { said: "by a client, through no door" });
      expect(await second.says(forged)).toBe("ok");

      const meanwhile = aMessage(topic, "look", { said: "by the door" });
      expect(await scene.throughTheDoor(meanwhile)).toBe(ALLOWED);
      await expectDelivered(first, meanwhile);
      await expectDelivered(second, meanwhile);
      expect(second.statuses.map(({ status }) => status)).toEqual(["SUBSCRIBED"]);
      expect(await scene.rowsOn(topic), "rows on the topic, the door's message one more and the client's none").toBe(rowsBefore + 1);

      await expectAliveAndWithout(first, scene.throughTheDoor, [forged.mark]);
      expect(await scene.rowsOn(topic), "rows on the topic, the first's own message one more").toBe(rowsBefore + 2);
    }),
  );

  aCase("T2+ public sends on a channel named os:<x> and on one named private:os:<x>, by an anonymous and by a signed-in client, do not reach the private subscriber of os:<x>: on each of the two names both clients are ready on the public channel, each says a broadcast answered \"ok\" and the other receives it; the ready private subscriber then receives a message of its own through the door, and holds none of the four", LOOK_MS, () =>
    inAScene(async (scene) => {
      const topic = `os:${aTopicName()}`;
      const reader = await scene.signedIn(topic, "private");
      await ready(reader, scene.throughTheDoor);

      const publicly = scene.byThePlatform("public");
      const saidPublicly: string[] = [];
      for (const named of [topic, `private:${topic}`]) {
        const anonymous = scene.anonymous(named, "public");
        await ready(anonymous, publicly);
        const signedIn = await scene.signedIn(named, "public");
        await ready(signedIn, publicly);
        saidPublicly.push(await saidAndWitnessed(anonymous, signedIn, { by: "the anonymous client" }));
        saidPublicly.push(await saidAndWitnessed(signedIn, anonymous, { by: "the signed-in client" }));
      }
      await expectAliveAndWithout(reader, scene.throughTheDoor, saidPublicly);
    }),
  );
}
