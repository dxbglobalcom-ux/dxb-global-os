// The platform's sign-in service and its data API's door as the install step reaches them (piece 16's SPEC §4). Every
// exchange with them carries a credential over HTTP — the stack's two keys, his password, a session's token — and is
// made by `the-sign-in-exchange.ts`, a program of its own that this module runs through `run()`: PATH and HOME are its
// whole environment and none of this process's flags are its, so no variable of the caller's shell steers or shows
// what it sends (that file says what was measured). This process never holds a key or a token: it hands the child one
// ask on its standard input — an address and a password at most, never in an argument — and reads one line back: a
// boolean, an id, or a refusal in words that hold a request's method and path, a status and a known code at most.
// What the child printed besides is never passed on, also when it failed. A child that makes or removes an account
// holds the host lock's open file, as a child that makes the stack does: killed, this process leaves the lock with it.
import { fileURLToPath } from "node:url";
import { theHostLockDescriptor } from "./lock.ts";
import type { HostLock } from "./lock.ts";
import { run } from "./run.ts";
import { isAnAccountsId } from "./the-ceos-file.ts";

/** The service, the door or the platform's tool did not answer as it must: the message says how, and holds nothing secret. */
export class TheServiceRefused extends Error {
  name = "TheServiceRefused";
}

/** An address and its password: what a password sign-in is asked with. */
export type Credentials = { readonly email: string; readonly password: string };

/** The program of the exchanges, beside this file. */
const THE_EXCHANGE = fileURLToPath(new URL("./the-sign-in-exchange.ts", import.meta.url));
/** Room for the child's own bounds — the tool's status 30 s, each request 10 s, the door's wait 30 s — on a busy machine. */
const EXCHANGE_MS = 120_000;
/** A refusal's words as the child may say them: one line of visible text. */
const WORDS = /^[\x20-\x7e]{1,400}$/;

type Ask =
  | { ask: "settings" }
  | { ask: "make"; email: string; password: string }
  | { ask: "remove"; id: string }
  | { ask: "signs-in"; email: string; password: string; id: string; door: boolean };

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/** The last line the child printed, as a JSON object — or nothing when it is none. */
function theLineOf(printed: string): Record<string, unknown> | undefined {
  try {
    const said: unknown = JSON.parse(printed.trim().split("\n").at(-1) ?? "");
    return isObject(said) ? said : undefined;
  } catch {
    return undefined;
  }
}

/**
 * One ask of the child — under the held host lock, handed to it, when `lock` is given — and what it answered. Its
 * refusal is thrown as TheServiceRefused in its own words; a child that did not end well, or answered no line of its
 * form, is a refusal said without anything it printed.
 */
async function exchange(asked: Ask, lock?: HostLock): Promise<Record<string, unknown>> {
  const holding = lock === undefined ? {} : { holdingTheLock: theHostLockDescriptor(lock) };
  let printed: string;
  try {
    printed = await run(process.execPath, [THE_EXCHANGE], { timeoutMs: EXCHANGE_MS, input: JSON.stringify(asked), ...holding });
  } catch {
    throw new TheServiceRefused(`the sign-in exchange (${asked.ask}) did not end well`);
  }
  const said = theLineOf(printed);
  if (isObject(said?.answered)) return said.answered;
  if (typeof said?.refused === "string" && WORDS.test(said.refused)) throw new TheServiceRefused(said.refused);
  throw new TheServiceRefused(`the sign-in exchange (${asked.ask}) answered no line of its form`);
}

/** Whether the service's own settings say sign-up is disabled: `GET /auth/v1/settings` → `disable_signup` (MEASURED §A). */
export async function signUpIsDisabled(): Promise<boolean> {
  const { disable_signup: disabled } = await exchange({ ask: "settings" });
  if (typeof disabled !== "boolean") throw new TheServiceRefused("GET /auth/v1/settings said no disable_signup");
  return disabled;
}

/**
 * One account made with the admin key — the address, the password, the address confirmed at once — and its id, under
 * the held host lock. The service must answer the account asked for: an id, the same address, a time it was confirmed.
 */
export async function makeAnAccount(lock: HostLock, email: string, password: string): Promise<string> {
  const { id } = await exchange({ ask: "make", email, password }, lock);
  if (!isAnAccountsId(id)) throw new TheServiceRefused("POST /auth/v1/admin/users answered an account that is not the one asked for");
  return id;
}

/** The account of `id` removed with the admin key, under the held host lock. */
export async function removeAnAccount(lock: HostLock, id: string): Promise<void> {
  if (!isAnAccountsId(id)) throw new TheServiceRefused("an account is removed by an account's id, and this is none");
  await exchange({ ask: "remove", id }, lock);
}

/**
 * Whether the credentials sign in as he signs in — the password grant, with the public key: true when they do, as the
 * account of `id`; false when the service answers them invalid. The session it gave is signed out at once (scope
 * local), so that a proof leaves no session and no refresh token behind.
 */
export async function signsIn({ email, password }: Credentials, id: string): Promise<boolean> {
  const { signsIn: they } = await exchange({ ask: "signs-in", email, password, id, door: false });
  if (typeof they !== "boolean") throw new TheServiceRefused("the sign-in exchange said no answer of a sign-in");
  return they;
}

/**
 * The way, end to end (the third auditor's item 7): the credentials sign in as the account of `id`, and the door
 * `os.fn_is_ceo()` answers that fresh session over the bench's data API — waited for, at most 30 s, while the API says
 * it does not serve the door yet. `does-not-sign-in` when the service answers the credentials invalid; else the
 * door's true or false. Signed out at once, whatever came of it.
 */
export async function whatTheDoorAnswersHim({ email, password }: Credentials, id: string): Promise<"does-not-sign-in" | boolean> {
  const { signsIn: they, door } = await exchange({ ask: "signs-in", email, password, id, door: true });
  if (they === false) return "does-not-sign-in";
  if (they !== true || typeof door !== "boolean") throw new TheServiceRefused("the sign-in exchange said no answer of the door");
  return door;
}
