// A subscriber, and the rules of evidence of piece 9's SPEC §5 T2. It records every status its subscription was
// given, with its time, and every broadcast it received — and a case asks it about marks only.
//   Ready is not acknowledged (§3 fact 8): a subscriber is ready once it was acknowledged AND a mark sent after that
//     has arrived. Marks go every 250 ms, for 10 s at most; one that is not ready by then fails with what it saw.
//   Delivered is said of the mark, the event and the payload's content.
//   Not delivered is never a bare silence: the case first sees the same message arrive at a ready control, and then
//     the silent subscriber receives a message of its own — sent after it, so it was alive throughout.
//   A client's own broadcast (`channel.send`) is answered by the library, not by the service: its "ok" is never
//     taken for delivery either — a witness joined the same channel receives it, or nobody is said to.
import type { SupabaseClient } from "@supabase/supabase-js";
import { expect } from "vitest";
import { ALLOWED } from "../../separation/fixtures/attempts-forms.ts";
import { aMessage, startsNow, whenSent, type Channel, type Message, type Send } from "./delivery-senders.ts";
import { aWatch } from "./delivery-watch.ts";

// The three bounds below are the lead's figures, given with this piece's test brief; beside each, what was measured
// on the bench on 2026-11-29.
/**
 * A subscription is answered within this of subscribing. Measured: acknowledged after 3–19 ms; refused a little over
 * 5 s after subscribing, every time (5,004–5,018 ms) — so a refused subscriber fails by the status it was given, not
 * by this bound.
 */
export const ANSWERED_WITHIN_MS = 8_000;
/** A mark of readiness goes this often. Measured: the instance's first-ever client loses the mark sent at once and receives the next; every later client received its first. */
const A_MARK_EVERY_MS = 250;
/** A subscriber that was acknowledged is ready within this. Measured: about a quarter of a second at the slowest — the first-ever client, ready by its second mark. */
const READY_WITHIN_MS = 10_000;
/** A message arrives within this of the start of its statement. Measured: under 10 ms every time, 1.7 ms at the fastest. */
const DELIVERED_WITHIN_MS = 3_000;

export type Status = { status: string; reason: string | undefined; afterMs: number };
export type Received = { event: string; payload: unknown; at: number };

export type Subscriber = {
  /** Who it is and where, for a failing expectation's message. */
  readonly name: string;
  readonly topic: string;
  readonly statuses: readonly Status[];
  readonly received: readonly Received[];
  /** The first status that is `wanted`, when one comes within `withinMs` of the moment it subscribed. */
  status(wanted: (status: Status) => boolean, withinMs: number): Promise<Status | undefined>;
  /** The first message that carries one of these marks, when one comes within `withinMs` of now. */
  arrival(marks: readonly string[], withinMs: number): Promise<Received | undefined>;
  /** The client's own broadcast of the message on its channel — `channel.send`, as any page's script may say it: what the library answered. */
  says(message: Message): Promise<string>;
};

/** A mark is random hex: a message carries it when its payload, as JSON, holds that text — as a member or as the scalar itself. */
const carries = (received: Received, mark: string): boolean => JSON.stringify(received.payload ?? null).includes(mark);

/** The client subscribes to the topic, as the dashboard does (`{ config: { private } }`), and listens to every event of it. */
export function subscribe(client: SupabaseClient, who: string, topic: string, as: Channel): Subscriber {
  const statuses = aWatch<Status>();
  const received = aWatch<Received>();
  const subscribedAt = performance.now();
  const channel = client
    .channel(topic, { config: { private: as === "private" } })
    .on("broadcast", { event: "*" }, (message) => received.note({ event: message.event, payload: message.payload, at: performance.now() }));
  channel.subscribe((status, error) => statuses.note({ status, reason: error?.message, afterMs: Math.round(performance.now() - subscribedAt) }));
  return {
    name: `${who} on the ${as} channel ${topic}`,
    topic,
    statuses: statuses.seen,
    received: received.seen,
    status: (wanted, withinMs) => statuses.first(wanted, subscribedAt + withinMs - performance.now()),
    arrival: (marks, withinMs) => received.first((message) => marks.some((mark) => carries(message, mark)), withinMs),
    says: (message) => {
      startsNow(message);
      return channel.send({ type: "broadcast", event: message.event, payload: message.payload });
    },
  };
}

