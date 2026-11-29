import { expect } from "vitest";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { DOOR, aPrivateBroadcast, sending, sendingByThePlatform, writtenBy, type Message } from "../fixtures/the-bridge.ts";

// Piece 9's SPEC §5 T1.4: what a send leaves. The call is os_engine's own, on its session over TCP, through the trial
// door; the row is read by the installer. The platform's row beside it is realtime.send's, called by the installer.

/** What one call of the trial door by os_engine, on a session of its own, wrote. */
const sentByTheEngine = (topic: string, event: string, payload: string): Promise<Message[]> =>
  writtenBy(() => asItself("os_engine", (engine) => engine.query(sending(DOOR, topic, event, payload))));

/** A row without what SPEC §3.6 says differs between two rows of one input: the id, the two times, the id inside the payload. */
function butWhatIsTheRowsOwn(row: Message): unknown {
  const { id: _id, inserted_at: _inserted, updated_at: _updated, payload, ...theRest } = row;
  const { id: _payloadId, ...thePayloadsRest } = payload as Record<string, unknown>;
  return { ...theRest, payload: thePayloadsRest };
}

export function bridgeTheRowLands(aCase: Step): void {
  aCase("T1.4 through a door of os_owner called by os_engine on its own session the row lands, whole: one row on the topic given, the event given, private true, extension broadcast, no binary payload, and the payload given with the row's id added", LOOK_MS, async () => {
    const written = await sentByTheEngine("os:t1-lands", "look", '{"mark":"t1.4","of":{"a":[1,2]}}');
    expect(written).toEqual([aPrivateBroadcast("os:t1-lands", "look", { mark: "t1.4", of: { a: [1, 2] }, id: written[0]?.id })]);
  });

  aCase("T1.4 the bridge's row is the platform's row: beside the row realtime.send wrote for the same topic, event and payload, only the id, the two times and the payload's id differ — and in each the payload's id is its row's", LOOK_MS, async () => {
    const [topic, event, payload] = ["os:t1-beside", "look", '{"mark":"t1.4 beside"}'];
    const byTheBridge = await sentByTheEngine(topic, event, payload);
    const byThePlatform = await writtenBy(() => onTheInstance((installer) => installer.query(sendingByThePlatform(topic, event, payload))));
    expect(byTheBridge).toHaveLength(1);
    expect(byThePlatform).toHaveLength(1);
    const [ours, theirs] = [byTheBridge[0] as Message, byThePlatform[0] as Message];
    expect(butWhatIsTheRowsOwn(ours)).toEqual(butWhatIsTheRowsOwn(theirs));
    // What is compared is seen to be the row, not nothing: the columns §4.2 names, by hand.
    expect(butWhatIsTheRowsOwn(ours)).toEqual({ topic, event, payload: { mark: "t1.4 beside" }, private: true, extension: "broadcast", binary_payload: null });
    expect(ours.id).not.toBe(theirs.id);
    expect([ours.payload, theirs.payload]).toEqual([{ mark: "t1.4 beside", id: ours.id }, { mark: "t1.4 beside", id: theirs.id }]);
  });

  aCase("T1.4 a caller's id is kept: a payload that carries an id of its own is written as given, and the row's id is another", LOOK_MS, async () => {
    const written = await sentByTheEngine("os:t1-own-id", "look", '{"id":"given-by-the-caller","mark":"t1.4 own id"}');
    expect(written).toEqual([aPrivateBroadcast("os:t1-own-id", "look", { id: "given-by-the-caller", mark: "t1.4 own id" })]);
    expect(written[0]?.id).not.toBe("given-by-the-caller");
  });
}
