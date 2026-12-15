# Piece 21 — Test hand M

**Implementation complete. Database verification remains with the lead.**

Changed 58 files under `foundation/tests/`, including five new files. No changes to `db/`, `runs/`, `law/`, locks or the generator. Nothing staged or committed.

## Verification

| Check | Result |
|---|---|
| `pnpm -s foundation:typecheck` | Passed, exit 0 |
| Generator first write | 722 moves, 198 BY HAND, 0 unsettled |
| Generator second write | One line-count correction |
| Generator final `--check` | `MOVES 0 (none) BY_HAND 125 UNSETTLED 0`, exit 0 |
| `git diff --check` | Passed |
| Independent snapshot and fixture checks | Passed |
| Hand-written code size | Largest file 19,567 bytes |
| Nine instance-free test files | 416 passed, 15 sandbox connection failures |

### Instance-free tests

Each ran separately with `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts <file>`.

| File | Passed | Failed |
|---|---:|---:|
| `auditor/without-the-bench.test.ts` | 26 | 0 |
| `tells/without-the-bench.test.ts` | 5 | 0 |
| `workers/the-rows-that-stand-without-the-bench.test.ts` | 4 | 0 |
| `workers/without-the-bench.test.ts` | 6 | 0 |
| `fixed/without-the-bench.test.ts` | 2 | 0 |
| `snapshot/without-the-bench.test.ts` | 45 | 1 |
| `outside/without-the-bench.test.ts` | 143 | 3 |
| `upgrade/without-the-bench.test.ts` | 94 | 8 |
| `separation/without-the-bench.test.ts` | 91 | 3 |

The initial subprocess-based runs lost stdout and stderr. I reproduced this independently with Node's `execFile`, then restored output transport through ordinary pipes using a temporary launcher under `/tmp`. The four affected files ran again with that launcher. All remaining failures were `connect EPERM` where the tests expected `ECONNREFUSED`. No assertion or product code was changed to accommodate the sandbox.

## R2 §5 — A through H

| Item | Work and evidence |
|---|---|
| **A — Chain counts** | Updated 48 generator-controlled spellings and the accompanying hand-written descriptions. Real chain has 17 schema files, 22 functions and four vocabularies. Fixture function count remains eight. Final generator check passed. |
| **B — Snapshot length** | `workers/fixtures/the-rows-that-stand.ts` now expects `SNAPSHOT_EQUAL lines=2768`. Confirmed with `wc -l` and the generator. |
| **C — Fixture positions** | Shifted fixture ledger entries and their assertions. Files 9003, 9004, 9005 and 9006 occupy positions 18–21. The instance-free ledger and fixture comparisons passed. |
| **D — Schema hash** | All three snapshots contain `0017-runs-and-the-claim.sql` at position 17 with SHA-256 `ebf131795e379a05807ed24dfc2fafdfd232d3ad9ca40dbdafcaee46897a3d3d`. Independently checked every real schema hash in all three texts. |
| **E — Catalogue and bodies** | Added the four tables, new columns, constraints, indexes, triggers, comments and grants. Verified the fourteen affected function bodies against their SQL files, settings, signatures, comments and grants. Exactly nine new engine grants. |
| **F — Lists and plant** | Updated the fixture roots, dropped doors, house-form lists, definer count, auditor lists, owner answers, kept plant, truncate reach, function-file list and file-11 exclusion list. Auditor now covers 47 relations, 27 functions and 50 shared dependencies. Vocabulary remains thirteen words. |
| **G — Signatures** | Moved the writer and transition signatures, calls, grant controls and expected event rows. Checked the affected `law/` and `runs/` spellings read-only. Their current versions already carry `run`. |
| **H — Guards** | `0017` does not redefine `fn_moved`, `fn_fixed` or `fn_keep`. Their function files are byte-equal to `d10deeff`. Fixed and tells instance-free guard checks passed. |

### Snapshot inventory

The independent script verified identical additions for the table catalogue across all three texts, byte ordering, unique lines and ledger hashes.

| Text | Lines |
|---|---:|
| `snapshot/expected/real.snapshot.txt` | 2,768 |
| `snapshot/expected/fixture.snapshot.txt` | 1,823 |
| `upgrade/expected/b.snapshot.txt` | 1,839 |

Each carries 41 new column lines, 35 constraints, eight indexes, eleven enabled-A triggers, 32 relation grants, four relations and four table comments.

The three conditional triggers use `WHEN ((old.ended_at IS NOT NULL))`. The real text additionally carries the eleven new functions and the changed three, including `run_claim`'s `lock_timeout=1s`.

