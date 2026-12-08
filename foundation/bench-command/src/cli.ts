// node foundation/bench-command/src/cli.ts [--only proof] — `pnpm foundation:bench`
//
// The bench command (piece 13's SPEC §8, as §9.1 corrects it): the foundation's typecheck, a new instance, the chain
// from nothing, the four texts on the real chain, the real upgrade from its anchor with its rows, the whole battery,
// every lock — and the instance removed on every path. Every line is on stdout, the verdict last, and the exit code is
// the one beside it (§8.2). `--only proof` is the real chain's proof alone. Any other words: the usage line, exit 2,
// nothing started. Told to stop — SIGINT, SIGTERM, or SIGHUP when its terminal goes (§9.1 item 7) — the command stops
// what runs, removes what it made and says so; a second signal cuts no removal short. A rejection nobody expected is
// the last line `BENCH_RED step=command said=threw …`, exit 1 (§9.1 item 5).
import { theBenchCommand, theRealWorld, toldToStop, wordsOf } from "./index.ts";
import { threwSaid } from "./judged.ts";

const words = wordsOf(process.argv.slice(2));
if (words === undefined) {
  console.log("usage: cli.ts [--only proof]");
  process.exitCode = 2;
} else {
  for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const) process.on(signal, () => toldToStop(signal));
  try {
    process.exitCode = (await theBenchCommand(theRealWorld(), words.only)).exit;
  } catch (failure) {
    console.log(`BENCH_RED step=command said=${threwSaid(failure)}`);
    process.exitCode = 1;
  }
}
