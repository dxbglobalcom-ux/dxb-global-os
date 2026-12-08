// Piece 13's SPEC §9.3 item 1, read once from the server: the name a session of the bench's or of the chain's is seen
// under in pg_stat_activity. A command's session is caught while it waits on a lock the case holds — the one session
// the server shows waiting on a lock — and the lock is let go as soon as it is seen, so that the command then ends as
// it would have. Every session here is the case's own on the bench's address, opened through the one helper; the
// sessions waiting are asked from a session apart, for a transaction sees one picture of pg_stat_activity.
import { columnOf } from "../../chain/fixtures/looking.ts";
import { withConnection } from "./real-bench.ts";

const WAITING_ON_A_LOCK = "select application_name from pg_catalog.pg_stat_activity where wait_event_type = 'Lock' and pid <> pg_catalog.pg_backend_pid() order by 1";
const ASKED_EVERY_MS = 25;

/**
 * `hold` said in a transaction of the case's own; `started` begun; the names of the sessions then waiting on a lock,
 * asked every 25 ms until one is seen or `withinMs` have passed; the transaction rolled back, and what `started`
 * answered — or the failure it ended in, thrown on.
 */
export async function theNamesWaitingWhileHeld<T>(hold: string, started: () => Promise<T>, withinMs: number): Promise<{ names: string[]; answer: T }> {
  return withConnection("postgres", async (holder) => {
    await holder.query("begin");
    await holder.query(hold);
    // Its end taken here whichever way it goes, so that a case that fails meanwhile leaves no rejection unhandled.
    const ended = started().then(
      (answer) => ({ answer }),
      (failure: unknown) => ({ failure }),
    );
    let names: string[] = [];
    try {
      names = await withConnection("postgres", async (looker) => {
        const deadline = performance.now() + withinMs;
        for (;;) {
          const seen = await columnOf(looker, WAITING_ON_A_LOCK);
          if (seen.length > 0 || performance.now() > deadline) return seen;
          await new Promise((resolve) => setTimeout(resolve, ASKED_EVERY_MS));
        }
      });
    } finally {
      await holder.query("rollback");
    }
    const how = await ended;
    if ("failure" in how) throw how.failure;
    return { names, answer: how.answer };
  });
}
