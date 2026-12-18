import { afterAll, describe, expect } from "vitest";
import { copyFileSync } from "node:fs";
import { join } from "node:path";
import { applyChain } from "@dxb-foundation/chain";
import { connectionString, readInstances } from "@dxb-foundation/bench";
import { orderedSteps } from "../bench/fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { removeTheChainRoots } from "../chain/fixtures/chain-on-disk.ts";
import { rootAt } from "../tells/fixtures/before-memory.ts";
import { COMMAND_MS, DESTROY_MS, MAKE_MS } from "../roles/fixtures/the-run.ts";
import { EXPECTED_REAL } from "../snapshot/fixtures/the-chains.ts";
import { check, differenceSaid, shown, snapshotPrinted } from "../snapshot/fixtures/the-check.ts";
import { gated, theRoadToFileEleven } from "./cases/the-road-to-file-eleven.ts";
import {
  THE_CHECKS_END,
  THE_CHECKS_END_NOT_VALID,
  THE_RULE_AS_0012_REWRITES_IT,
  THE_TRUE_FILES_HASH,
  TWIN_TWOS_HASH,
  aCopyOfTheWholeRoot,
  aRoad,
  ledgerTwelve,
  theRowsKept,
  theRulesLine,
  whereTheCopyDiffers,
} from "./fixtures/the-rows-that-stand.ts";

// Piece 18's SPEC §5 T3, red twin two (the blind pass's F6: the delivery must be seen to judge the rows that stand): a
// check that judges no standing row. On an instance made for this module — `fresh` first, `down` last — the road of the
// green file (cases/the-road-to-file-eleven.ts): the chain as it stood at file 11, the logins, the CEO's row bound, a
// second human's written, the rows' text taken. Then a copy of the whole root, made by the case in a temporary
// directory, whose 0012 adds its rewritten check `not valid` — the one place it differs from the true file — is
// delivered in two stages. File 19 still shows the invalid rule. File 20
// replaces it, so the final snapshot differs only at the ledger hash of 0012.

const step = orderedSteps();
const road = aRoad();
let theDeliveryStood = false;
const afterTheDelivery = gated(() => theDeliveryStood, "the copy's delivery");

/** What the check says of the copy's database against today's committed text. */
const RED_BY_ONE_PAIR = "SNAPSHOT_RED expected_only=1 database_only=1";

describe("piece 18 — red twin two, on a fresh instance: a 0012 whose rewritten check is added not valid judges no row that stands — the chain is green over the rows, and the snapshot shows the invalid check before 0020 replaces it", () => {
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

  step("T3 red twin two. The chain accepts the copy of 0012. At file 19 the snapshot still says NOT VALID and names the copy's hash", 2 * COMMAND_MS, async () => {
    const copy = aCopyOfTheWholeRoot(THE_CHECKS_END, THE_CHECKS_END_NOT_VALID);
    expect(whereTheCopyDiffers(copy), "the copy's 0012 against the true file").toEqual([`90 ${THE_CHECKS_END} → ${THE_CHECKS_END_NOT_VALID}`]);
    const root = rootAt(19);
    const changed = "schema/0012-who-works.sql";
    copyFileSync(join(copy, changed), join(root, changed));
    const target = { connectionString: connectionString() };
    expect(await applyChain({ target, root })).toEqual({
      state: "applied", standing: 19, functions: 33, reference: 5,
      applied: ["0012-who-works.sql", "0013-the-menu-and-the-register.sql", "0014-what-stands-fixed.sql",
        "0015-what-the-system-tells.sql", "0016-jobs-parts-and-the-law.sql", "0017-runs-and-the-claim.sql",
        "0018-the-desk.sql", "0019-memory.sql"],
    });
    const earlier = await snapshotPrinted();
    expect(earlier.code).toBe(0);
    expect(earlier.stdout.split("\n").filter((line) =>
      line.startsWith("constraint os.principals principals_stands_for_check ") || line.startsWith("ledger 12 ")
    )).toEqual([theRulesLine("f", `${THE_RULE_AS_0012_REWRITES_IT} NOT VALID`), ledgerTwelve(TWIN_TWOS_HASH)]);
    expect(await applyChain({ target, root: copy })).toEqual({
      state: "applied", standing: 23, functions: 106, reference: 6, applied: ["0020-the-birth.sql", "0021-the-halal-screen.sql", "0022-what-a-job-makes.sql", "0023-the-outward-path.sql"],
    });
    theDeliveryStood = true;
  });

  afterTheDelivery("T3 red twin two. File 20 replaces the invalid check. The snapshot differs from the real chain only at ledger line 12", COMMAND_MS, async () => {
    const said = await check(EXPECTED_REAL);
    expect(said.lines.at(-1), shown(said)).toBe(RED_BY_ONE_PAIR);
    expect(differenceSaid(said), shown(said)).toEqual({
      expectedOnly: [ledgerTwelve(THE_TRUE_FILES_HASH)],
      actualOnly: [ledgerTwelve(TWIN_TWOS_HASH)],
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
