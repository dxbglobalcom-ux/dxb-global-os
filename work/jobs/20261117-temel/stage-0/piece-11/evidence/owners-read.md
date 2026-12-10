# Piece 11 — the owner's read (a Fable 5.2 hand at high, 2026-12-07), as it reported

Read at `bd689384`, after the blind audit's corrections; all 220 locked cases green there.

## Defects — each reproduced by hand in a throwaway repository, tested red first, fixed

| # | What happened at bd689384 | Class | Fix |
|---|---|---|---|
| 1 | A forged or damaged `objects/info/commit-graph` (four bytes rewritten so the base's parent reads as the tip) gave `commits=0 … ADDITIONS_REPORTED outside=0 generated=0`, exit 0, over two unseen commits. Git does not check that file against the commits on read. | a clean report over unseen changes | `-c core.commitGraph=false` on every git call |
| 2 | The program named by the repository's `core.fsmonitor` was run — twice per report, and also on a refused side `:README.md`; its marker file was written. | writes | `-c core.fsmonitor=false` on every git call |
| 3 | `diff-tree` reads the index (the contract says never). A split index's `sharedindex.*` had its time moved; an index of garbage bytes gave exit 70 on a readable range. | writes; §4 | `GIT_INDEX_FILE=""` in git's environment |
| 4 | `--range '^main~1..main'` gave exit 70: `rev-parse --verify` exits 0 and prints `^<id>` for it. | a refusal called a failure | a side beginning with `^` is refused |
| 5 | With stdout's reader gone (`… | head -1` on a 628 KB report) the command ended with exit 1, Node's uncaught-error exit, which is the refusal's. | a failure called a refusal | stdout's `error` answered with the reason on stderr and exit 70 |

Both fixes for 2 and 3 are needed: with the index named as no file, git still ran the fsmonitor program (measured).

## What held

- Repository shapes: `--repo` inside `.git` and `.git/objects`, a bare clone, a subdirectory, a linked worktree (grafts in the main repository are found and refused), `--repo` at or below a file (refused).
- Repository configuration: `core.worktree` elsewhere, `core.hooksPath` with hooks, repository-level `trace2.*` targets (nothing written), `diff.relative`, `diff.orderFile`, `diff.ignoreSubmodules=all`.
- Ranges and sizes: unrelated histories report honestly; a 6,000-change commit reports all 6,000; a stand-in git that never stops printing gives exit 70.
- Odd sides: `main^@`, `main^!`, `main^-`, `@{u}`, `:/b`, `main:tools`, `main^{tree}`, `"main "` and a staged gitlink `:sub` are all refused with exit 1.
- A commit-graph with a forged tree id did not change the output even before the fix; only forged parents did.

## Cases added (new files in `foundation/tests/additions/`)

`commit-graph-not-obeyed.test.ts` (3) · `index-not-read.test.ts` (12) · `negated-side.test.ts` (4) · `reader-gone.test.ts` (3). Red before the change: 17 failed, 5 passed (the controls). After: 17 files, 242 cases, all passing; typecheck exit 0.

## Left to the contract (taken into SPEC §5 and §8 by the lead)

The commit-graph and the index named in §5; `PATH` is trusted; measured on git 2.53 only, no minimum git named; a ref at a missing commit object reads as "names no commit" (read, not run).
