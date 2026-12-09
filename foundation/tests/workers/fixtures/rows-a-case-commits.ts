// The rows a case of piece 18 commits (its SPEC §5 T1.7: a real session of a login sees no row no transaction has
// committed) and takes back — the workers' own road for the one case of the directory that commits, beside the house's
// one road for the owner's acts (shape/fixtures/the-owners-acts.ts, which this file calls and does not change). Two
// things that road's `committed` leaves to its caller are held here (the blind build audit's #17): the set-up is judged
// BEFORE its commit — a refused act, or any act that answers otherwise, takes the whole set-up back and nothing is
// committed; and the removal is by key, each in a savepoint of its own, tolerant of a row that was never written, and
// says how many rows each removal touched.
import { DatabaseError, type Client } from "pg";
import { expect } from "vitest";
import { LOGIN as INSTALLER, onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { whoIs } from "../../separation/fixtures/attempts-forms.ts";
import { ACCEPTED, answered, asExpected, type Act } from "../../shape/fixtures/the-owners-acts.ts";

/** What a refusal at a commit or a removal says: its SQLSTATE and the constraint the server named, `-` where it named none. */
const refusalOf = (refusal: DatabaseError): string => `${refusal.code ?? "no SQLSTATE"} ${refusal.constraint ?? "-"}`;

/** What the set-up says in place of its commit when an act did not answer as expected. */
export const ROLLED_BACK_WHOLE = "rolled back whole: an act did not answer as expected, nothing committed";

/** `work` on an installer's session as the owner, in UTC, inside a transaction the work ends itself — or that is rolled back if it throws first. */
async function asTheOwnerInATransaction<T>(work: (owner: Client, end: (how: "commit" | "rollback") => Promise<string>) => Promise<T>): Promise<T> {
  return onTheInstance(async (client) => {
    await client.query("begin");
    let open = true;
    const end = async (how: "commit" | "rollback"): Promise<string> => {
      open = false;
      try {
        await client.query(how);
        return ACCEPTED;
      } catch (refusal) {
        if (!(refusal instanceof DatabaseError)) throw refusal;
        return refusalOf(refusal);
      }
    };
    try {
      await client.query("set local role os_owner");
      expect(await whoIs(client)).toBe(`os_owner ${INSTALLER}`);
      await client.query("set local timezone = 'UTC'");
      return await work(client, end);
    } finally {
      if (open) await client.query("rollback");
    }
  });
}

/**
 * The acts in one transaction of the owner's, each in a savepoint of its own, judged before the commit: each act's
 * answer, then `commit: <answer>` when every act answered as `asExpected` says — or, when one did not, `ROLLED_BACK_WHOLE`
 * and nothing committed, the transaction rolled back with every act that was taken.
 */
export function committedWhole(acts: readonly Act[]): Promise<string[]> {
  return asTheOwnerInATransaction(async (owner, end) => {
    const said = await answered(owner, acts);
    const expected = asExpected(acts);
    if (said.length !== expected.length || said.some((answer, at) => answer !== expected[at])) {
      await end("rollback");
      return [...said, ROLLED_BACK_WHOLE];
    }
    return [...said, `commit: ${await end("commit")}`];
  });
}

/** One removal by key: what it removes, the table of os, and the key in its column `id`. */
export type Removal = readonly [what: string, table: string, id: string];

/**
 * Each removal by its key, in order, in one transaction of the owner's committed at the end: `<what>: touched <n>` —
 * `touched 0` where the row was never written, which is no failure here — or `<what>: refused <SQLSTATE> <constraint>`,
 * undone in its savepoint so that the next removal still runs; then `commit: <answer>`. Nothing but a failure that is not
 * the server's answer is thrown.
 */
export function removedByKey(removals: readonly Removal[]): Promise<string[]> {
  return asTheOwnerInATransaction(async (owner, end) => {
    const said: string[] = [];
    for (const [what, table, id] of removals) {
      await owner.query("savepoint a_removal");
      try {
        const done = await owner.query(`delete from ${table} where id = $1`, [id]);
        await owner.query("release savepoint a_removal");
        said.push(`${what}: touched ${String(done.rowCount)}`);
      } catch (refusal) {
        if (!(refusal instanceof DatabaseError)) throw refusal;
        await owner.query("rollback to savepoint a_removal");
        await owner.query("release savepoint a_removal");
        said.push(`${what}: refused ${refusalOf(refusal)}`);
      }
    }
    return [...said, `commit: ${await end("commit")}`];
  });
}
