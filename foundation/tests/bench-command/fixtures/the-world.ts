// The made World of group A (SPEC §8.7 A): a `start` that answers each program from the model (fixtures/the-model.ts;
// Docker's from fixtures/the-docker.ts, over the model's state) unless the case's script answers it, and records what was started — git and step 15's chain-at alone really run,
// on the throwaway repository, with what the command gives them (chain-at the candidate's own file: `programs` holds
// none); a witness that records its start and its stop; a temporary `runs`; and `say`, kept. Everything lands on one
// timeline, in the order it happened, so that a case can ask what came before what: a program and the lines said, the
// witness and the removal.
//
// `programs` is a directory of its own, apart from the judged repository and holding nothing: a command started from
// the repository instead, or a committed text read from `programs`, is a path no answer expects.
//
// Each judged program is placed in its step by §8.4's table (fixtures/the-steps.ts): at the next program of the table
// that is the same command and call — `status` asked first, then the steps' — until the run turns to its removal, which
// it does when a step is said red, when the last step is said, or when the case has told the command to stop. An auxiliary program
// (git, docker, pnpm, chain-at) is placed in the step whose line has not yet been said; once the run has turned to its
// removal, git is the revision asked again (§9.1 item 1), and every program after it is the revision's.
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { userInfo } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { aTemporaryDirectory } from "../../upgrade/fixtures/a-repository.ts";
import type { Called, Ran, WitnessSummary, World } from "./the-package.ts";
import { dockerAnswer } from "./the-docker.ts";
import { LOCKS_ANSWER, SUMMARY, TYPECHECK_ANSWER, aModel, batteryAnswer, benchAnswer, chainAnswer, filesUnder, type Model } from "./the-model.ts";
import { NODE, benchCli, chainAtCli, chainCli, lockCli, stepsOf, tscScript, vitestScript, type At, type Mode, type Program } from "./the-steps.ts";

export type Kind = "bench" | "chain" | "lock" | "tsc" | "vitest" | "git" | "docker" | "pnpm" | "chain-at" | "node" | "other";
const JUDGED: ReadonlySet<Kind> = new Set(["bench", "chain", "lock", "tsc", "vitest"]);

export type Phase = "start" | "step" | "removal" | "revision";

/** The candidate's own chain-at (§9.1 item 4): what a made world runs for step 15's chain-at, `programs` holding none. */
export const THE_CANDIDATES_CHAIN_AT = fileURLToPath(new URL("../../../bench-command/src/chain-at.ts", import.meta.url));

/** A full commit id: what step 27 is given (§9.1 item 1). */
const A_FULL_ID = /^[0-9a-f]{40}$/;

export type Call = {
  called: Called;
  kind: Kind;
  /** For a `.ts` command, its words after the command file; else its arguments. */
  words: string[];
  judged: boolean;
  phase: Phase;
  /** The step it was started in (none for one the table did not expect). */
  nn?: string;
  /** A judged program's place among its step's judged programs, or among the removal's programs. */
  k?: number;
  started: number;
  ended?: number;
  ran?: Ran;
  threw?: string;
  /** `chain up --root <dir>`: every file under the directory when it was started. */
  rootFiles?: Record<string, Buffer>;
  /** `--before <file>` or `--kept <file>`: the file's bytes when it was started. */
  fileBytes?: Buffer;
};

export type Answer = { stdout: string; code: number; stderr?: string } | { throws: string } | { real: () => Promise<Ran> };

/** A case's script: what one call answers, or undefined for the model's own answer. */
export type Script = (call: Call, model: Model) => Answer | undefined;

export type Event = { seq: number } & (
  | { kind: "said"; line: string }
  | { kind: "start"; call: Call }
  | { kind: "end"; call: Call }
  | { kind: "witness-start"; logFile: string }
  | { kind: "witness-stop" }
  | { kind: "stopped"; signal: string }
);

export type MadeWorld = {
  world: World;
  model: Model;
  mode: Mode;
  events: Event[];
  calls: Call[];
  said: string[];
  at(): At;
  /** The case told the command to stop: what is started from here is the removal's. */
  stopped(signal: string): void;
  /** The run turns to its removal by what the case did — a step's line that could not be said: what is started from here is the removal's. */
  turnsToItsRemoval(): void;
  /** Judged programs started while another judged program ran. */
  overlapped: string[];
  /** What its witness's `stop` answers. */
  witnessSays: WitnessSummary;
};

