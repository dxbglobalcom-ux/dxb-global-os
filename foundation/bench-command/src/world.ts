// The command's seam (piece 13's SPEC §8.7): the World it runs in — never a flag or a variable of the command — and the
// real one, which the CLI gives it: this repository as both the programs started and the repository judged, the runs
// under the bench's state directory, the closed starter, the witness on the bench's own port, and stdout.
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { stateDirectory } from "@dxb-foundation/bench";
import { startClosed, type Called, type Ran } from "./starter.ts";
import { theWitness, type Witness } from "./witness.ts";

export type World = {
  /** The repository whose commands are started — the command's own. */
  programs: string;
  /** The repository whose HEAD, history and committed texts are judged — the same directory in the command. */
  repository: string;
  /** Under it the run's directory is made. */
  runs: string;
  start(called: Called): Promise<Ran>;
  witness(logFile: string): Witness;
  say(line: string): void;
};

/** This repository: three directories above this file — never the working directory. */
const THIS_REPOSITORY = resolve(fileURLToPath(new URL("../../..", import.meta.url)));

let stdoutMayClose = false;

/**
 * A reader of stdout that goes away — a pipe closed under a run — must not end the command before its removal: the
 * write's error is let go, and every line still stands in lines.txt.
 */
function sayingOnAStdoutThatMayClose(): void {
  if (stdoutMayClose) return;
  stdoutMayClose = true;
  process.stdout.on("error", () => undefined);
}

/** What cli.ts gives the command. */
export function theRealWorld(): World {
  sayingOnAStdoutThatMayClose();
  return {
    programs: THIS_REPOSITORY,
    repository: THIS_REPOSITORY,
    runs: join(stateDirectory, "runs"),
    start: startClosed(THIS_REPOSITORY),
    witness: (logFile) => theWitness(logFile),
    say: (line) => {
      process.stdout.write(`${line}\n`);
    },
  };
}
