import { afterAll, describe, expect, it } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { chainCommand } from "../chain/fixtures/command.ts";
import { orderedSteps } from "../bench/fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { guarded, logins, tailOf } from "../roles/fixtures/bench-command.ts";
import { COMMAND_MS, DESTROY_MS, LOOK_MS, MAKE_MS, type Step } from "../roles/fixtures/the-run.ts";
import { aProcessBeats } from "./cases/a-process-beats.ts";
import { atFirst } from "./cases/at-first.ts";
import { everyDoorInTheHouseForm } from "./cases/every-door-in-the-house-form.ts";
import { namesNothingBorrowsNoOne } from "./cases/names-nothing-borrows-no-one.ts";
import { noLoginReachesTheTable } from "./cases/no-login-reaches-the-table.ts";
import { theChainAgain } from "./cases/the-chain-again.ts";
import { theTablesRules } from "./cases/the-tables-rules.ts";
import { whoMayCall } from "./cases/who-may-call.ts";
import { whoReadsWithoutAGrant } from "./cases/who-reads-without-a-grant.ts";
import { CALLERS, ROW_OF } from "./fixtures/the-callers.ts";
import { theRows } from "./fixtures/the-table.ts";

// Piece 8's SPEC §5 T1: one module on an instance made for it — it begins with `fresh` and ends with `down`. The acts
// are the service logins' own sessions over TCP; the reading and the set-up are the owner's. The set-up — the
// instance, the real chain, the logins — is ordered steps: once one has failed, the later ones fail at once and do
// nothing. The cases are in order but are not steps of one another: each runs once the set-up stood, reads the table
// itself before it acts, and puts back what it set up. So a case that fails stops no other, and without the chain's
// fourth file each case is red by itself and says why — a case that stayed green there would show. No case runs
// `alter role all …` or calls a function of `net`. A case named by a paragraph of §10 is one the blind audit asked for.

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

describe("piece 8 — the liveness table and the first door on a fresh instance: a service login calls its door and cannot touch the table behind it", () => {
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

  // Not one of §5's nine: SPEC §1's count of the real chain, said by the run that applied it — fifteen schema files,
  // eight function files and four vocabularies since piece 19's fourteenth and fifteenth files, after piece 18's twelfth
  // and thirteenth (the first three vocabularies came with piece 17's tenth and eleventh, the fourth with the
  // fifteenth); the second function file is piece 9's door, the broadcast, the third piece 15's door, the actor, the
  // fourth piece 16's, whether the session is the CEO's, and the fifth to the eighth piece 19's: its two guards, the
  // writer of events and its "look".
  aCase("the real chain is fifteen schema files, eight function files and four vocabularies: the set-up's chain up said CHAIN_GREEN applied=15 standing=15 functions=8 reference=4", LOOK_MS, async () => {
    expect(theChainSaidAtFirst).toBe("CHAIN_GREEN applied=15 standing=15 functions=8 reference=4");
  });

  everyDoorInTheHouseForm(aCase);
  atFirst(aCase);
  aProcessBeats(aCase);
  namesNothingBorrowsNoOne(aCase);
  noLoginReachesTheTable(aCase);
  whoReadsWithoutAGrant(aCase);
  whoMayCall(aCase);
  theChainAgain(aCase);
  theTablesRules(aCase);

  aCase("what the cases set up, they took back: exactly the rows engine, executor, intake stand, each a process with its login, none failed and none with a readiness", LOOK_MS, async () => {
    const rows = await theRows();
    expect(rows).toEqual(CALLERS.map((login) => expect.objectContaining({ id: ROW_OF[login], kind: "process", login, failure: null, readiness: null })));
    expect(rows).toHaveLength(3);
  });

  step("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
});
