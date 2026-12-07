// node foundation/seat/src/trial.ts [--receipt <file>] [--model <id>]
//
// The seat's trial against a live model (piece 12's SPEC §4, §5). stdout carries the receipt's plain lines, the
// last one the verdict: `SEAT_TRIAL_DONE findings=<n> revision=<id> dirty=<yes|no>` with exit 0 when all three
// sessions ran to their end within the trial's time, whatever they found (a command the model declined in session
// C is a finding); `SEAT_TRIAL_BROKEN <why>` with exit 1 when one could not be carried out or the trial's time ran
// out — with the receipt of what did run — and on every other ending: never a bare stack trace. `--receipt` names
// the file the JSON document is written to: a file already there is removed before anything runs, the document is
// written under a temporary name beside it and renamed into place, and every ending that wrote none says `no
// receipt written`. The command exits only once stdout has taken its last line.
import { execFileSync, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { accessSync, constants, existsSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { CANARY, DEFAULT_MODEL, codeOf, errorSaid, newTrial, receiptLines, receiptOf, tryTheSeat } from "./index.ts";
import type { Stamp } from "./index.ts";

const USAGE = "usage: trial.ts [--receipt <file>] [--model <id>]";
const OPTIONS = ["--receipt", "--model"] as const;
type Option = (typeof OPTIONS)[number];
/** What was asked for: the file the receipt is written to, when one was named, and the model. */
type Call = { receipt?: string; model: string };

/** The word, first after the file, that marks the command's second start as the runner. The launcher alone gives it. */
const AS_THE_RUNNER = "--as-the-runner";
/** The canary the launcher plants: 16 random bytes in hex. The runner does not run without one of this shape. */
const plantedCanary = (): string => randomBytes(16).toString("hex");
const PLANTED = /^[0-9a-f]{32}$/;

/** The whole trial's time: when it is out, every session is ended and the trial is broken. */
const TIME_ALLOWED_MS = 150_000;
/** How long an ended trial may take to hand back what it recorded, before the command stops waiting for it. */
const TIME_TO_HAND_BACK_MS = 10_000;
/** How long the command waits for its runner process at all: past the two times above, it is stopped. */
const TIME_FOR_THE_RUNNER_MS = TIME_ALLOWED_MS + TIME_TO_HAND_BACK_MS + 20_000;
/** How long an ending waits for stdout to take its last lines, before the command exits all the same. */
const TIME_TO_BE_HEARD_MS = 10_000;

/** `foundation/seat` and the repository — from this file's own location, never from the working directory. */
const seatDirectory = resolve(fileURLToPath(new URL("..", import.meta.url)));
const repository = resolve(seatDirectory, "../..");

/** What was asked for, or nothing when the words are not the usage line's: each option at most once, with a value after it. */
function callOf(words: readonly string[]): Call | undefined {
  const given = new Map<Option, string>();
  for (let at = 0; at < words.length; at += 2) {
    const option = OPTIONS.find((known) => known === words[at]);
    const value = words[at + 1];
    if (option === undefined || !value || value.startsWith("--") || given.has(option)) return undefined;
    given.set(option, value);
  }
  return { receipt: given.get("--receipt"), model: given.get("--model") ?? DEFAULT_MODEL };
}

/** Writes to stdout and waits until the text is handed to the system — `process.exit` cuts what a pipe has not yet taken — or until it cannot be. */
function say(text: string): Promise<void> {
  return new Promise((done) => {
    const late = setTimeout(done, TIME_TO_BE_HEARD_MS);
    process.stdout.write(text, () => {
      clearTimeout(late);
      done();
    });
  });
}

/** What an ending that wrote no receipt adds to its verdict, when a receipt was asked for. */
const noReceipt = (call: Call): string => (call.receipt === undefined ? "" : "; no receipt written");

/**
 * Makes the receipt's place ready before anything runs: a file already there is removed — no ending leaves an
 * older receipt where this run's is looked for — and its directory must take a new file. Says why it cannot.
 */
function notReadyBecause(path: string): string | undefined {
  try {
    rmSync(path, { force: true });
    accessSync(dirname(path), constants.W_OK | constants.X_OK);
    return undefined;
  } catch (error) {
    return codeOf(error) ?? "unknown";
  }
}

/** Writes the receipt under a temporary name beside its place and renames it into place: no ending leaves half a receipt. Says why it could not. */
function notWrittenBecause(path: string, document: string): string | undefined {
  const temporary = join(dirname(path), `.${basename(path)}.${randomBytes(4).toString("hex")}.part`);
  try {
    writeFileSync(temporary, document, { flag: "wx" });
    renameSync(temporary, path);
    return undefined;
  } catch (error) {
    rmSync(temporary, { force: true });
    return codeOf(error) ?? "unknown";
  }
}

/**
 * The launcher. The runner must hold the canary in the environment it STARTED with: only that is what
 * `/proc/<pid>/environ` shows, and a variable a process sets on itself later is not there. So the command makes the
 * receipt's place ready, then starts itself once more, marked as the runner, with a canary of its own planted over
 * whatever the name held.
 */
async function launch(call: Call, words: readonly string[]): Promise<number> {
  const receipt = call.receipt === undefined ? undefined : resolve(call.receipt);
  const notReady = receipt === undefined ? undefined : notReadyBecause(receipt);
  if (notReady !== undefined) {
    await say(`SEAT_TRIAL_BROKEN the receipt's place could not be made ready (${notReady}): nothing was run${noReceipt(call)}\n`);
    return 1;
  }
  const environment = { ...process.env, [CANARY]: plantedCanary() };
  const runner = spawnSync(process.execPath, [...process.execArgv, fileURLToPath(import.meta.url), AS_THE_RUNNER, ...words], { stdio: "inherit", env: environment, timeout: TIME_FOR_THE_RUNNER_MS });
  if (runner.status !== null) return runner.status;
  const code = codeOf(runner.error);
  const why =
    code === "ETIMEDOUT"
      ? `it did not end within ${TIME_FOR_THE_RUNNER_MS / 1000} s`
      : code === undefined
        ? `it was ended by ${runner.signal ?? "an unknown cause"}`
        : `it could not be started (${code})`;
  // The place was emptied before the runner started: a file there now is this run's receipt.
  const written = receipt !== undefined && existsSync(receipt);
  await say(`SEAT_TRIAL_BROKEN the runner gave no verdict: ${why}${written ? "" : noReceipt(call)}\n`);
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

/**
 * A clock that keeps the runner alive until it rings: a session whose promise was lost with nothing else pending
 * must still reach the time-out and its verdict — every ending exits by `process.exit`, so it holds up none.
 */
const after = (ms: number): Promise<"time-out"> => new Promise((done) => setTimeout(() => done("time-out"), ms));

/** The trial itself, in the runner: everything that can throw here comes before the receipt is written. */
async function answer(call: Call, canary: string): Promise<number> {
  const stamp = stampOf();
  const trial = newTrial(call.model);
  const abort = new AbortController();
  // A trial that threw is broken with its error's first words (the runner's own code: paths at most); the
  // receipt still holds what had run. A session's runtime failure never comes here: the session records it.
  let threw: string | undefined;
  const tried = tryTheSeat(trial, { repository, abort }).then(
    () => "ended" as const,
    (error: unknown) => {
      threw = `the trial stopped on an error of its own: ${errorSaid(error)}`;
      return "ended" as const;
    },
  );
  // Once the trial's time is out and its sessions were told to end, the trial is broken — however cleanly they
  // then hand back what they recorded.
  let timedOut: string | undefined;
  if ((await Promise.race([tried, after(TIME_ALLOWED_MS)])) === "time-out") {
    abort.abort();
    const handedBack = (await Promise.race([tried, after(TIME_TO_HAND_BACK_MS)])) === "ended";
    timedOut = `the trial's time ran out after ${TIME_ALLOWED_MS / 1000} s${handedBack ? "" : `, and what it recorded was not handed back within ${TIME_TO_HAND_BACK_MS / 1000} s more`}`;
  }
  const receipt = receiptOf(trial, stamp, timedOut ?? threw);
  const document = `${JSON.stringify(receipt, (_key, value: unknown) => (value instanceof RegExp ? value.source : value), 2)}\n`;
  const lines = receiptLines(receipt);
  // The last guard of SPEC §5's "no secret enters the receipt": the one secret the runner itself knows.
  if (document.includes(canary) || lines.join("\n").includes(canary)) {
    await say(`SEAT_TRIAL_BROKEN the canary's value reached the receipt: none of it was printed${noReceipt(call)}\n`);
    return 1;
  }
  const notWritten = call.receipt === undefined ? undefined : notWrittenBecause(resolve(call.receipt), document);
  if (notWritten !== undefined) {
    await say(`${lines.slice(0, -1).join("\n")}\nSEAT_TRIAL_BROKEN the receipt could not be written (${notWritten})${noReceipt(call)}\n`);
    return 1;
  }
  await say(`${lines.join("\n")}\n`);
  return receipt.done ? 0 : 1;
}

/** The runner: it runs only with the canary the launcher plants, and any error of its own ends in one verdict line. */
async function theRunner(call: Call): Promise<number> {
  const canary = process.env[CANARY] ?? "";
  if (!PLANTED.test(canary)) {
    await say(`SEAT_TRIAL_BROKEN the runner was started without the canary the launcher plants: nothing was run${noReceipt(call)}\n`);
    return 1;
  }
  try {
    return await answer(call, canary);
  } catch (error) {
    await say(`SEAT_TRIAL_BROKEN the runner stopped on an error of its own: ${errorSaid(error)}${noReceipt(call)}\n`);
    return 1;
  }
}

// A reader of stdout that went away hears nothing more: the exit code still carries the verdict, and no stack trace is printed for it.
process.stdout.on("error", () => undefined);
const words = process.argv.slice(2);
const asTheRunner = words[0] === AS_THE_RUNNER;
const call = callOf(asTheRunner ? words.slice(1) : words);
if (call === undefined) {
  process.stderr.write(`${USAGE}\n`);
  process.exit(2);
}
// Exit by code and not by an emptied loop — a session the runtime never ended must not keep the command alive —
// and only after every ending has said its last line (`say`).
process.exit(asTheRunner ? await theRunner(call) : await launch(call, words));
