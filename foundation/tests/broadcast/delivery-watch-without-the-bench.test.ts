import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { ALLOWED } from "../separation/fixtures/attempts-forms.ts";
import { aMark, type Message, type Send } from "./fixtures/delivery-senders.ts";
import { expectAliveAndWithout, expectWatchedWithout, type Received, type Status, type Subscriber } from "./fixtures/delivery-subscriber.ts";
import { aWatch } from "./fixtures/delivery-watch.ts";

// The rule "not delivered" of piece 9's delivery cases (fixtures/delivery-subscriber.ts), seen able to go red — with
// no bench and no instance. The subscriber here is of this file's own making: the interface the helpers read, fed by
// timers. A message "arrives" when this file says so, so a forbidden one can be made to come AFTER the closing one —
// what no case on the bench can arrange, and what the helper must still catch.

/** How long after it is sent the subscriber's own closing message arrives here. */
const CLOSING_ARRIVES_AFTER_MS = 5;
/** How long after the closing message the late thing — a forbidden message, a status — comes: well inside the watch of 500 ms. */
const LATE_BY_MS = 100;

type Fed = {
  subscriber: Subscriber;
  /** A message carrying the mark arrives now, under the event "look". */
  receives(mark: string): void;
  /** The subscription is given this status now, for this reason when one is said. */
  isGiven(status: string, reason?: string): void;
  /** A way of sending that reaches this subscriber: the message arrives a moment later, with an id as a row's message has one — and `then` runs as it does. */
  itsOwn(then?: () => void): Send;
};

/** The reason the refused subscribers of this file were refused for. */
const MAY_NOT_READ = "Unauthorized: You do not have permissions to read from this Channel topic: os:no-bench";

/** A subscriber that was given `statuses` — a CHANNEL_ERROR for the reason above — and holds nothing: what the helpers read, and the hands that feed it. */
function aSubscriberOfOurOwn(...statuses: string[]): Fed {
  const given = aWatch<Status>();
  const received = aWatch<Received>();
  const isGiven = (status: string, reason?: string): void => given.note({ status, reason, afterMs: Math.round(performance.now()) });
  const arrives = (event: string, payload: unknown): void => received.note({ event, payload, at: performance.now() });
  for (const status of statuses) isGiven(status, status === "CHANNEL_ERROR" ? MAY_NOT_READ : undefined);
  return {
    subscriber: {
      name: "a subscriber of this file's own making",
      topic: "os:no-bench",
      statuses: given.seen,
      received: received.seen,
      status: (wanted, withinMs) => given.first(wanted, withinMs),
      arrival: (marks, withinMs) => received.first(({ payload }) => marks.some((mark) => JSON.stringify(payload).includes(mark)), withinMs),
      says: () => Promise.resolve("ok"),
    },
    receives: (mark) => arrives("look", { mark }),
    isGiven,
    itsOwn: (then = () => undefined) => (message: Message) => {
      setTimeout(() => {
        arrives(message.event, { ...(message.payload as object), id: randomUUID() });
        then();
      }, CLOSING_ARRIVES_AFTER_MS);
      return Promise.resolve(ALLOWED);
    },
  };
}

const later = (work: () => void): void => void setTimeout(work, LATE_BY_MS);

