import { expect } from "vitest";
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { answerOnItsOwn } from "../../separation/fixtures/attempts-forms.ts";
import { DOOR, aPrivateBroadcast, expectAnsweredAsWritten, sending, theMessages, writtenBy, type Attempt } from "../fixtures/the-bridge.ts";

// Piece 9's SPEC §5 T1.5: what the bridge refuses by its own text (§4.2). Each call is os_engine's own, on its session
// over TCP, through the trial door, and breaks one rule and no other: the other two arguments are ones the bridge
// takes. The answers are written here by hand — SQLSTATE 22023 from §4.2, the words as the bridge was measured to say
// them — and after each list the installer reads every row of the table again.

const AN_OBJECT = '{"mark":"t1.5"}';

const notATopicOfOs = (asSaid: string): string => `22023 os_broadcast.send: the topic ${asSaid} is not a topic of os`;
const NO_EVENT = "22023 os_broadcast.send: a message names its event";
const NOT_AN_OBJECT = "22023 os_broadcast.send: the payload is an object";

const BY_ITS_TOPIC: readonly Attempt[] = [
  ["a topic of the old system", sending(DOOR, "dxb:x", "look", AN_OBJECT), notATopicOfOs("'dxb:x'")],
  ["os: with nothing after it", sending(DOOR, "os:", "look", AN_OBJECT), notATopicOfOs("'os:'")],
  ["OS: in upper case", sending(DOOR, "OS:x", "look", AN_OBJECT), notATopicOfOs("'OS:x'")],
  ["no topic", sending(DOOR, null, "look", AN_OBJECT), notATopicOfOs("NULL")],
];

const BY_ITS_EVENT: readonly Attempt[] = [
  ["an empty event", sending(DOOR, "os:t1-refused", "", AN_OBJECT), NO_EVENT],
  ["no event", sending(DOOR, "os:t1-refused", null, AN_OBJECT), NO_EVENT],
];

const BY_ITS_PAYLOAD: readonly Attempt[] = [
  ["an array", sending(DOOR, "os:t1-refused", "look", '["t1.5"]'), NOT_AN_OBJECT],
  ["a scalar", sending(DOOR, "os:t1-refused", "look", '"t1.5"'), NOT_AN_OBJECT],
  ["no payload", sending(DOOR, "os:t1-refused", "look", null), NOT_AN_OBJECT],
];

/** Each call, made by os_engine on a session of its own, is answered as written, and the table's rows stand as they stood. */
async function expectRefusedAsWritten(refusals: readonly Attempt[]): Promise<void> {
  const before = await theMessages();
  const answers = await asItself("os_engine", async (engine) => {
    const answered: string[] = [];
    for (const [, statement] of refusals) answered.push(await answerOnItsOwn(engine, statement));
    return answered;
  });
  expectAnsweredAsWritten(refusals, answers);
  expect(await theMessages()).toEqual(before);
}

export function bridgeRefusals(aCase: Step): void {
  aCase("T1.5 the bridge refuses a topic that is not of os: dxb:x, os: with nothing after it, OS:x and no topic — each 22023, and no row written", LOOK_MS, async () => {
    await expectRefusedAsWritten(BY_ITS_TOPIC);
  });

  aCase("T1.5 the bridge refuses a message without its event: an empty event and no event — each 22023, and no row written", LOOK_MS, async () => {
    await expectRefusedAsWritten(BY_ITS_EVENT);
  });

  aCase("T1.5 the bridge refuses a payload that is not an object: an array, a scalar and no payload — each 22023, and no row written", LOOK_MS, async () => {
    await expectRefusedAsWritten(BY_ITS_PAYLOAD);
  });

  // Not one of §5's nine refusals: where §4.2's two rules begin to take — without it the refusals above prove no edge.
  aCase("T1.5 the least the bridge takes: the topic os:x — os: and one character — with an empty object lands one row, its payload the row's id alone", LOOK_MS, async () => {
    const written = await writtenBy(() => asItself("os_engine", (engine) => engine.query(sending(DOOR, "os:x", "look", "{}"))));
    expect(written).toEqual([aPrivateBroadcast("os:x", "look", { id: written[0]?.id })]);
  });
}
