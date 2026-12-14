import { afterAll, describe, expect, it } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { orderedSteps } from "../bench/fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { chainCommand } from "../chain/fixtures/command.ts";
import { guarded, logins, tailOf } from "../roles/fixtures/bench-command.ts";
import { COMMAND_MS, DESTROY_MS, LOOK_MS, MAKE_MS, type Step } from "../roles/fixtures/the-run.ts";
import { nobodyButTheOwnerOverEveryLogin } from "./cases/nobody-but-the-owner-over-every-login.ts";
import { nobodyButTheOwner } from "./cases/nobody-but-the-owner.ts";
import { heldOnceWritten } from "./cases/what-stays-open-once-written.ts";
import { whatStaysOpen } from "./cases/what-stays-open.ts";
import { CHAIN_UP } from "./fixtures/the-root.ts";

// Piece 18's SPEC §5 T1.12 and T1.14 — nobody but the owner, over every login too, and what stays open, held as it is,
// and what stayed open once written until piece 19, held since by its guard — with the count of the real chain as it
// stands. One module on an instance made for it: it begins
// with `fresh` and ends with `down`. The set-up — the instance, the real chain, the logins — is ordered steps: once one
// has failed, the later ones fail at once and do nothing. The cases are in order but are not steps of one another: each
// runs once the set-up stood, and puts back what it changed — a grant it planted, inside a `finally` — or acts in
// transactions it rolls back. So a case that fails stops no other, and without the piece's files each case is red by
// itself and says why.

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

describe("piece 18 — the owner alone and what stays open, on a fresh instance: no login reaches the ten tables, os.principals holds what it held, and what the database still takes after a row is written", () => {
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
    theChainSaidAtFirst = chain.lines.at(-1) ?? "";
    const said = await guarded(() => logins(COMMAND_MS));
    expect(said.lastLine, tailOf(said)).toMatch(/^LOGINS_SET logins=4 /);
    expect(said.code).toBe(0);
    theSetUpStood = true;
  });

  // Not one of §5's items: SPEC §3's count of the real chain after the piece, said by the run that applied it.
  aCase("the real chain is fifteen schema files, eight function files and four vocabularies' files (piece 19's 0014 and 0015, its four doors and its vocabulary after piece 18's 0012 and 0013, which brought no door and no vocabulary of their own): the set-up's chain up said CHAIN_GREEN applied=15 standing=15 functions=8 reference=4", LOOK_MS, async () => {
    expect(theChainSaidAtFirst).toBe("CHAIN_GREEN applied=15 standing=15 functions=8 reference=4");
  });

  nobodyButTheOwner(aCase);
  nobodyButTheOwnerOverEveryLogin(aCase);
  whatStaysOpen(aCase);
  heldOnceWritten(aCase);

  step("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
});
