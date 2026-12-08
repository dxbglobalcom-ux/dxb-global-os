// node foundation/bench-command/src/chain-at.ts <repository> <from> <out directory>
//
// The chain at a revision, written out where `chain up --root` takes it (piece 13's SPEC §9.1 item 4): the chain's own
// `chainAt`, from git's objects alone, run as a program of its own so that the bench command starts it through its
// starter — inside a bound, stopped with the rest when the command is told to stop, its output kept with the step's.
// Says `CHAIN_AT files=<n>`, exit 0; the chain's refusal as `CHAIN_AT_REFUSED <reason>`, exit 2; any other words: the
// usage line, exit 2. Any other failure is thrown on, and ends the program as Node ends it.
import { RevisionRefused, chainAt } from "@dxb-foundation/chain";

const USAGE = "usage: chain-at.ts <repository> <from> <out directory>";

function answer(words: readonly string[]): { line: string; exit: number } {
  const [repository, from, into] = words;
  if (words.length !== 3 || !repository || !from || !into) return { line: USAGE, exit: 2 };
  try {
    return { line: `CHAIN_AT files=${chainAt(repository, from, into).files}`, exit: 0 };
  } catch (failure) {
    if (!(failure instanceof RevisionRefused)) throw failure;
    return { line: `CHAIN_AT_REFUSED ${failure.reason}`, exit: 2 };
  }
}

const { line, exit } = answer(process.argv.slice(2));
console.log(line);
process.exitCode = exit;
