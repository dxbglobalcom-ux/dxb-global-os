import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { inAScene } from "../fixtures/delivery-scene.ts";
import { aMessage, aTopicName, privatelyOverHttp } from "../fixtures/delivery-senders.ts";
import { expectAliveAndWithout, expectSaidArrived, ready } from "../fixtures/delivery-subscriber.ts";
import type { Bearer } from "../fixtures/the-clients.ts";

// Piece 9's second transport: a broadcast can be said over HTTP with no channel joined — the realtime service's own
// door behind the instance's API. It writes no row of realtime.messages; whether the message goes out is judged by
// the service, for the bearer, against the same send policies — which name os_owner alone. So what his token (piece 16:
// a signed-in client is his) or the anon key says there on a private os: topic reaches nobody, whatever status is answered: the
// status is the service's word about the request, pinned here as it answers it, and never taken for delivery. The
// control is the platform's service key, which passes row security and speaks on every topic — SPEC §8 names it.

/** The service's answer to a broadcast over HTTP, as measured on this bench, 2026-11-29 — the same for a bearer it lets speak and for one it does not. */
const TAKEN = 202;

/** Whoever holds no more than a page holds: what each is answered for a private message on an os: topic. */
const NOT_LET_SPEAK: [Bearer, number][] = [
  ["his access token", TAKEN],
  ["the anon key", TAKEN],
];

export function deliveryNotOverHttp(aCase: Step): void {
  for (const [bearer, answered] of NOT_LET_SPEAK) {
    aCase(`T2+ a private message said over HTTP on an os: topic with ${bearer} as the bearer reaches nobody and writes no row: the request is answered ${answered}; the ready private subscriber of the topic then receives the control — the same request with the service key as the bearer, answered ${TAKEN} — and a message of its own through the door, is watched, and holds nothing of what that bearer said; the topic holds that one row more and no other`, LOOK_MS, () =>
      inAScene(async (scene) => {
        const topic = `os:${aTopicName()}`;
        const reader = await scene.signedIn(topic, "private");
        const marks = await ready(reader, scene.throughTheDoor);

        const forged = aMessage(topic, "look", { said: "over HTTP, through no door" });
        expect(await privatelyOverHttp(bearer, forged)).toBe(answered);

        const control = aMessage(topic, "look", { said: "over HTTP, with the service key" });
        expect(await privatelyOverHttp("the service key", control)).toBe(TAKEN);
        await expectSaidArrived(reader, control);

        await expectAliveAndWithout(reader, scene.throughTheDoor, [forged.mark]);
        expect(await scene.rowsOn(topic), "rows on the topic, the reader's own message one more and the two requests' none").toBe(marks.length + 1);
      }),
    );
  }

  aCase(`T2+ a NAMED fact, not a wall — SPEC §8: the platform's service key speaks on every topic. A private message said over HTTP on an os: topic with the service key as the bearer IS delivered: the request is answered ${TAKEN}, the ready private subscriber receives it whole and with no key added, and no row is written for it`, LOOK_MS, () =>
    inAScene(async (scene) => {
      const topic = `os:${aTopicName()}`;
      const reader = await scene.signedIn(topic, "private");
      const marks = await ready(reader, scene.throughTheDoor);

      const said = aMessage(topic, "look", { said: "over HTTP, with the service key", parts: ["a", { deep: true }] });
      expect(await privatelyOverHttp("the service key", said)).toBe(TAKEN);
      await expectSaidArrived(reader, said);
      expect(await scene.rowsOn(topic), "rows on the topic, none for the request").toBe(marks.length);
    }),
  );
}
