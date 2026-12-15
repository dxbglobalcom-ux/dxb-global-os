import { afterAll, describe, expect, it } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { everyClientIsClosed, hisSignInIsRead, holdsNothingOfHisSignIn, theInstanceIsRead } from "../broadcast/fixtures/the-clients.ts";
import { orderedSteps } from "../bench/fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { chainCommand } from "../chain/fixtures/command.ts";
import { ACCEPTED, type Act } from "../fixed/fixtures/the-guards-road.ts";
import { benchCommand, guarded, logins, tailOf } from "../roles/fixtures/bench-command.ts";
import { COMMAND_MS, DESTROY_MS, LOOK_MS, MAKE_MS, type Step } from "../roles/fixtures/the-run.ts";
import { asExpected, committed } from "../shape/fixtures/the-owners-acts.ts";
import { aBurst } from "./cases/a-burst.ts";
import { aFailedSendCommitted } from "./cases/a-failed-send-committed.ts";
import { aSendThatFails } from "./cases/a-send-that-fails.ts";
import { aStandInSender } from "./cases/a-stand-in-sender.ts";
import { aWordAnEventNames } from "./cases/a-word-an-event-names.ts";
import { delivery } from "./cases/delivery.ts";
import { theWriter } from "./cases/the-writer.ts";
import { CHAIN_UP } from "./fixtures/the-root.ts";
import { THE_TESTS_ACTOR, THE_UNNAMED_WORD, THE_WORD, aWord, theActorWritten } from "./fixtures/the-rows.ts";

// Piece 19's SPEC §5 T4 on its second instance — the one where words of the test's own are committed first, and said
// as that: the catalogue's file holds neither test word, so once an event names one, every `chain up` of this instance is red by T4.3's
// second half, and the one run here is that case's. Here: T4.3's second half (a word an event names cannot leave), T4.5
// the writer's plain road, T4.6 a send that fails — with a stand-in sender, which reads the send's bound exactly and
// raises what no real send does, and once through a commit — T4.7 a burst, T4.8 delivery. One module on an instance made for it:
// it begins with `fresh` and ends with `down`. The set-up — the instance, the real chain, the logins, his identity bound
// by the bench's `ceo` (piece 16), the instance's API address and keys read from the bench, the words and the test's
// actor committed — is ordered steps: once one has failed, the later ones fail at once and do nothing. The cases are in
// order but are not steps of one another: each runs once the set-up stood, on rows and topics of its own; the writer's
// cases roll back, the delivery cases, the word's case and the send seen through a commit commit what they need — rows that stay on the instance, which
// is the test's own (SPEC §7) — and every client a case opens it closes.

const step = orderedSteps();
let theSetUpStood = false;

/** A case of the lock: it runs once the set-up stood, whatever the cases before it did. */
const aCase: Step = (name, timeoutMs, body) => {
  it(name, { timeout: timeoutMs }, async () => {
    if (!theSetUpStood) throw new Error("not run: the set-up did not stand");
    await body();
  });
};

describe("piece 19 — what the system tells, on a fresh instance where words of the test's own are committed: a word an event names cannot leave, the writer's plain road, a send that fails and what is not caught, a burst and its lock, and delivery to him", () => {
  afterAll(async () => {
    // Whatever happened above, the module leaves no client open and no instance standing — a clean-up that failed is
    // said, with its reason, and fails the run; each is tried whatever the one before it did, the instance last.
    const failed: string[] = [];
    await everyClientIsClosed().catch((reason: unknown) => void failed.push(`a client stayed open: ${reason instanceof Error ? reason.message : String(reason)}`));
    try {
      await removeTheInstanceAndProveItGone(DESTROY_MS);
    } catch (reason) {
      failed.push(`the instance was not removed: ${reason instanceof Error ? reason.message : String(reason)}`);
    }
    expect(failed, "the module's last clean-up").toEqual([]);
  }, DESTROY_MS + 30_000 + PROVED_GONE_MS);

  step("fresh makes an instance: INSTANCE_UP, listed", MAKE_MS + DESTROY_MS, async () => {
    const fresh = await command("fresh", MAKE_MS + DESTROY_MS - 5_000);
    expect(fresh.lastLine, tail(fresh.output)).toMatch(/^INSTANCE_UP sysid=\d+ /);
    expect(fresh.code).toBe(0);
    expect(readInstances()).toHaveLength(1);
  });

  step("chain up (the real chain, no --root) → CHAIN_GREEN, everything it applied standing; logins → LOGINS_SET logins=4; ceo → CEO_BOUND, exit 0, its output holding nothing of his credential (piece 16's SPEC §4: on a new instance up, chain up, logins, ceo)", 4 * COMMAND_MS, async () => {
    const chain = await chainCommand([...CHAIN_UP], COMMAND_MS);
    expect(chain.lines.at(-1), `${chain.lines.join("\n")}\n${chain.stderr.slice(-1_500)}`).toMatch(/^CHAIN_GREEN applied=(\d+) standing=\1 /);
    expect(chain.code).toBe(0);
    const said = await guarded(() => logins(COMMAND_MS));
    expect(said.lastLine, tailOf(said)).toMatch(/^LOGINS_SET logins=4 /);
    expect(said.code).toBe(0);
    const bound = await benchCommand("ceo", COMMAND_MS);
    await hisSignInIsRead();
    // Seen to hold nothing of his credential before any of it is looked at.
    expect(holdsNothingOfHisSignIn(`${bound.stdout}\n${bound.stderr}`)).toBe(true);
    expect(bound.lastLine, tailOf(bound)).toMatch(/^CEO_BOUND sign_in=[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12} sysid=\d+$/);
    expect(bound.code).toBe(0);
  });

  step("the bench says the instance's API address and keys, kept in this process's memory alone", COMMAND_MS, async () => {
    // The reading refuses by itself — a stack on another address, a key not named — so the step holds that it did not.
    await expect(theInstanceIsRead()).resolves.toBeUndefined();
  });

  step(`words of the test's own committed into the catalogue, and said as that — ${THE_WORD}, which the cases' events name, and ${THE_UNNAMED_WORD}, which none will: the file db/reference/event_types.json holds neither word, so this instance now holds what no file holds, and once an event names the word, chain up is red at that word (T4.3's second half) — none is run here but that case's; with them a principal of the test's own, the actor of every event the cases write — each read back, then committed`, LOOK_MS, async () => {
    const acts: Act[] = [
      [`the word ${THE_WORD}`, aWord(THE_WORD), ACCEPTED],
      [`the word ${THE_UNNAMED_WORD}`, aWord(THE_UNNAMED_WORD), ACCEPTED],
      ["the test's own actor", theActorWritten(THE_TESTS_ACTOR), ACCEPTED],
    ];
    expect(await committed(acts)).toEqual([...asExpected(acts), `commit: ${ACCEPTED}`]);
    theSetUpStood = true;
  });

  aWordAnEventNames(aCase);
  theWriter(aCase);
  aSendThatFails(aCase);
  aStandInSender(aCase);
  aFailedSendCommitted(aCase);
  aBurst(aCase);
  delivery(aCase);

  step("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
});
