import { afterAll, describe, expect, it } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { orderedSteps } from "../bench/fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { chainCommand } from "../chain/fixtures/command.ts";
import { guarded, logins, tailOf } from "../roles/fixtures/bench-command.ts";
import { COMMAND_MS, DESTROY_MS, MAKE_MS, type Step } from "../roles/fixtures/the-run.ts";
import { anEventsRules } from "./cases/an-events-rules.ts";
import { nobodyButTheOwner } from "./cases/nobody-but-the-owner.ts";
import { theCatalogue } from "./cases/the-catalogue.ts";
import { theLogKept } from "./cases/the-log-kept.ts";
import { theTriggers } from "./cases/the-triggers.ts";
import { whatTheOwnerCanStillDo } from "./cases/what-the-owner-can-still-do.ts";
import { CHAIN_UP } from "./fixtures/the-root.ts";

// Piece 19's SPEC §5 T4 on its first instance — the one where nothing is committed into the catalogue: T4.1 the log
// kept, T4.2 the triggers, T4.3's first half (the catalogue: a vocabulary, the word's forms, empty after a clean build
// and equal to its file), T4.4 an event's rules, T4.9 nobody but the owner, and §7's limits of the log, each with its
// case. Every word a case needs it writes inside its own transaction, which it rolls back: os.event_types stands as the
// chain left it, empty, from the first case to the last. One module on an instance made for it: it begins with `fresh`
// and ends with `down`. The set-up — the instance, the real chain, the logins — is ordered steps: once one has failed,
// the later ones fail at once and do nothing. The cases are in order but are not steps of one another: each runs once
// the set-up stood, acts as the owner — or as a login — on rows it writes itself, in transactions it rolls back, and
// leaves nothing; so a case that fails stops no other, and without the piece's files each case is red by itself. The
// instance that commits a word, the writer's road, a send that fails, a burst and delivery are the other test file's.

const step = orderedSteps();
let theSetUpStood = false;

/** A case of the lock: it runs once the set-up stood, whatever the cases before it did. */
const aCase: Step = (name, timeoutMs, body) => {
  it(name, { timeout: timeoutMs }, async () => {
    if (!theSetUpStood) throw new Error("not run: the set-up did not stand");
    await body();
  });
};

describe("piece 19 — what is kept, on a fresh instance where nothing is committed into the catalogue: the log and its alerts kept by os.fn_keep, the three triggers always, the catalogue empty and of its form, an event's rules, nobody but the owner, and what the owner can still do", () => {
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

  theCatalogue(aCase);
  theTriggers(aCase);
  theLogKept(aCase);
  anEventsRules(aCase);
  nobodyButTheOwner(aCase);
  whatTheOwnerCanStillDo(aCase);

  step("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
});
