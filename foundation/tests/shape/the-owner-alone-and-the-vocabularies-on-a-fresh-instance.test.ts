import { afterAll, describe, expect, it } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { orderedSteps } from "../bench/fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { removeTheChainRoots } from "../chain/fixtures/chain-on-disk.ts";
import { chainCommand } from "../chain/fixtures/command.ts";
import { guarded, logins, tailOf } from "../roles/fixtures/bench-command.ts";
import { COMMAND_MS, DESTROY_MS, LOOK_MS, MAKE_MS, type Step } from "../roles/fixtures/the-run.ts";
import { nobodyButTheOwner } from "./cases/nobody-but-the-owner.ts";
import { aVocabularyNotPutBack, theVocabularies } from "./cases/the-vocabularies.ts";
import { CHAIN_UP } from "./fixtures/the-root.ts";

// Piece 17's SPEC §5 T1.9 and T1.10 — nobody but the owner, and the first vocabularies of the real chain. One module
// on an instance made for it: it begins with `fresh` and ends with `down`. The set-up — the instance, the real chain,
// the logins — is ordered steps: once one has failed, the later ones fail at once and do nothing. The cases are in
// order but are not steps of one another: each runs once the set-up stood, and puts back what it changed — a grant it
// planted, a vocabulary a copy's run changed, a row it committed. So a case that fails stops no other, and without the
// piece's files each case is red by itself and says why — with one exception, held as the set-up's steps hold theirs:
// once a run of the root has not put the vocabularies back, every later case fails at once and does nothing, for it
// would run on vocabularies that are not db/reference's.

const step = orderedSteps();
let theSetUpStood = false;
/** The verdict of the set-up's chain run, kept for the case that counts the chain's files. */
let theChainSaidAtFirst = "";

/** A case of the lock: it runs once the set-up stood, whatever the cases before it did — unless the vocabularies were not put back. */
const aCase: Step = (name, timeoutMs, body) => {
  it(name, { timeout: timeoutMs }, async () => {
    if (!theSetUpStood) throw new Error("not run: the set-up did not stand");
    const notPutBack = aVocabularyNotPutBack();
    if (notPutBack !== undefined) throw new Error(`not run: ${notPutBack}`);
    await body();
  });
};

describe("piece 17 — the owner alone and the vocabularies, on a fresh instance: no login reaches the twelve tables, and the three vocabularies are their files", () => {
  afterAll(async () => {
    removeTheChainRoots();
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

  // Not one of §5's eleven: the real chain's count as it stands — SPEC §3's after this piece, moved by each later piece's
  // files — said by the run that applied it.
  aCase("the real chain is fifteen schema files, eight function files and four vocabularies' files (piece 19's 0014 and 0015 with their four functions and their vocabulary, after piece 18's 0012 and 0013, after piece 17's 0010 and 0011 and its three vocabularies, after piece 16's ninth): the set-up's chain up said CHAIN_GREEN applied=15 standing=15 functions=8 reference=4", LOOK_MS, async () => {
    expect(theChainSaidAtFirst).toBe("CHAIN_GREEN applied=15 standing=15 functions=8 reference=4");
  });

  nobodyButTheOwner(aCase);
  theVocabularies(aCase);

  step("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
});
