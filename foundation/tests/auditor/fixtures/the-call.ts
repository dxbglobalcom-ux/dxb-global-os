// The bench's call the standing fixtures do not know: `auditor` (SPEC §7.1). Started as the bench's other calls are —
// `node foundation/bench/src/cli.ts auditor` from the repository root, an argument array and no shell, an environment
// that holds PATH and nothing else of the caller's but the lock wait when one is asked for and what a case plants
// beside them (bench/fixtures/real-bench.ts) — within a time bound, and said in a fixed text when it does not end: Node's
// message for a killed child embeds what the child wrote, which no one checked for secrets. Every run is guarded: what
// it wrote is seen to hold no password and no part of a verifier before any of it is looked at.
import { execFile } from "node:child_process";
import { expect } from "vitest";
import { repositoryRoot } from "../../bench/fixtures/real-bench.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { saysNothingSecret, tailOf, type Said } from "../../roles/fixtures/bench-command.ts";
import { THE_FOUR, storedPasswords } from "../../roles/fixtures/catalogue.ts";
import { passwordsIfReadable } from "../../roles/fixtures/the-logins-file.ts";
import { passwordIfReadable, theStoredVerifier } from "./the-auditor.ts";

export type { Said };
export { tailOf };

const CLI = "foundation/bench/src/cli.ts";

export type HowStarted = { lockWaitSeconds?: number; alsoSet?: Readonly<Record<string, string>> };

/** `node foundation/bench/src/cli.ts auditor`. A command that does not end by itself within `timeoutMs` is an error, said in a fixed text. */
export function auditorCall(timeoutMs: number, { lockWaitSeconds, alsoSet = {} }: HowStarted = {}): Promise<Said> {
  const env: NodeJS.ProcessEnv = { PATH: process.env.PATH, ...(lockWaitSeconds === undefined ? {} : { DXB_FOUNDATION_LOCK_WAIT: String(lockWaitSeconds) }), ...alsoSet };
  return new Promise((resolve, reject) => {
    const options = { cwd: repositoryRoot, timeout: timeoutMs, env, maxBuffer: 16 * 1024 * 1024 };
    execFile(process.execPath, [CLI, "auditor"], options, (error, stdout, stderr) => {
      const lastLine = stdout.split("\n").filter((line) => line.trim() !== "").at(-1)?.trimEnd() ?? "";
      if (error === null) resolve({ code: 0, lastLine, stdout, stderr });
      else if (typeof error.code === "number") resolve({ code: error.code, lastLine, stdout, stderr });
      else reject(new Error(`the bench command "auditor" did not end by itself within ${timeoutMs} ms, or could not be started`));
    });
  });
}

/** The four logins' stored verifiers — none when no instance stands. */
async function theFoursVerifiers(): Promise<string[]> {
  try {
    const stored = await onTheInstance(storedPasswords);
    return THE_FOUR.map((role) => stored.get(role) ?? "");
  } catch (error) {
    if ((error as { code?: unknown }).code === "ECONNREFUSED") return [];
    throw error;
  }
}

export type Secrets = { passwords: string[]; verifiers: string[] };

/** Every secret a run must not say, as it stands now: the auditor's password and stored verifier, and the four logins'. */
export async function secretsNow(): Promise<Secrets> {
  return { passwords: [...passwordIfReadable(), ...passwordsIfReadable(THE_FOUR)], verifiers: [...(await theStoredVerifier()), ...(await theFoursVerifiers())] };
}

/** What a run said is seen to hold none of these secrets, no verifier's prefix and no verifier's shape — a boolean, so a failure prints none of them. */
export function expectNothingSecretIn(said: Said, ...secrets: readonly Secrets[]): void {
  const passwords = secrets.flatMap((some) => some.passwords);
  const verifiers = secrets.flatMap((some) => some.verifiers);
  expect(saysNothingSecret(said, passwords, verifiers), "what the call wrote holds no password and no part of a verifier").toBe(true);
}

/**
 * A run of `auditor` (SPEC §7.3: no command prints the password or an address that holds it, in a line, an error or a
 * log): what it said is seen to hold none of the file's password, the four logins' passwords, any part of a stored
 * verifier — each as it stood before the run and as it stands after — and no verifier's prefix or shape.
 */
export async function guardedCall(timeoutMs: number, how: HowStarted = {}): Promise<Said> {
  const before = await secretsNow();
  const said = await auditorCall(timeoutMs, how);
  expectNothingSecretIn(said, before, await secretsNow());
  return said;
}

/** `auditor` run and guarded; only then is its answer looked at, with its output beside a failing expectation. */
export async function callSaying(expected: string, code: number, timeoutMs: number, how: HowStarted = {}): Promise<Said> {
  const said = await guardedCall(timeoutMs, how);
  expect(said.lastLine, tailOf(said)).toBe(expected);
  expect(said.code, tailOf(said)).toBe(code);
  return said;
}

/** The answer of a call that made or brought up the auditor (SPEC §7.1). */
export const auditorSet = (sysid: string): string => `AUDITOR_SET role=dxb_bench_auditor sysid=${sysid}`;
