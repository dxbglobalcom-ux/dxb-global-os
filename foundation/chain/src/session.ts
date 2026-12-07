// How the runner reaches its target: every connection it opens is opened here, and is asked who it is before anything else.
import { Client } from "pg";
import { assertFoundationTarget, closedToTheEnvironment } from "@dxb-foundation/bench";
import type { Identity } from "@dxb-foundation/bench";
import { ChainRefused } from "./outcome.ts";

export type Target = { connectionString: string; statePath?: string };

/** `work` in a session of its own on one run's target — what `sessionsOn` answers. */
export type InASession = <T>(work: (conn: Client) => Promise<T>) => Promise<T>;

const CONNECT_MS = 10_000;

const theSameDatabase = (one: Identity, other: Identity): boolean => one.sysid === other.sysid && one.dboid === other.dboid && one.dbname === other.dbname;

/**
 * One run's sessions on its target. The target is copied here, so what the caller does to its object afterwards
 * moves nothing; and the identity the first session answers — the lock's, which a run opens before any other —
 * is the run's: a later session that answers another ends the run with ChainRefused("target-moved") (SPEC §12.3).
 *
 * Each session is `work`'s alone: opened, passed through the bench's guard before any other statement is sent on
 * it (SPEC §6), and closed however the work ends. A TargetRefused is thrown on, not caught.
 */
export function sessionsOn(target: Target): InASession {
  const { connectionString, statePath } = target;
  let answeredFirst: Identity | undefined;
  return async (work) => {
    // Closed to the caller's shell by the bench's one rule (piece 13's SPEC §6.2.1), whose RangeError refuses an
    // address that leaves a part unsaid. The rule is asked here, when a session is first wanted, not before: the disk
    // answers before the target does (SPEC §9a).
    const conn = new Client(closedToTheEnvironment({ connectionString, connectionTimeoutMillis: CONNECT_MS, applicationName: "dxb-foundation-chain" }));
    // A connection lost while it idles shows in the next query's rejection; without a listener it would end the process.
    conn.on("error", () => undefined);
    await conn.connect();
    try {
      const identity = await assertFoundationTarget(conn, { statePath });
      answeredFirst ??= identity;
      if (!theSameDatabase(identity, answeredFirst)) throw new ChainRefused("target-moved");
      return await work(conn);
    } finally {
      await conn.end();
    }
  };
}

/**
 * `work` in one transaction that the runner owns on `conn`: committed when the work ends well, rolled back when it
 * does not, and the failure thrown on is the work's own. A rollback that fails in its turn is not said in its place
 * (SPEC §12.10): the session is lost or about to be closed, and its end undoes what it left open.
 */
export async function inOneTransaction(conn: Client, work: () => Promise<void>): Promise<void> {
  await conn.query("begin");
  try {
    await work();
    await conn.query("commit");
  } catch (failure) {
    await conn.query("rollback").catch(() => undefined);
    throw failure;
  }
}

// A file's text reaches the server as data and is run there by plpgsql (SPEC §3, measured): so run, a text
// that opens or closes a transaction is refused by the server in the act and leaves nothing — the statements
// before the offending one included. The same text sent as a plain query is not safe.
const HAND_OVER = "select pg_catalog.set_config('os_chain.file', $1, true) is not null";
const EXECUTE = "do $w$ begin execute pg_catalog.current_setting('os_chain.file'); end $w$";

/** A file's text — a schema file's, a function file's — executed on `conn`, in the transaction the runner holds there. */
export async function executeText(conn: Client, text: string): Promise<void> {
  await conn.query(HAND_OVER, [text]);
  await conn.query(EXECUTE);
}
