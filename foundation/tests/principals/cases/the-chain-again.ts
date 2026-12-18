import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect } from "vitest";
import { chainCommand } from "../../chain/fixtures/command.ts";
import { COMMAND_MS, LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { expectKept, rowsPrinted } from "../../upgrade/fixtures/the-rows.ts";
import { EQUAL, EXPECTED_CLEAN, theDatabaseComparedWith } from "../fixtures/the-comparison.ts";
import { THE_CEOS, THE_FIVE, putThePrincipalBack, rowsAlone, theOwnerSays, thePrincipalKept, thePrincipals } from "../fixtures/the-principals.ts";
import { expectTheChainSaid } from "../fixtures/the-runs.ts";

// Piece 15's SPEC §5 T1.10: the chain run again on the instance it built. A second run applies none of the twenty-three schema
// files, runs the 106 function files again and makes the six vocabularies equal to their files again; the five rows
// stand as the first run left them, each to the
// transaction that wrote it, and the chain's own `rows --kept` says so. The rows are seeded once (the-chain.md §3,
// "his policy data is seeded by a schema file, once"): a seeded row the owner removed is not put back by a run, and the
// comparison of T1.7's text names it.

/** `chain up` on an instance the real chain built: nothing to apply, the twenty-three standing, the 106 function files run again, the six vocabularies made equal again. */
const THE_RUN_AGAIN = "CHAIN_GREEN applied=0 standing=23 functions=106 reference=6";

/** The CEO's row of §4, as the rows' text spells it. */
const THE_CEOS_LINE = 'row os.principals {"id": "00000000-0000-4000-8000-000000000001", "kind": "human", "login": null, "is_ceo": true, "sign_in": null, "agent_id": null, "contact_id": null}';

export function theChainAgain(aCase: Step): void {
  aCase(`T1.10 a second run keeps the rows: chain up → ${THE_RUN_AGAIN}; the five rows are as they stood, key for key, to the transaction that wrote each; rows --kept on the rows taken before the run → ROWS_KEPT rows=12 sequences=10 (the two action rules, the holding's row of os.companies, three rows of os.liveness, five of os.principals, the clock's version row; and the sequences of os.action_requests, os.artifact_checks, os.asks, os.desk_reads, os.events, os.memory_reads, os.outbox, os.rulings, os.screenings and os.verdicts)`, 3 * COMMAND_MS + LOOK_MS, async () => {
    const before = await thePrincipals();
    expect(rowsAlone(before)).toEqual(THE_FIVE);
    const taken = await rowsPrinted();
    expect(taken.code, taken.stderr.slice(-1_500)).toBe(0);
    const directory = mkdtempSync(join(tmpdir(), "dxb-foundation-principals-"));
    try {
      const rowsTakenBefore = join(directory, "rows.txt");
      writeFileSync(rowsTakenBefore, taken.stdout);
      expectTheChainSaid(await chainCommand(["up"], COMMAND_MS), THE_RUN_AGAIN);
      expect(await thePrincipals()).toEqual(before);
      await expectKept(rowsTakenBefore, 12, 10);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  aCase(`T1.10 seeded once: the owner removes the CEO's row; chain up → ${THE_RUN_AGAIN} and does not put it back — four rows stand, and the comparison with T1.7's text is red by exactly the CEO's line, only expected; the owner puts the row back and the comparison is equal again`, 3 * COMMAND_MS + LOOK_MS, async () => {
    const kept = await thePrincipalKept(THE_CEOS);
    expect(kept).toEqual(expect.any(String));
    try {
      await theOwnerSays("delete from os.principals where id = $1::pg_catalog.uuid", [THE_CEOS]);
      expectTheChainSaid(await chainCommand(["up"], COMMAND_MS), THE_RUN_AGAIN);
      expect(rowsAlone(await thePrincipals())).toEqual(THE_FIVE.filter((row) => row.id !== THE_CEOS));
      expect(await theDatabaseComparedWith(EXPECTED_CLEAN)).toEqual({ onlyExpected: [THE_CEOS_LINE], onlyInTheDatabase: [] });
    } finally {
      await putThePrincipalBack(kept);
    }
    expect(rowsAlone(await thePrincipals())).toEqual(THE_FIVE);
    expect(await theDatabaseComparedWith(EXPECTED_CLEAN)).toEqual(EQUAL);
  });
}
