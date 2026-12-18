import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { orderedSteps } from "../bench/fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { removeTheChainRoots } from "../chain/fixtures/chain-on-disk.ts";
import { chainCommand } from "../chain/fixtures/command.ts";
import { guarded, logins, tailOf } from "../roles/fixtures/bench-command.ts";
import { COMMAND_MS, DESTROY_MS, MAKE_MS } from "../roles/fixtures/the-run.ts";
import { expectKept, rowsPrinted, textOf } from "../upgrade/fixtures/the-rows.ts";
import { EXPECTED_DIFFERENCE, EXPECTED_UPGRADED, compared, linesIn } from "./fixtures/the-comparison.ts";
import { expectTheChainSaid, giveTheRealRows, theAnchorsRoot } from "./fixtures/the-runs.ts";

// Piece 15's SPEC §5 T1.8 and §2 item 7: the real upgrade, made exact. On a second fresh instance, in order: the chain
// as the anchor holds it — its seven schema files and the two function files that are not this piece's — then the
// logins, then foundation/tests/upgrade/real/rows.sql given as the bench gives it, then the rows taken (before); then
// the repository's db/ delivers the piece. The rows after it are the committed text, and what the upgrade added is
// exactly the committed difference — the five rows the eighth file seeds and the holding's row the tenth seeds (piece
// 17), and the starting positions of the identity sequences of os.action_requests, os.artifact_checks, os.asks, os.desk_reads, os.events, os.memory_reads, os.outbox, os.rulings, os.screenings and os.verdicts, all
// unused. No other schema file in the delivery seeds rows. Every row of os.principals carries 0012's agent_id and 0020's contact_id,
// empty. The comparison is the test's own (fixtures/the-comparison.ts). It rests on no record the bench command keeps.

const step = orderedSteps();

/** The rows read before the upgrade: kept for the upgrade's step, and written to a file outside the repository for `rows --kept`. */
let before = "";
let beforeFile = "";
let directory: string | undefined;

/** What the upgrade's run must say: the sixteen schema files after the anchor's seven applied — the eighth to the twenty-third — the twenty-three standing, the 106 function files run, the six vocabularies filled. */
const THE_UPGRADE = "CHAIN_GREEN applied=16 standing=23 functions=106 reference=6";

describe("piece 15 — the real upgrade, exact: built as the anchor holds the chain, given its rows, upgraded by the repository's db/ — on a second fresh instance, in order", () => {
  afterAll(async () => {
    removeTheChainRoots();
    if (directory !== undefined) rmSync(directory, { recursive: true, force: true });
    await removeTheInstanceAndProveItGone(DESTROY_MS);
  }, DESTROY_MS + PROVED_GONE_MS);

  step("fresh makes an instance: INSTANCE_UP, listed", MAKE_MS + DESTROY_MS, async () => {
    const fresh = await command("fresh", MAKE_MS + DESTROY_MS - 5_000);
    expect(fresh.lastLine, tail(fresh.output)).toMatch(/^INSTANCE_UP sysid=\d+ /);
    expect(fresh.code).toBe(0);
    expect(readInstances()).toHaveLength(1);
  });

  step("T1.8 the anchor's chain: chain up --root <the seven schema files the anchor holds, the two function files that are not this piece's> → CHAIN_GREEN applied=7 standing=7 functions=2 reference=0; logins → LOGINS_SET logins=4", 3 * COMMAND_MS, async () => {
    expectTheChainSaid(await chainCommand(["up", "--root", theAnchorsRoot()], COMMAND_MS), "CHAIN_GREEN applied=7 standing=7 functions=2 reference=0");
    const said = await guarded(() => logins(COMMAND_MS));
    expect(said.lastLine, tailOf(said)).toMatch(/^LOGINS_SET logins=4 /);
    expect(said.code).toBe(0);
  });

  step("T1.8 the rows the upgrade is owed with: foundation/tests/upgrade/real/rows.sql given by the platform's superuser, as the bench command gives it; rows taken — before — exit 0, and different from the rows taken before the giving", 3 * COMMAND_MS, async () => {
    const unGiven = await rowsPrinted();
    expect(unGiven.code, unGiven.stderr.slice(-1_500)).toBe(0);
    await giveTheRealRows();
    const taken = await rowsPrinted();
    expect(taken.code, taken.stderr.slice(-1_500)).toBe(0);
    // The rows are seen given by their effect, as the bench command sees them.
    expect(taken.stdout).not.toBe(unGiven.stdout);
    before = taken.stdout;
    directory = mkdtempSync(join(tmpdir(), "dxb-foundation-principals-upgrade-"));
    beforeFile = join(directory, "before.rows.txt");
    writeFileSync(beforeFile, before);
  });

  step(`T1.8 the upgrade: chain up of the repository's db → ${THE_UPGRADE}; rows --kept on before → ROWS_KEPT rows=4 sequences=0; rows — after — is expected/real.upgraded.rows.txt byte for byte; the lines of after that before does not hold are exactly the lines of expected/real.upgrade.difference.txt — the two action rules, the holding's row of os.companies, the five rows of os.principals and the positions of the ten identity sequences — and before holds no line that after lacks`, 4 * COMMAND_MS, async () => {
    expectTheChainSaid(await chainCommand(["up"], COMMAND_MS), THE_UPGRADE);
    await expectKept(beforeFile, 4, 0);
    const after = await rowsPrinted();
    expect(after.stdout, after.stderr.slice(-1_500)).toBe(textOf(EXPECTED_UPGRADED));
    expect(after.code).toBe(0);
    // `before` as the expected side, `after` as the database's: only in the database is what the upgrade added.
    const upgrade = compared(before, after.stdout);
    expect(upgrade.onlyInTheDatabase).toEqual(linesIn(textOf(EXPECTED_DIFFERENCE)));
    expect(upgrade.onlyExpected).toEqual([]);
    // The committed difference is what the contracts say it is: the holding's one row of os.companies (piece 17's SPEC
    // §1), the five rows of os.principals (SPEC §5) and the positions of the ten identity sequences, and
    // nothing else — each line by its first two words, the kind and the relation.
    expect(linesIn(textOf(EXPECTED_DIFFERENCE)).map((line) => line.split(" ").slice(0, 2).join(" "))).toEqual([
      "row os.action_rules", "row os.action_rules",
      "row os.companies",
      ...Array.from({ length: 5 }, () => "row os.principals"),
      "sequence-position os.action_requests_number_seq",
      "sequence-position os.artifact_checks_number_seq",
      "sequence-position os.asks_number_seq",
      "sequence-position os.desk_reads_id_seq",
      "sequence-position os.events_id_seq",
      "sequence-position os.memory_reads_id_seq",
      "sequence-position os.outbox_number_seq",
      "sequence-position os.rulings_number_seq",
      "sequence-position os.screenings_number_seq",
      "sequence-position os.verdicts_number_seq",
    ]);
  });

  step("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
});
