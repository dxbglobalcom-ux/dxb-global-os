import { readFileSync, writeFileSync } from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { chainCommand } from "../chain/fixtures/command.ts";
import { THE_CEOS, rowsAlone, thePrincipals } from "../principals/fixtures/the-principals.ts";
import { guarded, logins, tailOf, type Said } from "../roles/fixtures/bench-command.ts";
import { COMMAND_MS, DESTROY_MS, LOOK_MS, MAKE_MS } from "../roles/fixtures/the-run.ts";
import { OS_SERVED, say, thePlatformIsRead, untilTheApiServesOs } from "../identity/fixtures/the-platform.ts";
import { orderedSteps, type Step } from "./fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "./fixtures/real-bench.ts";
import {
  AS_THE_STEP_WRITES_IT, REFUSED, aPasswordOfTheMintedForm, accountsUnderHisAddress, boundOn, ceo, howManyAccounts, howTheFileStands, readTheFile,
  rewriteTheFile, theFileNow, theFilesPlace, theStepBinds,
} from "./fixtures/the-ceo-step.ts";
import { sessionsOf, theAccountAsItStands, theChainOfTheFirstEightFiles, theDoorClosedByTheOwner, theDoorsBody, withoutTheSignInTimes } from "./fixtures/the-ceo-step-proved.ts";

// Piece 16's audit — Sol and Astra (c): "`ceo` can say CEO_BOUND with a password that no longer works", and "it
// measures the chain by os.principals alone: on the eighth file, or with the ninth's closed first form left standing,
// it binds". The step's contract since the fix (the lead's brief): CEO_BOUND is said, on the first and on every later
// call, only after the file's credential signs in and his fresh token is answered true at rpc/fn_is_ceo, his session
// then ended; `no-chain` also while os.fn_is_ceo() does not stand, before anything is made or bound. On an instance made
// for this module, built first with the chain's first eight files — the honest state of a chain without the ninth — and
// then the real chain: every case runs the real command and reads the row, the account, the file and his sessions
// around it. The stderr sentences are the lead's brief's, word for word.

const THE_DOOR_SAID_FALSE = "the door os.fn_is_ceo() answered false to his fresh session; the row is left bound";
const THE_FILE_DOES_NOT_SIGN_IN = "the step's file does not sign in as the account the CEO's row is bound to; the row is left as it is";
/** How long the data API is waited for after `chain up` delivers the ninth file (measured 314 ms; the bound is room). */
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

/** The step refused for `reason`, exit 6, its stderr saying `why` — seen to hold nothing of his password or address first. */
async function refusedSaying(reason: string, why: string): Promise<Said> {
  const said = await ceo();
  expect(said.lastLine, tailOf(said)).toBe(`CEO_REFUSED ${reason}`);
  expect(said.code).toBe(REFUSED);
  expect(said.stderr.includes(why), `the step's stderr says "${why}"`).toBe(true);
  return said;
}

/**
 * Everything a refused call must leave as it stood: the rows with who wrote them, the account column by column, the
 * accounts under his address, the file. A call whose proof signs in writes his sign-in times: `signsIn` sets them aside.
 */
async function asItStands(account: string, signsIn = false): Promise<unknown> {
  const columns = await theAccountAsItStands(account);
  expect(Object.keys(columns).length, "the account stands").toBeGreaterThan(0);
  return { rows: await thePrincipals(), account: signsIn ? withoutTheSignInTimes(columns) : columns, under: await accountsUnderHisAddress(), file: theFileNow() };
}

const theCeosSignIn = async (): Promise<string | null> => rowsAlone(await thePrincipals()).find((row) => row.id === THE_CEOS)?.sign_in ?? null;

