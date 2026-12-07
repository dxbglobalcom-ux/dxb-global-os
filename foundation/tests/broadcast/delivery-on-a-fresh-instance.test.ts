import { afterAll, describe, expect, it } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { chainCommand } from "../chain/fixtures/command.ts";
import { orderedSteps } from "../bench/fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { guarded, logins, tailOf } from "../roles/fixtures/bench-command.ts";
import { COMMAND_MS, DESTROY_MS, LOOK_MS, MAKE_MS, type Step } from "../roles/fixtures/the-run.ts";
import { deliveryIsNotASendThatReturned } from "./cases/delivery-is-not-a-send-that-returned.ts";
import { deliveryKeptToItsOwn } from "./cases/delivery-kept-to-its-own.ts";
import { deliveryNotByAClientsOwnSend } from "./cases/delivery-not-by-a-clients-own-send.ts";
import { deliveryNotOnAPublicChannel } from "./cases/delivery-not-on-a-public-channel.ts";
import { deliveryNotOverHttp } from "./cases/delivery-not-over-http.ts";
import { deliveryOpenSignUp } from "./cases/delivery-open-sign-up.ts";
import { deliveryRefusedToAnAnonymousClient } from "./cases/delivery-refused-to-an-anonymous-client.ts";
import { deliveryToASignedInClient } from "./cases/delivery-to-a-signed-in-client.ts";
import { deliveryWakeByNotify } from "./cases/delivery-wake-by-notify.ts";
import { doorsStanding, theDoorIsMade, theDoorIsRemoved } from "./fixtures/delivery-senders.ts";
import { theTimes } from "./fixtures/delivery-subscriber.ts";
import { clientsOpen, everyClientIsClosed, theInstanceIsRead, theTestUserIsMade } from "./fixtures/the-clients.ts";

// Piece 9's SPEC §5 T2: one module on an instance made for it — it begins with `fresh` and ends with `down`. Delivery
// is shown with real clients: the platform's own library over the instance's API, a user made in the instance's own
// auth, and the senders' own sessions over TCP. The set-up — the instance, the real chain, the logins, the address
// and keys read from the bench, the user, the trial door — is ordered steps: once one has failed, the later ones fail
// at once and do nothing. The cases are in order but are not steps of one another: each runs once the set-up stood,
// on topics, marks and clients of its own, and closes what it opened. So a case that fails stops no other, and
// without os.broadcast each case that rests on it is red by itself and says why: the trial door's call fails, no such
// function. The case of NOTIFY rests on nothing of the chain's broadcast and is green without it. No case runs
// `alter role all …` or calls a function of `net`.

const step = orderedSteps();
let theSetUpStood = false;

/** A case of the lock: it runs once the set-up stood, whatever the cases before it did. */
const aCase: Step = (name, timeoutMs, body) => {
  it(name, { timeout: timeoutMs }, async () => {
    if (!theSetUpStood) throw new Error("not run: the set-up did not stand");
    await body();
  });
};

describe("piece 9 — delivery on a fresh instance: what a door of os sends by os.broadcast reaches the clients that may read it, and no other — and no client's own send reaches them", () => {
  afterAll(async () => {
    // Whatever happened above, the module leaves no client open, no trial door and no instance standing — and a
    // clean-up that failed is said, with its reason: it fails the run. Each is tried whatever the one before it did;
    // the door is removed only while an instance stands to hold it; the instance last, proved gone (SPEC 13b §6.3).
    const failed: string[] = [];
    const saying = (what: string) => (reason: unknown): void => void failed.push(`${what}: ${reason instanceof Error ? reason.message : String(reason)}`);
    await everyClientIsClosed().catch(saying("a client stayed open"));
    if (readInstances().length > 0) await theDoorIsRemoved().catch(saying("the trial door was not removed"));
    try {
      await removeTheInstanceAndProveItGone(DESTROY_MS);
    } catch (failure) {
      saying("the instance was not removed")(failure);
    }
    expect(failed, "the module's last clean-up").toEqual([]);
  }, DESTROY_MS + 30_000 + PROVED_GONE_MS);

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

  step("the bench says the instance's API address and keys; one test user is made in the instance's own auth; the trial door is made by the installer as os_owner, and stands", COMMAND_MS, async () => {
    await theInstanceIsRead();
    await theTestUserIsMade();
    await theDoorIsMade();
    expect(await doorsStanding()).toBe(1);
    theSetUpStood = true;
  });

  deliveryToASignedInClient(aCase);
  deliveryRefusedToAnAnonymousClient(aCase);
  deliveryNotOnAPublicChannel(aCase);
  deliveryIsNotASendThatReturned(aCase);
  deliveryNotByAClientsOwnSend(aCase);
  deliveryNotOverHttp(aCase);
  deliveryOpenSignUp(aCase);
  deliveryWakeByNotify(aCase);
  deliveryKeptToItsOwn(aCase);

  // Not one of §5's six: the figures the bounds of fixtures/delivery-subscriber.ts are weighed against, said by the
  // run itself. The annotation is printed by a reporter that prints annotations (`--reporter=verbose`), and by no other.
  it("the times of this run: at least one readiness and one delivery were timed — a count of none would say nothing was looked for — and the slowest of each is annotated", { timeout: LOOK_MS }, async ({ annotate }) => {
    if (!theSetUpStood) throw new Error("not run: the set-up did not stand");
    expect(theTimes.readinesses).toBeGreaterThan(0);
    expect(theTimes.deliveries).toBeGreaterThan(0);
    const { readinesses, slowestReadinessMs, mostMarks, deliveries, slowestDeliveryMs } = theTimes;
    await annotate(
      `slowest readiness ${slowestReadinessMs.toFixed(1)} ms of ${readinesses} (at most ${mostMarks} marks until one arrived); slowest delivery ${slowestDeliveryMs.toFixed(1)} ms of ${deliveries}`,
      "times",
    );
  });

  aCase("what the cases opened, they closed, and the trial door goes: no client is open; the door stood until now, the installer removes it as os_owner, and no function of its name is left in os", LOOK_MS, async () => {
    expect(clientsOpen()).toBe(0);
    expect(await doorsStanding()).toBe(1);
    await theDoorIsRemoved();
    expect(await doorsStanding()).toBe(0);
  });

  step("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
});