No change was needed in the outside, separation or existing rows texts. The new objects and grants stay within the covered side. File 17 seeds no rows or sequences.

## Files changed

All paths below are relative to `foundation/tests/`.

**Auditor**

- `auditor/cases/before-the-call.ts` — catalogue counts.
- `auditor/cases/it-reads.ts` — nine empty kept tables, nineteen planted and rollback counts, definition count.
- `auditor/cases/who-it-is.ts` — relation and function counts.
- `auditor/fixtures/the-keepers.ts` — four keepers and the additional cascades.
- `auditor/fixtures/the-kept-rows.ts` — engine, run, attempt and call alongside existing rows in the rollback-only transaction.
- `auditor/fixtures/the-lists.ts` — relations, shared dependencies and routine exports.
- `auditor/fixtures/the-routines.ts` — **new**, extracted routine list and signatures to stay below the byte ceiling.
- `auditor/fixtures/the-rows.ts` — model and tool parent keys.
- `auditor/fixtures/the-writes.ts` — eleven owner-call answers.
- `auditor/without-the-bench.test.ts` — catalogue descriptions.

**Chain verdicts and current-chain descriptions**

- `bench/the-ceo-step-proves-what-it-binds.test.ts`
- `clock/on-a-platform-closed-to-public.test.ts`
- `identity/the-ninth-file-on-a-fresh-instance.test.ts`
- `liveness/cases/the-chain-again.ts`
- `liveness/on-a-fresh-instance.test.ts`
- `principals/cases/the-chain-again.ts`
- `principals/on-a-fresh-instance.test.ts`
- `principals/upgraded.test.ts`
- `separation/cases/text-clean.ts`
- `shape/cases/the-vocabularies.ts`
- `shape/the-owner-alone-and-the-vocabularies-on-a-fresh-instance.test.ts`
- `workers/the-change-over-rows-that-stand-on-a-fresh-instance.test.ts`
- `workers/the-owner-alone-and-what-stays-open-on-a-fresh-instance.test.ts`

**Doors, outside and separation**

- `liveness/cases/every-door-in-the-house-form.ts` — both complete verdict lists.
- `outside/cases/pinned-limits.ts` — extended root count.
- `outside/cases/the-build.ts` — real and fixture verdicts, seventeen dropped doors.
- `outside/cases/the-texts.ts` — further root's schema list.
- `outside/cases/the-third-file-on-shapes.ts` — real function identities and verdict.
- `separation/cases/text-definer.ts` — 28 definers, including the eleven new routines.

**Snapshots and upgrades**

- `snapshot/a-file-left-out.test.ts` — verdicts and omitted file's ledger position.
- `snapshot/cases/clean.ts` — real verdict.
- `snapshot/cases/routines-policies-grants.ts` — fixture verdict.
- `snapshot/cases/the-fixture.ts` — dropped doors and fixture verdict.
- `snapshot/cases/the-vocabulary-extension-outside.ts` — fixture verdict.
- `snapshot/expected/fixture.snapshot.txt` — catalogue and ledger.
- `snapshot/expected/real.snapshot.txt` — catalogue, ledger and functions.
- `snapshot/fixtures/changes.ts` — seventeen explicit drops.
- `snapshot/fixtures/the-chains.ts` — schema list and both spellings of the affected doors.
- `snapshot/without-the-bench.test.ts` — ledger ranges.
- `upgrade/cases/the-texts.ts` — positions and root descriptions.
- `upgrade/clean.test.ts` — clean and further-root verdicts.
- `upgrade/expected/b.snapshot.txt` — catalogue and ledger.
- `upgrade/fixtures/the-roots.ts` — file 9006's position.
- `upgrade/upgraded.test.ts` — successive fixture verdicts.
- `workers/fixtures/the-rows-that-stand.ts` — delivery verdict and snapshot length.
- `workers/the-rows-that-stand-without-the-bench.test.ts` — file 17 excluded from the file-11 root.

**Events, keepers and the file-16 upgrade**