describe("piece 16's audit — the install step `ceo` proves what it binds: no-chain while his door does not stand, refused while the door answers him false, refused when the file's password no longer signs in — the row, the account and the file left as they stood, and no session of his left after any call", () => {
  afterAll(async () => {
    await removeTheInstanceAndProveItGone(DESTROY_MS);
  }, DESTROY_MS + PROVED_GONE_MS);

  step("fresh makes an instance: INSTANCE_UP, listed", MAKE_MS + DESTROY_MS, async () => {
    const fresh = await command("fresh", MAKE_MS + DESTROY_MS - 5_000);
    expect(fresh.lastLine, tail(fresh.output)).toMatch(/^INSTANCE_UP sysid=\d+ /);
    expect(fresh.code).toBe(0);
    sysid = /sysid=(\d+)/.exec(fresh.lastLine)?.[1] ?? "";
    expect(readInstances().map((record) => record.sysid)).toEqual([sysid]);
  });

  step("chain up --root <the chain's first eight schema files and their three function files> → CHAIN_GREEN applied=8 standing=8 functions=3 reference=0 — os.principals stands, os.fn_is_ceo() does not; logins → LOGINS_SET logins=4; the bench's stack says its API address and keys", 3 * COMMAND_MS, async () => {
    const chain = await chainCommand(["up", "--root", theChainOfTheFirstEightFiles()], COMMAND_MS);
    expect(chain.lines.at(-1), `${chain.lines.join("\n")}\n${chain.stderr.slice(-1_500)}`).toBe("CHAIN_GREEN applied=8 standing=8 functions=3 reference=0");
    expect(chain.code).toBe(0);
    const said = await guarded(() => logins(COMMAND_MS));
    expect(said.lastLine, tailOf(said)).toMatch(/^LOGINS_SET logins=4 /);
    await thePlatformIsRead();
    theSetUpStood = true;
  });

  aCase("no-chain while his door does not stand: on the chain's first eight files — os.principals and its CEO row stand, os.fn_is_ceo() does not — ceo → CEO_REFUSED no-chain, exit 6, and nothing is made: the sign-in service holds no account at all, his row is empty, the file stands as it stood", COMMAND_MS + LOOK_MS, async () => {
    const file = theFileNow();
    const said = await ceo();
    expect(said.lastLine, tailOf(said)).toBe("CEO_REFUSED no-chain");
    expect(said.code).toBe(REFUSED);
    expect(await howManyAccounts()).toBe(0);
    expect(await theCeosSignIn()).toBeNull();
    expect(theFileNow()).toEqual(file);
  });

  step(`chain up (the real chain) → CHAIN_GREEN applied=15 standing=23 functions=106 reference=6: the ninth file and the CEO's door, and the tenth to the twenty-third with their doors and guards and the vocabularies beside them; the data API serves os — waited for, ${SERVED_WITHIN_MS} ms at most`, COMMAND_MS + SERVED_WITHIN_MS, async () => {
    const chain = await chainCommand(["up"], COMMAND_MS);
    expect(chain.lines.at(-1), `${chain.lines.join("\n")}\n${chain.stderr.slice(-1_500)}`).toBe("CHAIN_GREEN applied=15 standing=23 functions=106 reference=6");
    expect((await untilTheApiServesOs(SERVED_WITHIN_MS)).said, `the data API, waited for at most ${SERVED_WITHIN_MS} ms, serves os`).toBe(OS_SERVED);
  });

  aCase(`the door answering false: the owner puts os.fn_is_ceo() back in its closed first form (create or replace … select false) — ceo makes his account and binds it, then is refused: CEO_REFUSED platform-refused, exit 6, its stderr "${THE_DOOR_SAID_FALSE}"; one account under his address, his row bound to it, the file naming it. Asked again: the same refusal and sentence, and nothing of the row, the accounts or the file written, nor of the account but the sign-in times its proof writes (last_sign_in_at, updated_at). The real door put back by chain up (CHAIN_GREEN applied=0 standing=23 functions=106 reference=6) → CEO_BOUND with that same sign-in. After every call no session of his stands`, 5 * COMMAND_MS, async () => {
    let account = "";
    let putBack = false;
    await theDoorClosedByTheOwner();
    try {
      expect(await theDoorsBody()).toBe("select false");
      await refusedSaying("platform-refused", THE_DOOR_SAID_FALSE);
      const accounts = await accountsUnderHisAddress();
      expect(accounts).toHaveLength(1);
      account = accounts[0] ?? "";
      expect(await theCeosSignIn()).toBe(account);
      expect({ sign_in: readTheFile().sign_in, sysid: readTheFile().sysid }).toEqual({ sign_in: account, sysid });
      expect(await sessionsOf(account), "his sessions after the first call").toBe(0);
      const before = await asItStands(account, true);
      await refusedSaying("platform-refused", THE_DOOR_SAID_FALSE);
      expect(await asItStands(account, true)).toEqual(before);
      expect(await sessionsOf(account), "his sessions after the second call").toBe(0);
      const chain = await chainCommand(["up"], COMMAND_MS);
      expect(chain.lines.at(-1), `${chain.lines.join("\n")}\n${chain.stderr.slice(-1_500)}`).toBe("CHAIN_GREEN applied=0 standing=23 functions=106 reference=6");
      putBack = true;
    } finally {
      // Whatever happened above, the door's file is given back by the chain before the next case.
      if (!putBack) await chainCommand(["up"], COMMAND_MS);
    }
    expect(await theDoorsBody()).not.toBe("select false");
    expect(await theStepBinds(sysid)).toBe(account);
    expect(await sessionsOf(account), "his sessions after the binding").toBe(0);
  });

  aCase(`a second call after his password was changed through the admin API — the admin key sets another of the minted form — is refused: CEO_REFUSED platform-refused, exit 6, its stderr "${THE_FILE_DOES_NOT_SIGN_IN}"; the five rows (none written again), his account, the accounts under his address and the file stand as they stood; no session of his. The password put back by the admin key → CEO_BOUND, the same sign-in`, 3 * COMMAND_MS, async () => {
    const account = await theStepBinds(sysid);
    const kept = String(readTheFile().password);
    const setBy = (password: string): Promise<string> => say({ method: "PUT", path: `/auth/v1/admin/users/${account}`, bearer: "the service key", body: { password } });
    expect(await setBy(aPasswordOfTheMintedForm())).toMatch(/^200 /);
    try {
      const before = await asItStands(account);
      await refusedSaying("platform-refused", THE_FILE_DOES_NOT_SIGN_IN);
      expect(await asItStands(account)).toEqual(before);
      expect(await theCeosSignIn()).toBe(account);
      expect(await sessionsOf(account)).toBe(0);
    } finally {
      expect(await setBy(kept)).toMatch(/^200 /);
    }
    expect(await theStepBinds(sysid)).toBe(account);
  });

  aCase(`a second call after the file's password is damaged — the test rewrites the file in place with another password of the minted form, mode 600 kept — is refused: CEO_REFUSED platform-refused, exit 6, its stderr "${THE_FILE_DOES_NOT_SIGN_IN}"; the five rows, his account, the accounts under his address and the file as the test left it all stand; no session of his. The file put back → CEO_BOUND, the same sign-in`, 3 * COMMAND_MS, async () => {
    const account = await theStepBinds(sysid);
    const asItWas = readFileSync(theFilesPlace());
    try {
      rewriteTheFile((file) => ({ ...file, password: aPasswordOfTheMintedForm() }));
      expect(howTheFileStands()).toBe(AS_THE_STEP_WRITES_IT);
      const before = await asItStands(account);
      await refusedSaying("platform-refused", THE_FILE_DOES_NOT_SIGN_IN);
      expect(await asItStands(account)).toEqual(before);
      expect(await sessionsOf(account)).toBe(0);
    } finally {
      writeFileSync(theFilesPlace(), asItWas);
    }
    expect((await ceo()).lastLine).toMatch(boundOn(sysid));
    expect(await theCeosSignIn()).toBe(account);
  });

  step("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
});
