import { afterAll, describe, expect, it } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { orderedSteps } from "../bench/fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { chainCommand } from "../chain/fixtures/command.ts";
import { guarded, logins, tailOf } from "../roles/fixtures/bench-command.ts";
import { COMMAND_MS, DESTROY_MS, LOOK_MS, MAKE_MS, type Step } from "../roles/fixtures/the-run.ts";
import { atFirst } from "./cases/at-first.ts";
import { claimsInNoForm } from "./cases/claims-in-no-form.ts";
import { noLoginHoldsATableOfOs } from "./cases/no-login-holds-a-table-of-os.ts";
import { noLoginReachesTheTable } from "./cases/no-login-reaches-the-table.ts";
import { noServiceRowShadowsHim } from "./cases/no-service-row-shadows-him.ts";
import { nothingMakesItSomeoneElse } from "./cases/nothing-makes-it-someone-else.ts";
import { theBroadcastsOwnLogin } from "./cases/the-broadcasts-own-login.ts";
import { theChainAgain } from "./cases/the-chain-again.ts";
import { theComparisonGoesRed } from "./cases/the-comparison-goes-red.ts";
import { theDoorAnswersTheCaller } from "./cases/the-door-answers-the-caller.ts";
import { thePlatformsOwnLogins } from "./cases/the-platforms-own-logins.ts";
import { theRowsAfterACleanBuild } from "./cases/the-rows-after-a-clean-build.ts";
import { theTablesRules } from "./cases/the-tables-rules.ts";
import { EQUAL, EXPECTED_CLEAN, theDatabaseComparedWith } from "./fixtures/the-comparison.ts";
import { THE_FIVE, rowsAlone, thePrincipals } from "./fixtures/the-principals.ts";

// Piece 15's SPEC §5 T1, all but its eighth case (upgraded.test.ts), with what piece 16 turned and added (its SPEC §5
// T2: T1.4's platform logins, T1.6 widened): one module on an instance made for it — it begins
// with `fresh` and ends with `down`. The acts are the logins' own sessions over TCP; the reading and the set-up are the
// owner's. The set-up — the instance, the real chain, the logins — is ordered steps: once one has failed, the later ones
// fail at once and do nothing. The cases are in order but are not steps of one another: each runs once the set-up
// stood, reads what it judges itself, and puts back what it changed. So a case that fails stops no other, and without
// the piece's two files (db/schema/0008-principals.sql, db/functions/fn_actor.sql) each case is red by itself and says
// why. No case runs `alter role all …` or calls a function of `net`.

const step = orderedSteps();
let theSetUpStood = false;
/** The verdict of the set-up's chain run, kept for the case that counts the chain's files. */
let theChainSaidAtFirst = "";

/** A case of the lock: it runs once the set-up stood, whatever the cases before it did. */
const aCase: Step = (name, timeoutMs, body) => {
  it(name, { timeout: timeoutMs }, async () => {
    if (!theSetUpStood) throw new Error("not run: the set-up did not stand");
    await body();
  });
};

describe("piece 15 — the principals on a fresh instance: who acts, the door that names a session's principal, and the rows the chain seeds", () => {
  afterAll(async () => {
    // Whatever happened above, the module leaves no instance standing.
    await removeTheInstanceAndProveItGone(DESTROY_MS);
  }, DESTROY_MS + PROVED_GONE_MS);

  step("fresh makes an instance: INSTANCE_UP, listed", MAKE_MS + DESTROY_MS, async () => {
    const fresh = await command("fresh", MAKE_MS + DESTROY_MS - 5_000);
    expect(fresh.lastLine, tail(fresh.output)).toMatch(/^INSTANCE_UP sysid=\d+ /);
    expect(fresh.code).toBe(0);
    expect(readInstances()).toHaveLength(1);
  });

  step("chain up (the real chain, no --root) → CHAIN_GREEN, everything it applied standing; logins → LOGINS_SET logins=4", 3 * COMMAND_MS, async () => {
    const chain = await chainCommand(["up"], COMMAND_MS);
    expect(chain.lines.at(-1), `${chain.lines.join("\n")}\n${chain.stderr.slice(-1_500)}`).toMatch(/^CHAIN_GREEN applied=(\d+) standing=\1 /);
    expect(chain.code).toBe(0);
    theChainSaidAtFirst = chain.lines.at(-1) ?? "";
    const said = await guarded(() => logins(COMMAND_MS));
    expect(said.lastLine, tailOf(said)).toMatch(/^LOGINS_SET logins=4 /);
    expect(said.code).toBe(0);
    theSetUpStood = true;
  });

  // Not one of §5's ten: SPEC §4's count of the real chain after the piece, said by the run that applied it.
  aCase("the real chain is fifteen schema files, eight function files and four vocabularies (piece 19's fourteenth and fifteenth with their four functions and their vocabulary, after piece 18's twelfth and thirteenth beside piece 17's tenth and eleventh and their vocabularies, piece 16's ninth and its door, and piece 15's): the set-up's chain up said CHAIN_GREEN applied=15 standing=15 functions=8 reference=4", LOOK_MS, async () => {
    expect(theChainSaidAtFirst).toBe("CHAIN_GREEN applied=15 standing=15 functions=8 reference=4");
  });

  atFirst(aCase);
  theTablesRules(aCase);
  theDoorAnswersTheCaller(aCase);
  nothingMakesItSomeoneElse(aCase);
  thePlatformsOwnLogins(aCase);
  claimsInNoForm(aCase);
  noServiceRowShadowsHim(aCase);
  theBroadcastsOwnLogin(aCase);
  noLoginReachesTheTable(aCase);
  noLoginHoldsATableOfOs(aCase);
  theRowsAfterACleanBuild(aCase);
  theComparisonGoesRed(aCase);
  theChainAgain(aCase);

  aCase("what the cases set up, they took back: the five rows of SPEC §4 stand value for value, and the rows compare equal to expected/real.clean.rows.txt", COMMAND_MS, async () => {
    expect(rowsAlone(await thePrincipals())).toEqual(THE_FIVE);
    expect(await theDatabaseComparedWith(EXPECTED_CLEAN)).toEqual(EQUAL);
  });

  step("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
});
