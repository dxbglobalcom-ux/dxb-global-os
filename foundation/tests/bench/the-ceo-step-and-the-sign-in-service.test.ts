import { afterAll, describe, expect, it } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { chainCommand } from "../chain/fixtures/command.ts";
import { THE_CEOS, rowsAlone, thePrincipals } from "../principals/fixtures/the-principals.ts";
import { guarded, logins, tailOf } from "../roles/fixtures/bench-command.ts";
import { COMMAND_MS, DESTROY_MS, LOOK_MS, MAKE_MS } from "../roles/fixtures/the-run.ts";
import { aPasswordDrawnNow, accountsUnder, anAddress, say, theAccountRemoved, thePlatformIsRead } from "../identity/fixtures/the-platform.ts";
import {
  THE_FIXTURES_LABEL,
  THE_RUNS_LABEL_KEY,
  THE_SIBLING,
  THIS_RUN,
  aContainerUnderTheSiblingsName,
  aSiblingWhoseSignUpIsOpen,
  theBenchsPutBack,
  theBenchsTakenOffItsNetwork,
  theContainerRemovedById,
  theFixturesContainers,
  theSiblingRemoved,
  theSiblingStands,
  theStaleSiblingsRemoved,
  untilTheSignInServiceSays,
  whereTheBenchsStands,
  type TakenOff,
} from "./fixtures/a-sibling-sign-in-service.ts";
import { orderedSteps, type Step } from "./fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "./fixtures/real-bench.ts";
import { accountsUnderHisAddress, howManyAccounts, theFileNow, theStepBinds, theStepRefuses } from "./fixtures/the-ceo-step.ts";

// Piece 16's SPEC §5 T1.3, the two refusals that need the sign-in service itself changed: `sign-up-open` — "the
// sign-in service's own settings say sign-up is not disabled" — and `platform-refused` for a service that does not
// answer. Neither state is made by editing config.toml: the bench's own sign-in service is taken off the bench's
// network, still running — so the bench still says INSTANCE_STANDING — and, for the first, a sibling made from its own
// settings with sign-up opened stands at its address and under its names (fixtures/a-sibling-sign-in-service.ts); for
// the second, nothing stands there. Each case puts the bench's own back where it was and waits, bounded, until it says
// sign-up is disabled again. On an instance made for this module: `fresh`, the chain, the logins; `ceo` itself runs
// only in the cases — first while sign-up is open, when it must make nothing. Since piece 16's audit (Astra (d)) the
// sibling carries the fixture's label and this run's; the module's first step, before `fresh`, removes a stale sibling
// that a killed run left (the fixture's label, another run's) and says so — what a killed run leaves is said at the top
// of the fixture — and a case holds that the clean-up removes only a container that carries this run's label.

/** How long the sign-in service behind the gateway is waited for after a change: measured within 0.3 s — the bound is room. */
const SETTLES_WITHIN_MS = 30_000;
const SIGN_UP_OPEN = "200 disable_signup=false";
const SIGN_UP_CLOSED = "200 disable_signup=true";
/** The step waits 10 s for a sign-in service that does not answer (measured: refused after 10.8 s); the bound is room. */
const A_SILENT_SERVICE_MS = 60_000;

const step = orderedSteps();
let theSetUpStood = false;
let sysid = "";
/** Where the bench's own stood when a case took it off its network, until the case put it back. */
let takenOff: TakenOff | undefined;

/** A case of the lock: it runs once the set-up stood, whatever the cases before it did. */
const aCase: Step = (name, timeoutMs, body) => {
  it(name, { timeout: timeoutMs }, async () => {
    if (!theSetUpStood) throw new Error("not run: the set-up did not stand");
    await body();
  });
};

/**
 * The bench's own put back where it stood, the sibling gone first; then waited for, until it says sign-up is closed.
 * Answers what it said — or `nothing to put back` when no sibling stood and the bench's own was never taken off.
 */
async function putBack(): Promise<string> {
  const aSiblingStood = await theSiblingRemoved();
  const wasOff = takenOff !== undefined && (await whereTheBenchsStands()).address === "";
  if (wasOff && takenOff !== undefined) await theBenchsPutBack(takenOff);
  if (!aSiblingStood && !wasOff) return "nothing to put back";
  return untilTheSignInServiceSays(SIGN_UP_CLOSED, SETTLES_WITHIN_MS);
}

