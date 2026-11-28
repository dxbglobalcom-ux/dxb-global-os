// The separation text (piece 7's SPEC §4): every role and membership of the cluster, and every privilege, ownership,
// power and tie that crosses the line between the new side and everything else — read as the snapshot is, in one
// session and one transaction.
import type { Target } from "../session.ts";
import { readAsTheSnapshotIs } from "../snapshot/read.ts";
import { textHeadedBy } from "../snapshot/text.ts";
import { grantLines } from "./grants.ts";
import { roleLines } from "./roles.ts";
import { SEPARATION_FIRST_LINE } from "./text.ts";
import { tieLines } from "./ties.ts";

/**
 * The separation text of `target` (SPEC §4): read as the snapshot is (6a §4.4) — its session, its transaction, its
 * settings — and with its covered sets as the one definition of the two sides. A read the server refuses fails the
 * call: a text is whole or there is none.
 */
export function separationOf(target: Target): Promise<string> {
  return readAsTheSnapshotIs(target, async (conn, covered) => {
    const lines = await roleLines(conn, covered);
    for (const line of await grantLines(conn, covered)) lines.push(line);
    for (const line of await tieLines(conn, covered)) lines.push(line);
    return textHeadedBy(SEPARATION_FIRST_LINE, lines);
  });
}
