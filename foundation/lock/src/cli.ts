// node foundation/lock/src/cli.ts <lock|verify> …
//
//   lock <piece> [<dir>…] [--anew <reason>] [--keep]
//   verify <piece> [--rev <commit>] [--keep]
//   verify --all [--rev <commit>] [--keep]
//
// and, from a judge to the tool it extracted and from nobody else:
//
//   verify <piece> --rev <the base's full id> --candidate-tree <the tree's full id> --extracted-judge-in <work>
//
// Stdout is the judge's alone: its lines, and last the one of SPEC §5's table,
// with the exit code beside it. What a child prints goes to standard error.
import { candidateOf, repositoryRoot } from "./git.ts";
import { lockPiece } from "./lock.ts";
import { Refused, refusalOf, stopTheWork } from "./run.ts";
import { CANDIDATE_TREE, EXTRACTED_INTO, judgeWhereExtracted, verifyAll, verifyPiece } from "./verify.ts";

const USAGE = "usage: cli.ts lock <piece> [<dir>…] [--anew <reason>] [--keep] | verify <piece> [--rev <commit>] [--keep] | verify --all [--rev <commit>] [--keep]";

/** `lock`'s argument for a lock made anew on purpose (piece 13 SPEC §5.3): its value is the reason. */
const ANEW = "--anew";

/**
 * Every argument whose value is the next one, and why it is given once: a
 * second would leave one of the two unsaid — the last one would silently win
 * (piece 13 SPEC §5.3 item 5; piece 14 SPEC §6.1 item 3).
 */
const GIVEN_ONCE: Readonly<Record<string, string>> = {
  "--rev": "one verify judges one candidate",
  [ANEW]: "a lock is made anew for one reason",
  [EXTRACTED_INTO]: "a judge is extracted into one work directory",
  [CANDIDATE_TREE]: "a judge is handed one candidate",
};

/** The arguments after the call's name: the words, and what each `--` argument says. A spelling that is not known is a refusal. */
function readArguments(args: readonly string[]): { words: string[]; flags: Set<string>; values: Map<string, string> } {
  const words: string[] = [];
  const flags = new Set<string>();
  const values = new Map<string, string>();
  for (let at = 0; at < args.length; at += 1) {
    const arg = args[at] ?? "";
    if (arg === "--keep" || arg === "--all") flags.add(arg);
    else if (Object.hasOwn(GIVEN_ONCE, arg)) {
      // The next argument is the value, whatever it spells.
      const value = args[(at += 1)];
      if (value === undefined) throw new Refused(`${arg} names nothing — ${USAGE}`);
      if (values.has(arg)) throw new Refused(`${arg} is given twice: ${GIVEN_ONCE[arg]} — ${USAGE}`);
      values.set(arg, value);
    } else if (arg.startsWith("--")) throw new Refused(`${arg} is not known — ${USAGE}`);
    else words.push(arg);
  }
  return { words, flags, values };
}

async function answer(call: string | undefined, args: readonly string[]): Promise<number> {
  const { words, flags, values } = readArguments(args);
  const [piece, ...dirs] = words;
  const keep = flags.has("--keep");
  const anew = values.get(ANEW);
  // Only `lock` makes a lock, so only `lock` makes one anew (piece 13 SPEC §5.3 item 5).
  if (call === "verify" && anew !== undefined) throw new Refused(`${ANEW} is lock's alone: verify makes no lock — ${USAGE}`);
  const root = repositoryRoot();
  // `lock` takes no value but the reason of a lock made anew.
  const noValueButTheReason = [...values.keys()].every((name) => name === ANEW);
  if (call === "lock" && piece !== undefined && !flags.has("--all") && noValueButTheReason) return lockPiece(root, piece, dirs, keep, anew);
  if (call === "verify" && dirs.length === 0 && flags.has("--all") !== (piece !== undefined)) {
    const [rev, extractedInto, tree] = [values.get("--rev"), values.get(EXTRACTED_INTO), values.get(CANDIDATE_TREE)];
    if (extractedInto !== undefined) {
      // The tool a judge extracted judges the candidate it is handed (piece 14 SPEC §6.1 item 4) — and for one piece: a judge extracts its tool for one piece, never for all of them.
      if (piece !== undefined) return judgeWhereExtracted(root, piece, { extractedInto, base: rev, tree });
    } else if (tree !== undefined) {
      throw new Refused(`${CANDIDATE_TREE} is handed by a judge to the tool it extracted, and by nobody else — ${USAGE}`);
    } else {
      // The first look: the candidate is resolved here, once; every judge of this verify is handed it whole.
      const candidate = candidateOf(root, rev);
      return piece !== undefined ? verifyPiece(root, piece, candidate, { keep }) : verifyAll(root, candidate, { keep });
    }
  }
  throw new Refused(USAGE);
}

// From here on a signal stops the children and unwinds the command: the work directory is removed on that path too.
// SIGHUP among them: a terminal that closes on an unattended run must not leave the copy and what runs in it (SPEC §10 item 9).
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const) process.on(signal, () => stopTheWork(signal));
process.exitCode = await answer(process.argv[2], process.argv.slice(3)).catch(refusalOf);
