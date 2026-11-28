import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect } from "vitest";
import { chainCommand } from "../../chain/fixtures/command.ts";
import { COMMAND_MS, LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { expectKept, rowsPrinted } from "../../upgrade/fixtures/the-rows.ts";
import { beatBy } from "../fixtures/the-callers.ts";
import { theRows } from "../fixtures/the-table.ts";

// Piece 8's SPEC §5 T1.8 (§4, "the rows are data"): the chain run again on a database whose rows have been observed.
// The real chain is four schema files and one function file; a second run applies none of them, and the rows the
// fourth file wrote stand as the beats left them — read whole by the owner, and by the chain's own `rows --kept`.

export function theChainAgain(aCase: Step): void {
  aCase("T1.8 a second run of the chain keeps what was observed: after beats, chain up → CHAIN_GREEN applied=0 standing=4 functions=1 reference=0, exit 0; every row read whole is as it stood, to the transaction that wrote it; rows --kept on the rows taken before → ROWS_KEPT rows=3 sequences=0", 4 * COMMAND_MS + LOOK_MS, async () => {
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
      expect(said.lines.at(-1), `${said.lines.join("\n")}\n${said.stderr.slice(-1_500)}`).toBe("CHAIN_GREEN applied=0 standing=4 functions=1 reference=0");
      expect(said.code).toBe(0);
      expect(await theRows()).toEqual(before);
      await expectKept(rowsTakenBefore, 3, 0);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
}
