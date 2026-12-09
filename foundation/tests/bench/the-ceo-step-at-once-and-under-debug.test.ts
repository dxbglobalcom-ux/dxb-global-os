import { randomBytes } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { chainCommand } from "../chain/fixtures/command.ts";
import { THE_CEOS, rowsAlone, theOwnerSays, thePrincipals } from "../principals/fixtures/the-principals.ts";
import { guarded, logins, tailOf } from "../roles/fixtures/bench-command.ts";
import { COMMAND_MS, DESTROY_MS, LOOK_MS, MAKE_MS } from "../roles/fixtures/the-run.ts";
import { OS_SERVED, theAccountRemoved, thePlatform, thePlatformIsRead, untilTheApiServesOs } from "../identity/fixtures/the-platform.ts";
import { orderedSteps, type Step } from "./fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "./fixtures/real-bench.ts";
import { REFUSED, accountsUnderHisAddress, boundOn, ceo, saysNothingOfTheFile, theStepBinds } from "./fixtures/the-ceo-step.ts";
import {
  type Sought, aRequestOfOursUnderDebug, ceoWithTheCallersVariables, credentialsIn, saysNotHisAddress, sessionsOf, theAccountMovedAtItsNextSignOut,
  theAccountsMoved, theFilesPasswordSought, theMoveTakenAway,
} from "./fixtures/the-ceo-step-proved.ts";

// Piece 16's audit — Sol (c) and Astra (c): two installs at once; an account removed by another hand between the
// step's check and its binding; and "the HTTP transport the step uses writes the authentication headers into Node's
// diagnostic output" (Sol measured it on Node v22.23.3: NODE_DEBUG=net prints a request's headers — measured again
// 2026-12-09, a marker header and the words authorization, apikey and Bearer found). The step's contract since the fix
// (the lead's brief): two calls at once answer the same CEO_BOUND line, one account, one row bound; the account gone
// from under his address before the binding → platform-refused, the row empty; every exchange that carries a key, a
// password or a token runs in a child closed to the caller's environment, so with NODE_DEBUG=net or NODE_DEBUG=* in the
// caller's environment no stream of the step carries one. On an instance made for this module, with the real chain.

const THE_ACCOUNT_GONE = "the account to bind no longer stands under his address in the instance; nothing was bound";
const SERVED_WITHIN_MS = 30_000;

const step = orderedSteps();
let theSetUpStood = false;
let sysid = "";

const aCase: Step = (name, timeoutMs, body) => {
  it(name, { timeout: timeoutMs }, async () => {
    if (!theSetUpStood) throw new Error("not run: the set-up did not stand");
    await body();
  });
};

const theCeosSignIn = async (): Promise<string | null> => rowsAlone(await thePrincipals()).find((row) => row.id === THE_CEOS)?.sign_in ?? null;

/** Nothing of his stands: the owner empties his row and the admin key removes every account under his address. */
async function nothingOfHisStands(): Promise<void> {
  await theOwnerSays("update os.principals set sign_in = null where id = $1::pg_catalog.uuid", [THE_CEOS]);
  for (const account of await accountsUnderHisAddress()) expect(await theAccountRemoved(account)).toMatch(/^200 /);
  expect([await theCeosSignIn(), await accountsUnderHisAddress()]).toEqual([null, []]);
}

/** Every credential a run of the step could carry, as the platform's tool names it, and the file's password — values held in memory. */
const theCredentials = (): Sought[] => {
  const { anon, publishable, service, secret, signingSecret } = thePlatform();
  return [
    theFilesPasswordSought(),
    { kind: "the anon key (ANON_KEY)", value: anon },
    { kind: "the publishable key (PUBLISHABLE_KEY)", value: publishable },
    { kind: "the service key (SERVICE_ROLE_KEY)", value: service },
    { kind: "the secret key (SECRET_KEY)", value: secret },
    { kind: "the signing secret (JWT_SECRET)", value: signingSecret },
  ];
};

