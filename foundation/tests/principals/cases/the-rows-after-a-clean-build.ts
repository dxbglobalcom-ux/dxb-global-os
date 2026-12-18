import { expect } from "vitest";
import { COMMAND_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { rowsOffencesOf } from "../../upgrade/fixtures/the-rows-form.ts";
import { expectRowsPrinted, textOf } from "../../upgrade/fixtures/the-rows.ts";
import { EXPECTED_CLEAN, linesIn } from "../fixtures/the-comparison.ts";

// Piece 15's SPEC §5 T1.7 (the-chain.md §9 row 1, ASTRA A2): the real chain's rows after a clean build are a committed
// text, written by hand from SPEC §4 and the rows' form (piece 6b's SPEC §4) — and `rows` prints it byte for byte.

/** How many lines of the text are rows of this table. */
const rowsOfTheTable = (text: string, table: string): number => linesIn(text).filter((line) => line.startsWith(`row ${table} {`)).length;

export function theRowsAfterACleanBuild(aCase: Step): void {
  aCase("T1.7 the rows after a clean build are the committed text: rows prints expected/real.clean.rows.txt byte for byte, exit 0 — the two action rules, the holding's row of os.companies (piece 17), three rows of os.liveness, five of os.principals, the clock's version row, and the identity sequences of os.action_requests, os.artifact_checks, os.asks, os.desk_reads, os.events, os.memory_reads, os.outbox, os.rulings, os.screenings and os.verdicts at their start, none drawn, under rows-format 1", COMMAND_MS, async () => {
    const committed = textOf(EXPECTED_CLEAN);
    // The committed text is what SPEC §5 says it holds, in the rows' form.
    expect(rowsOffencesOf(committed)).toEqual([]);
    expect(rowsOfTheTable(committed, "os.action_rules")).toBe(2);
    expect([rowsOfTheTable(committed, "os.companies"), rowsOfTheTable(committed, "os.liveness"), rowsOfTheTable(committed, "os.principals"), rowsOfTheTable(committed, "os_clock.version")]).toEqual([1, 3, 5, 1]);
    expect(linesIn(committed).filter((line) => line.startsWith("sequence-position "))).toEqual([
      "sequence-position os.action_requests_number_seq 1 called f ascending t",
      "sequence-position os.artifact_checks_number_seq 1 called f ascending t",
      "sequence-position os.asks_number_seq 1 called f ascending t",
      "sequence-position os.desk_reads_id_seq 1 called f ascending t",
      "sequence-position os.events_id_seq 1 called f ascending t",
      "sequence-position os.memory_reads_id_seq 1 called f ascending t",
      "sequence-position os.outbox_number_seq 1 called f ascending t",
      "sequence-position os.rulings_number_seq 1 called f ascending t",
      "sequence-position os.screenings_number_seq 1 called f ascending t",
      "sequence-position os.verdicts_number_seq 1 called f ascending t",
    ]);
    expect(linesIn(committed)).toHaveLength(23);
    await expectRowsPrinted(committed);
  });
}
