import { expect } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { ALLOWED } from "../../separation/fixtures/attempts-forms.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { aMessage, aTopicName } from "../../broadcast/fixtures/delivery-senders.ts";
import { ANSWERED_WITHIN_MS, expectDelivered, expectWatchedWithout, ready, saw } from "../../broadcast/fixtures/delivery-subscriber.ts";
import type { Account } from "../fixtures/the-platform.ts";
import { askedTheDoor, inATopicScene, type TopicScene } from "../fixtures/the-topic-clients.ts";

// Piece 16's SPEC §5 T1.7 (§1: "the broadcast's read rule admits him alone on a private os: topic"): on one private
// os: topic he joins and receives; the second account — a session the platform issued, a token it signed — is refused;
// a client that holds the anon key alone is refused. A refusal is read off the status and the reason the subscription
// was given, never off a silence; and every moment a refused client "received nothing" is a moment in which his client,
// ready on the topic, received the message (the rules of evidence of broadcast/fixtures/delivery-subscriber.ts).

// The stable part of the service's sentence (measured whole: "Unauthorized: You do not have permissions to read from
// this Channel topic: <the topic>").
const MAY_NOT_READ = /Unauthorized.*permissions to read/;

/** A client that is not his asks for his private topic and is refused, while his client on it receives what the door sends. */
async function refusedBeside(scene: TopicScene, who: string, client: SupabaseClient): Promise<void> {
  const topic = `os:${aTopicName()}`;
  const control = scene.joined((await scene.his()).client, "his client", topic);
  const marks = await ready(control, scene.throughTheDoor);
  const refused = scene.joined(client, who, topic);
  const answer = await refused.status(() => true, ANSWERED_WITHIN_MS);
  expect(answer?.status, `${refused.name} saw ${saw(refused)}`).toBe("CHANNEL_ERROR");
  expect(answer?.reason).toMatch(MAY_NOT_READ);
  const meanwhile = aMessage(topic, "look", { while: `${who} stood refused` });
  expect(await scene.throughTheDoor(meanwhile)).toBe(ALLOWED);
  await expectDelivered(control, meanwhile, await scene.rowIdOf(meanwhile));
  // Waiting FOR the acknowledgement it must not get, to the end of the bound that began when it subscribed.
  expect(await refused.status(({ status }) => status === "SUBSCRIBED", ANSWERED_WITHIN_MS), `${refused.name} saw ${saw(refused)}`).toBeUndefined();
  await expectWatchedWithout(refused, [...marks, meanwhile.mark]);
  expect([...new Set(refused.statuses.map(({ status }) => status))], saw(refused)).toEqual(["CHANNEL_ERROR"]);
  expect(refused.received).toEqual([]);
}

export function thePrivateTopic(aCase: Step, theSecondAccount: () => Account): void {
  aCase('T1.7 on a private os: topic he joins — acknowledged and made ready — and receives a "look" a door of os sent through os.broadcast, whole, with its row\'s id', LOOK_MS, () =>
    inATopicScene(theSecondAccount(), async (scene) => {
      const topic = `os:${aTopicName()}`;
      const his = scene.joined((await scene.his()).client, "his client", topic);
      await ready(his, scene.throughTheDoor);
      const look = aMessage(topic, "look", { for: "him" });
      expect(await scene.throughTheDoor(look)).toBe(ALLOWED);
      await expectDelivered(his, look, await scene.rowIdOf(look));
    }),
  );

  aCase(`T1.7 the second account — made by the test with the admin key, signed in with its own password; the door answers it 200 false — is refused his private topic: CHANNEL_ERROR, for the reason that it may not read the topic, never acknowledged within ${ANSWERED_WITHIN_MS} ms; a look through the door reaches his ready client meanwhile; the refused client is watched and holds nothing`, LOOK_MS, () =>
    inATopicScene(theSecondAccount(), async (scene) => {
      const second = await scene.theSecondAccounts();
      expect(await askedTheDoor(second.client)).toBe("200 false");
      await refusedBeside(scene, "the second account's client", second.client);
    }),
  );

  aCase(`T1.7 a client that holds the anon key alone is refused his private topic: CHANNEL_ERROR, for the reason that it may not read the topic, never acknowledged within ${ANSWERED_WITHIN_MS} ms; a look through the door reaches his ready client meanwhile; the refused client is watched and holds nothing`, LOOK_MS, () =>
    inATopicScene(theSecondAccount(), async (scene) => {
      await refusedBeside(scene, "an anonymous client", scene.anonymous());
    }),
  );
}
