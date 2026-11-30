import { expect } from "vitest";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { DOOR, aPrivateBroadcast, sending, sendingByThePlatform, theMessages, writtenBetween, writtenOn, type Message } from "../fixtures/the-door.ts";

// Piece 9's SPEC §5 T1.4, read through §9: what a send leaves. The call is os_engine's own, on its session over TCP,
// through the trial door; the row is read by the installer. The platform's row beside it is realtime.send's, called by
// the installer. Each case sends on a topic of its own.

/** What the trial door, called by os_engine on one session of its own with each payload in turn, wrote on `topic`. */
const sentByTheEngine = (topic: string, event: string, ...payloads: string[]): Promise<Message[]> =>
  writtenOn(topic, () =>
    asItself("os_engine", async (engine) => {
      for (const payload of payloads) await engine.query(sending(DOOR, topic, event, payload));
    }),
  );

/** A row without what SPEC §3.6 says differs between two rows of one input: the id, the two times, the id inside the payload. */
function butWhatIsTheRowsOwn(row: Message): unknown {
  const { id: _id, inserted_at: _inserted, updated_at: _updated, payload, ...theRest } = row;
  const { id: _payloadId, ...thePayloadsRest } = payload as Record<string, unknown>;
  return { ...theRest, payload: thePayloadsRest };
}

/** An id as a caller would give one: no uuid, so it is never a row's by chance. */
const GIVEN_BY_THE_CALLER = "given-by-the-caller";

export function doorTheRowLands(aCase: Step): void {
  aCase("T1.4 through a door of os_owner called by os_engine on its own session the row lands in realtime.messages, whole: one row on the topic given, the event given, private true, extension broadcast, no binary payload, and the payload's own keys with the row's id beside them", LOOK_MS, async () => {
    const written = await sentByTheEngine("os:t1-lands", "look", '{"mark":"t1.4","of":{"a":[1,2]}}');
    expect(written).toEqual([aPrivateBroadcast("os:t1-lands", "look", { mark: "t1.4", of: { a: [1, 2] }, id: written[0]?.id })]);
  });

  aCase("T1.4 the door's row is the platform's row: beside the row realtime.send wrote for the same topic, event and payload, only the id, the two times and the payload's id differ — and in each the payload's id is its row's", LOOK_MS, async () => {
    const [topic, event, payload] = ["os:t1-beside", "look", '{"mark":"t1.4 beside"}'];
    const byTheDoor = await sentByTheEngine(topic, event, payload);
    const byThePlatform = await writtenOn(topic, () => onTheInstance((installer) => installer.query(sendingByThePlatform(topic, event, payload))));
    expect(byTheDoor).toHaveLength(1);
    expect(byThePlatform).toHaveLength(1);
    const [ours, theirs] = [byTheDoor[0] as Message, byThePlatform[0] as Message];
    expect(butWhatIsTheRowsOwn(ours)).toEqual(butWhatIsTheRowsOwn(theirs));
    // What is compared is seen to be the row, not nothing: the columns §4.2 names, by hand.
    expect(butWhatIsTheRowsOwn(ours)).toEqual({ topic, event, payload: { mark: "t1.4 beside" }, private: true, extension: "broadcast", binary_payload: null });
    expect(ours.id).not.toBe(theirs.id);
    expect([ours.payload, theirs.payload]).toEqual([{ mark: "t1.4 beside", id: ours.id }, { mark: "t1.4 beside", id: theirs.id }]);
  });

  aCase("T1.4 the id is the row's, always: a payload that carries an id of its own lands with the row's id in its place — the caller's is not kept", LOOK_MS, async () => {
    const written = await sentByTheEngine("os:t1-own-id", "look", `{"id":"${GIVEN_BY_THE_CALLER}","mark":"t1.4 own id"}`);
    expect(written).toEqual([aPrivateBroadcast("os:t1-own-id", "look", { id: written[0]?.id, mark: "t1.4 own id" })]);
    expect(written[0]?.id).not.toBe(GIVEN_BY_THE_CALLER);
  });

  aCase("T1.4 nothing of the payload reaches a column: a payload whose own keys say private false, extension presence, topic other:x and event other lands as data — the row is on the topic and of the event the arguments gave, private true, extension broadcast — and no row came on other:x", LOOK_MS, async () => {
    const [topic, theTopicThePayloadSays] = ["os:t1-payload-keys", "other:x"];
    const before = await theMessages();
    await asItself("os_engine", (engine) => engine.query(sending(DOOR, topic, "look", `{"private":false,"extension":"presence","topic":"${theTopicThePayloadSays}","event":"other"}`)));
    const written = writtenBetween(before, await theMessages(), topic, theTopicThePayloadSays);
    expect(written).toEqual([aPrivateBroadcast(topic, "look", { private: false, extension: "presence", topic: theTopicThePayloadSays, event: "other", id: written[0]?.id })]);
  });

  aCase("T1.4 two looks cannot be made one: two calls that give the same id land as two rows with two different ids, each payload carrying its own row's", LOOK_MS, async () => {
    const theSame = `{"id":"${GIVEN_BY_THE_CALLER}","mark":"t1.4 the same id"}`;
    const written = await sentByTheEngine("os:t1-same-id", "look", theSame, theSame);
    expect(written).toEqual([
      aPrivateBroadcast("os:t1-same-id", "look", { id: written[0]?.id, mark: "t1.4 the same id" }),
      aPrivateBroadcast("os:t1-same-id", "look", { id: written[1]?.id, mark: "t1.4 the same id" }),
    ]);
    expect(written[0]?.id).not.toBe(written[1]?.id);
  });
}