export type Made = {
  repository: string;
  mode: Mode;
  script?: Script;
  model?: Partial<Model>;
  /** What the made witness's `stop` answers — the model's SUMMARY unless a case says otherwise. */
  witnessSays?: WitnessSummary;
};

/** One program really run, as a closed starter would: an argument array, no shell, `env` beside PATH and HOME, bounded. */
export function runReally(file: string, args: readonly string[], how: { cwd: string; env?: Readonly<Record<string, string>>; input?: string | Buffer; timeoutMs: number }): Promise<Ran> {
  return new Promise((resolve, reject) => {
    const env = { PATH: process.env.PATH ?? "", HOME: userInfo().homedir, ...how.env };
    const child = spawn(file, [...args], { cwd: how.cwd, env, stdio: ["pipe", "pipe", "pipe"] });
    const printed = { stdout: "", stderr: "" };
    child.stdout.setEncoding("utf8").on("data", (chunk: string) => (printed.stdout += chunk));
    child.stderr.setEncoding("utf8").on("data", (chunk: string) => (printed.stderr += chunk));
    child.stdin.on("error", () => undefined);
    const bound = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error("did-not-end"));
    }, how.timeoutMs);
    child.on("error", (error: NodeJS.ErrnoException) => {
      clearTimeout(bound);
      reject(new Error(`did-not-run ${error.code ?? error.message}`));
    });
    child.on("close", (code) => {
      clearTimeout(bound);
      resolve({ code: code ?? 128, ...printed });
    });
    child.stdin.end(how.input ?? "");
  });
}

const said = (lines: readonly string[], code = 0): Answer => ({ stdout: lines.map((line) => `${line}\n`).join(""), code });

/**
 * What a program is, by its file and its first argument: which of them a command must start is pinned by the cases
 * (§8.7, §9.1 item 11: the tools' scripts by the running node), not by what the model answers — a tool's `.bin` shim is
 * still that tool here, as it is on the machine.
 */
function kindOf(called: Called, programs: string): { kind: Kind; words: string[] } {
  const args = [...called.args];
  if (called.file === "git" || called.file === "docker" || called.file === "pnpm") return { kind: called.file, words: args };
  if (called.file === join(programs, "node_modules/.bin/tsc")) return { kind: "tsc", words: args };
  if (called.file === join(programs, "foundation/tests/node_modules/.bin/vitest")) return { kind: "vitest", words: args };
  if (called.file === NODE) {
    const [first = "", ...rest] = args;
    const of: [string, Kind][] = [
      [benchCli({ programs }), "bench"],
      [chainCli({ programs }), "chain"],
      [lockCli({ programs }), "lock"],
      [tscScript({ programs }), "tsc"],
      [vitestScript({ programs }), "vitest"],
      [chainAtCli({ programs }), "chain-at"],
    ];
    const kind = of.find(([file]) => file === first)?.[1];
    return kind === undefined ? { kind: "node", words: args } : { kind, words: rest };
  }
  return { kind: "other", words: args };
}


