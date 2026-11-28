// The acts of piece 8's SPEC §5 T1: a service login's own session over TCP (roles/fixtures/tcp-logins.ts), and a
// beat as the owner's two readings around it judge it.
import type { Client } from "pg";
import { expect } from "vitest";
import { loginConnectionString, type FoundationLogin } from "@dxb-foundation/bench";
import { asLogin } from "../../roles/fixtures/tcp-logins.ts";
import { whoIs } from "../../separation/fixtures/attempts-forms.ts";
import { aReading, rowOf, type Row } from "./the-table.ts";

/** The three logins that have a row, each with its row's id — written here by hand from SPEC §1, never read from the table. */
export const ROW_OF = { os_engine: "engine", os_executor: "executor", os_intake: "intake" } as const;
export type Caller = keyof typeof ROW_OF;
export const CALLERS = Object.keys(ROW_OF) as Caller[];

/** The door, called as a process calls it. */
export const BEAT = "select os.liveness_beat()";

/** `work` on a session of the login's own, seen to be the login's before anything is asked of it. */
export const asItself = <T>(login: FoundationLogin, work: (client: Client) => Promise<T>): Promise<T> =>
  asLogin(loginConnectionString(login), async (client) => {
    expect(await whoIs(client)).toBe(`${login} ${login}`);
    return work(client);
  });

/** One beat by the login, on a session of its own. */
export const beatBy = (login: Caller): Promise<void> => asItself(login, async (client) => void (await client.query(BEAT)));

/**
 * A beat of `login`'s judged whole, between two readings the owner takes around it: the login's own row is observed
 * at an instant between the two readings of the clock, `answers`, with no failure; every other column of it, and
 * every other row to the transaction that wrote it, stands as it stood. Answers the login's row as the beat left it.
 */
export async function expectOwnRowAlone(login: Caller, beat: () => Promise<unknown>): Promise<Row> {
  const id = ROW_OF[login];
  const before = await aReading();
  // A row that does not stand cannot be seen to move: the expectation below would be met by nothing at all.
  expect(before.rows.map((row) => row.id)).toContain(id);
  await beat();
  const after = await aReading();
  const asABeatLeavesIt = (row: Row): unknown => ({ ...row, observed_at: expect.any(String), observed: "answers", failure: null, written_by: expect.any(String) });
  expect(after.rows, login).toEqual(before.rows.map((row) => (row.id === id ? asABeatLeavesIt(row) : row)));
  const own = rowOf(after.rows, id) as Row;
  const observedAt = String(own.observed_at);
  expect(before.at <= observedAt && observedAt <= after.at, `${login}: ${before.at} ≤ ${observedAt} ≤ ${after.at}`).toBe(true);
  return own;
}
