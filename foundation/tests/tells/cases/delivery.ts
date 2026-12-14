import { expect } from "vitest";
import { inAScene } from "../../broadcast/fixtures/delivery-scene.ts";
import { startsNow, type Message } from "../../broadcast/fixtures/delivery-senders.ts";
import { ANSWERED_WITHIN_MS, expectDelivered, expectWatchedWithout, ready, saw } from "../../broadcast/fixtures/delivery-subscriber.ts";
import { ACCEPTED, answered, type Act } from "../../fixed/fixtures/the-guards-road.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { asExpected } from "../../shape/fixtures/the-owners-acts.ts";
import { company, inserted as aRowOfTheShape } from "../../shape/fixtures/the-shape.ts";
import { THE_SHARED_TOPIC, theCompanysTopic, writtenOn } from "../fixtures/the-looks.ts";
import { THE_TESTS_ACTOR, THE_WORD, committedByTheOwner, keysOf } from "../fixtures/the-rows.ts";
import { told, type Told } from "../fixtures/the-writer.ts";

// Piece 19's SPEC §5 T4.8 — delivery (§2 decisions 17 and 18; SPEC §3, "Delivery, once"), with real clients as piece 9's
// delivery cases have them (broadcast/fixtures/delivery-scene.ts): a subscriber signed in as him — the identity the
// bench's `ceo` bound to the CEO's row — on a private channel, made ready by marks the platform's own sender writes. The
// writer is called in a transaction of the owner's that is committed; its look, read on its topic before the commit,
// is what the subscriber is asked for: the event `look`, a payload with nothing of the event in it, to which the row's
// id is added. On a company's topic, on os:shared, and after a burst of three hundred in one commit — what the service
// sends on past its own limit is not held here (SPEC §7), the later single look is. The anonymous role is refused the
// topic, by the status and the reason its subscription is given, never by a silence. Events committed here stay: the
// instance is the test's own (SPEC §7).

const MAY_NOT_READ = /Unauthorized.*permissions to read/;

/** A brand committed by the owner under the key given: a company whose topic a subscriber can join. */
async function aBrandCommitted(key: string): Promise<void> {
  const acts: Act[] = [["a brand", aRowOfTheShape("companies", company(key, "brand")), ACCEPTED]];
  expect(await committedByTheOwner((owner) => answered(owner, acts))).toEqual(asExpected(acts));
}

/** The writer told in a transaction of the owner's that is committed: its one look, read on its topic before the commit, as the message a subscriber is asked for by its id. */
const aLookCommitted = (said: Told, topic: string): Promise<Message> =>
  committedByTheOwner(async (owner) => {
    const { written } = await writtenOn(owner, [topic], () => told(owner, said));
    expect(written.map((row) => row.event), "the one look the call wrote").toEqual(["look"]);
    const look: Message = { topic, event: "look", mark: String(written[0]?.id), payload: {} };
    startsNow(look);
    return look;
  });

/** What a case tells the writer: the test's word and actor, the company given, a payload whose content no look may carry. */
const anEventOf = (company: string | null): Told => ({ type: THE_WORD, actor: THE_TESTS_ACTOR, company, client: null, payload: '{"state": "done", "count": 3}', alert: false });

export function delivery(aCase: Step): void {
  aCase("T4.8 delivery on a company's topic: a subscriber signed in as him on os:company:<a brand's key>, ready, receives the look of the brand's event once its transaction commits — the event look, the payload the row's id and nothing of the event; an anonymous client on the same private topic is refused it — CHANNEL_ERROR, for the reason that it may not read the topic — and, watched once the look has arrived at him, holds nothing: neither the look nor any mark", LOOK_MS, () =>
    inAScene(async (scene) => {
      const K = keysOf(8, 1);
      await aBrandCommitted(K(1));
      const topic = theCompanysTopic(K(1));
      const refused = scene.anonymous(topic, "private");
      const reader = await scene.signedIn(topic, "private");
      const marks = await ready(reader, scene.byThePlatform("private"));
      const look = await aLookCommitted(anEventOf(K(1)), topic);
      await expectDelivered(reader, look, look.mark);
      const answer = await refused.status(() => true, ANSWERED_WITHIN_MS);
      expect(answer?.status, `${refused.name} saw ${saw(refused)}`).toBe("CHANNEL_ERROR");
      expect(answer?.reason).toMatch(MAY_NOT_READ);
      await expectWatchedWithout(refused, [...marks, look.mark]);
      expect(refused.received).toEqual([]);
    }),
  );

  aCase("T4.8 delivery on os:shared: a subscriber signed in as him on os:shared, ready, receives the look of an event that names no company once its transaction commits — the event look, the payload the row's id alone", LOOK_MS, () =>
    inAScene(async (scene) => {
      const reader = await scene.signedIn(THE_SHARED_TOPIC, "private");
      await ready(reader, scene.byThePlatform("private"));
      const look = await aLookCommitted(anEventOf(null), THE_SHARED_TOPIC);
      await expectDelivered(reader, look, look.mark);
    }),
  );

  aCase("T4.8 after a burst a later look still arrives: a subscriber signed in as him on a brand's topic, ready; three hundred events of the brand committed in one transaction; then one more, committed on its own — its look arrives at him, the event look, the payload the row's id alone", LOOK_MS, () =>
    inAScene(async (scene) => {
      const K = keysOf(8, 3);
      await aBrandCommitted(K(1));
      const topic = theCompanysTopic(K(1));
      const reader = await scene.signedIn(topic, "private");
      await ready(reader, scene.byThePlatform("private"));
      const burst = await committedByTheOwner(async (owner) => {
        const numbers: number[] = [];
        for (let nth = 0; nth < 300; nth += 1) numbers.push(await told(owner, anEventOf(K(1))));
        return numbers;
      });
      expect(new Set(burst).size, "three hundred events, committed together").toBe(300);
      const later = await aLookCommitted(anEventOf(K(1)), topic);
      await expectDelivered(reader, later, later.mark);
    }),
  );
}
