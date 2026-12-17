# Piece 25 — Test hand M

**Ready for lead verification. No confirmed fault in the new database code.** Live PostgreSQL verification remains outstanding.

## 1. Shared locked fixtures changed

| File | Lines | Change |
|---|---:|---|
| `birth/fixtures/scene.ts` | 184–185 | Include screenings, ruling links and answers in rollback comparisons. The plain scene setup remains unchanged. |
| `birth/fixtures/work.ts` | 11 | Move the original dependency graph to work at place 2. |
| `birth/fixtures/work.ts` | 48 | Select the sole non-screening part. |
| `desk/fixtures/desk.ts` | 54 | Permit `answer` in the runless entry fixture. |
| `desk/fixtures/slice.ts` | 7 | Place `answer` immediately after `spec`. |

The halal tests retain their existing setup and assertions. Their independent file-reader suite passed all eight cases.

## 2. Verification

| Check | Result |
|---|---|
| `pnpm -s foundation:typecheck` | Exit 0 |
| `git diff --check` | Exit 0 |
| Changed test files | 134, including 15 new |
| Largest changed handwritten code file | 19,547 bytes |
| Instance-free tests | 536 passed, 15 sandbox failures |
| Historical roots 17–20 | Byte comparisons passed |
| Snapshot structural checks | Three texts passed |
| Auditor inventory and truncate checks | Passed |
| Generator final write | Zero moves |
| Generator final check | Exit 1, three known unsettled texts |

No instance-dependent test, instance command, Docker command or chain application ran.

### Generator

The specified generator ran unmodified with `--from d489b2ff`.

- Initial dry run and write produced 55 moves and 208 `BY HAND` entries.
- The second write corrected the real snapshot line count.
- The final write produced zero moves.

Final `--check` output:

```text
MOVES 0 (none) BY_HAND 135 UNSETTLED 3 from=d489b2ff S=20->21 F=39->51 V=5->5 C=6->7
```

All three unsettled places have the same cause. The generator cannot serialize `memory_kinds.front`, a boolean, and consequently abandons the entire snapshot derivation.

| Unsettled file | Independently rebuilt lines |
|---|---:|
| `snapshot/expected/real.snapshot.txt` | 6,231 |
| `snapshot/expected/fixture.snapshot.txt` | 2,566 |
| `upgrade/expected/b.snapshot.txt` | 2,582 |

Temporary scripts rebuilt and checked the ledger hashes, function bodies, signatures, grants, vocabulary rows, new table columns, named constraints, indexes, triggers, byte ordering and uniqueness. PostgreSQL's actual catalogue rendering still requires the bench.

[Initial generator worklist](</tmp/p25-m-dry>) · [Final generator check](</tmp/p25-m-check>) · [Snapshot verification script](</tmp/p25-m-verify.py>)

### Instance-free tests

Each file ran separately using the requested command.

```bash
pnpm -s exec vitest run --config foundation/tests/vitest.config.ts <file>
```

Names below are relative to `foundation/tests/`, without `.test.ts`.

| File | Passed | Failed |
|---|---:|---:|
| `auditor/without-the-bench` | 26 | 0 |
| `birth/without-the-bench` | 15 | 0 |
| `desk/without-the-bench` | 12 | 0 |
| `fixed/without-the-bench` | 2 | 0 |
| `halal/without-the-bench` | 8 | 0 |
| `identity/without-the-bench` | 9 | 0 |
| `law/without-the-bench` | 14 | 0 |
| `memory/without-the-bench` | 16 | 0 |
| `outside/without-the-bench` | 143 | 3 |
| `passes/function-files-hold-their-function` | 24 | 0 |
| `runs/without-the-bench` | 15 | 0 |
| `separation/without-the-bench` | 93 | 3 |
| `shape/without-the-bench` | 5 | 0 |
| `snapshot/without-the-bench` | 45 | 1 |
| `tells/without-the-bench` | 5 | 0 |
| `upgrade/without-the-bench` | 94 | 8 |
| `workers/the-rows-that-stand-without-the-bench` | 4 | 0 |
| `workers/without-the-bench` | 6 | 0 |
| **Total** | **536** | **15** |

All 15 failures received `connect EPERM` where the assertion expected `ECONNREFUSED`. The result-counting script checked every failure against that discrepancy.