describe("piece 9 — the watch behind every \"did not receive\" of the delivery cases, without the bench: it can go red", () => {
  it("green: a subscriber acknowledged once, whose closing message arrives and to whom nothing forbidden comes, passes — and not before it was watched for 500 ms after the closing message; a message of another mark that arrives 100 ms after the closing one is not held against it", async () => {
    const fed = aSubscriberOfOurOwn("SUBSCRIBED");
    const [forbidden, another] = [aMark(), aMark()];
    let closedAt = 0;
    const closing = fed.itsOwn(() => {
      closedAt = performance.now();
      later(() => fed.receives(another));
    });
    await expectAliveAndWithout(fed.subscriber, closing, [forbidden]);
    // A timer may fire a millisecond early by this clock: 495 ms is the watch, seen.
    expect(performance.now() - closedAt).toBeGreaterThanOrEqual(495);
    expect(fed.subscriber.received).toHaveLength(2);
  });

  it("red: a forbidden message that arrives 100 ms AFTER the closing message fails the helper — \"received what was not for it\"", async () => {
    const fed = aSubscriberOfOurOwn("SUBSCRIBED");
    const forbidden = aMark();
    const closing = fed.itsOwn(() => later(() => fed.receives(forbidden)));
    await expect(expectAliveAndWithout(fed.subscriber, closing, [forbidden])).rejects.toThrow("received what was not for it");
  });

  it("red: a forbidden message held already, before the closing message was sent, fails the helper the same", async () => {
    const fed = aSubscriberOfOurOwn("SUBSCRIBED");
    const forbidden = aMark();
    fed.receives(forbidden);
    await expect(expectAliveAndWithout(fed.subscriber, fed.itsOwn(), [forbidden])).rejects.toThrow("received what was not for it");
  });

  it.each(["CLOSED", "CHANNEL_ERROR", "TIMED_OUT", "SUBSCRIBED"])("red: the status %s given 100 ms after the closing message, inside the watch, fails the helper though nothing forbidden came — \"was given a status while it was watched\"", async (status) => {
    const fed = aSubscriberOfOurOwn("SUBSCRIBED");
    const closing = fed.itsOwn(() => later(() => fed.isGiven(status)));
    await expect(expectAliveAndWithout(fed.subscriber, closing, [aMark()])).rejects.toThrow("was given a status while it was watched");
  });

  it("red: a subscriber that left and came back BEFORE its closing message — CLOSED, then SUBSCRIBED again — fails the helper though nothing changed inside the watch: it was not watching throughout", async () => {
    const fed = aSubscriberOfOurOwn("SUBSCRIBED", "CLOSED", "SUBSCRIBED");
    await expect(expectAliveAndWithout(fed.subscriber, fed.itsOwn(), [aMark()])).rejects.toThrow(/saw SUBSCRIBED @\d+ms, CLOSED @\d+ms, SUBSCRIBED @\d+ms/);
  });

  it("red: a subscriber whose closing message never arrives fails the helper — it is not said to be alive", { timeout: 10_000 }, async () => {
    const fed = aSubscriberOfOurOwn("SUBSCRIBED");
    const neverArrives: Send = () => Promise.resolve(ALLOWED);
    await expect(expectAliveAndWithout(fed.subscriber, neverArrives, [aMark()])).rejects.toThrow(/did not receive "own" [0-9a-f]{12} within 3000 ms/);
  });

  it("the refused subscriber's half — it has no closing message of its own: given CHANNEL_ERROR and nothing after, with nothing arriving, it passes after 500 ms; a forbidden message 100 ms into the watch fails it", async () => {
    const silent = aSubscriberOfOurOwn("CHANNEL_ERROR");
    const began = performance.now();
    await expectWatchedWithout(silent.subscriber, [aMark()]);
    expect(performance.now() - began).toBeGreaterThanOrEqual(495);

    const reached = aSubscriberOfOurOwn("CHANNEL_ERROR");
    const forbidden = aMark();
    later(() => reached.receives(forbidden));
    await expect(expectWatchedWithout(reached.subscriber, [forbidden])).rejects.toThrow("received what was not for it");
  });

  it.each([
    ["CHANNEL_ERROR", MAY_NOT_READ],
    ["TIMED_OUT", undefined],
    ["CLOSED", undefined],
  ])("green: a refused subscriber that is refused again 100 ms into the watch — %s, as the library reports a refused join asked again — passes: it is the same refusal", async (status, reason) => {
    const refused = aSubscriberOfOurOwn("CHANNEL_ERROR");
    later(() => refused.isGiven(status, reason));
    await expectWatchedWithout(refused.subscriber, [aMark()]);
    expect(refused.subscriber.statuses.map((given) => given.status)).toEqual(["CHANNEL_ERROR", status]);
  });

  it("red: a refused subscriber that gains SUBSCRIBED 100 ms into the watch fails — \"never acknowledged, was given more than the same refusal\"; and so does one given a CHANNEL_ERROR for another reason", async () => {
    const acknowledged = aSubscriberOfOurOwn("CHANNEL_ERROR");
    later(() => acknowledged.isGiven("SUBSCRIBED"));
    await expect(expectWatchedWithout(acknowledged.subscriber, [aMark()])).rejects.toThrow("never acknowledged, was given more than the same refusal while it was watched");

    const otherwise = aSubscriberOfOurOwn("CHANNEL_ERROR");
    later(() => otherwise.isGiven("CHANNEL_ERROR", "the socket broke"));
    await expect(expectWatchedWithout(otherwise.subscriber, [aMark()])).rejects.toThrow("never acknowledged, was given more than the same refusal while it was watched");
  });
});
