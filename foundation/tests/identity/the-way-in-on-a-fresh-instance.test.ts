import { afterAll, describe, expect, it } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { orderedSteps } from "../bench/fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { boundOn, ceo } from "../bench/fixtures/the-ceo-step.ts";
import { chainCommand } from "../chain/fixtures/command.ts";
import { guarded, logins, tailOf } from "../roles/fixtures/bench-command.ts";
import { COMMAND_MS, DESTROY_MS, LOOK_MS, MAKE_MS, type Step } from "../roles/fixtures/the-run.ts";
import { hisAddressTakesNoCode } from "./cases/his-address-takes-no-code.ts";
import { noWayMakesAnAccount } from "./cases/no-way-makes-an-account.ts";
import { nothingElseOfOs } from "./cases/nothing-else-of-os.ts";
import { aChainLoginReadsTheSigningSecret, aTokenSignedUnderHisSignInIsBelieved, theAdminKeyEntersHisAccount } from "./cases/open-on-the-bench.ts";
import { theApisFallback } from "./cases/the-start-up-list.ts";
import { theDoorOverHttp } from "./cases/the-door-over-http.ts";
import { theInstallRoad } from "./cases/the-install-road.ts";
import { thePlatformsBaseline } from "./cases/the-platforms-baseline.ts";
import { OS_SERVED, theAccounts, thePlatformIsRead, untilTheApiServesOs } from "./fixtures/the-platform.ts";

// Piece 16's SPEC §5 T1 — items 1, 2, 4, 5, 8 and two of 9's three: the way in, over HTTP and in the catalogue, on an
// instance made for it — it begins with `fresh` and ends with `down`. The set-up is SPEC §4's order on a new instance:
// `up`, `chain up`, `logins`, `ceo` — then the platform's address and keys are read from the bench's stack. It is
// ordered steps: once one has failed, the later ones fail at once and do nothing. The cases are in order but are not
// steps of one another: each runs once the set-up stood, reads what it judges itself and puts back what it changed;
// only T1.1's last case compares with what the set-up read when it ended. Without the piece's files — the ninth schema
// file, the two doors, the step and sign-up closed — the set-up is red before `ceo`: at the tests' commit it failed
// waiting for the data API to serve os (`404 PGRST202` where `401 42501` is waited for), and every case said it did not
// run; the step's own absence is seen by lock piece-1's cases (bench/the-ceo-step*.test.ts: `usage:` where `CEO_REFUSED
// no-instance` is expected). Since piece 16's audit: no code for his address, the API's fallback after a reset, and the
// admin key's way into his account (registered last: its link leaves a time of sending on his account, which the case
// of his address reads as nothing). The broadcast's items (6, 7 and 9's third) are the-topic-on-a-fresh-instance.test.ts.
// The states before and around the ninth file are the-ninth-file-on-a-fresh-instance.test.ts.

const step = orderedSteps();
let theSetUpStood = false;
/** The accounts the sign-in service held when the set-up ended: his alone. */
let accountsWhenTheSetUpEnded: readonly string[] = [];
/** How long after `chain up` ended the data API served os, as the set-up measured it. */
let osServedAfterMs = -1;
/** The data API is waited for this long after `chain up` (SPEC §3: not measured before; the bound is room). */
const SERVED_WITHIN_MS = 30_000;

/** A case of the lock: it runs once the set-up stood, whatever the cases before it did. */
const aCase: Step = (name, timeoutMs, body) => {
  it(name, { timeout: timeoutMs }, async () => {
    if (!theSetUpStood) throw new Error("not run: the set-up did not stand");
    await body();
  });
};

describe("piece 16 — his sign-in and the way to a door, on a fresh instance: every way to an account closed but the install's, os.fn_is_ceo(), os.memory_decide, os.ruling_write, os.screen_decide, os.choice_decide, os.verdict_write and os.action_decide alone over HTTP, the platform's baseline, and what is open on the bench", () => {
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

  step(`chain up (the real chain, no --root) → CHAIN_GREEN, everything it applied standing; the bench's stack says its API address and keys, and the data API serves the schema os — waited for, ${SERVED_WITHIN_MS} ms at most; logins → LOGINS_SET logins=4; ceo → CEO_BOUND sign_in=<uuid> sysid=<the instance's>, exit 0, its output holding nothing of his password or his address; the sign-in service holds one account`, 4 * COMMAND_MS + SERVED_WITHIN_MS, async () => {
    const chain = await chainCommand(["up"], COMMAND_MS);
    expect(chain.lines.at(-1), `${chain.lines.join("\n")}\n${chain.stderr.slice(-1_500)}`).toMatch(/^CHAIN_GREEN applied=(\d+) standing=\1 /);
    expect(chain.code).toBe(0);
    const chainEnded = performance.now();
    await thePlatformIsRead();
    const served = await untilTheApiServesOs(SERVED_WITHIN_MS);
    expect(served.said, `the data API, waited for at most ${SERVED_WITHIN_MS} ms after chain up, serves the schema os`).toBe(OS_SERVED);
    osServedAfterMs = performance.now() - chainEnded;
    const said = await guarded(() => logins(COMMAND_MS));
    expect(said.lastLine, tailOf(said)).toMatch(/^LOGINS_SET logins=4 /);
    expect(said.code).toBe(0);
    const bound = await ceo();
    expect(bound.lastLine, tailOf(bound)).toMatch(boundOn(sysid));
    expect(bound.code).toBe(0);
    accountsWhenTheSetUpEnded = await theAccounts();
    expect(accountsWhenTheSetUpEnded).toEqual([boundOn(sysid).exec(bound.lastLine)?.[1]]);
    theSetUpStood = true;
  });

  noWayMakesAnAccount(aCase, () => accountsWhenTheSetUpEnded);
  hisAddressTakesNoCode(aCase);
  theInstallRoad(aCase);
  theDoorOverHttp(aCase);
  nothingElseOfOs(aCase);
  theApisFallback(aCase);
  thePlatformsBaseline(aCase);
  aTokenSignedUnderHisSignInIsBelieved(aCase);
  aChainLoginReadsTheSigningSecret(aCase);
  theAdminKeyEntersHisAccount(aCase);

  // Not one of §5's items: SPEC §3's open measure — how long the data API takes to serve os after `chain up` — said by
  // the run itself. The annotation is printed by a reporter that prints annotations (`--reporter=verbose`), and by no other.
  it("the time of this run: the data API served the schema os within the bound after chain up ended — the wait is annotated", { timeout: LOOK_MS }, async ({ annotate }) => {
    if (!theSetUpStood) throw new Error("not run: the set-up did not stand");
    expect(osServedAfterMs).toBeGreaterThanOrEqual(0);
    expect(osServedAfterMs).toBeLessThan(SERVED_WITHIN_MS + LOOK_MS);
    await annotate(`the data API served os ${osServedAfterMs.toFixed(0)} ms after chain up ended (the bench's keys read in between)`, "times");
  });

  step("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
});