Initial CLI subprocess runs also lost stdout and stderr. An independent reproduction confirmed the stream problem. A [temporary launcher](</tmp/p25-perm-pipes.cjs>) restored ordinary subprocess pipes and preserved the original command, output and exit status. The affected suites were rerun. No assertion was weakened.

## 3. Files changed

[Complete file-by-file inventory of all 134 test files](</tmp/p25-m-changed>)

Paths below are relative to `foundation/tests/`. Files sharing a change are grouped.

### Birth — 27 files

| Files | Change |
|---|---|
| `fixtures/screened.ts` | New shared wrapper around `ready`, second-type setup, real screening claims, clear and doubt reports. |
| `fixtures/scene.ts`, `fixtures/work.ts` | Locked fixture changes described above. |
| `fixtures/desk.ts` | Complete screening before claiming the master's work. |
| `cases/commission.ts`, `givers.ts`, `replay.ts`, `together.ts` | Screened births, exact events, broadcasts, replay positions and earlier refusal precedence. |
| `cases/parts.ts`, `before.ts`, `publication.ts` | Screening first, complete dependency graphs, later openings, publication races and delivery. |
| `cases/whole.ts` | Additional fault points for the screening row, screening part and desk entry, with exact retry counts. |
| `cases/needs.ts`, `needs-finished.ts`, `needs-races.ts`, `signing.ts` | Screening before work, real ruling questions, answered and unanswered waits, tool withdrawal and lock races. |
| `cases/desk.ts`, `desk-cards.ts`, `desk-slices.ts` | Extra spec, missing dependency result, new entry numbers, 22 sheltered notes and exact costs. |
| `cases/table-rows.ts`, `table-checks.ts` | Successful setup and expanded check grids. |
| `cases/first-parts.ts`, `without-the-bench.test.ts` | New delegation, ascending place order, opening and spec-writing checks with planted positive and negative controls. |
| `on-a-fresh-instance.test.ts`, `needs-on-a-fresh-instance.test.ts`, `tables-on-a-fresh-instance.test.ts` | Bind his sign-in. The desk suite already did. |
| `the-change-over-rows-that-stand-on-a-fresh-instance.test.ts` | Stop at the pinned file-20 root, preserving the deliberately unscreened received job. |

### Auditor — 11 files

| Files | Change |
|---|---|
| `cases/before-the-call.ts`, `cases/who-it-is.ts`, `fixtures/the-growth.ts`, `fixtures/the-lists.ts`, `without-the-bench.test.ts` | 69 relations, 56 routines and 72 shared dependencies. |
| `cases/it-reads.ts`, `fixtures/the-kept-rows.ts`, `fixtures/the-rows.ts` | Five new tables planted and read inside the rollback-only transaction. Exact 27 totals and 30 targeted counts. |
| `fixtures/the-keepers.ts`, `fixtures/the-routines.ts`, `fixtures/the-writes.ts` | 25 keepers, all 47 truncate refusals, 12 new signatures and owner answers, two new identities. |

Independent inventory output:

```text
OK tables 52 keepers 25 reach 47 routines 56 house 51 plant counts 57
```

### Desk, law and runs — 17 files

| Files | Change |
|---|---|
| `desk/cases/budget.ts` | Exact protection boundaries. `13,161 + 6,160 + 80/81/82` preserves totals of 19,401, 19,402 and 19,403. |
| `desk/cases/pages.ts`, `slice.ts` | Fifteen sections, answer second, exact reading costs and isolated sections. |
| `desk/cases/rows-catalogue.ts`, `rows.ts`, `validation.ts` | Sixth partial index, answer row shape, replacement, body and worker refusal. |
| `desk/fixtures/desk.ts`, `slice.ts` | Locked fixture changes described above. |
| `desk/very-large-desk.test.ts` | 47 protected headings and 22 sheltered checks, exact omissions and recovery. |
| `law/cases/fixed.ts`, `rows.ts`, `runs/cases/rows.ts` | Screening references and expanded truncate closure. |
| `law/cases/questions.ts`, `story.ts`, `fixtures/screen.ts`, `on-a-fresh-instance.test.ts` | Real screening report, exact question event and alert, signed allowance, refusal without a question, refusal before an answer, and successful resume. |
| `law/without-the-bench.test.ts` | Exact 22-word catalogue. |

### Identity, separation and liveness — 15 files

