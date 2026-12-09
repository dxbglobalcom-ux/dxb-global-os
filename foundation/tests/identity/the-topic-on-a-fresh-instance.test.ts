import { afterAll, describe, expect, it } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { orderedSteps } from "../bench/fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { boundOn, ceo } from "../bench/fixtures/the-ceo-step.ts";
import { doorsStanding, theDoorIsMade, theDoorIsRemoved } from "../broadcast/fixtures/delivery-senders.ts";
import { chainCommand } from "../chain/fixtures/command.ts";
import { guarded, logins, tailOf } from "../roles/fixtures/bench-command.ts";
import { COMMAND_MS, DESTROY_MS, LOOK_MS, MAKE_MS, type Step } from "../roles/fixtures/the-run.ts";
import { hisTwoClients } from "./cases/his-two-clients.ts";
import { theAdminKeyJoinsAPrivateTopic } from "./cases/open-on-the-bench.ts";
import { thePrivateTopic } from "./cases/the-private-topic.ts";
import { OS_SERVED, anAccountMade, thePlatformIsRead, untilTheApiServesOs, type Account } from "./fixtures/the-platform.ts";
import { clientsOpen, everyClientIsClosed } from "./fixtures/the-topic-clients.ts";

// Piece 16's SPEC §5 T1 — items 6, 7 and 9's third: his private topic, on an instance made for it — it begins with
// `fresh` and ends with `down`. The set-up is SPEC §4's order on a new instance — `up`, `chain up`, `logins`, `ceo` —
// then the platform's address and keys read from the bench's stack, the second account made by the admin key, and the
// trial door of broadcast/fixtures/delivery-senders.ts made by the installer as os_owner: a door of os that sends a
// "look" through os.broadcast, called by os_engine on its own session. Ordered steps; then cases that each run once the
// set-up stood, on topics and clients of their own, and close what they opened. Without the piece's files the set-up
// is red before `ceo` — waiting for the data API to serve os, as the way-in module's was at the tests' commit — and
// every case says it did not run; the step's own absence is lock piece-1's to see.

const step = orderedSteps();
let theSetUpStood = false;
let second: Account | undefined;
/** The data API is waited for this long after `chain up` (SPEC §3: not measured before; the bound is room). */
const SERVED_WITHIN_MS = 30_000;

/** The second account the set-up made: the one the read rule must refuse. */
const theSecondAccount = (): Account => {
  if (second === undefined) throw new Error("no second account was made: the set-up makes it");
  return second;
};

/** A case of the lock: it runs once the set-up stood, whatever the cases before it did. */
const aCase: Step = (name, timeoutMs, body) => {
  it(name, { timeout: timeoutMs }, async () => {
    if (!theSetUpStood) throw new Error("not run: the set-up did not stand");
    await body();
  });
};

describe("piece 16 — his private topic on a fresh instance: the same CEO on two clients, the topic his alone, and the admin key's join held as open", () => {
  afterAll(async () => {
    // Whatever happened above, the module leaves no client open, no trial door and no instance standing — and a
    // clean-up that failed is said, with its reason: it fails the run.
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

  let sysid = "";

  step("fresh makes an instance: INSTANCE_UP, listed", MAKE_MS + DESTROY_MS, async () => {
    const fresh = await command("fresh", MAKE_MS + DESTROY_MS - 5_000);
    expect(fresh.lastLine, tail(fresh.output)).toMatch(/^INSTANCE_UP sysid=\d+ /);
    expect(fresh.code).toBe(0);
    sysid = /sysid=(\d+)/.exec(fresh.lastLine)?.[1] ?? "";
    expect(readInstances()).toHaveLength(1);
  });

  step(`chain up → CHAIN_GREEN; the bench's stack says its API address and keys, and the data API serves the schema os — waited for, ${SERVED_WITHIN_MS} ms at most; logins → LOGINS_SET logins=4; ceo → CEO_BOUND for this instance, exit 0, its output holding nothing of his password or his address; the second account is made by the admin key; the trial door is made by the installer as os_owner, and stands`, 4 * COMMAND_MS + SERVED_WITHIN_MS, async () => {
    const chain = await chainCommand(["up"], COMMAND_MS);
    expect(chain.lines.at(-1), `${chain.lines.join("\n")}\n${chain.stderr.slice(-1_500)}`).toMatch(/^CHAIN_GREEN applied=(\d+) standing=\1 /);
    expect(chain.code).toBe(0);
    await thePlatformIsRead();
    const served = await untilTheApiServesOs(SERVED_WITHIN_MS);
    expect(served.said, `the data API, waited for at most ${SERVED_WITHIN_MS} ms after chain up, serves the schema os`).toBe(OS_SERVED);
    const said = await guarded(() => logins(COMMAND_MS));
    expect(said.lastLine, tailOf(said)).toMatch(/^LOGINS_SET logins=4 /);
    expect(said.code).toBe(0);
    const bound = await ceo();
    expect(bound.lastLine, tailOf(bound)).toMatch(boundOn(sysid));
    expect(bound.code).toBe(0);
    second = await anAccountMade("second");
    await theDoorIsMade();
    expect(await doorsStanding()).toBe(1);
    theSetUpStood = true;
  });

  hisTwoClients(aCase, theSecondAccount);
  thePrivateTopic(aCase, theSecondAccount);
  theAdminKeyJoinsAPrivateTopic(aCase, theSecondAccount);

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
