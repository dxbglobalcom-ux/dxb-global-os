import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ALLOWED } from "../../separation/fixtures/attempts-forms.ts";
import { inAScene } from "../fixtures/delivery-scene.ts";
import { aMessage, aTopicName } from "../fixtures/delivery-senders.ts";
import { expectAliveAndWithout, expectDelivered, expectSaidArrived, ready, saidAndWitnessed } from "../fixtures/delivery-subscriber.ts";

// Piece 9's SPEC §9, added to T2: a client can say a broadcast itself (`channel.send`), and no door of os is asked.
// On the private os: topic nothing lets a client write — the send policies name os_owner alone — so what a signed-in
// client says there reaches nobody and writes no row, though the library answers "ok" (measured: the library answers
// before the service has judged anything). On a public channel a client's send IS delivered, to those joined to that
// public channel: the name `os:<x>`, and `private:os:<x>` beside it, are joined publicly by an anonymous and by a
// signed-in client, each says a broadcast, the other receives it — and the private subscriber of os:<x> does not.
// The sender is asked too: the service sends a client's broadcast back to it when its channel was joined with
// `self: true`, so "reaches nobody" is asked of a sender that joined so as well — and the control shows such an echo
// where there is one, on a public channel.

export function deliveryNotByAClientsOwnSend(aCase: Step): void {
  aCase("T2+ a second signed-in client's own send on the private os: topic reaches nobody and writes no row: two signed-in clients are ready on the topic; the second says a broadcast on its channel and is answered \"ok\"; a message through the door then arrives at both — the second stood subscribed, and was given no other status — and the topic holds that one row more and no other; the first then receives a message of its own through the door, is watched, and holds nothing of what the second said — and the second, the sender, is asked the same way and holds nothing of it either", LOOK_MS, () =>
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
      const rowId = await scene.rowIdOf(meanwhile);
      await expectDelivered(first, meanwhile, rowId);
      await expectDelivered(second, meanwhile, rowId);
      expect(second.statuses.map(({ status }) => status)).toEqual(["SUBSCRIBED"]);
      expect(await scene.rowsOn(topic), "rows on the topic, the door's message one more and the client's none").toBe(rowsBefore + 1);

      await expectAliveAndWithout(first, scene.throughTheDoor, [forged.mark]);
      expect(await scene.rowsOn(topic), "rows on the topic, the first's own message one more").toBe(rowsBefore + 2);
      await expectAliveAndWithout(second, scene.throughTheDoor, [forged.mark]);
      expect(await scene.rowsOn(topic), "rows on the topic, the sender's own message one more").toBe(rowsBefore + 3);
    }),
  );

  aCase("T2+ the same send by a signed-in client whose channel was joined with the broadcast option self: true still brings the sender nothing, and nobody else anything: it and a second signed-in client are ready on the private os: topic; it says a broadcast on its channel and is answered \"ok\"; the sender, and then the other client, each receive a message of their own through the door, are watched, and hold nothing of what was said; the topic holds those two rows more and no other", LOOK_MS, () =>
    inAScene(async (scene) => {
      const topic = `os:${aTopicName()}`;
      const other = await scene.signedIn(topic, "private");
      const otherMarks = await ready(other, scene.throughTheDoor);
      const sender = await scene.signedIn(topic, "private", { self: true });
      const senderMarks = await ready(sender, scene.throughTheDoor);
      const rowsBefore = otherMarks.length + senderMarks.length;

      const forged = aMessage(topic, "look", { said: "by a client that asks its own broadcasts back" });
      expect(await sender.says(forged)).toBe("ok");

      // The sender first: it is the one this case is about, and a failure names it.
      await expectAliveAndWithout(sender, scene.throughTheDoor, [forged.mark]);
      await expectAliveAndWithout(other, scene.throughTheDoor, [forged.mark]);
      expect(await scene.rowsOn(topic), "rows on the topic, the two closing messages more and the client's none").toBe(rowsBefore + 2);
    }),
  );

  aCase("T2+ the control of the sender's silence — an echo is seen where there is one: on the public channel named os:<x> a signed-in client joined with self: true says a broadcast, is answered \"ok\", and receives its own message, whole and with no key added; an anonymous client on that channel receives it too", LOOK_MS, () =>
    inAScene(async (scene) => {
      const topic = `os:${aTopicName()}`;
      const publicly = scene.byThePlatform("public");
      const sender = await scene.signedIn(topic, "public", { self: true });
      await ready(sender, publicly);
      const witness = scene.anonymous(topic, "public");
      await ready(witness, publicly);

      const said = aMessage(topic, "said", { by: "a client that asks its own broadcasts back" });
      expect(await sender.says(said)).toBe("ok");
      await expectSaidArrived(witness, said);
      await expectSaidArrived(sender, said);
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