| Files | Change |
|---|---|
| `identity/fixtures/the-decision.ts`, `the-start-up-list.ts` | Non-writing probes for all three writing doors, with complete argument names and fallback expectations. |
| `identity/cases/nothing-else-of-os.ts`, `the-door-over-http.ts`, `the-start-up-list.ts` | Four HTTP doors, exact signatures, binding checks, second account, anonymous and administrator refusals, invalid profiles and fallback. |
| `identity/the-ninth-file-on-a-fresh-instance.test.ts`, `the-way-in-on-a-fresh-instance.test.ts` | Delivery counts and current HTTP coverage. |
| `separation/expected/real.separation.txt` | 244 lines, including both new authenticated grants and their definer lines. |
| `separation/cases/attempts-other-direction.ts`, `text-clean.ts`, `text-definer.ts`, `text-real.ts` | Exact permission attempts, 57 definers, four exposed definers and all 12 new routine grants. |
| `liveness/cases/every-door-in-the-house-form.ts`, `the-chain-again.ts`, `on-a-fresh-instance.test.ts` | Both 51-function lists, five guards, repeated-run counts and five real sequences. |

### Snapshot and outside — 15 files

| Files | Change |
|---|---|
| `snapshot/expected/real.snapshot.txt`, `fixture.snapshot.txt` | Full catalogue and relevant function, vocabulary and ledger changes. |
| `snapshot/fixtures/the-chains.ts` | File 21, seven carried functions, five guards and both spellings of the eleven new screening doors. |
| `snapshot/fixtures/changes.ts` | Drop all 44 real-only doors before applying a fixture chain. |
| `snapshot/a-file-left-out.test.ts`, `without-the-bench.test.ts` | Fixture counts, ledger ordering and carried files. |
| `snapshot/cases/clean.ts`, `routines-policies-grants.ts`, `the-audit-reading.ts`, `the-fixture.ts`, `the-vocabulary-extension-outside.ts` | Fresh and repeated verdicts, seven carried search paths, function drops. |
| `outside/cases/pinned-limits.ts`, `the-build.ts`, `the-texts.ts`, `the-third-file-on-shapes.ts` | Root counts, schema list, dropped doors and identified signatures. |

### Historical delivery — 25 files

| Files | Change |
|---|---|
| `tells/cases/a-word-an-event-names.ts`, `the-catalogue.ts`, `the-log-kept.ts`, `the-triggers.ts` | New event words, references and complete truncate paths. |
| `tells/fixtures/the-catalogue.ts`, `the-function-files.ts`, `tells/without-the-bench.test.ts` | Explicit 22-word and 51-function inventories. |
| `tells/fixtures/at-file-20/{desk_headlines,desk_read,fn_desk_write,fn_part_open,job_open,job_transition,needs_sweep,part_transition}.sql`, `event_types.json` | Nine historical files pinned to `d489b2ff`. |
| `tells/fixtures/before-memory.ts` | Assemble historical roots through file 20. |
| `tells/fixtures/memory-at-delivery.ts`, `the-upgrade.ts` | Shared accepted-memory fixture, writer comparisons, cancellation before screening and complete delivery evidence. |
| `tells/the-log-over-file-fifteen-on-a-fresh-instance.test.ts` | Delivery through 0021. |
| `tells/the-claim-over-file-sixteen-on-a-fresh-instance.test.ts`, `the-desk-over-file-seventeen-on-a-fresh-instance.test.ts`, `the-memory-over-file-eighteen-on-a-fresh-instance.test.ts`, `the-birth-over-file-nineteen-on-a-fresh-instance.test.ts` | Retain open-work assertions through 0020, cancel before 0021, check final delivery. |
| `tells/the-screen-over-file-twenty-on-a-fresh-instance.test.ts` | New upgrade over a closed job, completed run, desk decision and accepted memory. Checks six original row writers, ledger, every row, sequences and final snapshot. |

Historical verification output:

```text
root 17 a65b357f 17 22 4
root 18 d9ef910e 18 27 4
root 19 8e8943d2 19 33 5
root 20 d489b2ff 20 39 5
ok
```

### Upgrade and remaining chain coverage — 24 files

