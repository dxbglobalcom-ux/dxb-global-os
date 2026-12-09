import { afterAll, describe, expect, it } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { orderedSteps } from "../bench/fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { chainCommand } from "../chain/fixtures/command.ts";
import { guarded, logins, tailOf } from "../roles/fixtures/bench-command.ts";
import { COMMAND_MS, DESTROY_MS, MAKE_MS, type Step } from "../roles/fixtures/the-run.ts";
import { neitherWithoutTheOther } from "./cases/neither-without-the-other.ts";
import { oneHalfOfAStandingPair } from "./cases/one-half-of-a-standing-pair.ts";
import { theCompanies } from "./cases/the-companies.ts";
import { theLegalHome } from "./cases/the-legal-home.ts";
import { theParties } from "./cases/the-parties.ts";
import { theRelationships } from "./cases/the-relationships.ts";
import { CHAIN_UP } from "./fixtures/the-root.ts";

// Piece 17's SPEC §5 T1.1 to T1.4 — the first half of the shape, db/schema/0010-who-is-dealt-with.sql: the holding's
// companies, their legal home, the parties, the relationships and the client, and one half of a standing client pair
// taken away at a real commit. One module on an instance made for it: it begins with `fresh` and ends with `down`.
// The set-up — the instance, the real chain, the logins — is ordered steps: once one has failed, the later ones fail
// at once and do nothing. The cases are in order but are not steps of one another: each runs once the set-up stood,
// acts as the owner in a transaction of its own and leaves nothing — the two cases that commit remove what they wrote,
// by key. So a case that fails stops no other, and without the piece's files each case is red by itself and says why.

const step = orderedSteps();
let theSetUpStood = false;

/** A case of the lock: it runs once the set-up stood, whatever the cases before it did. */
const aCase: Step = (name, timeoutMs, body) => {
  it(name, { timeout: timeoutMs }, async () => {
    if (!theSetUpStood) throw new Error("not run: the set-up did not stand");
    await body();
  });
};

describe("piece 17 — the holding and whom it deals with, on a fresh instance: the companies, the legal home, the parties, the relationships and the client", () => {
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
    const chain = await chainCommand([...CHAIN_UP], COMMAND_MS);
    expect(chain.lines.at(-1), `${chain.lines.join("\n")}\n${chain.stderr.slice(-1_500)}`).toMatch(/^CHAIN_GREEN applied=(\d+) standing=\1 /);
    expect(chain.code).toBe(0);
    const said = await guarded(() => logins(COMMAND_MS));
    expect(said.lastLine, tailOf(said)).toMatch(/^LOGINS_SET logins=4 /);
    expect(said.code).toBe(0);
    theSetUpStood = true;
  });

  theCompanies(aCase);
  theLegalHome(aCase);
  theParties(aCase);
  theRelationships(aCase);
  neitherWithoutTheOther(aCase);
  oneHalfOfAStandingPair(aCase);

  step("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
});
