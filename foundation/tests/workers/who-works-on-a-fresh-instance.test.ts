import { afterAll, describe, expect, it } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { orderedSteps } from "../bench/fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { chainCommand } from "../chain/fixtures/command.ts";
import { guarded, logins, tailOf } from "../roles/fixtures/bench-command.ts";
import { COMMAND_MS, DESTROY_MS, MAKE_MS, type Step } from "../roles/fixtures/the-run.ts";
import { theAgents } from "./cases/the-agents.ts";
import { theDepartments } from "./cases/the-departments.ts";
import { theEmptyColumnsAndTheDoublesOfWhoWorks } from "./cases/the-empty-columns-and-the-doubles.ts";
import { theGrants } from "./cases/the-grants.ts";
import { theSeatRoles } from "./cases/the-seat-roles.ts";
import { theTools } from "./cases/the-tools.ts";
import { whatAPartWillPointAt } from "./cases/what-a-part-will-point-at.ts";
import { CHAIN_UP } from "./fixtures/the-root.ts";

// Piece 18's SPEC §5 T1.1 to T1.6 — who works, db/schema/0012-who-works.sql: the departments, the tools, the seat roles,
// the grants and the wall they hold, the agents, and the key a part will use. One module on an instance made for it: it
// begins with `fresh` and ends with `down`. The set-up — the instance, the real chain, the logins — is ordered steps:
// once one has failed, the later ones fail at once and do nothing. The cases are in order but are not steps of one
// another: each runs once the set-up stood, acts as the owner in transactions it rolls back, and leaves nothing. So a
// case that fails stops no other, and without the piece's files each case is red by itself and says why.

const step = orderedSteps();
let theSetUpStood = false;

/** A case of the lock: it runs once the set-up stood, whatever the cases before it did. */
const aCase: Step = (name, timeoutMs, body) => {
  it(name, { timeout: timeoutMs }, async () => {
    if (!theSetUpStood) throw new Error("not run: the set-up did not stand");
    await body();
  });
};

describe("piece 18 — who works, on a fresh instance: the departments, the tools, the seat roles, the grants and their wall, the agents, and the key a part will use", () => {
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

  theDepartments(aCase);
  theTools(aCase);
  theSeatRoles(aCase);
  theGrants(aCase);
  theAgents(aCase);
  whatAPartWillPointAt(aCase);
  theEmptyColumnsAndTheDoublesOfWhoWorks(aCase);

  step("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
});