/** A made World on `repository`, in `mode`, its `start` answering by `script` and else by the model. */
export function aMadeWorld({ repository, mode, script, model: given, witnessSays = { ...SUMMARY } }: Made): MadeWorld {
  const programs = aTemporaryDirectory("dxb-foundation-bench-command-programs-");
  const runs = aTemporaryDirectory("dxb-foundation-bench-command-runs-");
  const model = aModel(given);
  const events: Event[] = [];
  const calls: Call[] = [];
  const lines: string[] = [];
  const overlapped: string[] = [];
  let seq = 0;
  const next = (): number => (seq += 1);
  const steps = stepsOf(mode);
  let phase: Phase = "start";
  let run: string | undefined;
  let rev: string | undefined;
  let lastSaid: string | undefined;
  let cursor = 0;
  let removalCalls = 0;

  const at = (): At => ({ programs, repository, run: run ?? "", rev: rev ?? "" });

  /** `status` asked first, then every step's judged programs, each with its step and its place in it. */
  const expected = (): { program: Program; nn: string; k: number }[] => [
    { program: { file: NODE, args: [benchCli({ programs }), "status"], timeoutMs: 0 }, nn: "start", k: 0 },
    ...steps.flatMap((step) => step.programs(at()).map((program, index) => ({ program, nn: step.nn, k: index + 1 }))),
  ];

  /** The step whose line has not been said yet. */
  const stepNow = (): string | undefined => {
    if (lastSaid === undefined) return steps[0]?.nn;
    const index = steps.findIndex((step) => step.nn === lastSaid);
    return steps[index + 1]?.nn;
  };

  function place(call: Call): void {
    if (phase === "removal" && call.kind === "git") phase = "revision";
    if (phase === "revision") {
      call.phase = "revision";
      return;
    }
    if (phase === "removal") {
      call.phase = "removal";
      if (call.judged) call.k = (removalCalls += 1);
      return;
    }
    if (!call.judged) {
      call.phase = phase;
      if (phase === "step") call.nn = stepNow();
      return;
    }
    // The next program of the table that is the same command and call — its kind and its first word — the ones before
    // it that the run did not start passed over: which file and which words exactly are the cases' to pin.
    const table = expected();
    const first = call.words[0] ?? "";
    for (let at = cursor; at < table.length; at += 1) {
      const want = table[at];
      if (want === undefined) break;
      const wanted = kindOf(want.program, programs);
      if (wanted.kind !== call.kind || (wanted.words[0] ?? "") !== first) continue;
      cursor = at + 1;
      call.nn = want.nn;
      call.k = want.k;
      if (want.nn !== "start") phase = "step";
      call.phase = want.nn === "start" ? "start" : "step";
      return;
    }
    call.phase = phase;
  }

  async function modelAnswer(call: Call): Promise<Answer> {
    const { kind, words } = call;
    if (kind === "git") return runReally("git", call.called.args, { cwd: programs, env: call.called.env, input: call.called.input, timeoutMs: call.called.timeoutMs });
    if (kind === "chain-at") return runReally(NODE, [THE_CANDIDATES_CHAIN_AT, ...words], { cwd: programs, env: call.called.env, input: call.called.input, timeoutMs: call.called.timeoutMs });
    if (kind === "docker") return dockerAnswer(words, call.called.input, model);
    if (kind === "pnpm") {
      if (words.length !== 1 || words[0] !== "--version") return said(["ERR_PNPM made: only --version is answered"], 1);
      return model.pnpm === undefined ? { throws: "did-not-run ENOENT" } : said([model.pnpm]);
    }
    if (kind === "tsc") return TYPECHECK_ANSWER();
    if (kind === "vitest") return batteryAnswer(model);
    if (kind === "bench") return benchAnswer(words, model);
    if (kind === "chain") return chainAnswer(words, model);
    if (kind === "lock") {
      // As the real tool takes it: `--rev` and a full id or a name git resolves; which one is given is the cases' to pin (§9.1 item 1).
      const [verify, all, revOption, rev = ""] = words;
      const judgesARevision = words.length === 4 && verify === "verify" && all === "--all" && revOption === "--rev" && (A_FULL_ID.test(rev) || rev === "HEAD");
      return judgesARevision ? LOCKS_ANSWER() : said(["usage: cli.ts lock … | verify …"], 2);
    }
    if (kind === "node" && words.length === 1 && (words[0] === "--version" || words[0] === "-v")) return said([process.version]);
    return { throws: "did-not-run ENOENT" };
  }

  function noteWhatItIsGiven(call: Call): void {
    if (call.kind !== "chain") return;
    const { words } = call;
    if (words[0] === "up" && words[1] === "--root" && words[2] !== undefined) call.rootFiles = filesUnder(words[2]);
    for (const option of ["--before", "--kept"]) {
      const path = words[words.indexOf(option) + 1];
      if (!words.includes(option) || path === undefined) continue;
      try {
        call.fileBytes = readFileSync(path);
      } catch {
        call.fileBytes = undefined;
      }
    }
  }

  const world: World = {
    programs,
    repository,
    runs,
    async start(called: Called): Promise<Ran> {
      const { kind, words } = kindOf(called, programs);
      const call: Call = { called: { ...called, args: [...called.args] }, kind, words, judged: JUDGED.has(kind), phase, started: next() };
      if (call.judged) {
        const running = calls.filter((one) => one.judged && one.ended === undefined);
        if (running.length > 0) overlapped.push(`${words.join(" ")} while ${running.map((one) => one.words.join(" ")).join(", ")} ran`);
      }
      place(call);
      noteWhatItIsGiven(call);
      calls.push(call);
      events.push({ seq: call.started, kind: "start", call });
      try {
        const answer = script?.(call, model) ?? (await modelAnswer(call));
        if ("throws" in answer) throw new Error(answer.throws);
        const ran = "real" in answer ? await answer.real() : { code: answer.code, stdout: answer.stdout, stderr: answer.stderr ?? "" };
        call.ran = ran;
        return ran;
      } catch (failure) {
        call.threw = failure instanceof Error ? failure.message : String(failure);
        throw failure;
      } finally {
        call.ended = next();
        events.push({ seq: call.ended, kind: "end", call });
      }
    },
    witness(logFile: string) {
      events.push({ seq: next(), kind: "witness-start", logFile });
      return {
        stop: async () => {
          events.push({ seq: next(), kind: "witness-stop" });
          return { ...witnessSays };
        },
      };
    },
    say(line: string): void {
      lines.push(line);
      events.push({ seq: next(), kind: "said", line });
      if (line.startsWith("BENCH_RUN dir=")) run = line.slice("BENCH_RUN dir=".length);
      const revision = /^BENCH_REV rev=(\S+) /.exec(line);
      if (revision !== null) rev = revision[1];
      const step = /^BENCH_STEP (\d\d) \S+ (ok|red) /.exec(line);
      if (step !== null) {
        lastSaid = step[1];
        if (step[2] === "red" || step[1] === steps.at(-1)?.nn) phase = "removal";
      }
    },
  };

  return {
    world,
    model,
    mode,
    events,
    calls,
    said: lines,
    at,
    stopped(signal: string) {
      events.push({ seq: next(), kind: "stopped", signal });
      phase = "removal";
    },
    turnsToItsRemoval() {
      phase = "removal";
    },
    overlapped,
    witnessSays,
  };
}

