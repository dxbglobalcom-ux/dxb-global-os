import { expect } from "vitest";
import { ALLOWED } from "../../separation/fixtures/attempts-forms.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { THE_CEOS, rowsAlone, thePrincipals } from "../../principals/fixtures/the-principals.ts";
import { aMessage, aTopicName } from "../../broadcast/fixtures/delivery-senders.ts";
import { expectDelivered, ready, timesReceived } from "../../broadcast/fixtures/delivery-subscriber.ts";
import type { Account } from "../fixtures/the-platform.ts";
import { askedTheDoor, inATopicScene, whoseSession } from "../fixtures/the-topic-clients.ts";

// Piece 16's SPEC §5 T1.6: the same CEO on two clients. He signs in twice with his own password — two sessions of the
// sign-in service at once, one sign-in: the one his row holds. Each client asks the door through the platform's own
// library, in the schema os, as his screen will, and is answered true; both join one private os: topic and are made
// ready; then one "look" sent by a door of os through os.broadcast reaches both, whole and with its row's id — and,
// once a closing message has reached both too, each holds it exactly once.

export function hisTwoClients(aCase: Step, theSecondAccount: () => Account): void {
  aCase('T1.6 the same CEO on two clients: two sessions of his at once — two session ids, one sign-in, his row\'s — each asks the door (rpc/fn_is_ceo in the schema os, by the platform\'s library) and is answered 200 true; both join one private os: topic and are made ready; one "look" a door of os sent through os.broadcast reaches both, whole, with its row\'s id, and each holds it exactly once', LOOK_MS, () =>
    inATopicScene(theSecondAccount(), async (scene) => {
      const hisSignIn = rowsAlone(await thePrincipals()).find((row) => row.id === THE_CEOS)?.sign_in;
      const first = await scene.his();
      const second = await scene.his();
      const [one, two] = [whoseSession(first.session), whoseSession(second.session)];
      expect({ first: one.sub, second: two.sub }, "both sessions are the sign-in his row holds").toEqual({ first: hisSignIn, second: hisSignIn });
      expect(typeof one.sessionId === "string" && typeof two.sessionId === "string" && one.sessionId !== two.sessionId, "two sessions, not one").toBe(true);
      expect([await askedTheDoor(first.client), await askedTheDoor(second.client)]).toEqual(["200 true", "200 true"]);

      const topic = `os:${aTopicName()}`;
      const onTheFirst = scene.joined(first.client, "his first client", topic);
      const onTheSecond = scene.joined(second.client, "his second client", topic);
      await ready(onTheFirst, scene.throughTheDoor);
      await ready(onTheSecond, scene.throughTheDoor);
      const look = aMessage(topic, "look", { for: "both of his clients" });
      expect(await scene.throughTheDoor(look)).toBe(ALLOWED);
      const rowId = await scene.rowIdOf(look);
      await expectDelivered(onTheFirst, look, rowId);
      await expectDelivered(onTheSecond, look, rowId);
      const closing = aMessage(topic, "closing");
      expect(await scene.throughTheDoor(closing)).toBe(ALLOWED);
      const closingRow = await scene.rowIdOf(closing);
      await expectDelivered(onTheFirst, closing, closingRow);
      await expectDelivered(onTheSecond, closing, closingRow);
      expect([timesReceived(onTheFirst, look.mark), timesReceived(onTheSecond, look.mark)]).toEqual([1, 1]);
    }),
  );
}
