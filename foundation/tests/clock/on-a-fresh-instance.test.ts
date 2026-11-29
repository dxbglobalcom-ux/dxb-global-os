import { afterAll, describe, expect, it } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { chainCommand } from "../chain/fixtures/command.ts";
import { orderedSteps } from "../bench/fixtures/ordered-steps.ts";
import { command, tail } from "../bench/fixtures/real-bench.ts";
import { guarded, logins, tailOf } from "../roles/fixtures/bench-command.ts";
import { COMMAND_MS, DESTROY_MS, MAKE_MS, type Step } from "../roles/fixtures/the-run.ts";
import { aRoutineFiresAndFinishes } from "./cases/a-routine-fires-and-finishes.ts";
import { anotherVersionIsRefused } from "./cases/another-version-is-refused.ts";
import { howItIsOpened } from "./cases/how-it-is-opened.ts";
import { theFileIsTheLibrarys } from "./cases/the-file-is-the-librarys.ts";
import { theLoginsRights } from "./cases/the-logins-rights.ts";
import { twoClocksOneDatabase } from "./cases/two-clocks-one-database.ts";
import { whatTheLoginIsRefused } from "./cases/what-the-login-is-refused.ts";
import { whoseItIs } from "./cases/whose-it-is.ts";

// Piece 10's SPEC §5 T1: one module on an instance made for it — it begins with `fresh` and ends with `down`. The
// set-up — the instance, the real chain, the logins — is ordered steps: once one has failed, the later ones fail at
// once and do nothing. The cases are §5's eight, in its order, and are not steps of one another: each runs once the
// set-up stood, reads what it stands on before it acts, and takes out what it put in — so a case that fails stops no
// other, and without the chain's sixth and seventh files or the clock's module each is red by itself and says why.
// The clock is run by os_engine's own login over TCP; what is placed, set and read is the installer's, as os_owner
// where the contract says so. No case shortens an interval of the library. No case runs `alter role all …` or calls a
// function of `net`.

const step = orderedSteps();
let theSetUpStood = false;

/** A case of the lock: it runs once the set-up stood, whatever the cases before it did. */
const aCase: Step = (name, timeoutMs, body) => {
  it(name, { timeout: timeoutMs }, async () => {
    if (!theSetUpStood) throw new Error("not run: the set-up did not stand");
    await body();
  });
};

/** A case that asks nothing of the instance: it runs whatever the set-up did. */
const aLook: Step = (name, timeoutMs, body) => {
  it(name, { timeout: timeoutMs }, body);
};

describe("piece 10 — the clock on a fresh instance: the library's own schema, os_owner's, run by the engine's login under seventeen rights and no more", () => {
  afterAll(async () => {
    // Whatever happened above, the module leaves no instance standing.
    await command("down", DESTROY_MS).catch(() => undefined);
  }, DESTROY_MS + 10_000);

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
    const said = await guarded(() => logins(COMMAND_MS));
    expect(said.lastLine, tailOf(said)).toMatch(/^LOGINS_SET logins=4 /);
    expect(said.code).toBe(0);
    theSetUpStood = true;
  });

  theFileIsTheLibrarys(aLook, aCase);
  whoseItIs(aCase);
  theLoginsRights(aCase);
  aRoutineFiresAndFinishes(aCase);
  whatTheLoginIsRefused(aCase);
  anotherVersionIsRefused(aCase);
  howItIsOpened(aLook);
  twoClocksOneDatabase(aCase);

  step("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
});
