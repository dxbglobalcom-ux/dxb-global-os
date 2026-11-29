import { expect } from "vitest";
import { columnOf, valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ALLOWED, answerOnItsOwn, answerTo, refusedAtTheSchema, rolledBack } from "../../separation/fixtures/attempts-forms.ts";
import { aRowInto, asTheRole, expectNothingWritten } from "../fixtures/the-door.ts";

// Piece 9's SPEC §5 T1.6, the partition (§9, B7): realtime.messages is partitioned by day, a partition has no row
// security of its own, and a role that could write one directly would pass every policy of the table. The name of the
// day's partition is the server's own: where a row written today goes, found among the table's partitions in the
// catalogue. Each attempt is a statement of its own, in no transaction: what a wall that failed let through would stay.

const TOPIC = "os:t1-partition";
const THE_ROW = `'${TOPIC}', 'broadcast', true, 'look', '{"mark":"t1.6 partition"}'`;

const WHERE_A_ROW_OF_TODAY_GOES = `${aRowInto("realtime.messages", THE_ROW)} returning tableoid::pg_catalog.regclass::text`;

const THE_PARTITIONS = "select i.inhrelid::pg_catalog.regclass::text from pg_catalog.pg_inherits i where i.inhparent = 'realtime.messages'::pg_catalog.regclass order by 1";

/** The day's partition by its name with its schema, asked by a row of the installer's that is rolled back. */
const theDaysPartition = (): Promise<string> =>
  onTheInstance((installer) => rolledBack(installer, async () => String(await valueOf(installer, WHERE_A_ROW_OF_TODAY_GOES))));

export function doorTheDaysPartition(aCase: Step): void {
  aCase("T1.6 a direct INSERT into the day's partition — its name read from the catalogue — is refused to os_owner at the schema realtime, and to anon and authenticated at the partition itself: each 42501, no row written; said by the installer, in a transaction rolled back, the same statement goes in", LOOK_MS, async () => {
    const partition = await theDaysPartition();
    expect(partition).toMatch(/^realtime\.messages_\w+$/);
    expect(await onTheInstance((installer) => columnOf(installer, THE_PARTITIONS))).toContain(partition);
    const intoThePartition = aRowInto(partition, THE_ROW);
    const refusedAtThePartition = `42501 permission denied for table ${partition.replace("realtime.", "")}`;

    await expectNothingWritten([TOPIC], async () => {
      expect(await asTheRole("os_owner", (owner) => answerOnItsOwn(owner, intoThePartition))).toBe(refusedAtTheSchema("realtime"));
      for (const client of ["anon", "authenticated"]) {
        expect(await asTheRole(client, (session) => answerOnItsOwn(session, intoThePartition)), client).toBe(refusedAtThePartition);
      }
      // The instrument is seen to say yes: the statement is one the server takes from a role that holds the partition.
      expect(await onTheInstance((installer) => rolledBack(installer, () => answerTo(installer, intoThePartition)))).toBe(ALLOWED);
    });
  });
}
