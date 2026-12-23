# dxb-team3 — the audit and the tests

Holds §4 and §5 of the door (`SKILL.md`).

## 4. The audit — one auditor, three on a critical piece

Every job that changes code, a rule or a door gets one audit pass after BUILD — the light lane (§1) excepted. An ordinary job has one auditor, of another company than its writer: the roster's auditor, or the third auditor when the auditor's own company wrote it. A critical one (`SKILL.md` §3) has the auditor, the second and the third at the same moment, each blind to the others, in one pass <!-- CEO-OK: auditors-by-who-wrote-and-three-at-once-on-the-very-critical-2026-12-15 -->; a change to the records
alone (STATE, the board) is checked by the rulers on commit instead.

- **The pieces of a build, by weight** <!-- CEO-OK: six-working-rules-in-the-door-lean-2026-12-09 -->: in a build cut
  into pieces the piece's weight decides, and the lead says it at the piece's contract. **Critical** (the table in `SKILL.md` §3;
  a record only when it carries one of those <!-- CEO-OK: heavy-piece-is-money-gate-or-security-not-every-record-2026-12-14 -->): all three at once. **Ordinary** — one auditor.
  **Easy** — the maker checks its own work. Give each independent reviewer the actual scope and its test output (§5).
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
- **The lead selects scope before running tests.** Use the actual job diff since its base, including
  staged, unstaged, new, renamed and deleted files. Exclude unrelated work. Trace both old and new names
  through callers and tests, including hooks, scripts, generated files and runtime settings. Record the
  affected areas, the evidence for the boundary and the checks selected. Give the auditor that scope to challenge.
- **Bounded impact.** Easy runs the relevant checks with its maker. Ordinary tests the changed behaviour,
  affected consumers and dependencies. Critical also exercises integrations and failure cases across the
  boundaries it reaches. At every weight include applicable typechecks, security checks and the rulers in
  `dxb-verify` §2. Use `pnpm foundation:typecheck` for foundation code and the relevant package check elsewhere.
  Keep the independent review required by §4 in both bounded and uncertain cases.
- **Uncertain impact.** Broaden immediately to all potentially affected areas. If a safe boundary cannot be
  established, run the full suite now. Check shared fixtures, schemas, runners and configuration especially.
  Missing tests, an empty filter, unexpected skips, timeouts or missing evidence cannot count as a pass.
- **Before review** finish the selected checks and provide the output
  <!-- CEO-OK: dxb-team2-overall-look-fixes-2026-10-06 -->. Reproduce unexplained failures against the base.
  Distinguish existing faults from regressions and report any unverified coverage. **Before a fix** the lead reassesses
  the category and its reach. If the fix would cross into a higher category, stop at that boundary. Route
  the new scope through §3 before implementation, including the Critical contract review before tests and
  code, independent tests and three parallel blind reviews when it becomes Critical. Any expansion beyond
  the assigned work still needs the CEO's decision. Keep one review pass for the original scope.
  **After fixes** check the actual diff, test each finding, repeat affected checks and widen immediately if
  the impact is unclear. Retain earlier evidence only for unaffected behaviour.
- **Example.** For a dispatcher change run `pnpm tools:test tools/tests/governance/seats.test.ts`
  plus affected launchers, continuity, callers and mirror checks. Confirm the selected files and counts in the
  output. Do not select film tests solely because they share the repository.
- **Full checks for new construction work** <!-- CEO-OK: whole-foundation-run-once-a-day-at-night-not-after-every-piece-2026-12-17 -->.
  When a holding piece is complete or a substantial change affects the system, the lead groups work
  since the last full check at a stable commit with no half-built piece. Run that batch once at night
  during active construction. No new work, no nightly run. A paused build stays paused. There is no
  standalone daily task. Keep the full check before stage close and the immediate escalation above.
  Check the verdict before the next day's build. Resolve failures and incomplete evidence.
- **Full coverage** includes `pnpm tools:test` for tools, `pnpm foundation:typecheck` and
  `pnpm foundation:verify --all --rev <commit>` for all locked pieces on a clean copy. Name and test the same
  revision. Keep the bench reservation and the lead's background script with `oom_score_adj` set to 100.
  A blocked part stays explicit. Neither suite substitutes for the other.
- **Foundation.** Keep each piece's affected tests, typecheck and lock renewal. The working-tree battery,
  `pnpm foundation:test`, still runs at the stage milestones and after changes to the runner or lock tool
  <!-- CEO-OK: build-weight-cut-where-quality-is-kept-2026-12-15 -->.
- **Text only.** Check the affected instructions, examples and applicable rulers. Records alone keep §4's
  exception. Shared rule changes still receive independent review.
- The commit hook runs by itself on every commit: the secret scan (gitleaks); the records ruler when
  STATE, the board or the ledger change; the opening ruler when the core, a skill or the opening hook
  change; the research ruler and `tools/tests/research` when the research engine changes.
