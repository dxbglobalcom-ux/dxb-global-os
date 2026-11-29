// A subscriber, and the rules of evidence of piece 9's SPEC §5 T2. It records every status its subscription was
// given, with its time, and every broadcast it received — and a case asks it about marks only.
//   Ready is not acknowledged (§3 fact 8): a subscriber is ready once it was acknowledged AND a mark sent after that
//     has arrived. Marks go every 250 ms, for 10 s at most; one that is not ready by then fails with what it saw.
//   Delivered is said of the mark, the event and the whole payload: what was sent and the one key the row's id adds,
//     or — a client's own broadcast, which is no row — what was sent and nothing more. A key more or less is red.
//   Not delivered is never a bare silence: the case first sees the same message arrive at a ready control, then the
//     silent subscriber receives a message of its own — sent after it, so it was alive throughout — and is WATCHED
//     for half a second more before it is asked what it holds: a message that came late is held then. Through the
//     watch an acknowledged subscriber was given no other status: one that left and came back was not watching. One
//     that was refused may be refused again — the library asks again, and that is the same refusal — never acknowledged.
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
/**
 * A subscriber that must not have received something is watched this long after its own closing message arrived,
 * and only then asked. Measured: a delivery takes 2–6 ms on this bench, so a message that was on its way has half a
 * second — eighty times the slowest — to arrive behind the closing one.
 */
const WATCHED_AFTER_CLOSING_MS = 500;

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

/** What a client asks of its own broadcasts when it joins: with `self` the service is to send them back to it. */
export type Echo = { self: boolean };

/**
 * The client subscribes to the topic, as the dashboard does (`{ config: { private } }`), and listens to every event
 * of it; its own broadcasts are asked back only when `echo` says so.
 */
export function subscribe(client: SupabaseClient, who: string, topic: string, as: Channel, echo: Echo = { self: false }): Subscriber {
  const statuses = aWatch<Status>();
  const received = aWatch<Received>();
  const subscribedAt = performance.now();
  const channel = client
    .channel(topic, { config: { private: as === "private", broadcast: echo } })
    .on("broadcast", { event: "*" }, (message) => received.note({ event: message.event, payload: message.payload, at: performance.now() }));
  channel.subscribe((status, error) => statuses.note({ status, reason: error?.message, afterMs: Math.round(performance.now() - subscribedAt) }));
  return {
    name: `${who} on the ${as} channel ${topic}${echo.self ? ", joined with self: true" : ""}`,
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

/** The message arrived at the subscriber: by its mark, within the bound — under its event, and with exactly this payload. */
async function expectArrived(subscriber: Subscriber, message: Message, payload: unknown): Promise<void> {
  const arrived = await subscriber.arrival([message.mark], DELIVERED_WITHIN_MS);
  const held = `it saw ${saw(subscriber)} and holds ${subscriber.received.length} messages`;
  expect(arrived, `${subscriber.name} did not receive "${message.event}" ${message.mark} within ${DELIVERED_WITHIN_MS} ms: ${held}`).toBeDefined();
  expect({ event: arrived?.event, payload: arrived?.payload }, subscriber.name).toEqual({ event: message.event, payload });
  theTimes.deliveries += 1;
  theTimes.slowestDeliveryMs = Math.max(theTimes.slowestDeliveryMs, (arrived?.at ?? 0) - (whenSent(message) ?? 0));
}

const A_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/**
 * A message that a statement wrote — the door's, or realtime.send's — arrived at the subscriber, whole: its payload
 * is what was sent and one key more, `id`, which both ways add (§3 fact 6). That id is the row's where the case read
 * the row and gives it (`rowId`), and of a uuid's form otherwise.
 */
export const expectDelivered = (subscriber: Subscriber, message: Message, rowId?: string): Promise<void> =>
  expectArrived(subscriber, message, { ...(message.payload as object), id: rowId ?? expect.stringMatching(A_UUID) });

/** How many of the messages the subscriber holds carry the mark. */
export const timesReceived = (subscriber: Subscriber, mark: string): number => subscriber.received.filter((message) => carries(message, mark)).length;

/** What the library reports of a join that was refused, the first time and each time it asks again. */
const OF_A_REFUSED_JOIN = ["CHANNEL_ERROR", "TIMED_OUT", "CLOSED"];

/**
 * The one way "did not receive" is said, of any subscriber, once what closes its case has arrived — its own closing
 * message, or for one that was refused the control's: it is watched for the window, and then holds nothing that
 * carries any of `marks`. Of its statuses during the watch, what is meant for its kind: one that was acknowledged
 * was given none; one that never was may have been refused again — for the reason it was refused before — and was
 * given nothing else, an acknowledgement least of all. The wait is FOR what must not come — it ends at once when
 * one of the marks is held.
 */
export async function expectWatchedWithout(subscriber: Subscriber, marks: readonly string[]): Promise<void> {
  const before = [...subscriber.statuses];
  const sawBefore = saw(subscriber);
  await subscriber.arrival(marks, WATCHED_AFTER_CLOSING_MS);
  if (before.some(({ status }) => status === "SUBSCRIBED")) {
    expect(saw(subscriber), `${subscriber.name} was given a status while it was watched`).toBe(sawBefore);
  } else {
    const refusedFor = before.find(({ status }) => status === "CHANNEL_ERROR")?.reason;
    const noSuchRefusal = subscriber.statuses
      .slice(before.length)
      .filter(({ status, reason }) => !OF_A_REFUSED_JOIN.includes(status) || (status === "CHANNEL_ERROR" && reason !== refusedFor));
    expect(noSuchRefusal, `${subscriber.name}, never acknowledged, was given more than the same refusal while it was watched`).toEqual([]);
  }
  const mustNotHold = subscriber.received.filter((message) => marks.some((mark) => carries(message, mark)));
  expect(mustNotHold, `${subscriber.name} received what was not for it`).toEqual([]);
}

/**
 * The silent half of "not delivered", asked once the control has received what this subscriber must not: a message
 * of its own by `itsOwn` — a way that does reach it — arrives, so it was alive; it is then watched, and holds
 * nothing that carries any of `marks`; and from its subscription to the watch's end it was acknowledged once and
 * given no other status.
 */
export async function expectAliveAndWithout(subscriber: Subscriber, itsOwn: Send, marks: readonly string[]): Promise<void> {
  const own = aMessage(subscriber.topic, "own");
  expect(await itsOwn(own), `${subscriber.name}: a message of its own was not sent`).toBe(ALLOWED);
  await expectDelivered(subscriber, own);
  await expectWatchedWithout(subscriber, marks);
  expect(subscriber.statuses.map(({ status }) => status), `${subscriber.name} saw ${saw(subscriber)}`).toEqual(["SUBSCRIBED"]);
}

/** A client's own broadcast arrived at the subscriber, whole: it is no row, so its payload is what was said and nothing more. */
export const expectSaidArrived = (subscriber: Subscriber, said: Message): Promise<void> => expectArrived(subscriber, said, said.payload);

/**
 * A client's own broadcast that IS delivered, where it may be: `sender` says a message on its public channel, the
 * library answers "ok", and it arrives at `witness` — another client joined to that channel the same way. Answers the
 * message's mark: what a subscriber of the private topic of that name must not hold.
 */
export async function saidAndWitnessed(sender: Subscriber, witness: Subscriber, content: Record<string, unknown>): Promise<string> {
  const said = aMessage(sender.topic, "said", content);
  expect(await sender.says(said), `${sender.name}: its own broadcast was not answered "ok"`).toBe("ok");
  await expectSaidArrived(witness, said);
  return said.mark;
}
