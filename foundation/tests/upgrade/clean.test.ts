import { afterAll, describe, expect } from "vitest";
import { connectionString, readInstances } from "@dxb-foundation/bench";
import { rowsOf } from "@dxb-foundation/chain";
import { removeTheChainRoots } from "../chain/fixtures/chain-on-disk.ts";
import { chainCommand } from "../chain/fixtures/command.ts";
import { orderedSteps } from "../bench/fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { DESTROY_MS, MAKE_MS } from "../roles/fixtures/the-run.ts";
import { expectChainSaid, linesOf } from "../snapshot/fixtures/changes.ts";
import { expectEqual, expectRedBy } from "../snapshot/fixtures/the-check.ts";
import { COMMAND_MS, expectRowsPrinted } from "./fixtures/the-rows.ts";
import { C_LEDGER_LINE, EXPECTED_B, rootB, rootC } from "./fixtures/the-roots.ts";

// Piece 6b's SPEC §6 B: on a fresh instance of its own, revision B built from nothing — the text the upgraded
// instance of upgraded.test.ts must reach. One module, in order: it begins with `fresh` and ends with `down`.

const step = orderedSteps();

/**
 * What a clean B holds (SPEC §4), written by hand: the two action rules, the holding's row of os.companies the real chain's 0010 seeds under a
 * fixed key (piece 17); the three rows of os.liveness its 0004 writes, none of them observed (piece 8); the seeded row,
 * no row of os.widgets; the five rows of os.principals its 0008 seeds under fixed keys (piece 15); the clock's version row
 * its 0006 writes (piece 10); the twelve sequences at their start, never drawn — the identities of
 * os.action_requests, os.artifact_checks, os.asks, os.desk_reads, os.events, os.memory_reads, os.outbox, os.rulings, os.screenings and os.verdicts, and the fixture's two.
 */
const CLEAN_B_ROWS = [
  "rows-format 1",
  'row os.action_rules {"risk": "locked", "class": "gated", "effect": "delivery", "revision": 1}',
  'row os.action_rules {"risk": "ordinary", "class": "autonomous", "effect": "probe", "revision": 1}',
  'row os.companies {"id": "00000000-0000-4000-8000-000000000101", "kind": "holding", "name": "DxB Global", "slug": "dxb-global", "currency": null, "jurisdiction": null}',
  'row os.liveness {"id": "engine", "kind": "process", "login": "os_engine", "failure": null, "observed": null, "readiness": null, "observed_at": null}',
  'row os.liveness {"id": "executor", "kind": "process", "login": "os_executor", "failure": null, "observed": null, "readiness": null, "observed_at": null}',
  'row os.liveness {"id": "intake", "kind": "process", "login": "os_intake", "failure": null, "observed": null, "readiness": null, "observed_at": null}',
  'row os.notes {"note": "seeded by B"}',
  'row os.principals {"id": "00000000-0000-4000-8000-000000000001", "kind": "human", "login": null, "is_ceo": true, "sign_in": null, "agent_id": null, "contact_id": null}',
  'row os.principals {"id": "00000000-0000-4000-8000-000000000011", "kind": "service", "login": "os_engine", "is_ceo": false, "sign_in": null, "agent_id": null, "contact_id": null}',
  'row os.principals {"id": "00000000-0000-4000-8000-000000000012", "kind": "service", "login": "os_executor", "is_ceo": false, "sign_in": null, "agent_id": null, "contact_id": null}',
  'row os.principals {"id": "00000000-0000-4000-8000-000000000013", "kind": "service", "login": "os_intake", "is_ceo": false, "sign_in": null, "agent_id": null, "contact_id": null}',
  'row os.principals {"id": "00000000-0000-4000-8000-000000000014", "kind": "service", "login": "os_reader", "is_ceo": false, "sign_in": null, "agent_id": null, "contact_id": null}',
  'row os_clock.version {"bam_on": null, "cron_on": null, "flow_on": null, "version": 36}',
  "sequence-position os.action_requests_number_seq 1 called f ascending t",
  "sequence-position os.artifact_checks_number_seq 1 called f ascending t",
  "sequence-position os.asks_number_seq 1 called f ascending t",
  "sequence-position os.desk_reads_id_seq 1 called f ascending t",
  "sequence-position os.events_id_seq 1 called f ascending t",
  "sequence-position os.memory_reads_id_seq 1 called f ascending t",
  "sequence-position os.outbox_number_seq 1 called f ascending t",
  "sequence-position os.rulings_number_seq 1 called f ascending t",
  "sequence-position os.screenings_number_seq 1 called f ascending t",
  "sequence-position os.ticket_seq 100 called f ascending t",
  "sequence-position os.verdicts_number_seq 1 called f ascending t",
  "sequence-position os.widgets_id_seq 10 called f ascending t",
  "",
].join("\n");

describe("piece 6b — B on a fresh instance: clean", () => {
  afterAll(async () => {
    removeTheChainRoots();
    await removeTheInstanceAndProveItGone(DESTROY_MS);
  }, DESTROY_MS + PROVED_GONE_MS);

  step("fresh makes an instance: INSTANCE_UP, listed", MAKE_MS + DESTROY_MS, async () => {
    const fresh = await command("fresh", MAKE_MS + DESTROY_MS - 5_000);
    expect(fresh.lastLine, tail(fresh.output)).toMatch(/^INSTANCE_UP sysid=\d+ /);
    expect(fresh.code).toBe(0);
    expect(readInstances()).toHaveLength(1);
  });

  step("B from nothing: chain up --root <B> → CHAIN_GREEN applied=26 standing=26 functions=13 reference=7; snapshot --check expected/b.snapshot.txt → SNAPSHOT_EQUAL", 3 * COMMAND_MS, async () => {
    expectChainSaid(await chainCommand(["up", "--root", rootB()], COMMAND_MS), "CHAIN_GREEN applied=26 standing=26 functions=13 reference=7", 0);
    await expectEqual(EXPECTED_B, linesOf(EXPECTED_B));
  });

  step("rows holds the two action rules, the holding's row of os.companies, the three rows of os.liveness, none observed, the seeded row, no row of os.widgets, the five rows of os.principals, the clock's version row and the twelve sequences, none drawn: the text written here, printed by the command and answered by the library", 3 * COMMAND_MS, async () => {
    await expectRowsPrinted(CLEAN_B_ROWS);
    expect(await rowsOf({ connectionString: connectionString() })).toBe(CLEAN_B_ROWS);
  });

  // Beyond §6 B, and at no instance's cost: SPEC §9 reads from the files' text that C's index is absent from a clean
  // build. Run here on the clean B, whose os.widgets holds no row: 9006 is green, writes its ledger row, and makes
  // nothing else the snapshot or the rows read.
  step("C on the clean instance: chain up --root <C> → CHAIN_GREEN applied=1; the check is red by 9006's ledger line alone — no index; rows as before", 3 * COMMAND_MS, async () => {
    expectChainSaid(await chainCommand(["up", "--root", rootC()], COMMAND_MS), "CHAIN_GREEN applied=1 standing=27 functions=13 reference=7", 0);
    await expectRedBy(EXPECTED_B, { actualOnly: [C_LEDGER_LINE] });
    await expectRowsPrinted(CLEAN_B_ROWS);
  });

  step("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
});
