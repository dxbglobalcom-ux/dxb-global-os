// The install step `ceo` (piece 16's SPEC §4) as a case meets it from outside: the command as it is run —
// `node foundation/bench/src/cli.ts ceo` from the repository root, PATH alone in its environment — what it must never
// say, the file it keeps, and the CEO's row it binds. Its file is read here as JSON and is never printed: what a case
// says of it is a shape, a digest, a length or a boolean. Every run of the step goes through `ceo` below, which looks
// at what it said — for every password the file has held while this process ran, and for his address — before any of
// it is looked at by a case (SPEC §5 T1.3, with the lead's correction: the answer line itself carries `sign_in` and
// `sysid` by contract; his password and his address are what no output may carry).
import { createHash, randomBytes } from "node:crypto";
import { lstatSync, readFileSync, writeFileSync } from "node:fs";
import { userInfo } from "node:os";
import { dirname, isAbsolute, join, relative } from "node:path";
import { expect } from "vitest";
import { defaultLoginsPath } from "@dxb-foundation/bench";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { benchCommand, tailOf, type Said } from "../../roles/fixtures/bench-command.ts";
import { COMMAND_MS } from "../../roles/fixtures/the-run.ts";
import { repositoryRoot } from "./real-bench.ts";

/** His address, spelled by hand from SPEC §4. */
export const HIS_ADDRESS = "ceo@example.test";

/** The step's exit for every refusal (SPEC §4). */
export const REFUSED = 6;

const A_UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
export const UUID = new RegExp(`^${A_UUID}$`);

/** SPEC §4's answer, for the instance whose cluster is `sysid`; its group is the sign-in bound. */
export const boundOn = (sysid: string): RegExp => new RegExp(`^CEO_BOUND sign_in=(${A_UUID}) sysid=${sysid}$`);

/** `ceo.json` beside `logins.json` in the bench's state directory (SPEC §4) — spelled from the logins file's own place. */
export const theFilesPlace = (): string => join(dirname(defaultLoginsPath()), "ceo.json");

/** True when the path does not lie inside the repository. */
export const outsideTheRepository = (path: string): boolean => {
  const fromTheRepository = relative(repositoryRoot, path);
  return fromTheRepository.startsWith("..") || isAbsolute(fromTheRepository);
};

/** How the file stands, said without its content: `a regular file, mode 600, this user's` is what SPEC §4 asks. */
export function howTheFileStands(): string {
  const stat = lstatSync(theFilesPlace());
  const kind = stat.isFile() ? "a regular file" : stat.isSymbolicLink() ? "a symbolic link" : "not a regular file";
  return `${kind}, mode ${(stat.mode & 0o777).toString(8)}, ${stat.uid === userInfo().uid ? "this user's" : `uid ${stat.uid}`}`;
}
export const AS_THE_STEP_WRITES_IT = "a regular file, mode 600, this user's";

const digestOf = (bytes: Buffer | string): string => createHash("sha256").update(bytes).digest("hex");

/** What stands at the file's place, without its content: equal before and after means not written, not replaced, not moved. */
export type AsItStands = "absent" | { digest: string; inode: number; modifiedMs: number; mode: number };
export function theFileNow(): AsItStands {
  const stat = lstatSync(theFilesPlace(), { throwIfNoEntry: false });
  if (stat === undefined) return "absent";
  return { digest: digestOf(readFileSync(theFilesPlace())), inode: stat.ino, modifiedMs: stat.mtimeMs, mode: stat.mode };
}

/** The file parsed. Never printed: a file that is no JSON object fails here with nothing of its text said. */
export function readTheFile(): Record<string, unknown> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(theFilesPlace(), "utf8"));
  } catch {
    throw new Error(`${theFilesPlace()} is not a JSON text`);
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) throw new Error(`${theFilesPlace()} holds no JSON object`);
  return parsed as Record<string, unknown>;
}

/** The file rewritten in place as `change` makes it — its inode and its mode stay the file's. What it held is never said. */
export function rewriteTheFile(change: (file: Record<string, unknown>) => Record<string, unknown>): void {
  const changed = change(readTheFile());
  if (typeof changed.password === "string") seen.add(changed.password);
  writeFileSync(theFilesPlace(), `${JSON.stringify(changed)}\n`);
}

