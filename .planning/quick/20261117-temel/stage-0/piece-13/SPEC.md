# Piece 13 — the bench command and the auditor's reach: the cut

B85, stage 0. Written by the lead (session e2c7824d, Fable 5.2, 2026-12-07) from PLAN.md §6 (stage 0), §7, §12, BUILD.md
§6 paragraph "13", and the measured facts in `FACTS.md` beside this file (a reading hand, every line with its
source). Nothing of an earlier build is read. **[choice]** marks what PLAN.md left to the build; **[lead]** a decision
of the lead's inside the piece.

**This file is the cut, not yet the contracts.** Piece 13 is nine behaviours (FACTS §8) and no session finishes nine.
It is built as five parts, each a piece of its own in the door's sense: its contract written here as its own section
by the lead that builds it, tests first by a hand that does not write the code, locked, the code by another hand, the
lead's reading, one blind audit pass for the piece as a whole at the end (Sol; Fable beside it on 13c — it is about
who may read and write).

## 1. What piece 13 owes — nothing dropped

The fourteen duties of FACTS §1 are the list. Each lands in exactly one part below; duty 13 (the snapshot readers
spreading a list into a call) is noted there and owed by nobody; duty 14 names the command's consumers.

**The conflict FACTS §1.3 names is settled by the plan:** piece 3's Done note sends "the bench's own connections take
the driver's environment variables" to piece 14; PLAN.md §12 sends it to piece 13, and §12 binds (BUILD.md lines
13–15). It is 13b's.

## 2. The five parts, in this order **[lead]**

The order is set by what turns locks red. A change to `foundation/lock/`, to a `foundation:*` script, or to a locked
test file makes locks red until they are made again, and one green round of every lock costs about 20 minutes of
bench time (FACTS §2). So what changes the lock tool and the root scripts comes first and together, once.

| Part | What | Duties (FACTS §1) | Touches | Locks made again |
|---|---|---|---|---|
| **13a** | A lock made anew on purpose, with its recorded reason — and, in the same frame, the root script `foundation:bench` as a stub that answers `BENCH_NOT_BUILT` and exits 1 | 4; the frame of 1 | `foundation/lock/src/`, the lock file's shape, root `package.json` | all eleven, once |
| **13b** | The bench's own connections closed to the driver's environment; the test modules' cleanup after a failure; the intermittent connection timeout measured | 3, 7, 8 | `foundation/bench/src/`, the test fixtures that make an instance | 1 and 5–10 |
| **13c** | The auditor's read login: a bench-only role that reads the chain's schemas whole and writes nothing, proved so | 2 | `foundation/bench/src/` only — never the chain | the bench's |
| **13d** | The command itself: typecheck → a new instance → the chain from nothing → the four texts on the real chain → the fresh inventory kept and refused on a line marked `in` → the real upgrade from the candidate's own `from.txt` with `rows.sql` given and seen given, the rows kept → the four texts again → the whole battery → every lock → the instance removed on every path → `BENCH_GREEN` | 1, 5, 6, 9, 10, 11 | a new package or file under `foundation/bench/`; nothing locked | none |
| **13e** | Piece 13's own lock, then `BENCH_GREEN` at that revision | 12 | `foundation/locks/piece-13.json` | its own |

A part is closed when its own tests are green under its lock, `verify --all` is red only on what later parts owe, and
its Done note stands in BUILD.md. Piece 13's single audit pass comes after 13d, before 13e's last run.

## 3. The lead's decisions, made before any contract **[lead]**

1. **The read role is made by the bench, not by the chain** (duty 2; FACTS §7 says neither text settles it). BUILD.md
   calls it "a bench-only role". The chain is what the company's first install runs; a role that exists for the
   stage's auditor must not be in it. It is made by a call of the bench's own (beside `logins`), **after** the texts
   are checked, so that `BENCH_GREEN`'s texts never hold it — and the command's last look shows it is the only thing
   outside the chain's text. **[choice]** its name; that it logs in over the bench's local address only.
2. **"Reads `os` whole" means the three schemas the chain makes** — `os`, `os_clock`, `os_chain` — every relation, by
   grants named one by one or by the platform's own read role, whichever the proof shows writes nothing. "Writes
   nothing" is proved, not argued: a case per kind of write the snapshot's line kinds know (a row, a definition, a
   grant, a function's call that writes, `os.realtime_messages` — a write through that view reaches the platform's
   table, BUILD.md 554–556), each refused by the server, and every relation read.
3. **The timeout is measured before anything is changed for it** (duty 8). FACTS §3 has one record — a connect that
   did not finish within the driver's 10 seconds, on the case's first connection — and five candidate causes, none
   measured. 13b's first work is the measurement: the time of every connect in the test fixtures and the bench
   written down over repeated runs of the lock that failed, alone and beside a second load, with the server's own
   view of connections at the same moments. No retry and no longer bound is added on a guess; a remedy is taken only
   when its own measurement shows it removes the failure, and otherwise the Done note says "named with what was
   tried" — which is what §12 accepts. The cut's own plan (`.planning/quick/20261130-kesim/PLAN.md`, the "stage 3"
   §12 names as the leaver) is read by 13b's lead for any earlier record: the reading hand was not sent there.
4. **No minimum git is named** (duty 11, "weigh"). Only git 2.53 was ever measured; a lower bound nobody ran is a
   guess. The command prints the versions of git, node and pnpm it ran on in its first lines, so that a red run on
   another machine shows the difference at once; a minimum is named when a second version has been run.
5. **The command calls the chain's and the bench's commands as the tests do** — `node …/cli.ts`, never through
   `pnpm` (duty 9) — with the same closed environment `verify` gives its runs (`PATH`, `HOME`), so that
   `BENCH_GREEN` does not depend on the shell it was started from (FACTS §2: the battery run by `pnpm` inherits the
   caller's whole environment).
6. **The command owns the instance's life** (duty 7): it removes what it made on every path — a failure, a stop,
   its own error — checks that the removal worked, and says so in its last lines; a removal that failed is a red
   run. The sixteen test modules' unchecked `down` (FACTS §4) becomes a checked one in 13b; what Sol's B5 asked
   beyond that — module-owned secret state, identity-bound cleanup — is weighed in 13b's contract against what a
   test module can hold, and what is not taken is named there with its reason.
7. **Who writes:** the tests of each part by one Opus 5.5 hand at max, the code by another at max (his rule of
   2026-12-07: code generally by Opus at max; a part is not light because it "only" reads or "only" orchestrates);
   the lead reads every line and runs the locks. 13c's code is read with the care of piece 12: it decides who may
   read what.

## 4. Known before the build

- `verify --all` stays `owed=1` until 13e; that is expected and is not a red.
- 13a changes the tool that judges every lock: until all eleven are made again, each lock is judged by the tool of
  its own lock commit (FACTS §6). The frame commit, the lock commits and the code never share a commit
  (`piece-2/SPEC.md` 143–148).
- The real upgrade has no kept run from the current anchor (`a32292c9`, moved 2026-11-30): 13d's first green run is
  also that proof's first.
- One bench runner at a time on this machine; a full round is the background command itself, from a script that
  sets its own `oom_score_adj`.
