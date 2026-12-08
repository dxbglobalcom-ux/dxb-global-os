// The auditor as a case meets it (SPEC §7.1, §7.3): the package's one function that answers its address — read by its
// name, so that this file and the cases that use it typecheck before the export stands, and a case that calls it is
// red, saying the export is missing, until it does (as bench/fixtures/the-callers-shell.ts reads 13b's) — a session
// of its own over TCP made through the one rule, and its file. Nothing here prints a password, an address that holds
// one, or what the file holds: a comparison is a boolean or a digest.
import { lstatSync, readFileSync, writeFileSync } from "node:fs";
import { userInfo } from "node:os";
import { dirname, join } from "node:path";
import { Client } from "pg";
import { expect } from "vitest";
import * as bench from "@dxb-foundation/bench";
import { closedToTheEnvironment, defaultStatePath } from "@dxb-foundation/bench";
import { connectSayingWhereItStopped } from "../../bench/fixtures/where-a-connect-stopped.ts";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { standingAt } from "../../roles/fixtures/the-logins-file.ts";
import { whoIs } from "../../separation/fixtures/attempts-forms.ts";
import { AUDITOR } from "./the-lists.ts";

/** `auditor.json` beside `instances.json` and `logins.json`, in the bench's state directory — spelled from the list file's own place. */
export const auditorFilePath = (): string => join(dirname(defaultStatePath()), "auditor.json");

/** The export, as this test hand fixed its shape: the auditor's address, read from the file at `auditorPath` — the state directory's when none is given. */
export type AuditorConnectionString = (auditorPath?: string) => string;

// Once the export stands, its type must be this one: the typecheck fails on the next line when it is not. Until then
// `Exported` is the contract itself, and the typecheck passes.
type Exported = typeof bench extends { auditorConnectionString: infer Made } ? Made : AuditorConnectionString;
type AsTheContractSaysIt<Made extends AuditorConnectionString> = Made;
export type TheExport = AsTheContractSaysIt<Exported>;

/** `auditorConnectionString` as @dxb-foundation/bench exports it — a failed expectation, naming it, while the package exports no such function. */
export function theExport(): TheExport {
  const exported: unknown = Reflect.get(bench, "auditorConnectionString");
  expect(typeof exported, "@dxb-foundation/bench exports auditorConnectionString (SPEC §7.3)").toBe("function");
  return exported as TheExport;
}

/** The auditor's address, as the export answers it from the state directory's file. Never printed. */
export const theAuditorsAddress = (): string => theExport()();

/** What every session of the test's own tells the server it is. */
export const THE_TESTS_NAME = "dxb-foundation-auditor-test";
const CONNECT_MS = 10_000;

/**
 * `work` on a session of the auditor's own over TCP, made through the one rule (`closedToTheEnvironment`, SPEC §7.4),
 * seen to be the auditor before anything is asked of it; closed however the work ends.
 */
export async function asTheAuditor<T>(work: (client: Client) => Promise<T>): Promise<T> {
  const client = new Client(closedToTheEnvironment({ connectionString: theAuditorsAddress(), connectionTimeoutMillis: CONNECT_MS, applicationName: THE_TESTS_NAME }));
  client.on("error", () => undefined);
  try {
    await connectSayingWhereItStopped(client);
    expect(await whoIs(client)).toBe(`${AUDITOR} ${AUDITOR}`);
    return await work(client);
  } finally {
    await client.end().catch(() => undefined);
  }
}

/** The auditor comes in with its address and is itself. */
export const expectTheAuditorComesIn = (): Promise<void> => asTheAuditor(async () => undefined);

// ——— The file ———

/** What stands at the file's path, said without its content: equal before and after means not written, not replaced, not moved. */
export const auditorFileNow = (): ReturnType<typeof standingAt> => standingAt(auditorFilePath());

/** How the file stands — `a regular file, mode 600, this user's` — the path itself, a link not followed. */
export function howTheAuditorFileStands(): string {
  const stat = lstatSync(auditorFilePath());
  const kind = stat.isFile() ? "a regular file" : stat.isSymbolicLink() ? "a symbolic link" : "not a regular file";
  return `${kind}, mode ${(stat.mode & 0o777).toString(8)}, ${stat.uid === userInfo().uid ? "this user's" : `uid ${stat.uid}`}`;
}
export const AS_THE_CALL_WRITES_IT = "a regular file, mode 600, this user's";

/** The file parsed — never printed. A file that is no JSON object fails here with no part of its text said. */
export function readTheAuditorFile(): Record<string, unknown> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(auditorFilePath(), "utf8"));
  } catch {
    throw new Error(`${auditorFilePath()} is not a JSON text`);
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) throw new Error(`${auditorFilePath()} holds no JSON object`);
  return parsed as Record<string, unknown>;
}

/** The file's password — one that is not a text fails here, saying no part of the file. */
export function theFilesPassword(): string {
  const { password } = readTheAuditorFile();
  if (typeof password !== "string") throw new Error(`${auditorFilePath()} holds no password text`);
  return password;
}

/** The file's password, or none when the file is absent or cannot be read: what a command's output is searched for. */
export function passwordIfReadable(): string[] {
  try {
    return [theFilesPassword()];
  } catch {
    return [];
  }
}

/** The file rewritten in place as `change` makes it — its inode and its mode stay the file's. */
export function rewriteTheAuditorFile(change: (file: Record<string, unknown>) => Record<string, unknown>): void {
  writeFileSync(auditorFilePath(), `${JSON.stringify(change(readTheAuditorFile()))}\n`);
}

/** A password as the call mints one (SPEC §7.3: 43 characters): 32 random bytes, base64url without padding. */
export const MINTED_FORM = /^[A-Za-z0-9_-]{43}$/;

/** The auditor's stored verifier, read as the installer — none when no instance stands, or the role does not. */
export async function theStoredVerifier(): Promise<string[]> {
  try {
    const stored = await onTheInstance((installer) => valueOf(installer, "select rolpassword from pg_catalog.pg_authid where rolname = $1", [AUDITOR]));
    return typeof stored === "string" ? [stored] : [];
  } catch (error) {
    if ((error as { code?: unknown }).code === "ECONNREFUSED") return [];
    throw error;
  }
}