describe("piece 16's audit — the install step `ceo` called twice at once, its account moved from under his address before the binding, and run with the caller's debug variables", () => {
  afterAll(async () => {
    const failed: string[] = [];
    // The trigger stands only on an instance: once the module's `down` removed it, there is nothing to take away.
    if (readInstances().length > 0) await theMoveTakenAway().catch((reason: unknown) => void failed.push(`the move not taken away: ${reason instanceof Error ? reason.message : String(reason)}`));
    try {
      await removeTheInstanceAndProveItGone(DESTROY_MS);
    } catch (failure) {
      failed.push(`the instance was not removed: ${failure instanceof Error ? failure.message : String(failure)}`);
    }
    expect(failed, "the module's last clean-up").toEqual([]);
  }, DESTROY_MS + PROVED_GONE_MS + LOOK_MS);

  step("fresh makes an instance: INSTANCE_UP, listed", MAKE_MS + DESTROY_MS, async () => {
    const fresh = await command("fresh", MAKE_MS + DESTROY_MS - 5_000);
    expect(fresh.lastLine, tail(fresh.output)).toMatch(/^INSTANCE_UP sysid=\d+ /);
    expect(fresh.code).toBe(0);
    sysid = /sysid=(\d+)/.exec(fresh.lastLine)?.[1] ?? "";
    expect(readInstances().map((record) => record.sysid)).toEqual([sysid]);
  });

  step(`chain up (the real chain) → CHAIN_GREEN; logins → LOGINS_SET logins=4; the bench's stack says its API address and keys, and the data API serves os — waited for, ${SERVED_WITHIN_MS} ms at most`, 3 * COMMAND_MS + SERVED_WITHIN_MS, async () => {
    const chain = await chainCommand(["up"], COMMAND_MS);
    expect(chain.lines.at(-1), `${chain.lines.join("\n")}\n${chain.stderr.slice(-1_500)}`).toMatch(/^CHAIN_GREEN applied=(\d+) standing=\1 /);
    const said = await guarded(() => logins(COMMAND_MS));
    expect(said.lastLine, tailOf(said)).toMatch(/^LOGINS_SET logins=4 /);
    await thePlatformIsRead();
    expect((await untilTheApiServesOs(SERVED_WITHIN_MS)).said, `the data API, waited for at most ${SERVED_WITHIN_MS} ms, serves os`).toBe(OS_SERVED);
    theSetUpStood = true;
  });

  aCase("two calls at once, with nothing of his standing, each of a caller that waits for the bench's host lock (DXB_FOUNDATION_LOCK_WAIT=60 — piece 1's contract: without it a held lock is LOCK_REFUSED, exit 2): both answer the same line — CEO_BOUND sign_in=<uuid> sysid=<the instance's> — exit 0; one account under his address, his row bound to it, no session of his", 3 * COMMAND_MS, async () => {
    await nothingOfHisStands();
    const waiting = { DXB_FOUNDATION_LOCK_WAIT: "60" };
    const both = await Promise.all([ceoWithTheCallersVariables(waiting, 2 * COMMAND_MS), ceoWithTheCallersVariables(waiting, 2 * COMMAND_MS)]);
    for (const said of both) expect(saysNothingOfTheFile(said), "the step's output holds nothing of his password or his address").toBe(true);
    const [first, second] = both;
    expect([first?.lastLine, first?.code], tailOf(first ?? { code: 0, lastLine: "", stdout: "", stderr: "" })).toEqual([expect.stringMatching(boundOn(sysid)), 0]);
    expect([second?.lastLine, second?.code], tailOf(second ?? { code: 0, lastLine: "", stdout: "", stderr: "" })).toEqual([first?.lastLine, 0]);
    const account = boundOn(sysid).exec(first?.lastLine ?? "")?.[1] ?? "";
    expect(await accountsUnderHisAddress()).toEqual([account]);
    expect(await theCeosSignIn()).toBe(account);
    expect(await sessionsOf(account)).toBe(0);
  });

  aCase(`the account moved from under his address between the step's check and its binding — the code hand's road: a trigger of the installer's on the sign-in service's sessions moves the account under his address when its session ends — with nothing of his standing, ceo → CEO_REFUSED platform-refused, exit 6, its stderr "${THE_ACCOUNT_GONE}"; his row empty, no account under his address, the one it made moved, no session of it. The trigger taken away and the moved account removed, ceo binds again`, 4 * COMMAND_MS, async () => {
    await nothingOfHisStands();
    try {
      await theAccountMovedAtItsNextSignOut();
      const said = await ceo();
      expect(said.lastLine, tailOf(said)).toBe("CEO_REFUSED platform-refused");
      expect(said.code).toBe(REFUSED);
      expect(said.stderr.includes(THE_ACCOUNT_GONE), `the step's stderr says "${THE_ACCOUNT_GONE}"`).toBe(true);
      expect(await theCeosSignIn()).toBeNull();
      expect(await accountsUnderHisAddress()).toEqual([]);
      const moved = await theAccountsMoved();
      expect(moved).toHaveLength(1);
      for (const account of moved) expect(await sessionsOf(account)).toBe(0);
    } finally {
      await theMoveTakenAway();
      for (const account of await theAccountsMoved()) expect(await theAccountRemoved(account)).toMatch(/^200 /);
    }
    const account = await theStepBinds(sysid);
    expect(await accountsUnderHisAddress()).toEqual([account]);
  });

  aCase("the caller's debug variables print no credential: with nothing of his standing, the real command run with NODE_DEBUG=net makes, binds and proves (CEO_BOUND, exit 0), and again with NODE_DEBUG=* proves (CEO_BOUND, the same line) — neither stream of either run holds the file's password (the one it held before the run and the one after), any of the keys the platform's tool names (ANON_KEY, PUBLISHABLE_KEY, SERVICE_ROLE_KEY, SECRET_KEY) or its JWT_SECRET, a token's shape, or the words authorization, apikey, Bearer — said by kind, never by value; under NODE_DEBUG=net not his address either (under NODE_DEBUG=* Node prints every module's source, the bench's naming his address). The instrument: a request of the test's own under NODE_DEBUG=net, carrying a marker in those two headers, is found by the same search", 4 * COMMAND_MS, async () => {
    const marker = randomBytes(24).toString("base64url");
    const ours = await aRequestOfOursUnderDebug(marker);
    expect(credentialsIn(ours, [{ kind: "the marker", value: marker }]), "the instrument").toEqual(["the marker", "the word authorization", "the word apikey", "the word bearer", "a token's shape"]);
    await nothingOfHisStands();
    const theOneBefore = { ...theFilesPasswordSought(), kind: "the file's password before the run" };
    const underNet = await ceoWithTheCallersVariables({ NODE_DEBUG: "net" });
    expect(credentialsIn(underNet, [theOneBefore, ...theCredentials()]), "NODE_DEBUG=net").toEqual([]);
    expect(saysNotHisAddress(underNet), "NODE_DEBUG=net: his address").toBe(true);
    expect([underNet.lastLine, underNet.code], tailOf(underNet)).toEqual([expect.stringMatching(boundOn(sysid)), 0]);
    const underAll = await ceoWithTheCallersVariables({ NODE_DEBUG: "*" });
    expect(credentialsIn(underAll, [theOneBefore, ...theCredentials()]), "NODE_DEBUG=*").toEqual([]);
    expect([underAll.lastLine, underAll.code], tailOf(underAll)).toEqual([underNet.lastLine, 0]);
    // The runs were seen to say something under the variable: the debug output stood in their stderr.
    expect([underNet.stderr.includes("NET "), underAll.stderr.includes("NET ")], "each run's stderr carries the debug lines of its own process").toEqual([true, true]);
  });

  step("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
});
