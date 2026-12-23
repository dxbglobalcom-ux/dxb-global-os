# dxb-team3 — the audit and the tests

Holds §4 and §5 of the door (`SKILL.md`).

## 4. The audit — one auditor, three on a critical piece

Every job that changes code, a rule or a door gets one audit pass after BUILD — the light lane (§1) excepted. An ordinary job has one auditor, of another company than its writer: the roster's auditor, or the third auditor when the auditor's own company wrote it. A critical one (`SKILL.md` §3) has the auditor, the second and the third at the same moment, each blind to the others, in one pass <!-- CEO-OK: auditors-by-who-wrote-and-three-at-once-on-the-very-critical-2026-12-15 -->; a change to the records
alone (STATE, the board) is checked by the rulers on commit instead.

- **The pieces of a build, by weight** <!-- CEO-OK: six-working-rules-in-the-door-lean-2026-12-09 -->: in a build cut
  into pieces the piece's weight decides, and the lead says it at the piece's contract. **Critical** (the table in `SKILL.md` §3;
  a record only when it carries one of those <!-- CEO-OK: heavy-piece-is-money-gate-or-security-not-every-record-2026-12-14 -->): all three at once. **Any other piece** — its
  one auditor. Both are handed the piece's own tests, the older tests the change reaches and the typecheck;
  the suite runs once a day (§5).
- **Launch:** `node tools/scripts/governance/seats.mjs open <seat> <absolute folder> <brief file> --job ID`
  (unregistered choice in §3). For a registered job use a review folder under
  `~/.local/share/dxb/ID/` with the brief inside that folder and the safe logs in its `blind/`
  subdirectory. Use a separate folder per plan, contract or implementation review. Keep real files
  in those directories. The lead resolves the seats and launches all reviews. For ordinary production use
  `auditor`. For critical work start
  `auditor`, `second-auditor` and `third-auditor` together, each with `--critical`.
  Sol, Astra and Fable independently review the entire piece at High. For a very hard critical piece
  add `--very-hard` to all three calls for XHigh. Each uses a fresh session even if its model led,
  reviewed the specification or wrote tests. One brief for all, the same form and the same A/B/C;
  each report lands in `<job>/audits/<seat>.md`, closed to the other auditors while they read, and the lead makes one list of
  them. An audit can run long: launch each as the background command itself, so that its own exit wakes the lead — never a
  loop that waits for a line in a file.
- **The brief — blind, not in the dark:** it opens like the plan's brief (the holding reminder, the line's
  mission and vision), then his request and source as in `plan.md` step 1, the plan's decisions as facts ("this door
  is closed on purpose"); the range; where the raw test output lies. Never the lead's reasoning, a
  summary, "tests are green", or another auditor's verdict. Its first question: *does this do what he
  asked?*
- **Its hand:** the auditor's sandbox has no network, so the lead runs the database-writing tests and hands their output
  over whole.
- **Its findings**, per claim: Claim · Verdict (REFUTED | STANDS AFTER ATTEMPTED REFUTATION |
  UNVERIFIED) · Finding (`file:line`, scenario, impact) · Evidence · Correction required.
  **A** blocks · **B** is fixed in this pass · **C** is older than this work and stays in the job's
  report — never the board; a row opens only on his word.
- **Fix:** the piece's master fixes each A and B; the lead verifies the finding's own case.
  There is no second audit round <!-- CEO-OK: sol-single-pass-fixes-by-helper-2026-10-03 -->. A ruler the
  audit shows wrong is corrected by the builder in its own `records(ruler): …` commit, never inside the
  build commit it measures <!-- CEO-OK: audit-law-checker-only-checks-2026-09-15 -->.
- **Dispute:** a hand runs the evidence the auditor gave — it fails → real, fixed; it holds → the finding drops
  and the report says why. A question no test can settle is the lead's, with its reason in the report.
- **The auditor unavailable** (quota, error, timeout): keep each missing critical review open.
  A second report from the same model cannot discharge it. For ordinary Opus work when Sol is
  unavailable, use `open second-auditor` at High for a fresh Astra review. The Fable stand-in
  is only for work written by an OpenAI model. Name any substitution in the report.
  On money, a database or security the lead waits
  for the auditor's window and works on
  something else. No job closes unaudited; the auditor is never swapped silently
  <!-- CEO-OK: fallback-auditor-named-and-refuter-second-round-gone-2026-10-04 -->.

## 5. Tests

**Read the summary first in both clients** <!-- CEO-OK: test-output-summary-first-without-lowering-quality-2026-12-18 -->.
Run all required checks by script. Run long checks in the background and wait for completion without
repeatedly reading logs. Suppress secrets at source. Keep full output in a private job directory outside
Git. Scan it for secrets before sharing. Give reviewers the safe log through the read-only review view
(`<job>/blind/` for the boxed reviewer).

Start with the command and scope, revision and any uncommitted changes, exit status, passed, failed and
skipped counts, failed files, distinct warnings and the log path. Mark missing facts unknown. Inspect
the relevant failure excerpts. Read further whenever the evidence is incomplete, contradictory or
insufficient to judge a risk. Silence or a partial run cannot establish success.

- New behaviour is proven by a test written first — red before the code, green after. A test that can
  never go red — one that recomputes its expected value the way the code does — is a defect.
- After each piece, its own tests — run by the hand that wrote it; trials and filtered runs are a hand's. After
  the auditor's fixes, the touched tests again.
- **In a build cut into pieces the suite runs once a day, at night** <!-- CEO-OK: whole-foundation-run-once-a-day-at-night-not-after-every-piece-2026-12-17 -->, at a commit
  where no piece stands half-way, and once more before the stage ends; the next day's first act is its verdict, and a red
  one is mended before anything new. A piece closes on its own tests, the older ones its change reaches — after the audit's
  fixes, once — its locks made again and the typecheck. What follows holds for every other job.
- **Code changed → `pnpm foundation:typecheck`, then the suite, before the auditor** — the auditor reads its output instead of
  marking it unverified
  <!-- CEO-OK: dxb-team2-overall-look-fixes-2026-10-06 -->; again after the fixes when a fix changed code. A critical
  piece gets it at the piece, the others once at the end of their group (§4).
  The suite: `pnpm tools:test` and `pnpm foundation:verify --all --rev HEAD`, which re-proves every locked piece
  against its lock on a clean copy — once a round, in a round where code changed too
  <!-- CEO-OK: build-weight-cut-where-quality-is-kept-2026-12-15 -->. The working-tree battery, `pnpm
  foundation:test`, repeats the same test files (every one stands under a lock) and runs at a stage's milestones
  and after a change to the runner or the lock tool. It is the lead's: the background command itself, from a script
  that sets its own `oom_score_adj` to 100 and names its revision — its exit wakes the lead, who reads its verdict;
  the cause of a red one is found by a hand. It answers the one question no single test can: did this break
  anything else.
- **Text only** → no suite. A door, the core or a record: the commit hook's rulers read those on
  every commit.
- The commit hook runs by itself on every commit: the secret scan (gitleaks); the records ruler when
  STATE, the board or the ledger change; the opening ruler when the core, a skill or the opening hook
  change; the research ruler and `tools/tests/research` when the research engine changes.
