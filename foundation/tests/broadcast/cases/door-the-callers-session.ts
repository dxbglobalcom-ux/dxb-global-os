import { expect } from "vitest";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ALLOWED, answerOnItsOwn } from "../../separation/fixtures/attempts-forms.ts";
import { DOOR, aPrivateBroadcast, expectNothingWritten, sending, writtenOn } from "../fixtures/the-door.ts";

// Piece 9, after the second audit: what the caller's own session can do to a send — its transaction and its settings.
// The caller is os_engine on its session over TCP, through the trial door; what a call left is read by the installer.
// Each case ends with the same call landing its row on the same topic: without it "no row" would prove no wall.

const A_ROLLED_BACK_TOPIC = "os:t1-rolled-back";
const A_LOOK = sending(DOOR, A_ROLLED_BACK_TOPIC, "look", '{"mark":"t1.9"}');

/** The look sent by os_engine inside a transaction of its own session, which then ends as said. Answers what the door answered. */
const sentInATransactionThatEndsWith = (ending: "commit" | "rollback"): Promise<string> =>
  asItself("os_engine", async (engine) => {
    await engine.query("begin");
    const answer = await answerOnItsOwn(engine, A_LOOK);
    await engine.query(ending);
    return answer;
  });

const A_SILENCED_TOPIC = "os:t1-row-security-off";
const A_SILENCED_CALL = sending(DOOR, A_SILENCED_TOPIC, "look", '{"mark":"t1.10"}');

/** The server's refusal to run what row security would touch in a session that set row_security off, word for word. */
const WOULD_BE_AFFECTED_BY_ROW_SECURITY = '42501 query would be affected by row-level security policy for table "messages"';

export function doorTheCallersSession(aCase: Step): void {
  aCase("T1.9 a look for work that was rolled back is never sent: on os_engine's own session, inside a transaction, the trial door is called and answers; the transaction is rolled back, and no row of the topic stands — the same call in a transaction that is committed lands its one row", LOOK_MS, async () => {
    await expectNothingWritten([A_ROLLED_BACK_TOPIC], async () => {
      expect(await sentInATransactionThatEndsWith("rollback")).toBe(ALLOWED);
    });
    // The instrument is seen to say yes: it is the rollback that left nothing.
    const written = await writtenOn(A_ROLLED_BACK_TOPIC, async () => {
      expect(await sentInATransactionThatEndsWith("commit")).toBe(ALLOWED);
    });
    expect(written).toEqual([aPrivateBroadcast(A_ROLLED_BACK_TOPIC, "look", { mark: "t1.9", id: written[0]?.id })]);
  });

  aCase("T1.10 the caller cannot silence the wall, only its own call: with `set row_security = off` on os_engine's own session the trial door fails — 42501, the query would be affected by row security — and nothing is written; after `reset row_security`, on the same session, the same call lands its one row", LOOK_MS, async () => {
    await asItself("os_engine", async (engine) => {
      await engine.query("set row_security = off");
      expect(await valueOf(engine, "show row_security")).toBe("off");
      await expectNothingWritten([A_SILENCED_TOPIC], async () => {
        expect(await answerOnItsOwn(engine, A_SILENCED_CALL)).toBe(WOULD_BE_AFFECTED_BY_ROW_SECURITY);
      });
      await engine.query("reset row_security");
      const written = await writtenOn(A_SILENCED_TOPIC, () => engine.query(A_SILENCED_CALL));
      expect(written).toEqual([aPrivateBroadcast(A_SILENCED_TOPIC, "look", { mark: "t1.10", id: written[0]?.id })]);
    });
  });
}