// ——— What a case's script answers with ———

/** A program that printed these lines and exited so. */
export const answering = (lines: readonly string[], code = 0, stderr = ""): Answer => ({ stdout: lines.map((line) => `${line}\n`).join(""), code, stderr });
/** A program that printed this text, byte for byte, and exited so. */
export const printing = (stdout: string, code = 0): Answer => ({ stdout, code, stderr: "" });
/** A program stopped at its bound: the starter throws (the shape this test hand fixed — §8.7 leaves it open). */
export const notEnding = (): Answer => ({ throws: "did-not-end" });
/** A program that could not be started. */
export const notStarting = (): Answer => ({ throws: "did-not-run ENOENT" });

/** A script answering the judged program `k` of step `nn` (`removal` for the removal's) so, and every other call as the model does. */
export const at = (nn: string, k: number, answer: (call: Call, model: Model) => Answer): Script => (call, model) => (call.judged && call.nn === nn && call.k === k ? answer(call, model) : undefined);
/** A script answering the removal's `k`-th judged program so. */
export const atTheRemoval = (k: number, answer: (call: Call, model: Model) => Answer): Script => (call, model) => (call.judged && call.phase === "removal" && call.k === k ? answer(call, model) : undefined);
/** Several scripts: the first that answers a call answers it. */
export const together = (...scripts: readonly Script[]): Script => (call, model) => {
  for (const script of scripts) {
    const answer = script(call, model);
    if (answer !== undefined) return answer;
  }
  return undefined;
};

/** The model's own answer to a call, as the made world would give it — for a script that changes it only a little. */
export function theModels(call: Call, model: Model): { stdout: string; code: number } {
  if (call.kind === "bench") return benchAnswer(call.words, model);
  if (call.kind === "chain") return chainAnswer(call.words, model);
  if (call.kind === "vitest") return batteryAnswer(model);
  if (call.kind === "lock") return LOCKS_ANSWER();
  if (call.kind === "tsc") return TYPECHECK_ANSWER();
  throw new Error(`no made answer of a ${call.kind} call to change`);
}
