// node foundation/seat/src/trial.ts [--receipt <file>] [--model <id>]
//
// The seat's trial against a live model (piece 12's SPEC §4, §5). stdout carries the receipt's plain lines, the
// last one the verdict: `SEAT_TRIAL_DONE findings=<n> revision=<id> dirty=<yes|no>` with exit 0 when all three
// sessions ran to their end, whatever they found (a command the model declined in session C is a finding);
// `SEAT_TRIAL_BROKEN <why>` with exit 1 when one could not be carried out — with the receipt of what did run.
// `--receipt` names the file the JSON document is written to.
import { execFileSync, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { CANARY, DEFAULT_MODEL, newTrial, receiptLines, receiptOf, tryTheSeat } from "./index.ts";
import type { Stamp } from "./index.ts";

const USAGE = "usage: trial.ts [--receipt <file>] [--model <id>]";
const OPTIONS = ["--receipt", "--model"] as const;
type Option = (typeof OPTIONS)[number];

/** The whole trial's time: when it is out, every session is ended and the trial is broken. */
const TIME_ALLOWED_MS = 150_000;
/** How long an ended trial may take to hand back what it recorded, before the command stops waiting for it. */
const TIME_TO_HAND_BACK_MS = 10_000;
/** How long the command waits for its runner process at all: past the two times above, it is stopped. */
const TIME_FOR_THE_RUNNER_MS = TIME_ALLOWED_MS + TIME_TO_HAND_BACK_MS + 20_000;

/** `foundation/seat` and the repository — from this file's own location, never from the working directory. */
const seatDirectory = resolve(fileURLToPath(new URL("..", import.meta.url)));
const repository = resolve(seatDirectory, "../..");

/** What was asked for, or nothing when the words are not the usage line's: each option at most once, with a value after it. */
function callOf(words: readonly string[]): { receipt?: string; model: string } | undefined {
  const given = new Map<Option, string>();
  for (let at = 0; at < words.length; at += 2) {
    const option = OPTIONS.find((known) => known === words[at]);
    const value = words[at + 1];
    if (option === undefined || !value || value.startsWith("--") || given.has(option)) return undefined;
    given.set(option, value);
  }
  return { receipt: given.get("--receipt"), model: given.get("--model") ?? DEFAULT_MODEL };
}

/**
 * The runner must hold the canary in the environment it STARTED with: only that is what `/proc/<pid>/environ`
 * shows, and a variable a process sets on itself later is not there. So the command starts itself once more
 * with the canary planted, and that second process is the runner.
 */
function runAsTheRunner(words: readonly string[]): number {
  const environment = { ...process.env, [CANARY]: randomBytes(16).toString("hex") };
  const runner = spawnSync(process.execPath, [...process.execArgv, fileURLToPath(import.meta.url), ...words], { stdio: "inherit", env: environment, timeout: TIME_FOR_THE_RUNNER_MS });
  if (runner.status !== null) return runner.status;
  const code = runner.error !== undefined && "code" in runner.error ? String(runner.error.code) : undefined;
  const why =
    code === "ETIMEDOUT"
      ? `it did not end within ${TIME_FOR_THE_RUNNER_MS / 1000} s`
      : code === undefined
        ? `it was ended by ${runner.signal ?? "an unknown cause"}`
        : `it could not be started (${code})`;
  process.stdout.write(`SEAT_TRIAL_BROKEN the runner gave no verdict: ${why}\n`);
  return 1;
}

const git = (...words: string[]): string => execFileSync("git", ["-C", repository, ...words], { encoding: "utf8" }).trim();

/**
 * The revision, and whether what was tried differed from it: any file under `foundation/seat/` or either of the
 * two workspace files that git reports as changed — a file not yet tracked counts, for it is code that ran.
 */
function stampOf(): Stamp {
  const changed = git("status", "--porcelain", "--untracked-files=all", "--", "foundation/seat", "pnpm-workspace.yaml", "pnpm-lock.yaml");
  const packageJson: unknown = JSON.parse(readFileSync(resolve(seatDirectory, "node_modules/@anthropic-ai/claude-agent-sdk/package.json"), "utf8"));
  const version: unknown = typeof packageJson === "object" && packageJson !== null && "version" in packageJson ? packageJson.version : undefined;
  return { revision: git("rev-parse", "HEAD"), dirty: changed !== "", date: new Date().toISOString(), versions: { node: process.version, package: typeof version === "string" ? version : "unknown" } };
}

const after = (ms: number): Promise<"time-out"> => new Promise((done) => setTimeout(() => done("time-out"), ms).unref());

async function answer(call: { receipt?: string; model: string }): Promise<number> {
  const canary = process.env[CANARY] ?? "";
  const stamp = stampOf();
  const trial = newTrial(call.model);
  const abort = new AbortController();
  // A trial that threw is broken with its error's first words (the runner's own code: paths at most); the
  // receipt still holds what had run. A session's runtime failure never comes here: the session records it.
  let threw: string | undefined;
  const tried = tryTheSeat(trial, { repository, abort }).then(
    () => "ended" as const,
    (error: unknown) => {
      threw = `the trial stopped on an error of its own: ${(error instanceof Error ? error.message : String(error)).slice(0, 300)}`;
      return "ended" as const;
    },
  );
  let handedBack = await Promise.race([tried, after(TIME_ALLOWED_MS)]);
  if (handedBack === "time-out") {
    abort.abort();
    handedBack = await Promise.race([tried, after(TIME_TO_HAND_BACK_MS)]);
  }
  const timedOut = handedBack === "time-out" ? `the trial did not end within ${(TIME_ALLOWED_MS + TIME_TO_HAND_BACK_MS) / 1000} s` : undefined;
  const receipt = receiptOf(trial, stamp, timedOut ?? threw);
  const document = `${JSON.stringify(receipt, (_key, value: unknown) => (value instanceof RegExp ? value.source : value), 2)}\n`;
  const lines = receiptLines(receipt);
  // The last guard of SPEC §5's "no secret enters the receipt": the one secret the runner itself knows.
  if (canary !== "" && (document.includes(canary) || lines.join("\n").includes(canary))) {
    process.stdout.write("SEAT_TRIAL_BROKEN the canary's value reached the receipt: nothing was written\n");
    return 1;
  }
  try {
    if (call.receipt !== undefined) writeFileSync(resolve(call.receipt), document);
  } catch (error) {
    const code = error instanceof Error && "code" in error ? String(error.code) : "unknown";
    process.stdout.write(`${lines.slice(0, -1).join("\n")}\nSEAT_TRIAL_BROKEN the receipt could not be written (${code})\n`);
    return 1;
  }
  process.stdout.write(`${lines.join("\n")}\n`);
  return receipt.done ? 0 : 1;
}

const words = process.argv.slice(2);
const call = callOf(words);
if (call === undefined) {
  process.stderr.write(`${USAGE}\n`);
  process.exit(2);
}
// Exit by code and not by an emptied loop: a session the runtime never ended must not keep the command alive.
process.exit(CANARY in process.env ? await answer(call) : runAsTheRunner(words));