/** A password of the form the step mints (as the logins' are: 32 random bytes, base64url without padding). */
export const MINTED_FORM = /^[A-Za-z0-9_-]{43}$/;
export const aPasswordOfTheMintedForm = (): string => randomBytes(32).toString("base64url");

/** The digest of the password the file holds now: how two of them are compared without either being said. */
export const thePasswordsDigest = (): string => digestOf(String(readTheFile().password));

// Every password the file has held while this process ran, and every one a case planted in it.
const seen = new Set<string>();
function seeTheFilesPassword(): void {
  try {
    const { password } = readTheFile();
    if (typeof password === "string" && password !== "") seen.add(password);
  } catch {
    // No file, or none that parses: nothing to look for.
  }
}

/**
 * True when no stream of the run holds his address, the password the file holds now, or any it has held while this
 * process ran. A boolean: an assertion on it prints neither.
 */
export function saysNothingOfTheFile(said: Said): boolean {
  seeTheFilesPassword();
  return [HIS_ADDRESS, ...seen].every((text) => !said.stdout.includes(text) && !said.stderr.includes(text));
}

/** One run of the step; what it said is seen to hold nothing of his password or his address before a case looks at it. */
export async function ceo(timeoutMs: number = COMMAND_MS): Promise<Said> {
  seeTheFilesPassword();
  const said = await benchCommand("ceo", timeoutMs);
  seeTheFilesPassword();
  expect(saysNothingOfTheFile(said), "the step's output holds nothing of his password or his address").toBe(true);
  return said;
}

/** How many runs of the step this process saw: a count of none would say nothing was looked at. */
export const passwordsLookedFor = (): number => seen.size;

/** The step run on the instance of `sysid` and answered bound, exit 0: the sign-in it bound. */
export async function theStepBinds(sysid: string): Promise<string> {
  const said = await ceo();
  expect(said.lastLine, tailOf(said)).toMatch(boundOn(sysid));
  expect(said.code).toBe(0);
  return boundOn(sysid).exec(said.lastLine)?.[1] ?? "";
}

/** The step run and refused for `reason`, exit 6. */
export async function theStepRefuses(reason: string, timeoutMs?: number): Promise<void> {
  const said = await ceo(timeoutMs);
  expect(said.lastLine, tailOf(said)).toBe(`CEO_REFUSED ${reason}`);
  expect(said.code).toBe(REFUSED);
}

/** Every account under his address, by id, read by the installer from the sign-in service's table. */
export const accountsUnderHisAddress = (): Promise<string[]> =>
  onTheInstance(async (installer) => (await installer.query<{ id: string }>("select id::text as id from auth.users where lower(email) = $1 order by id::text collate \"C\"", [HIS_ADDRESS])).rows.map(({ id }) => id));

/** How many accounts the sign-in service holds. */
export const howManyAccounts = (): Promise<number> =>
  onTheInstance(async (installer) => Number((await installer.query<{ n: number }>("select count(*)::int as n from auth.users")).rows[0]?.n));

/**
 * A second account under his address, beside the one that stands: a copy of that account's row under a new id, marked
 * an SSO account — the only kind the service's unique key on an address lets stand twice. Planted by the installer,
 * which may write the service's table (MEASURED.md §A row A12); taken back by `thePlantedAccountRemoved`.
 */
export async function aSecondAccountUnderHisAddress(copied: string, id: string): Promise<void> {
  if (!UUID.test(copied) || !UUID.test(id)) throw new Error("an account is planted by two uuids");
  await onTheInstance((installer) =>
    installer.query(`do $plant$
declare columns text;
begin
  select pg_catalog.string_agg(pg_catalog.quote_ident(a.attname), ', ' order by a.attnum) into columns
    from pg_catalog.pg_attribute a
   where a.attrelid = 'auth.users'::pg_catalog.regclass and a.attnum > 0 and not a.attisdropped and a.attgenerated = ''
     and a.attname not in ('id', 'is_sso_user');
  execute pg_catalog.format('insert into auth.users (id, is_sso_user, %1$s) select %2$L::uuid, true, %1$s from auth.users where id = %3$L::uuid', columns, '${id}', '${copied}');
end
$plant$`),
  );
}

export const thePlantedAccountRemoved = (id: string): Promise<unknown> =>
  onTheInstance((installer) => installer.query("delete from auth.users where id = $1::uuid and is_sso_user", [id]));
