// The command's words (piece 13's SPEC §8.2): none, the whole; `--only proof`, the real chain's proof alone. Any other
// words are the usage line. No other flag, and no environment variable, changes a step, a path, a bound or a verdict.

/** The words after the CLI's own path; undefined: the usage line. */
export function wordsOf(argv: readonly string[]): { only?: "proof" } | undefined {
  if (argv.length === 0) return {};
  if (argv.length === 2 && argv[0] === "--only" && argv[1] === "proof") return { only: "proof" };
  return undefined;
}
