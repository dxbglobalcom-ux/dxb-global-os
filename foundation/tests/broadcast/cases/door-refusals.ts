import { expect } from "vitest";
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { DOOR, aPrivateBroadcast, answersOnTheirOwn, expectAnsweredAsWritten, expectNothingWritten, sending, writtenOn, type Attempt } from "../fixtures/the-door.ts";

// Piece 9's SPEC §5 T1.5: what os.broadcast refuses by its own text (§4.2). Each call is os_engine's own, on its
// session over TCP, through the trial door, and breaks one rule and no other: the other two arguments are ones
// os.broadcast takes. The answers are written here by hand — SQLSTATE 22023 from §4.2, the words as os.broadcast was
// measured to say them — and around each list the installer reads the table: no row came on a topic a call named.

const AN_OBJECT = '{"mark":"t1.5"}';
const A_TOPIC_OF_OS = "os:t1-refused";

const notATopicOfOs = (asSaid: string): string => `22023 os.broadcast: the topic ${asSaid} is not a topic of os`;
const NO_EVENT = "22023 os.broadcast: a message names its event";
const NOT_AN_OBJECT = "22023 os.broadcast: the payload is an object";

const BY_ITS_TOPIC: readonly Attempt[] = [
  ["a topic of another prefix", sending(DOOR, "other:x", "look", AN_OBJECT), notATopicOfOs("'other:x'")],
  ["os: with nothing after it", sending(DOOR, "os:", "look", AN_OBJECT), notATopicOfOs("'os:'")],
  ["OS: in upper case", sending(DOOR, "OS:x", "look", AN_OBJECT), notATopicOfOs("'OS:x'")],
  ["no topic", sending(DOOR, null, "look", AN_OBJECT), notATopicOfOs("NULL")],
];

const BY_ITS_EVENT: readonly Attempt[] = [
  ["an empty event", sending(DOOR, A_TOPIC_OF_OS, "", AN_OBJECT), NO_EVENT],
  ["no event", sending(DOOR, A_TOPIC_OF_OS, null, AN_OBJECT), NO_EVENT],
];

const BY_ITS_PAYLOAD: readonly Attempt[] = [
  ["an array", sending(DOOR, A_TOPIC_OF_OS, "look", '["t1.5"]'), NOT_AN_OBJECT],
  ["a scalar", sending(DOOR, A_TOPIC_OF_OS, "look", '"t1.5"'), NOT_AN_OBJECT],
  // JSON's own null is a payload, and no object; SQL's NULL below is no payload at all.
  ["JSON null", sending(DOOR, A_TOPIC_OF_OS, "look", "null"), NOT_AN_OBJECT],
  ["no payload", sending(DOOR, A_TOPIC_OF_OS, "look", null), NOT_AN_OBJECT],
];

/** Each call, made by os_engine on a session of its own, is answered as written, and no row came on `topics`. */
const expectRefusedAsWritten = (refusals: readonly Attempt[], ...topics: string[]): Promise<void> =>
  expectNothingWritten(topics, async () => {
    const statements = refusals.map(([, statement]) => statement);
    expectAnsweredAsWritten(refusals, await asItself("os_engine", (engine) => answersOnTheirOwn(engine, statements)));
  });

export function doorRefusals(aCase: Step): void {
  // A row with no topic cannot stand in the table at all: the three topics that can are the ones watched.
  aCase("T1.5 os.broadcast refuses a topic that is not of os: other:x, os: with nothing after it, OS:x and no topic — each 22023, and no row written", LOOK_MS, async () => {
    await expectRefusedAsWritten(BY_ITS_TOPIC, "other:x", "os:", "OS:x");
  });

  aCase("T1.5 os.broadcast refuses a message without its event: an empty event and no event — each 22023, and no row written", LOOK_MS, async () => {
    await expectRefusedAsWritten(BY_ITS_EVENT, A_TOPIC_OF_OS);
  });

  aCase("T1.5 os.broadcast refuses a payload that is not an object: an array, a scalar, JSON null and no payload — each 22023, and no row written", LOOK_MS, async () => {
    await expectRefusedAsWritten(BY_ITS_PAYLOAD, A_TOPIC_OF_OS);
  });

  // Not one of §5's nine refusals: where §4.2's rules begin to take — without it the refusals above prove no edge.
  aCase("T1.5 the least os.broadcast takes: the topic os:x — os: and one character — with an empty object lands one row, its payload the row's id alone", LOOK_MS, async () => {
    const written = await writtenOn("os:x", () => asItself("os_engine", (engine) => engine.query(sending(DOOR, "os:x", "look", "{}"))));
    expect(written).toEqual([aPrivateBroadcast("os:x", "look", { id: written[0]?.id })]);
  });
}
