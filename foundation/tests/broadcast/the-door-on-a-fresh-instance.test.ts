import { afterAll, describe, expect, it } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { chainCommand } from "../chain/fixtures/command.ts";
import { orderedSteps } from "../bench/fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { guarded, logins, tailOf } from "../roles/fixtures/bench-command.ts";
import { COMMAND_MS, DESTROY_MS, LOOK_MS, MAKE_MS, type Step } from "../roles/fixtures/the-run.ts";
import { doorFinalState } from "./cases/door-final-state.ts";
import { doorLoudWhereThePlatformIsSilent } from "./cases/door-loud-where-the-platform-is-silent.ts";
import { doorRefusals } from "./cases/door-refusals.ts";
import { doorTemporaryNames } from "./cases/door-temporary-names.ts";
import { doorTheCallersSession } from "./cases/door-the-callers-session.ts";
import { doorTheDaysPartition } from "./cases/door-the-days-partition.ts";
import { doorTheOwnerOutsideOs } from "./cases/door-the-owner-outside-os.ts";
import { doorThePoliciesWall } from "./cases/door-the-policies-wall.ts";
import { doorTheRestrictivePolicy } from "./cases/door-the-restrictive-policy.ts";
import { doorTheRowLands } from "./cases/door-the-row-lands.ts";
import { doorWhoElseWrites } from "./cases/door-who-else-writes.ts";
import { doorWhoMayCall } from "./cases/door-who-may-call.ts";
import { DOOR, functionsOfOs, makeTheDoor, removeTheDoor, removeTheDoorOfTheOldForm } from "./fixtures/the-door.ts";

// Piece 9's SPEC §5 T1, read through §9: one module on an instance made for it — it begins with `fresh` and ends with
// `down`. No client connects: who may send and what is refused is shown in SQL — by the service logins' own sessions
// over TCP, by the installer's session set to a role, and by the catalogue. The set-up — the instance, the real chain,
// the logins, the trial door — is ordered steps: once one has failed, the later ones fail at once and do nothing. The
// cases are in order but are not steps of one another: each runs once the set-up stood, reads realtime.messages itself
// before it acts and sends on a topic of its own. So a case that fails stops no other, and without the round's files
// each case that rests on them is red by itself and says why. No case runs `alter role all …` or calls a function of `net`.

const step = orderedSteps();
let theSetUpStood = false;

/** A case of the lock: it runs once the set-up stood, whatever the cases before it did. */
const aCase: Step = (name, timeoutMs, body) => {
  it(name, { timeout: timeoutMs }, async () => {
    if (!theSetUpStood) throw new Error("not run: the set-up did not stand");
    await body();
  });
};

describe("piece 9 — os.broadcast and its walls on a fresh instance: a door of os sends a private broadcast on an os: topic through one function and one view of the owner's, with nothing borrowed, and nothing else of ours writes there", () => {
  afterAll(async () => {
    // Whatever happened above, the module leaves no trial door in os and no instance standing — proved gone: a
    // removal that failed fails the module (SPEC 13b §6.3).
    await removeTheDoor().catch(() => undefined);
    await removeTheDoorOfTheOldForm().catch(() => undefined);
    await removeTheInstanceAndProveItGone(DESTROY_MS);
  }, DESTROY_MS + LOOK_MS + PROVED_GONE_MS);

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
  });

  step("the trial door is made as every door of os is now made: os.trial_send(topic, event, payload) — owned by os_owner, a definer, its search_path pg_catalog, pg_temp, EXECUTE held by os_owner and os_engine and not by PUBLIC", LOOK_MS, async () => {
    await makeTheDoor();
    expect(await functionsOfOs("os.trial_")).toEqual([
      `${DOOR}(text,text,jsonb) (topic text, event text, payload jsonb) owner os_owner definer=true settings=search_path=pg_catalog, pg_temp acl: os_engine EXECUTE by os_owner, os_owner EXECUTE by os_owner`,
    ]);
    theSetUpStood = true;
  });

  doorFinalState(aCase);
  doorTheOwnerOutsideOs(aCase);
  doorWhoMayCall(aCase);
  doorTheRowLands(aCase);
  doorRefusals(aCase);
  doorThePoliciesWall(aCase);
  doorTheRestrictivePolicy(aCase);
  doorTheDaysPartition(aCase);
  doorLoudWhereThePlatformIsSilent(aCase);
  doorTemporaryNames(aCase);
  doorTheCallersSession(aCase);
  doorWhoElseWrites(aCase);

  step("the trial door is removed: os holds no function of a trial door's name", LOOK_MS, async () => {
    await removeTheDoor();
    expect(await functionsOfOs("os.trial_")).toEqual([]);
  });

  step("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
});