| Files | Change |
|---|---|
| `upgrade/expected/a.rows.txt`, `b.rows.txt`, `b.snapshot.txt` | Seven sequence positions and the complete revised catalogue. |
| `upgrade/cases/after-c5.ts`, `the-texts.ts`, `clean.test.ts`, `upgraded.test.ts`, `fixtures/the-roots.ts` | Exact rows, sequence counts, fixture function list and ledger positions. |
| `principals/expected/real.clean.rows.txt`, `real.upgraded.rows.txt`, `real.upgrade.difference.txt` | Both new undrawn identity sequences. |
| `principals/cases/the-chain-again.ts`, `the-rows-after-a-clean-build.ts`, `on-a-fresh-instance.test.ts`, `upgraded.test.ts` | Five sequences and current delivery counts. |
| `workers/a-check-that-judges-no-standing-row-on-a-fresh-instance.test.ts` | Exact delivery of files 20 and 21 after examining the invalid historical rule. |
| `workers/fixtures/the-rows-that-stand.ts` | Delivery and snapshot counts. |
| `workers/the-change-over-rows-that-stand-on-a-fresh-instance.test.ts`, `the-owner-alone-and-what-stays-open-on-a-fresh-instance.test.ts`, `the-rows-that-stand-without-the-bench.test.ts` | Exact new sequence positions, setup verdict and ledger entry. |
| `shape/cases/the-vocabularies.ts`, `shape/the-owner-alone-and-the-vocabularies-on-a-fresh-instance.test.ts` | Repeated and fresh chain counts. |
| `bench/the-ceo-step-proves-what-it-binds.test.ts`, `clock/on-a-platform-closed-to-public.test.ts` | Delivery over files eight and five. |

## 4. Contract gaps and engineering decisions

- **Birth setup.** A birth-specific wrapper calls `ready` once. The original plain scene remains available for earlier refusals and halal's own cases.
- **N21.** A screen-only type permits the final open part to finish while its question remains pending.
- **N26.** The routed race operates on the screening part. The working race retains both independent work parts after screening.
- **C8.** The screener's principal is removed within that case to retain the active-agent-without-principal refusal.
- **Desk dependencies.** A screening report supplies no desk result. Its dependency therefore occupies a missing-result position or produces an omission notice. D11 protects 68 rows when no answer stands.
- **Law.** The law fixture retains its established staged run to isolate other ready work. Reports, ruling reads and signed decisions use their real doors.
- **Historical upgrades.** Files 16–19 preserve their open-work observations before cancellation. The birth migration stops at file 20. The new migration uses a closed job.
- **Separation.** The separation reader excludes grants between chain roles. Both engine grants and the eight owner-only routines are checked against exact snapshot grant lists.
- **Auditor.** The owner’s all-NULL probes expect `23502` on `screenings.what` for `fn_screen_keep` and `22023` from `fn_screen` for `fn_order_screened`. These need bench confirmation.
- **Size.** The 20,000-byte limit was applied to handwritten code. The three canonical snapshots and the existing single separation data text remain whole.
- **File readers.** Memory's existing reader already examines every SQL file. It passed unchanged. The birth reader gained explicit first-parts call and ordering controls.
- **Craft.** Changed lines were reviewed against the twelve design smells. Shared setup, migration evidence and HTTP probes were factored into fixtures. Exact expected lists remain explicit.

## 5. Outstanding instance verification

**[Complete ordered list of 49 instance-dependent files](</tmp/p25-moved-files.txt>)**

The file contains one relative name per line without `.test.ts`, as requested. The first ten runs are:

```text
snapshot/on-a-fresh-instance
tells/the-screen-over-file-twenty-on-a-fresh-instance
birth/on-a-fresh-instance
birth/needs-on-a-fresh-instance
birth/desk-on-a-fresh-instance
birth/tables-on-a-fresh-instance
law/on-a-fresh-instance
auditor/on-a-fresh-instance
desk/on-a-fresh-instance
desk/very-large-desk
```

The catalogue spellings, historical delivery, new claims and lock races, HTTP responses, rollback plant and large-desk arithmetic remain unverified on PostgreSQL.

**Scope disclosure.** A higher-priority session instruction required three replacements in `work/STATE.md`, despite the brief reserving that file for the lead. I restricted them to piece 25's existing status statements. The board, `db/`, `foundation/tests/halal/`, locks and generator were untouched.

Nothing was staged or committed. The lead retains live verification, audit, lock regeneration and commit.