/** Every status the subscriber was given, in order, for a message: `CHANNEL_ERROR (the reason) @5006ms`. */
export const saw = (subscriber: Subscriber): string =>
  subscriber.statuses.map(({ status, reason, afterMs }) => `${status}${reason === undefined ? "" : ` (${reason})`} @${afterMs}ms`).join(", ") || "no status at all";

/** The slowest readiness and the slowest delivery this process saw, and how many of each: what the bounds above are weighed against. */
export const theTimes = { readinesses: 0, slowestReadinessMs: 0, mostMarks: 0, deliveries: 0, slowestDeliveryMs: 0 };

/**
 * The subscriber is made ready, or the case fails with what it saw: acknowledged within the bound of subscribing,
 * then a mark by `send` — a way that reaches this subscriber — every 250 ms until one of them has arrived. Answers
 * the marks it sent: messages of the case's own, like any other.
 */
export async function ready(subscriber: Subscriber, send: Send): Promise<string[]> {
  const answered = await subscriber.status(() => true, ANSWERED_WITHIN_MS);
  expect(answered?.status, `${subscriber.name} was not acknowledged within ${ANSWERED_WITHIN_MS} ms: it saw ${saw(subscriber)}`).toBe("SUBSCRIBED");
  const marks: string[] = [];
  const began = performance.now();
  while (performance.now() - began < READY_WITHIN_MS) {
    const mark = aMessage(subscriber.topic, "ready");
    expect(await send(mark), `${subscriber.name}: a mark of its readiness was not sent`).toBe(ALLOWED);
    marks.push(mark.mark);
    const arrived = await subscriber.arrival(marks, A_MARK_EVERY_MS);
    if (arrived === undefined) continue;
    theTimes.readinesses += 1;
    theTimes.slowestReadinessMs = Math.max(theTimes.slowestReadinessMs, arrived.at - began);
    theTimes.mostMarks = Math.max(theTimes.mostMarks, marks.length);
    return marks;
  }
  return expect.fail(`${subscriber.name} was acknowledged and not ready within ${READY_WITHIN_MS} ms: ${marks.length} marks sent, none arrived; it saw ${saw(subscriber)}`);
}

/** The message arrived at the subscriber: by its mark, within the bound — and with its event and the payload's content. */
export async function expectDelivered(subscriber: Subscriber, message: Message): Promise<void> {
  const arrived = await subscriber.arrival([message.mark], DELIVERED_WITHIN_MS);
  const held = `it saw ${saw(subscriber)} and holds ${subscriber.received.length} messages`;
  expect(arrived, `${subscriber.name} did not receive "${message.event}" ${message.mark} within ${DELIVERED_WITHIN_MS} ms: ${held}`).toBeDefined();
  expect({ event: arrived?.event, payload: arrived?.payload }, subscriber.name).toMatchObject({ event: message.event, payload: message.payload });
  theTimes.deliveries += 1;
  theTimes.slowestDeliveryMs = Math.max(theTimes.slowestDeliveryMs, (arrived?.at ?? 0) - (whenSent(message) ?? 0));
}

/**
 * The silent half of "not delivered", asked once the control has received what this subscriber must not: a message
 * of its own by `itsOwn` — a way that does reach it — arrives, so it was alive throughout; and nothing it holds
 * carries any of `marks`.
 */
export async function expectAliveAndWithout(subscriber: Subscriber, itsOwn: Send, marks: readonly string[]): Promise<void> {
  const own = aMessage(subscriber.topic, "own");
  expect(await itsOwn(own), `${subscriber.name}: a message of its own was not sent`).toBe(ALLOWED);
  await expectDelivered(subscriber, own);
  const mustNotHold = subscriber.received.filter((message) => marks.some((mark) => carries(message, mark)));
  expect(mustNotHold, `${subscriber.name} received what was not for it`).toEqual([]);
}

/**
 * A client's own broadcast that IS delivered, where it may be: `sender` says a message on its public channel, the
 * library answers "ok", and it arrives at `witness` — another client joined to that channel the same way. Answers the
 * message's mark: what a subscriber of the private topic of that name must not hold.
 */
export async function saidAndWitnessed(sender: Subscriber, witness: Subscriber, content: Record<string, unknown>): Promise<string> {
  const said = aMessage(sender.topic, "said", content);
  expect(await sender.says(said), `${sender.name}: its own broadcast was not answered "ok"`).toBe("ok");
  await expectDelivered(witness, said);
  return said.mark;
}
