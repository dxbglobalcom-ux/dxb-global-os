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
// The real chain is seven schema files and two function files (piece 9 added the fifth and the second, piece 10 the
// sixth and the seventh); a second run
// applies none of the schema files, runs both function files again, and the rows the fourth file wrote stand as the beats left them — read whole by the owner, and by the chain's own `rows --kept`.
// §10.2.2 adds the beats after such a run, which makes the door again. §10.1 is the chain's named limit: a run
// applies and does not judge what stands, so a grant the door's file does not take back, and one the ledgered schema
// file does not give again, both outlive a green run — and the snapshot's check names each.

/** `chain up` on an instance the chain already built: nothing to apply, the seven files standing, the two function files run again — exit 0. */
async function expectTheChainGreenAgain(): Promise<void> {
  const said = await chainCommand(["up"], COMMAND_MS);
  expect(said.lines.at(-1), `${said.lines.join("\n")}\n${said.stderr.slice(-1_500)}`).toBe("CHAIN_GREEN applied=0 standing=7 functions=2 reference=0");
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

export function theChainAgain(aCase: Step): void {
  aCase("T1.8 a second run of the chain keeps what was observed: after beats, chain up → CHAIN_GREEN applied=0 standing=7 functions=2 reference=0, exit 0; every row read whole is as it stood, to the transaction that wrote it; rows --kept on the rows taken before (the three of os.liveness and the clock's version row) → ROWS_KEPT rows=4 sequences=0", 4 * COMMAND_MS + LOOK_MS, async () => {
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
      expect(said.lines.at(-1), `${said.lines.join("\n")}\n${said.stderr.slice(-1_500)}`).toBe("CHAIN_GREEN applied=0 standing=7 functions=2 reference=0");
      expect(said.code).toBe(0);
      expect(await theRows()).toEqual(before);
      await expectKept(rowsTakenBefore, 4, 0);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  aCase("§10.2.2 a beat after the door is made again: chain up → CHAIN_GREEN applied=0 standing=7 functions=2 reference=0, and the door's row of the catalogue was written by that run; then each of the three beats its own row alone", 2 * COMMAND_MS + LOOK_MS, async () => {
    const before = await theDoorWrittenBy();
    expect(before).toEqual(expect.any(String));
    await expectTheChainGreenAgain();
    // The functions pass ran the door's file: the beats below go through a door made again, not the one that stood.
    const after = await theDoorWrittenBy();
    expect(after).toEqual(expect.any(String));
    expect(after).not.toBe(before);
    for (const login of CALLERS) await expectOwnRowAlone(login, () => beatBy(login));
  });

  aCase("§10.1 the chain's named limit, with what sees it: the owner grants EXECUTE on the door to os_reader and takes USAGE on os from os_intake; chain up is still CHAIN_GREEN applied=0 standing=7 functions=2 reference=0; snapshot --check on the text taken before says exactly those two grant lines and SNAPSHOT_RED expected_only=1 database_only=1, exit 1; the intake's beat is 42501 at the schema, and os_reader's too; the owner puts both back: SNAPSHOT_EQUAL, and the intake beats again", 5 * COMMAND_MS + LOOK_MS, async () => {
    const directory = mkdtempSync(join(tmpdir(), "dxb-foundation-liveness-"));
    try {
      const taken = await snapshotPrinted();
      expect(taken.code, taken.stderr.slice(-1_500)).toBe(0);
      const asItStood = join(directory, "snapshot.txt");
      writeFileSync(asItStood, taken.stdout);
      try {
        for (const drift of THE_DRIFTS) await theOwnerSays(drift);
        await expectTheChainGreenAgain();
        const said = await check(asItStood);
        expect(said.lines, shown(said)).toEqual([
          "+ grant function os.liveness_beat() to os_reader EXECUTE option f by os_owner stored",
          "- grant schema os to os_intake USAGE option f by os_owner stored",
          "SNAPSHOT_RED expected_only=1 database_only=1",
        ]);
        expect(said.code).toBe(1);
        expect(await aBeatTriedBy("os_intake")).toEqual([refusedAtTheSchema("os")]);
        // EXECUTE alone opens nothing: the reader holds no USAGE on os.
        expect(await aBeatTriedBy("os_reader")).toEqual([refusedAtTheSchema("os")]);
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
