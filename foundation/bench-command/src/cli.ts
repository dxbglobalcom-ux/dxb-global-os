// node foundation/bench-command/src/cli.ts [--only proof] — `pnpm foundation:bench`
//
// The bench command (piece 13's SPEC §8): the foundation's typecheck, a new instance, the chain from nothing, the four
// texts on the real chain, the real upgrade from its anchor with its rows, the whole battery, every lock — and the
// instance removed on every path. Every line is on stdout, the verdict last, and the exit code is the one beside it
// (§8.2). `--only proof` is the real chain's proof alone. Any other words: the usage line, exit 2, nothing started.
import { theBenchCommand, theRealWorld, toldToStop, wordsOf } from "./index.ts";

const words = wordsOf(process.argv.slice(2));
if (words === undefined) {
  console.log("usage: cli.ts [--only proof]");
  process.exitCode = 2;
} else {
  // Told to stop, the command stops what runs, removes what it made and says so; a second signal cuts no removal short.
  for (const signal of ["SIGINT", "SIGTERM"] as const) process.on(signal, () => toldToStop(signal));
  process.exitCode = (await theBenchCommand(theRealWorld(), words.only)).exit;
}
