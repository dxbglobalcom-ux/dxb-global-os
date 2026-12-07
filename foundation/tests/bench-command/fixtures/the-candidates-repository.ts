// The judged repository of group B (SPEC §8.7 B): a throwaway git repository the case makes from the candidate — the
// repository whose commands the proof starts (`programs`, this tree). Its first commit holds the candidate's own chain
// (every file under db/schema/, db/functions/ and db/reference/, as the candidate holds it) and its three committed
// texts; its second, on top, `foundation/tests/upgrade/real/from.txt` naming the first, and the candidate's rows.sql
// beside it. So the upgrade's leg is real and thin: the chain at `from` and the delivery chain are equal, as the real
// one's are today. git as upgrade/fixtures/a-repository.ts runs it: blind to the machine's configuration, refused
// outside the temporary directory.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { repositoryRoot } from "../../bench/fixtures/real-bench.ts";
import { aTemporaryDirectory, git } from "../../upgrade/fixtures/a-repository.ts";
import { COMMITTED_SNAPSHOT, FROM_TXT, ROWS_SQL_PATH, put } from "./the-throwaway.ts";

/** The candidate: the repository the battery runs in, its commands the proof's — without a trailing slash. */
export const THE_CANDIDATE = repositoryRoot.replace(/\/$/, "");

const THE_CHAINS = ["schema", "functions", "reference"] as const;

/** Every file of the candidate's chain, path below db/ → bytes. */
export function theCandidatesChain(): Record<string, Buffer> {
  const found: Record<string, Buffer> = {};
  const walk = (below: string): void => {
    for (const entry of readdirSync(join(THE_CANDIDATE, "db", below), { withFileTypes: true })) {
      const path = `${below}/${entry.name}`;
      if (entry.isDirectory()) walk(path);
      else found[path] = readFileSync(join(THE_CANDIDATE, "db", path));
    }
  };
  for (const directory of THE_CHAINS) if (existsSync(join(THE_CANDIDATE, "db", directory))) walk(directory);
  return found;
}

/** The candidate's committed text of `which`, as it stands. */
export const theCandidatesText = (which: "snapshot" | "outside" | "separation"): string => readFileSync(join(THE_CANDIDATE, `foundation/tests/${which}/expected/real.${which}.txt`), "utf8");

export type CandidatesThrowaway = { repo: string; from: string; head: string; files: number };

/** The repository; with `snapshot`, HEAD's committed snapshot is the candidate's as `snapshot` changes it. */
export function aThrowawayOfTheCandidate({ snapshot }: { snapshot?: (text: string) => string } = {}): CandidatesThrowaway {
  const repo = aTemporaryDirectory("dxb-foundation-bench-command-candidate-");
  git(repo, "init", "-q");
  const chain = theCandidatesChain();
  for (const [path, bytes] of Object.entries(chain)) put(repo, join("db", path), bytes);
  for (const which of ["snapshot", "outside", "separation"] as const) put(repo, `foundation/tests/${which}/expected/real.${which}.txt`, theCandidatesText(which));
  git(repo, "add", "-A");
  git(repo, "commit", "-q", "-m", "the candidate's chain and its committed texts");
  const from = git(repo, "rev-parse", "HEAD");
  put(repo, FROM_TXT, `${from}\n`);
  const rows = join(THE_CANDIDATE, ROWS_SQL_PATH);
  if (existsSync(rows)) put(repo, ROWS_SQL_PATH, readFileSync(rows));
  if (snapshot !== undefined) put(repo, COMMITTED_SNAPSHOT, snapshot(theCandidatesText("snapshot")));
  git(repo, "add", "-A");
  git(repo, "commit", "-q", "-m", "from.txt naming the first commit, and rows.sql beside it");
  return { repo, from, head: git(repo, "rev-parse", "HEAD"), files: Object.keys(chain).length };
}
