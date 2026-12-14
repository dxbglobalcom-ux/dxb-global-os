import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect } from "vitest";
import type { FoundationLogin } from "@dxb-foundation/bench";
import { chainCommand } from "../../chain/fixtures/command.ts";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { COMMAND_MS, LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { answersTo, refusedAtTheSchema } from "../../separation/fixtures/attempts-forms.ts";
import { linesOf } from "../../snapshot/fixtures/changes.ts";
import { check, expectEqual, shown, snapshotPrinted } from "../../snapshot/fixtures/the-check.ts";
import { expectKept, rowsPrinted } from "../../upgrade/fixtures/the-rows.ts";
import { BEAT, CALLERS, asItself, beatBy, expectOwnRowAlone } from "../fixtures/the-callers.ts";
import { theOwnerSays, theRows } from "../fixtures/the-table.ts";

// Piece 8's SPEC §5 T1.8 (§4, "the rows are data"): the chain run again on a database whose rows have been observed.
// The real chain is fifteen schema files, eight function files and four vocabularies (piece 9 added the fifth and the
// second, piece 10 the sixth and the seventh, piece 15 the eighth and the third, piece 16 the ninth and the fourth,
// piece 17 the tenth, the eleventh and the three vocabularies, piece 18 the twelfth and the thirteenth, piece 19 the
// fourteenth, the fifteenth, the fifth to the eighth and the fourth vocabulary); a second run
// applies none of the schema files, runs every function file again, and the rows the fourth file wrote stand as the beats left them — read whole by the owner, and by the chain's own `rows --kept`.
// §10.2.2 adds the beats after such a run, which makes the door again. §10.1 was the chain's named limit: a run
// applies and does not judge what stands, so a grant the door's file does not take back, and one the ledgered schema
// file does not give again, both outlived a green run. Piece 14 (its SPEC §6.3 item 2) turned the first half: the
// functions pass takes every grant on a door but its owner's before the door's file runs, so the next run leaves the
// door's grants what its file says. The schema's half stands as it was — a schema file runs once — and the snapshot's
// check names it.

/** `chain up` on an instance the chain already built: nothing to apply, the fifteen files standing, the eight function files run again and the four vocabularies made equal again — exit 0. */
async function expectTheChainGreenAgain(): Promise<void> {
  const said = await chainCommand(["up"], COMMAND_MS);
  expect(said.lines.at(-1), `${said.lines.join("\n")}\n${said.stderr.slice(-1_500)}`).toBe("CHAIN_GREEN applied=0 standing=15 functions=8 reference=4");
  expect(said.code).toBe(0);
}

/** The transaction that last wrote the door's row of the catalogue: another one means the door was made again. */
const theDoorWrittenBy = (): Promise<unknown> =>
  onTheInstance((installer) => valueOf(installer, "select p.xmin::text from pg_catalog.pg_proc p where p.oid = 'os.liveness_beat()'::pg_catalog.regprocedure"));

/** SPEC §10.1's two drifts, each the owner's own act, and what takes each back. */
const THE_DRIFTS = ["grant execute on function os.liveness_beat() to os_reader", "revoke usage on schema os from os_intake"];
const THE_DRIFTS_TAKEN_BACK = ["revoke execute on function os.liveness_beat() from os_reader", "grant usage on schema os to os_intake"];

/** One beat tried on the login's own session, in a transaction rolled back: its answer. */
const aBeatTriedBy = (login: FoundationLogin): Promise<string[]> => asItself(login, (client) => answersTo(client, [BEAT]));

/** Whether os_reader may execute the door, by the server's own judgement, asked by the installer. */
const theReaderMayCallTheDoor = (): Promise<unknown> =>
  onTheInstance((installer) => valueOf(installer, "select pg_catalog.has_function_privilege('os_reader', 'os.liveness_beat()'::pg_catalog.regprocedure, 'EXECUTE')"));

export function theChainAgain(aCase: Step): void {
  aCase("T1.8 a second run of the chain keeps what was observed: after beats, chain up → CHAIN_GREEN applied=0 standing=15 functions=8 reference=4, exit 0; every row read whole is as it stood, to the transaction that wrote it; rows --kept on the rows taken before (the holding's row of os.companies, the three of os.liveness, the five of os.principals and the clock's version row; and the position of os.events' sequence, piece 19's) → ROWS_KEPT rows=10 sequences=1", 4 * COMMAND_MS + LOOK_MS, async () => {
    await beatBy("os_engine");
    await beatBy("os_executor");
    const before = await theRows();
    // What was observed stands to be kept: rows nobody observed would be kept by a chain that wrote them again.
    expect(before.filter((row) => row.observed === "answers").map((row) => row.id)).toEqual(expect.arrayContaining(["engine", "executor"]));
    const taken = await rowsPrinted();
    expect(taken.code, taken.stderr.slice(-1_500)).toBe(0);
    const directory = mkdtempSync(join(tmpdir(), "dxb-foundation-liveness-"));
    try {
      const rowsTakenBefore = join(directory, "rows.txt");
      writeFileSync(rowsTakenBefore, taken.stdout);
      const said = await chainCommand(["up"], COMMAND_MS);
      expect(said.lines.at(-1), `${said.lines.join("\n")}\n${said.stderr.slice(-1_500)}`).toBe("CHAIN_GREEN applied=0 standing=15 functions=8 reference=4");
      expect(said.code).toBe(0);
      expect(await theRows()).toEqual(before);
      await expectKept(rowsTakenBefore, 10, 1);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  aCase("§10.2.2 a beat after the door is made again: chain up → CHAIN_GREEN applied=0 standing=15 functions=8 reference=4, and the door's row of the catalogue was written by that run; then each of the three beats its own row alone", 2 * COMMAND_MS + LOOK_MS, async () => {
    const before = await theDoorWrittenBy();
    expect(before).toEqual(expect.any(String));
    await expectTheChainGreenAgain();
    // The functions pass ran the door's file: the beats below go through a door made again, not the one that stood.
    const after = await theDoorWrittenBy();
    expect(after).toEqual(expect.any(String));
    expect(after).not.toBe(before);
    for (const login of CALLERS) await expectOwnRowAlone(login, () => beatBy(login));
  });

  aCase("§10.1, turned by piece 14's SPEC §6.3 item 2: the owner grants EXECUTE on the door to os_reader and takes USAGE on os from os_intake; chain up is CHAIN_GREEN applied=0 standing=15 functions=8 reference=4 and takes the door's grant back — os_reader may not execute the door; snapshot --check on the text taken before says the schema's line alone and SNAPSHOT_RED expected_only=1 database_only=0, exit 1; the intake's beat is 42501 at the schema; the owner gives USAGE back: SNAPSHOT_EQUAL, and the intake beats again", 5 * COMMAND_MS + LOOK_MS, async () => {
    const directory = mkdtempSync(join(tmpdir(), "dxb-foundation-liveness-"));
    try {
      const taken = await snapshotPrinted();
      expect(taken.code, taken.stderr.slice(-1_500)).toBe(0);
      const asItStood = join(directory, "snapshot.txt");
      writeFileSync(asItStood, taken.stdout);
      try {
        for (const drift of THE_DRIFTS) await theOwnerSays(drift);
        // The planting is seen: the door's grant stands before the run.
        expect(await theReaderMayCallTheDoor()).toBe(true);
        await expectTheChainGreenAgain();
        expect(await theReaderMayCallTheDoor()).toBe(false);
        const said = await check(asItStood);
        expect(said.lines, shown(said)).toEqual(["- grant schema os to os_intake USAGE option f by os_owner stored", "SNAPSHOT_RED expected_only=1 database_only=0"]);
        expect(said.code).toBe(1);
        expect(await aBeatTriedBy("os_intake")).toEqual([refusedAtTheSchema("os")]);
      } finally {
        for (const statement of THE_DRIFTS_TAKEN_BACK) await theOwnerSays(statement);
      }
      await expectEqual(asItStood, linesOf(asItStood));
      await expectOwnRowAlone("os_intake", () => beatBy("os_intake"));
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
}
