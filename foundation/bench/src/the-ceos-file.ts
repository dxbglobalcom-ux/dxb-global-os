// The CEO's file (piece 16's SPEC §4): where it lies, what it holds, and its one reading — the step's and the tests'
// reader's alike. It is read and written by the logins' file's rules (`the-logins-file.ts`): read whole, from a regular
// file of this user's of mode 600 exactly, never through a link; written whole beside its place and renamed over it.
// A file that is not exactly what the step writes does not stand. What it holds is never printed.
import { join } from "node:path";
import { stateDirectory } from "./bench.ts";
import { OF_THE_MINTED_FORM, isAClusterIdentifier, readAFileOfPasswords, writeAFileOfPasswords } from "./the-logins-file.ts";

/** His address on the bench (SPEC §4): of the reserved `.test` domain — no mail ever reaches it. */
export const CEO_ADDRESS = "ceo@example.test";

/** `ceo.json` beside the logins' file, in the bench's state directory (mode 700). */
export function defaultCeoPath(): string {
  return join(stateDirectory, "ceo.json");
}

/** What the file holds (SPEC §4): the instance it was written for, his address, his password, and the account's id. */
export type TheCeosFile = { sysid: string; email: string; password: string; sign_in: string };

/** An account's id as the sign-in service gives it: a UUID in its canonical lower-case text. */
export const isAnAccountsId = (value: unknown): value is string =>
  typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(value);

/**
 * The file's content when it is exactly what the step writes — `sysid`, a cluster identifier; `email`, his address;
 * `password`, one of the minted form; `sign_in`, an account's id — or nothing. The file is judged whole.
 */
function asTheStepWritesIt(content: Record<string, unknown>): TheCeosFile | undefined {
  if (Object.keys(content).sort().join(",") !== "email,password,sign_in,sysid") return undefined;
  const { sysid, email, password, sign_in } = content;
  if (!isAClusterIdentifier(sysid) || email !== CEO_ADDRESS) return undefined;
  if (typeof password !== "string" || !OF_THE_MINTED_FORM.test(password) || !isAnAccountsId(sign_in)) return undefined;
  return { sysid, email, password, sign_in };
}

/** The file, read by the logins' file's rules and judged by its own shape — or nothing when it does not stand. */
export function readTheCeosFile(path: string = defaultCeoPath()): TheCeosFile | undefined {
  const content = readAFileOfPasswords(path);
  return content === undefined ? undefined : asTheStepWritesIt(content);
}

/** The file replaced whole at its place, its keys in the contract's order, mode 600 before a byte is written. */
export function writeTheCeosFile({ sysid, email, password, sign_in }: TheCeosFile): void {
  writeAFileOfPasswords(defaultCeoPath(), { sysid, email, password, sign_in });
}
