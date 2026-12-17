import { afterAll, describe, expect, it } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { orderedSteps } from "../bench/fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { boundOn, ceo } from "../bench/fixtures/the-ceo-step.ts";
import { chainCommand } from "../chain/fixtures/command.ts";
import { OS_SERVED, thePlatformIsRead, untilTheApiServesOs } from "../identity/fixtures/the-platform.ts";
import { guarded, logins, tailOf } from "../roles/fixtures/bench-command.ts";
import { COMMAND_MS, DESTROY_MS, MAKE_MS, type Step } from "../roles/fixtures/the-run.ts";
import { COMMITTED_UNDER, noSessionIsAnsweredAnAgentsRow } from "./cases/no-session-is-answered-an-agents-row.ts";
import { theAgentsPrincipal, whatTheCasesTookBack } from "./cases/the-agents-principal.ts";
import { CHAIN_UP } from "./fixtures/the-root.ts";
import { withNoSignIn } from "./fixtures/the-rows-that-stand.ts";

// Piece 18's SPEC §5 T1.7 — the agent's principal: os.principals after 0012 and 0020, its rule
// rewritten to admit an agent's principal and an external contact, and no session answered an agent's row. One module on an instance made for
// it: it begins with `fresh` and ends with `down`. The set-up is piece 16's order on a new instance — `chain up`, the
// platform's address and keys read from the bench's stack and the data API waited for until it serves os, `logins`,
// `ceo` — so that his row is bound as the company's will be and his token can be asked over HTTP. It is ordered steps:
// once one has failed, the later ones fail at once and do nothing. The cases are in order but are not steps of one
// another: each runs once the set-up stood; the table's cases act as the owner in transactions they roll back, and the
// sessions' case commits its rows and removes them by key. So a case that fails stops no other, and without the
// piece's files each case is red by itself and says why.

const step = orderedSteps();
let theSetUpStood = false;
/** The sign-in the install step bound to the CEO's row, as its answer said it: the cases compare with it and never print it. */
let hisBoundSignIn = "";
/** The data API is waited for this long after `chain up` (piece 16's bound). */
const SERVED_WITHIN_MS = 30_000;

/** A case of the lock: it runs once the set-up stood, whatever the cases before it did. */
const aCase: Step = (name, timeoutMs, body) => {
  it(name, { timeout: timeoutMs }, async () => {
    if (!theSetUpStood) throw new Error("not run: the set-up did not stand");
    await body();
  });
};

describe("piece 18 — the agent's principal, on a fresh instance: the seeded rows as they stand, an agent's principal and the rule that admits it, and no session answered an agent's row", () => {
  afterAll(async () => {
    // Whatever happened above, the module leaves no instance standing.
    await removeTheInstanceAndProveItGone(DESTROY_MS);
  }, DESTROY_MS + PROVED_GONE_MS);

  let sysid = "";

  step("fresh makes an instance: INSTANCE_UP, listed", MAKE_MS + DESTROY_MS, async () => {
    const fresh = await command("fresh", MAKE_MS + DESTROY_MS - 5_000);
    expect(fresh.lastLine, tail(fresh.output)).toMatch(/^INSTANCE_UP sysid=\d+ /);
    expect(fresh.code).toBe(0);
    sysid = /sysid=(\d+)/.exec(fresh.lastLine)?.[1] ?? "";
    expect(readInstances()).toHaveLength(1);
  });

  step(`chain up (the real chain, no --root) → CHAIN_GREEN, everything it applied standing; the bench's stack says its API address and keys, and the data API serves the schema os — waited for, ${SERVED_WITHIN_MS} ms at most; logins → LOGINS_SET logins=4; ceo → CEO_BOUND sign_in=<uuid> sysid=<the instance's>, exit 0`, 4 * COMMAND_MS + SERVED_WITHIN_MS, async () => {
    const chain = await chainCommand([...CHAIN_UP], COMMAND_MS);
    expect(chain.lines.at(-1), `${chain.lines.join("\n")}\n${chain.stderr.slice(-1_500)}`).toMatch(/^CHAIN_GREEN applied=(\d+) standing=\1 /);
    expect(chain.code).toBe(0);
    await thePlatformIsRead();
    const served = await untilTheApiServesOs(SERVED_WITHIN_MS);
    expect(served.said, `the data API, waited for at most ${SERVED_WITHIN_MS} ms after chain up, serves the schema os`).toBe(OS_SERVED);
    const said = await guarded(() => logins(COMMAND_MS));
    expect(said.lastLine, tailOf(said)).toMatch(/^LOGINS_SET logins=4 /);
    expect(said.code).toBe(0);
    const bound = await ceo();
    // Asked as a boolean, the step's own output shown with every value of a sign-in's form masked: a red here prints none.
    expect(boundOn(sysid).test(bound.lastLine), `CEO_BOUND sign_in=<uuid> sysid=${sysid}, said: ${withNoSignIn(tailOf(bound))}`).toBe(true);
    expect(bound.code).toBe(0);
    hisBoundSignIn = boundOn(sysid).exec(bound.lastLine)?.[1] ?? "";
    theSetUpStood = true;
  });

  theAgentsPrincipal(aCase, () => hisBoundSignIn);
  noSessionIsAnsweredAnAgentsRow(aCase);
  whatTheCasesTookBack(aCase, () => hisBoundSignIn, COMMITTED_UNDER);

  step("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
});
