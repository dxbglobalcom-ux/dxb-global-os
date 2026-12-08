import { readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { CEO_ADDRESS, CeoRefused, ceoSignIn, defaultCeoPath, readInstances } from "@dxb-foundation/bench";
import { chainCommand } from "../chain/fixtures/command.ts";
import { THE_CEOS, THE_FIVE, putThePrincipalBack, rowsAlone, theOwnerSays, thePrincipalKept, thePrincipals } from "../principals/fixtures/the-principals.ts";
import { guarded, logins, tailOf } from "../roles/fixtures/bench-command.ts";
import { COMMAND_MS, DESTROY_MS, LOOK_MS, MAKE_MS } from "../roles/fixtures/the-run.ts";
import { claimsOf, signedIn, theAccountRemoved, thePlatformIsRead } from "../identity/fixtures/the-platform.ts";
import { orderedSteps, type Step } from "./fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "./fixtures/real-bench.ts";
import {
  AS_THE_STEP_WRITES_IT,
  HIS_ADDRESS,
  MINTED_FORM,
  aPasswordOfTheMintedForm,
  aSecondAccountUnderHisAddress,
  accountsUnderHisAddress,
  howManyAccounts,
  howTheFileStands,
  outsideTheRepository,
  passwordsLookedFor,
  readTheFile,
  rewriteTheFile,
  theFileNow,
  theFilesPlace,
  thePasswordsDigest,
  thePlantedAccountRemoved,
  theStepBinds,
  theStepRefuses,
} from "./fixtures/the-ceo-step.ts";

// Piece 16's SPEC §5 T1.3: the install step `ceo` by the real command, on a real instance — the CLI's contract of its
// §4. The module's first act proves no instance stands and asks the step there (no-instance); then `fresh`, and the
// step asked before the chain (no-chain); then the chain and the logins. Each case after that runs once the set-up
// stood, brings the instance to the state it asks about — usually by a run of the step that must answer bound — and
// puts back what it changed. Every run of the step is seen to hold nothing of his password or his address before its
// answer is looked at (fixtures/the-ceo-step.ts). The refusal for an open sign-up and for a sign-in service that does
// not answer stand on a sign-in service of their own: the-ceo-step-and-the-sign-in-service.test.ts.

const step = orderedSteps();
let theSetUpStood = false;
let sysid = "";

/** A case of the lock: it runs once the set-up stood, whatever the cases before it did. */
const aCase: Step = (name, timeoutMs, body) => {
  it(name, { timeout: timeoutMs }, async () => {
    if (!theSetUpStood) throw new Error("not run: the set-up did not stand");
    await body();
  });
};

/** The CEO's row as the owner reads it. */
const theCeosRow = async (): Promise<{ sign_in: string | null; is_ceo: boolean } | undefined> => rowsAlone(await thePrincipals()).find((row) => row.id === THE_CEOS);
/** The five rows as piece 15's SPEC §4 says them, his bound to `signIn`. */
const theFiveWith = (signIn: string | null): unknown[] => THE_FIVE.map((row) => (row.id === THE_CEOS ? { ...row, sign_in: signIn } : row));
const theOwnerBinds = (signIn: string | null): Promise<void> =>
  theOwnerSays("update os.principals set sign_in = $1::pg_catalog.uuid where id = $2::pg_catalog.uuid", [signIn, THE_CEOS]);

/** A sign-in no account holds: what a row or a file is planted with. */
const A_SIGN_IN_OF_NOBODY = "0a0a0a0a-0000-4000-8000-0000000000c3";
const A_SECOND_ACCOUNTS_ID = "0b0b0b0b-0000-4000-8000-0000000000c4";

/**
 * A dead run, made again by hand: the account stands under his address, his row is empty, and the file is as `change`
 * leaves it. The step then removes that account and makes another: answered bound to a new sign-in, the only account
 * under his address; the old one stands no more; his row holds the new one; the file names it for this instance with
 * a password of its own that signs in as it.
 */
async function madeAgainWhenTheFile(change: (file: Record<string, unknown>) => Record<string, unknown>): Promise<void> {
  const before = await theStepBinds(sysid);
  const passwordBefore = thePasswordsDigest();
  await theOwnerBinds(null);
  rewriteTheFile(change);
  const after = await theStepBinds(sysid);
  expect(after, "a new account, not the one the dead run left").not.toBe(before);
  expect(await accountsUnderHisAddress()).toEqual([after]);
  expect(rowsAlone(await thePrincipals())).toEqual(theFiveWith(after));
  const file = readTheFile();
  expect({ sysid: file.sysid, sign_in: file.sign_in, minted: MINTED_FORM.test(String(file.password)), anotherPassword: thePasswordsDigest() !== passwordBefore }).toEqual({ sysid, sign_in: after, minted: true, anotherPassword: true });
  expect(claimsOf(await signedIn({ email: HIS_ADDRESS, password: String(file.password) })).sub, "the file's password signs in as the new account").toBe(after);
}

describe("piece 16 — the install step `ceo` by the real command: his one identity made with the admin key and bound to the CEO's row, its file, a second call, every refusal by its reason, and a dead run either way", () => {
  afterAll(async () => {
    // Whatever happened above, the module leaves no instance standing — proved gone.
    await removeTheInstanceAndProveItGone(DESTROY_MS);
  }, DESTROY_MS + PROVED_GONE_MS);

  step("no instance stands — whatever stood is removed and proved gone — and ceo → CEO_REFUSED no-instance, exit 6; the file at its place stands as it stood", DESTROY_MS + PROVED_GONE_MS + COMMAND_MS, async () => {
    await removeTheInstanceAndProveItGone(DESTROY_MS);
    const before = theFileNow();
    await theStepRefuses("no-instance");
    expect(theFileNow()).toEqual(before);
  });

  step("fresh makes an instance: INSTANCE_UP, listed", MAKE_MS + DESTROY_MS, async () => {
    const fresh = await command("fresh", MAKE_MS + DESTROY_MS - 5_000);
    expect(fresh.lastLine, tail(fresh.output)).toMatch(/^INSTANCE_UP sysid=\d+ /);
    expect(fresh.code).toBe(0);
    sysid = /sysid=(\d+)/.exec(fresh.lastLine)?.[1] ?? "";
    expect(readInstances().map((record) => record.sysid)).toEqual([sysid]);
  });

  step("ceo before the chain → CEO_REFUSED no-chain, exit 6: the sign-in service holds no account, and the file stands as it stood", COMMAND_MS + LOOK_MS, async () => {
    const before = theFileNow();
    await theStepRefuses("no-chain");
    expect(await howManyAccounts()).toBe(0);
    expect(theFileNow()).toEqual(before);
  });

  step("chain up (the real chain) → CHAIN_GREEN, everything it applied standing; logins → LOGINS_SET logins=4; the bench's stack says its API address and keys", 3 * COMMAND_MS, async () => {
    const chain = await chainCommand(["up"], COMMAND_MS);
    expect(chain.lines.at(-1), `${chain.lines.join("\n")}\n${chain.stderr.slice(-1_500)}`).toMatch(/^CHAIN_GREEN applied=(\d+) standing=\1 /);
    expect(chain.code).toBe(0);
    const said = await guarded(() => logins(COMMAND_MS));
    expect(said.lastLine, tailOf(said)).toMatch(/^LOGINS_SET logins=4 /);
    expect(said.code).toBe(0);
    await thePlatformIsRead();
    theSetUpStood = true;
  });

  aCase("T1.3 ceo → CEO_BOUND sign_in=<uuid> sysid=<the instance's>, exit 0: the one account under his address is that sign-in, and the CEO's row holds it — the other four rows as piece 15 seeded them", COMMAND_MS + LOOK_MS, async () => {
    const signIn = await theStepBinds(sysid);
    expect(await accountsUnderHisAddress()).toEqual([signIn]);
    expect(rowsAlone(await thePrincipals())).toEqual(theFiveWith(signIn));
  });

  aCase("T1.3 the file: ceo.json beside logins.json in the bench's state directory — the package's own path — outside the repository; a regular file, mode 600, this user's; exactly the keys email, password, sign_in, sysid: his address, a password of the minted form, the sign-in bound, this instance's cluster as text; the package's reader gives the same address and password; and that password signs in, as the account bound", COMMAND_MS + LOOK_MS, async () => {
    const signIn = await theStepBinds(sysid);
    expect(defaultCeoPath()).toBe(theFilesPlace());
    expect(outsideTheRepository(theFilesPlace())).toBe(true);
    expect(howTheFileStands()).toBe(AS_THE_STEP_WRITES_IT);
    const file = readTheFile();
    expect(Object.keys(file).sort()).toEqual(["email", "password", "sign_in", "sysid"]);
    expect({ sysid: file.sysid, address: file.email === HIS_ADDRESS, sign_in: file.sign_in, minted: MINTED_FORM.test(String(file.password)) }).toEqual({ sysid, address: true, sign_in: signIn, minted: true });
    expect(CEO_ADDRESS === HIS_ADDRESS, "the package's address is SPEC §4's").toBe(true);
    const read = await ceoSignIn();
    expect({ address: read.email === file.email, password: read.password === file.password }).toEqual({ address: true, password: true });
    expect(claimsOf(await signedIn(read)).sub, "the file's password signs in as the account bound").toBe(signIn);
  });

  aCase("T1.3 a second call on the same instance answers the same line, exit 0, and makes nothing: the one account under his address, the service's count of accounts, the file (not written, not replaced) and the five rows (none written again) all as they were", 2 * COMMAND_MS + LOOK_MS, async () => {
    const first = await theStepBinds(sysid);
    const [file, accounts, howMany, rows] = [theFileNow(), await accountsUnderHisAddress(), await howManyAccounts(), await thePrincipals()];
    expect(await theStepBinds(sysid)).toBe(first);
    expect(theFileNow()).toEqual(file);
    expect(await accountsUnderHisAddress()).toEqual(accounts);
    expect(await howManyAccounts()).toBe(howMany);
    expect(await thePrincipals()).toEqual(rows);
  });

  aCase("T1.3 (the code hand's reader) ceoSignIn refuses with reason no-secret when no file names the standing instance — a place where no file stands; the file at its place naming another cluster — and reads the address and the password once the file names this instance again", COMMAND_MS + LOOK_MS, async () => {
    await theStepBinds(sysid);
    const refusedFor = async (path?: string): Promise<string> => {
      try {
        await ceoSignIn(path);
        return "read";
      } catch (refusal) {
        return refusal instanceof CeoRefused ? `CeoRefused ${refusal.reason}` : `another failure: ${refusal instanceof Error ? refusal.name : typeof refusal}`;
      }
    };
    expect(await refusedFor(join(tmpdir(), `dxb-identity-no-file-${process.pid}`, "ceo.json"))).toBe("CeoRefused no-secret");
    const asItWas = readFileSync(theFilesPlace());
    try {
      rewriteTheFile((file) => ({ ...file, sysid: "1" }));
      expect(await refusedFor()).toBe("CeoRefused no-secret");
    } finally {
      writeFileSync(theFilesPlace(), asItWas);
    }
    expect(await refusedFor()).toBe("read");
  });

  aCase("T1.3 bound-to-another: the owner binds his row to a sign-in this step's file does not name; ceo → CEO_REFUSED bound-to-another, exit 6 — the row still holds that sign-in, the one account under his address and the file stand as they were; the owner puts the row back", 2 * COMMAND_MS + LOOK_MS, async () => {
    const ours = await theStepBinds(sysid);
    const [file, accounts] = [theFileNow(), await accountsUnderHisAddress()];
    try {
      await theOwnerBinds(A_SIGN_IN_OF_NOBODY);
      await theStepRefuses("bound-to-another");
      expect((await theCeosRow())?.sign_in).toBe(A_SIGN_IN_OF_NOBODY);
      expect(await accountsUnderHisAddress()).toEqual(accounts);
      expect(theFileNow()).toEqual(file);
    } finally {
      await theOwnerBinds(ours);
    }
    expect(rowsAlone(await thePrincipals())).toEqual(theFiveWith(ours));
  });

  aCase("T1.3 no-ceo-row: the owner removes the CEO's row — ceo → CEO_REFUSED no-ceo-row, exit 6; put back; the owner takes the CEO's flag off his row, so no row is flagged — the same refusal; put back. Each time the one account under his address and the file stand as they were", 3 * COMMAND_MS + LOOK_MS, async () => {
    const ours = await theStepBinds(sysid);
    const [file, accounts] = [theFileNow(), await accountsUnderHisAddress()];
    const kept = await thePrincipalKept(THE_CEOS);
    try {
      await theOwnerSays("delete from os.principals where id = $1::pg_catalog.uuid", [THE_CEOS]);
      await theStepRefuses("no-ceo-row");
      expect(await accountsUnderHisAddress()).toEqual(accounts);
      expect(theFileNow()).toEqual(file);
    } finally {
      await putThePrincipalBack(kept);
    }
    try {
      await theOwnerSays("update os.principals set is_ceo = false where id = $1::pg_catalog.uuid", [THE_CEOS]);
      await theStepRefuses("no-ceo-row");
      expect(await accountsUnderHisAddress()).toEqual(accounts);
      expect(theFileNow()).toEqual(file);
    } finally {
      await putThePrincipalBack(kept);
    }
    expect(rowsAlone(await thePrincipals())).toEqual(theFiveWith(ours));
  });

  aCase("T1.3 a dead run taken up: the account stands under his address, his row is empty, and the file names the account and its password signs in — ceo → CEO_BOUND with that same sign-in, exit 0; it is still the one account under his address, his row holds it, and the file's password is the one it held", 2 * COMMAND_MS + LOOK_MS, async () => {
    const ours = await theStepBinds(sysid);
    const passwordBefore = thePasswordsDigest();
    await theOwnerBinds(null);
    expect(claimsOf(await signedIn({ email: HIS_ADDRESS, password: String(readTheFile().password) })).sub, "before: the file's password signs in").toBe(ours);
    expect(await theStepBinds(sysid)).toBe(ours);
    expect(await accountsUnderHisAddress()).toEqual([ours]);
    expect(rowsAlone(await thePrincipals())).toEqual(theFiveWith(ours));
    expect(thePasswordsDigest() === passwordBefore, "the file's password is the one it held").toBe(true);
  });

  aCase("T1.3 a dead run removed and made again: the account stands under his address and his row is empty, but the file does not name it — the file names another cluster", 2 * COMMAND_MS + LOOK_MS, () =>
    madeAgainWhenTheFile((file) => ({ ...file, sysid: "1" })),
  );

  aCase("T1.3 a dead run removed and made again: the account stands under his address and his row is empty, but the file names another sign-in", 2 * COMMAND_MS + LOOK_MS, () =>
    madeAgainWhenTheFile((file) => ({ ...file, sign_in: A_SIGN_IN_OF_NOBODY })),
  );

  aCase("T1.3 a dead run removed and made again: the account stands under his address, his row is empty and the file names it — but the file's password does not sign in", 2 * COMMAND_MS + LOOK_MS, () =>
    madeAgainWhenTheFile((file) => ({ ...file, password: aPasswordOfTheMintedForm() })),
  );

  aCase("T1.3 (the code hand's) platform-refused when two accounts stand under his address and his row is empty — a second planted beside his, an SSO copy of it: ceo → CEO_REFUSED platform-refused, exit 6; his row still empty, both accounts still standing, the file as it was; the planted one is removed and the row bound again", 2 * COMMAND_MS + LOOK_MS, async () => {
    const ours = await theStepBinds(sysid);
    const file = theFileNow();
    try {
      await theOwnerBinds(null);
      await aSecondAccountUnderHisAddress(ours, A_SECOND_ACCOUNTS_ID);
      expect(await accountsUnderHisAddress()).toEqual([ours, A_SECOND_ACCOUNTS_ID].sort());
      await theStepRefuses("platform-refused");
      expect((await theCeosRow())?.sign_in).toBeNull();
      expect(await accountsUnderHisAddress()).toEqual([ours, A_SECOND_ACCOUNTS_ID].sort());
      expect(theFileNow()).toEqual(file);
    } finally {
      await thePlantedAccountRemoved(A_SECOND_ACCOUNTS_ID);
      await theOwnerBinds(ours);
    }
    expect(await accountsUnderHisAddress()).toEqual([ours]);
    expect(rowsAlone(await thePrincipals())).toEqual(theFiveWith(ours));
  });

  aCase("T1.3 (the code hand's) platform-refused when the account his row is bound to no longer stands — removed by the admin key: ceo → CEO_REFUSED platform-refused, exit 6; the row still holds the sign-in, no account is made, the file as it was. Then the owner empties the row, and ceo makes the account again: CEO_BOUND with a new sign-in, the one account under his address", 3 * COMMAND_MS + LOOK_MS, async () => {
    const gone = await theStepBinds(sysid);
    const file = theFileNow();
    expect(await theAccountRemoved(gone)).toMatch(/^200 /);
    await theStepRefuses("platform-refused");
    expect((await theCeosRow())?.sign_in).toBe(gone);
    expect(await accountsUnderHisAddress()).toEqual([]);
    expect(theFileNow()).toEqual(file);
    await theOwnerBinds(null);
    const made = await theStepBinds(sysid);
    expect(made).not.toBe(gone);
    expect(await accountsUnderHisAddress()).toEqual([made]);
    expect(rowsAlone(await thePrincipals())).toEqual(theFiveWith(made));
  });

  aCase("T1.3 no run of the step in this module said his password or his address — each was looked at before its answer was; the passwords looked for were many, not none", LOOK_MS, async () => {
    expect(passwordsLookedFor()).toBeGreaterThan(3);
  });

  step("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
});
