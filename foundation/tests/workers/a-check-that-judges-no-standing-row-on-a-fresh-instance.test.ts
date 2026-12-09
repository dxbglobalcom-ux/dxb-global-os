import { afterAll, describe, expect } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { orderedSteps } from "../bench/fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { removeTheChainRoots } from "../chain/fixtures/chain-on-disk.ts";
import { chainCommand } from "../chain/fixtures/command.ts";
import { COMMAND_MS, DESTROY_MS, MAKE_MS } from "../roles/fixtures/the-run.ts";
import { EXPECTED_REAL } from "../snapshot/fixtures/the-chains.ts";
import { check, differenceSaid, shown } from "../snapshot/fixtures/the-check.ts";
import { gated, theRoadToFileEleven } from "./cases/the-road-to-file-eleven.ts";
import {
  DELIVERED,
  THE_CHECKS_END,
  THE_CHECKS_END_NOT_VALID,
  THE_RULE_AS_0012_REWRITES_IT,
  THE_TRUE_FILES_HASH,
  TWIN_TWOS_HASH,
  aCopyOfTheWholeRoot,
  aRoad,
  ledgerTwelve,
  theChainSaid,
  theRowsKept,
  theRulesLine,
  whereTheCopyDiffers,
} from "./fixtures/the-rows-that-stand.ts";

// Piece 18's SPEC §5 T3, red twin two (the blind pass's F6: the delivery must be seen to judge the rows that stand): a
// check that judges no standing row. On an instance made for this module — `fresh` first, `down` last — the road of the
// green file (cases/the-road-to-file-eleven.ts): the chain as it stood at file 11, the logins, the CEO's row bound, a
// second human's written, the rows' text taken. Then a copy of the whole root, made by the case in a temporary
// directory, whose 0012 adds its rewritten check `not valid` — the one place it differs from the true file — is
// delivered: the chain alone does not see it, green; the snapshot against today's committed text does, red by two pairs
// of lines, each written here whole — the rule's line, which the database prints `validated f` and `NOT VALID`, and
// ledger line 12, which carries the copy's hash. Expected values from the contract, the committed text and
// evidence/TRIAL-2.md. What the road does not prove is said in the green file.

const step = orderedSteps();
const road = aRoad();
let theDeliveryStood = false;
const afterTheDelivery = gated(() => theDeliveryStood, "the copy's delivery");

/** What the check says of the copy's database against today's committed text. */
const RED_BY_TWO_PAIRS = "SNAPSHOT_RED expected_only=2 database_only=2";

describe("piece 18 — red twin two, on a fresh instance: a 0012 whose rewritten check is added not valid judges no row that stands — the chain is green over the rows, and the snapshot is red at that check's line", () => {
  afterAll(async () => {
    removeTheChainRoots();
    await removeTheInstanceAndProveItGone(DESTROY_MS);
  }, DESTROY_MS + PROVED_GONE_MS);

  step("fresh makes an instance: INSTANCE_UP, listed", MAKE_MS + DESTROY_MS, async () => {
    const fresh = await command("fresh", MAKE_MS + DESTROY_MS - 5_000);
    expect(fresh.lastLine, tail(fresh.output)).toMatch(/^INSTANCE_UP sysid=\d+ /);
    expect(fresh.code).toBe(0);
    road.sysid = /sysid=(\d+)/.exec(fresh.lastLine)?.[1] ?? "";
    expect(readInstances()).toHaveLength(1);
  });

  theRoadToFileEleven(step, road);

  step(`T3 red twin two: a copy of the whole root — every file of db/, in a temporary directory — whose 0012 differs from the true file in ONE place, its line 90: the rewritten check is added not valid (  end) not valid;); chain up --root <the copy> → ${DELIVERED}, exit 0 — the chain alone does not see it`, COMMAND_MS, async () => {
    const copy = aCopyOfTheWholeRoot(THE_CHECKS_END, THE_CHECKS_END_NOT_VALID);
    expect(whereTheCopyDiffers(copy), "the copy's 0012 against the true file").toEqual([`90 ${THE_CHECKS_END} → ${THE_CHECKS_END_NOT_VALID}`]);
    theChainSaid(await chainCommand(["up", "--root", copy], COMMAND_MS), [DELIVERED], 0);
    theDeliveryStood = true;
  });

  afterTheDelivery(`T3 red twin two: snapshot --check foundation/tests/snapshot/expected/real.snapshot.txt is red — ${RED_BY_TWO_PAIRS}, exit 1 — by two pairs of lines, each line whole: principals_stands_for_check's, the committed one validated t, the database's validated f and its definition ending NOT VALID; and ledger line 12, the committed one with the true 0012's hash, the database's with the copy's`, COMMAND_MS, async () => {
    const said = await check(EXPECTED_REAL);
    expect(said.lines.at(-1), shown(said)).toBe(RED_BY_TWO_PAIRS);
    expect(differenceSaid(said), shown(said)).toEqual({
      expectedOnly: [theRulesLine("t", THE_RULE_AS_0012_REWRITES_IT), ledgerTwelve(THE_TRUE_FILES_HASH)],
      actualOnly: [theRulesLine("f", `${THE_RULE_AS_0012_REWRITES_IT} NOT VALID`), ledgerTwelve(TWIN_TWOS_HASH)],
    });
  });

  afterTheDelivery("T3 red twin two: the rows are kept, as on the true road — rows --kept <the rows' text taken at file 11> → ROWS_KEPT rows=11 sequences=0, exit 0, and nothing else: no row tells the copy from the true files", COMMAND_MS, async () => {
    await theRowsKept(road);
  });

  step("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
});