/** Nothing of his made: no account under his address, his row empty, the service's count and the file as they were. */
async function expectNothingMade(before: { howMany: number; file: ReturnType<typeof theFileNow> }): Promise<void> {
  expect(await accountsUnderHisAddress()).toEqual([]);
  expect(rowsAlone(await thePrincipals()).find((row) => row.id === THE_CEOS)?.sign_in).toBeNull();
  expect(await howManyAccounts()).toBe(before.howMany);
  expect(theFileNow()).toEqual(before.file);
}

describe("piece 16 — the install step `ceo` against its sign-in service: refused when the service says sign-up is open, and when it does not answer; bound once the bench's own is back", () => {
  afterAll(async () => {
    // Whatever happened above: this run's sibling goes — by its labels, never its name alone — the bench's own back on
    // its network, the instance removed and proved gone — each tried whatever the one before it did, a failure said.
    const failed: string[] = [];
    await putBack().catch((reason: unknown) => void failed.push(`not put back: ${reason instanceof Error ? reason.message : String(reason)}`));
    try {
      await removeTheInstanceAndProveItGone(DESTROY_MS);
    } catch (failure) {
      failed.push(`the instance was not removed: ${failure instanceof Error ? failure.message : String(failure)}`);
    }
    expect(failed, "the module's last clean-up").toEqual([]);
  }, 2 * SETTLES_WITHIN_MS + DESTROY_MS + PROVED_GONE_MS);

  step(`no stale sibling of an earlier run stands: each container carrying the fixture's label (${THE_FIXTURES_LABEL}) and another run's — what a killed run leaves — is removed and said on stderr; after it no container carries the fixture's label`, LOOK_MS, async () => {
    await theStaleSiblingsRemoved();
    expect(await theFixturesContainers()).toEqual([]);
  });

  step("fresh makes an instance: INSTANCE_UP, listed", MAKE_MS + DESTROY_MS, async () => {
    const fresh = await command("fresh", MAKE_MS + DESTROY_MS - 5_000);
    expect(fresh.lastLine, tail(fresh.output)).toMatch(/^INSTANCE_UP sysid=\d+ /);
    expect(fresh.code).toBe(0);
    sysid = /sysid=(\d+)/.exec(fresh.lastLine)?.[1] ?? "";
    expect(readInstances().map((record) => record.sysid)).toEqual([sysid]);
  });

  step("chain up → CHAIN_GREEN; logins → LOGINS_SET logins=4; the bench's stack says its API address and keys; the sign-in service says sign-up is disabled", 3 * COMMAND_MS, async () => {
    const chain = await chainCommand(["up"], COMMAND_MS);
    expect(chain.lines.at(-1), `${chain.lines.join("\n")}\n${chain.stderr.slice(-1_500)}`).toMatch(/^CHAIN_GREEN applied=(\d+) standing=\1 /);
    expect(chain.code).toBe(0);
    const said = await guarded(() => logins(COMMAND_MS));
    expect(said.lastLine, tailOf(said)).toMatch(/^LOGINS_SET logins=4 /);
    expect(said.code).toBe(0);
    await thePlatformIsRead();
    expect(await untilTheSignInServiceSays(SIGN_UP_CLOSED, SETTLES_WITHIN_MS), "waited for the sign-in service to say sign-up is disabled").toBe(SIGN_UP_CLOSED);
    theSetUpStood = true;
  });

  aCase(`T1.3 (piece 16's audit, Astra (d)) the sibling's clean-up removes only a container that carries this run's label, never one by its name alone: a container made by the case under the sibling's name with the fixture's label and another run's is left standing by the clean-up, and is then recognised as stale and removed; one under that name with no label at all is left standing by both — the case removes it by the id it was given`, 3 * LOOK_MS, async () => {
    const anEarlierRun = await aContainerUnderTheSiblingsName([THE_FIXTURES_LABEL, `${THE_RUNS_LABEL_KEY}=an-earlier-run`]);
    try {
      expect(await theSiblingRemoved(), "the clean-up, a container of an earlier run's under the name").toBe(false);
      expect(await theSiblingStands()).toBe(true);
      expect(await theStaleSiblingsRemoved()).toEqual([`${THE_SIBLING} of run an-earlier-run`]);
      expect(await theSiblingStands()).toBe(false);
    } finally {
      await theContainerRemovedById(anEarlierRun).catch(() => undefined);
    }
    const nobodys = await aContainerUnderTheSiblingsName([]);
    try {
      expect([await theSiblingRemoved(), await theStaleSiblingsRemoved(), await theSiblingStands()], "a container under the name with no label").toEqual([false, [], true]);
    } finally {
      await theContainerRemovedById(nobodys);
    }
    expect([await theSiblingStands(), (await theFixturesContainers()).filter((container) => container.run === THIS_RUN)]).toEqual([false, []]);
  });

  aCase(`T1.3 sign-up-open: the bench's own sign-in service off its network, still running, and a sibling of the same image and settings but sign-up opened at its address and names — the bench says INSTANCE_STANDING; the service behind the gateway says ${SIGN_UP_OPEN} within ${SETTLES_WITHIN_MS} ms, and an e-mail sign-up there is answered a session (the account it made then removed by the admin key); ceo → CEO_REFUSED sign-up-open, exit 6, and makes nothing: no account under his address, his row empty, the service's count of accounts and the file as they were. The bench's own put back says ${SIGN_UP_CLOSED} again, at its address with its aliases`, COMMAND_MS + 3 * SETTLES_WITHIN_MS, async () => {
    const before = { howMany: await howManyAccounts(), file: theFileNow() };
    takenOff = await theBenchsTakenOffItsNetwork();
    const where = takenOff;
    try {
      await aSiblingWhoseSignUpIsOpen(where);
      expect(await untilTheSignInServiceSays(SIGN_UP_OPEN, SETTLES_WITHIN_MS), "waited for the sibling to answer through the gateway").toBe(SIGN_UP_OPEN);
      expect((await command("status", LOOK_MS)).lastLine).toMatch(/^INSTANCE_STANDING sysid=/);
      // The instrument: sign-up there is open indeed — the request T1.1 holds refused is answered a session.
      const address = anAddress("open-sign-up");
      expect(await say({ method: "POST", path: "/auth/v1/signup", body: { email: address, password: aPasswordDrawnNow() } })).toBe("200 (a session)");
      const made = await accountsUnder(address);
      expect(made).toHaveLength(1);
      for (const id of made) expect(await theAccountRemoved(id)).toMatch(/^200 /);
      await theStepRefuses("sign-up-open");
      await expectNothingMade(before);
    } finally {
      expect(await putBack(), "waited for the bench's own to answer again").toBe(SIGN_UP_CLOSED);
    }
    expect(await whereTheBenchsStands()).toEqual({ running: true, address: where.address, aliases: where.aliases });
    takenOff = undefined;
  });

  aCase(`T1.3 platform-refused when the sign-in service does not answer — the bench's own off its network, nothing in its place, the bench still INSTANCE_STANDING: ceo → CEO_REFUSED platform-refused, exit 6, within ${A_SILENT_SERVICE_MS} ms, and makes nothing; the bench's own put back says ${SIGN_UP_CLOSED} again`, A_SILENT_SERVICE_MS + 2 * SETTLES_WITHIN_MS, async () => {
    const before = { howMany: await howManyAccounts(), file: theFileNow() };
    takenOff = await theBenchsTakenOffItsNetwork();
    try {
      expect((await command("status", LOOK_MS)).lastLine).toMatch(/^INSTANCE_STANDING sysid=/);
      await theStepRefuses("platform-refused", A_SILENT_SERVICE_MS);
      await expectNothingMade(before);
    } finally {
      expect(await putBack(), "waited for the bench's own to answer again").toBe(SIGN_UP_CLOSED);
    }
    takenOff = undefined;
  });

  aCase("T1.3 once the bench's own is back — no container of the sibling's name stands — ceo → CEO_BOUND for this instance, exit 0, the one account under his address", COMMAND_MS + LOOK_MS, async () => {
    expect(await theSiblingStands(), `a container named ${THE_SIBLING}`).toBe(false);
    const signIn = await theStepBinds(sysid);
    expect(await accountsUnderHisAddress()).toEqual([signIn]);
  });

  step("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
});
