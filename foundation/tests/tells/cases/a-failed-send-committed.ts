import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { asTheOwner, byKeys } from "../../shape/fixtures/the-owners-acts.ts";
import { rowsOn } from "../fixtures/the-looks.ts";
import { committedByTheOwner, keysOf } from "../fixtures/the-rows.ts";
import { asWritten, itsAlerts, theEvent, told } from "../fixtures/the-writer.ts";
import { theDoorsEarlierWork, whileTheTableIsLocked } from "./a-send-that-fails.ts";

// Piece 19's SPEC §5 T4.6, seen through a COMMIT (§2 decisions 13 and 16): every other case of a send that fails ends
// in a rollback and reads its rows inside its own transaction. Here the piece's promise is read by another session,
// after the door's transaction is committed: a send that fails never undoes the door's work, and the event says what
// became of its "look". The transaction says no statement that changes the database's shape: it commits. Its rows
// stay — the instance is the test's own (SPEC §7).

const A_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export function aFailedSendCommitted(aCase: Step): void {
  aCase("T4.6 a send that fails, seen through a commit — realtime.messages locked by another session: in one transaction of the owner's the door's earlier work, a brand, then the writer for that brand with the alert asked — it answers its event's number, the send given up — and COMMIT; the table let go, a second session reads the brand as written, the event with look_failed 55P03, the one alert that names it — a key of its own and the event's number — and no look on the brand's topic", LOOK_MS, async () => {
    const K = keysOf(6, 9);
    const committed = await whileTheTableIsLocked(() =>
      committedByTheOwner(async (owner) => {
        const { brand, said, topic } = await theDoorsEarlierWork(owner, K);
        const asked = { ...said, alert: true };
        return { brand, asked, topic, made: await told(owner, asked) };
      }),
    );
    const { brand, asked, topic, made } = committed;
    const read = await asTheOwner(async (another) => ({
      brand: await byKeys(another, "os.companies", [K(1)]),
      event: await theEvent(another, made),
      alerts: await itsAlerts(another, made),
      looks: await rowsOn(another, [topic]),
    }));
    expect(read).toEqual({ brand: [brand], event: [asWritten(made, asked, "55P03")], alerts: [{ id: expect.stringMatching(A_UUID), event_id: made }], looks: [] });
  });
}
