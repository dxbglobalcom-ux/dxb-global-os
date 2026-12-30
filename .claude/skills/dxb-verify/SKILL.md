---
name: dxb-verify
description: Use before claiming any DXB work is finished, fixed, passing or done — first prove each thing he asked for works by running it the way he will meet it, then run the checks the change's size needs, then report verified and unverifiable apart.
---

# Verify — does it work, and is it what he asked?

**Evidence before done.** A completion claim cites the command that was actually run and its
decisive output line, or the claim is not made. This is the CEO's oldest and hardest rule.

## 1. Does it do what he asked? — always first, every job

The lead checks the final delivery against each requirement. Use the existing brief and
evidence. A single request needs just its own check, without a separate form or review round.
<!-- CEO-OK: lead-checks-each-delivery-requirement-2026-12-30 -->

1. Start from the original request. Apply corrections where they belong. Identify each current
   ask in one line, including what must stay unchanged. A worker's summary can omit an ask.
2. Check each ask on the actual combined result as the recipient would use it. Run the command,
   open the page or file, or exercise the feature within the authorized scope. Match each ask
   to the observed result. One run can prove several. For example, the dictation check saw
   `enter: passed on, re-pressing` after his own Enter and confirmed his next sentence arrived.
3. Test a nearby edge, such as a held key, empty input, a second run or the other terminal.
4. Return every omission or failure with its requirement and evidence through the selected
   team's correction path. Keep its stop and escalation limits. After fixes, retest the gaps
   and affected behavior, then check all asks against the final version, including preserved items.
5. Keep missing, failed or untested work open even if the worker reports success. If blocked,
   say exactly what remains and why. Report what awaits his own judgment separately (§3).

## 2. Did it break anything around it? — by the size of the change

At every size, each row of the table below that the change touches is run — the hook's rows run by
themselves, the author runs the rest by hand — with §1 above and the traps in §4. How far the tests
reach follows what the change can affect, not its line count. Which tests run, and when, has one
owner: `dxb-team3/audit.md` §5.

| What changed | Its ruler | Who runs it |
|---|---|---|
| Code | the typecheck and the tests in scope, with the commands in `dxb-team3/audit.md` §5 | the author, per job; the full runs, the lead |
| Records — STATE, the board, the ledger | `node --no-warnings tools/tests/records/records-truth.ts` · `pnpm verify:ledger` (markers, registered approvals, rule owners and closures agree) · parity (`dxb-close-row`) | the commit hook runs records-truth; `verify:ledger` by the author |
| A door, the core, the opening hook | `node --no-warnings tools/tests/hooks/opening-budget.ts` · `bash tools/scripts/governance/sync-codex-mirror.sh` (regenerates the auditor's copy; `--check` must pass) | the hook runs the budget; the mirror by the author |
| Research engine | `bash tools/scripts/research-ruler.sh` · `tools/tests/research/` · `.claude/skills/dxb-research/scripts/accept.sh` (the live run, before claiming the engine works) | the hook runs the first two |
| His vitrin or its catalogue (`~/tools/h3/studio`) | `bash tools/scripts/b43/vitrin-register-gate.sh` | the author, by hand — nothing calls it (measured 2026-11-07) |
| A CEO-visible surface | the design pass, door `dxb-surface` — a human eye, `⚠ UNVERIFIED` until his | the author |
| Anything | `gitleaks` | the commit hook, every commit |

Every class has its ruler, holding-wide — a runnable script, or for a surface the eye — and no
commit passes while a ruler the hook runs is red (his word, 2026-09-15
<!-- CEO-OK: ruler-table-holding-wide-2026-09-15 -->). The rulers print their own counts; a door
never copies them.

**Green on the parts you like is not green.**

## 3. Report — two tiers, never mixed in one sentence

- `✓ VERIFIED` — ask → command → output
- `⚠ UNVERIFIED` — with the reason it cannot be machine-checked

Anything you cannot observe yourself — through a terminal or your own `operator` screenshot — such
as how a voice sounds, a third-party service's state or his own use, is labelled
`⚠ UNVERIFIED — requires human-eye confirmation` and listed apart. What you observed is reported as
observed.

**A prediction is not a result.** "This should work" is a hypothesis and is written as one. Only
measured outcomes take the past tense.

**Green is the author's half, never acceptance** — only his own eye accepts (LAW B). Say what was
verified, what could not be, and what still waits for him.

## 4. Traps this project has already paid for

- **Runtime code is not shipped until a RUNNING resident service is restarted** in the same turn,
  and that restart is part of the evidence: a stale resident once answered the CEO with
  pre-session code. A stopped service stays stopped
  <!-- CEO-OK: dxb-verify-battery-and-restart-lines-2026-10-03 -->. Check
  `systemctl --user is-active <unit>` first; never start one in order to restart it.
- **Live-database tests must be state-independent.** A case that books "today" passes until the
  feature actually runs in production, then fails forever. Book a day the company will never live
  through, or fixture your own row.
- **A test that writes through a second connection escapes its own rolled-back transaction.** It
  once tripped the real budget brake and left €105 of fake spend on the CEO's board.
- **Piping a build into `head` kills it with SIGPIPE** and leaves a half-written build that a
  design pass will happily photograph.
- **A pipe swallows the verdict.** `check | tail -3 && commit` commits even when the check failed —
  a pipeline's exit status is the last command's. Run the check on its own line, read the output,
  then act on it.
- **A design pass that measured the login page reported PASS.** Assert the landed address and a
  non-empty heading before you believe a screenshot.

## 5. The second eye

One hand builds, another checks; the checker only checks (the audit law, `.claude/CLAUDE.md` §2).
Who audits, when, at what depth and with which read-only tool — and the light lane that skips it —
has one owner: `dxb-team3` §4. The extra triggers (his acceptance session, a closing leg no machine
can check, a defect he caught → sweep its class) are in
`ceo/directives/00-CEO-DIRECTIVE-AUDIT-TWIN.md` §4. A finding is evidence, never a verdict,
and an auditor's CONFIRMED is never an acceptance.

## 6. Check the result against the job — RULE #0-B

Use the [quality expectations for this job](../../../ceo/directives/00-CEO-DIRECTIVE-PERFECTION-GATE.md).
Keep the checks above for every job, including work with no extra quality requests.
