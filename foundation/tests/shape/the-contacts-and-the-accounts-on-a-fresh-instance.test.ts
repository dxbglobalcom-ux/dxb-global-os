import { afterAll, describe, expect, it } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { orderedSteps } from "../bench/fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { chainCommand } from "../chain/fixtures/command.ts";
import { guarded, logins, tailOf } from "../roles/fixtures/bench-command.ts";
import { COMMAND_MS, DESTROY_MS, MAKE_MS, type Step } from "../roles/fixtures/the-run.ts";
import { theChannels } from "./cases/the-channels.ts";
import { theContactsAndWhoMaySpeak } from "./cases/the-contacts-and-who-may-speak.ts";
import { theEmptyColumnsAndTheDefaults } from "./cases/the-empty-columns-and-the-defaults.ts";
import { theMissingParentsAndTheDoubles } from "./cases/the-missing-parents-and-the-doubles.ts";
import { theUses } from "./cases/the-uses.ts";
import { twoCompaniesWithTwoClientsEach } from "./cases/two-companies-with-two-clients-each.ts";
import { whatLaterTablesWillPointAt } from "./cases/what-later-tables-will-point-at.ts";
import { whatStaysOpen } from "./cases/what-stays-open.ts";
import { heldSincePiece19 } from "./cases/what-stays-open-until-piece-19.ts";
import { CHAIN_UP } from "./fixtures/the-root.ts";

// Piece 17's SPEC §5 T1.5 to T1.8 and T1.11 — the keys later tables will use, with two companies of two clients each,
// the contacts and who may speak, and the second half of the shape, db/schema/0011-accounts.sql: the channels and
// their uses; then, over both files, each key and each NOT NULL column no other case tries, and a start's default;
// what stays open, held as it is; and what stayed open until piece 19, held since by its guard. One module on an
// instance made for it: it begins with `fresh` and ends with `down`. The set-up — the instance, the real chain, the logins — is ordered steps: once one has failed, the later
// ones fail at once and do nothing. Each case runs once the set-up stood and acts as the owner in transactions it
// rolls back, so it leaves nothing; a case that fails stops no other, and without the piece's files each case is red
// by itself and says why.

const step = orderedSteps();
let theSetUpStood = false;

/** A case of the lock: it runs once the set-up stood, whatever the cases before it did. */
const aCase: Step = (name, timeoutMs, body) => {
  it(name, { timeout: timeoutMs }, async () => {
    if (!theSetUpStood) throw new Error("not run: the set-up did not stand");
    await body();
  });
};

describe("piece 17 — the contacts and the accounts, on a fresh instance: what later tables will point at, who may speak for a party, the channels, their uses, and what stays open", () => {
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

  whatLaterTablesWillPointAt(aCase);
  twoCompaniesWithTwoClientsEach(aCase);
  theContactsAndWhoMaySpeak(aCase);
  theChannels(aCase);
  theUses(aCase);
  theMissingParentsAndTheDoubles(aCase);
  theEmptyColumnsAndTheDefaults(aCase);
  whatStaysOpen(aCase);
  heldSincePiece19(aCase);

  step("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
});
