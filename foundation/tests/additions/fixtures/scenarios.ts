// The histories more than one test file reads: built here once, so the case that checks the history
// itself and the cases that read a report of it stand on the same commits.
import { commitAll, link, makeExecutable, move, write } from "./throwaway.ts";

/** A text long enough that git's rename detection would take a move of it for a rename. */
const MOVED_TEXT = Array.from({ length: 20 }, (_, n) => `export const line${n} = ${n};\n`).join("");

/**
 * In an empty repository: `base` holds three files; `moves` moves one out of `offices/web/`, one into it and
 * one wholly outside, each with its content unchanged.
 */
export function movesHistory(repo: string): { base: string; moves: string } {
  write(repo, "offices/web/moved-out.ts", `// out\n${MOVED_TEXT}`);
  write(repo, "tools/moved-in.ts", `// in\n${MOVED_TEXT}`);
  write(repo, "lib/a/whole.ts", `// whole\n${MOVED_TEXT}`);
  const base = commitAll(repo, "three files to move");
  move(repo, "offices/web/moved-out.ts", "shared/moved-out.ts");
  move(repo, "tools/moved-in.ts", "offices/web/moved-in.ts");
  move(repo, "lib/a/whole.ts", "lib/b/whole.ts");
  return { base, moves: commitAll(repo, "three moves") };
}

/** In an empty repository: `base` holds a script and a plain file; `change` makes the script executable and the plain file a link. */
export function typeAndModeHistory(repo: string): { base: string; change: string } {
  write(repo, "tools/run.sh", "echo run\n");
  write(repo, "docs/pointer", "docs/target.md\n");
  write(repo, "docs/target.md", "the target\n");
  const base = commitAll(repo, "a script and a plain file");
  makeExecutable(repo, "tools/run.sh");
  link(repo, "docs/pointer", "target.md");
  return { base, change: commitAll(repo, "an executable script, and the plain file a link") };
}