- `tells/cases/an-events-rules.ts` — whole event with `run_id`.
- `tells/cases/nobody-but-the-owner.ts` — writer signature, column sweep and grant control.
- `tells/cases/the-log-kept.ts` — recursive ancestors, kept leaves and complete explicit truncate list.
- `tells/cases/the-triggers.ts` — whole event with `run_id`.
- `tells/cases/what-the-owner-can-still-do.ts` — tools cascade refusal and preserved positive RESTRICT control.
- `tells/fixtures/the-writer.ts` — ninth argument and whole event.
- `tells/the-log-over-file-fifteen-on-a-fresh-instance.test.ts` — two-file delivery, old signature retained at file 15, new signature and null run afterward.
- `tells/without-the-bench.test.ts` — twenty-two filenames, revoke and planted grant.
- `tells/the-claim-over-file-sixteen-on-a-fresh-instance.test.ts` — **new**, refusal and successful upgrade cases.
- `tells/fixtures/at-file-16/fn_event.sql` — **new**, exact file-16 writer.
- `tells/fixtures/at-file-16/job_transition.sql` — **new**, exact file-16 job door.
- `tells/fixtures/at-file-16/part_transition.sql` — **new**, exact file-16 part door.

## Assumptions and decisions

- The upgrade uses one fresh instance for two ordered cases. A genuine file-16 transition makes the part `working`. The refusal checks the complete ledger including transaction identities, snapshot, rows, sequence and messages. The file-16 door then returns the same part to `ready`, and the successful upgrade checks every earlier row, `attempts=0`, `cap=3`, null event runs and the full current snapshot.
- The three replaced function files are preserved as byte-identical test fixtures from the supplied current-build baseline `d10deeff`. This lets the locked test run without Git history.
- The upgrade asserts the chain library's complete structured outcomes. This preserves exact applied filenames and counts without introducing an unregistered CLI spelling into the generator.
- The tools cascade now reaches `tool_calls`. The original positive control removes only that new foreign-key path inside its rolled-back transaction. The original tool guard and RESTRICT grant remain in force.
- The auditor's plant writes an ended outage run and one attempt and call. Its removable parent rows stay outside the rollback-only transaction, as before.
- The generator deliberately leaves the three functions using additional numeric types for hand derivation. I supplied their catalogue and body lines from the SQL files, snapshot reader and T-report. No generator defect was established.
- The three required snapshot data files exceed 20,000 bytes by design. Every changed hand-written code file stays below the ceiling.
- Applied the twelve-smell review to my changes. The routine-list split addresses the size and responsibility issue. Repeated expected spellings remain where the independent locked assertions require them.

## ⚠ Unverified — lead's instance runs

The live PostgreSQL catalogue spellings, first keeper reached at runtime, owner refusals and upgrade behaviour remain unverified. In particular, the server's deparsing of the new checks and function identities needs the first snapshot run.

The following 27 instance files were identified from changed files and their import dependencies. Recommended fault-first order:

```text
01 snapshot/on-a-fresh-instance.test.ts
02 tells/the-claim-over-file-sixteen-on-a-fresh-instance.test.ts
03 auditor/on-a-fresh-instance.test.ts
04 tells/what-is-kept-on-a-fresh-instance.test.ts
05 tells/the-log-over-file-fifteen-on-a-fresh-instance.test.ts
06 tells/what-the-system-tells-on-a-fresh-instance.test.ts
07 outside/the-third-file-on-a-fresh-instance.test.ts
08 liveness/on-a-fresh-instance.test.ts
09 separation/the-text-on-a-fresh-instance.test.ts
10 snapshot/a-file-left-out.test.ts
11 upgrade/clean.test.ts
12 upgrade/upgraded.test.ts
13 outside/on-a-fresh-instance.test.ts
14 workers/the-change-over-rows-that-stand-on-a-fresh-instance.test.ts
15 workers/a-rule-a-standing-row-breaks-on-a-fresh-instance.test.ts
16 workers/a-check-that-judges-no-standing-row-on-a-fresh-instance.test.ts
17 workers/the-owner-alone-and-what-stays-open-on-a-fresh-instance.test.ts
18 workers/the-agents-principal-on-a-fresh-instance.test.ts
19 principals/upgraded.test.ts
20 principals/on-a-fresh-instance.test.ts
21 shape/the-owner-alone-and-the-vocabularies-on-a-fresh-instance.test.ts
22 separation/the-attempts-on-a-fresh-instance.test.ts
23 separation/the-third-file-on-a-fresh-instance.test.ts
24 identity/the-ninth-file-on-a-fresh-instance.test.ts
25 bench/the-ceo-step-proves-what-it-binds.test.ts
26 clock/on-a-platform-closed-to-public.test.ts
27 bench-command/the-proof-on-a-real-instance.test.ts
```

No instance command, Docker command or instance-dependent test was run. The lead retains the bench, lock regeneration, independent audit and commit.