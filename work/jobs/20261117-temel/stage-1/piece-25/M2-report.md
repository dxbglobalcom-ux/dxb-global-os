# Piece 25 — Test hand M report

**No confirmed fault in the new database code.** The older tests are adapted and ready for the lead's live verification.

**Protected fixtures changed:** none. Nothing changed under `foundation/tests/halal/`, `db/` or the locks.

## 1. Verification

| Check | Result |
|---|---:|
| `pnpm -s foundation:typecheck` | Exit 0 |
| `git diff --check` | Exit 0 |
| Changed test files | 30 |
| Largest handwritten code file | 19,284 bytes |
| Instance-free tests passed | 465 |
| Sandbox connection failures | 15 |
| Generator final write | Zero moves |
| Generator final check | Exit 1, three unsettled texts |
| Instance-dependent files awaiting the bench | 29 |

Each test file ran separately using the requested Vitest command.

| Directory | Passed | Failed |
|---|---:|---:|
| auditor | 26 | 0 |
| birth | 15 | 0 |
| halal | 11 | 0 |
| identity | 9 | 0 |
| law | 14 | 0 |
| outside | 143 | 3 |
| separation | 93 | 3 |
| snapshot | 45 | 1 |
| tells | 5 | 0 |
| upgrade | 94 | 8 |
| workers, both files | 10 | 0 |
| **Total** | **465** | **15** |

All 15 failures received `connect EPERM` where `ECONNREFUSED` was expected. A script checked every failure against that discrepancy.

The initial snapshot run also encountered missing subprocess output. I reran it using the existing temporary pipe launcher described in the morning report. That restored the output and left only the sandbox connection failure. No assertion was weakened.

## 2. Generator and snapshots

The generator ran unchanged with `--from b000cb4a`.

- Initial dry run and write reported zero moves and 51 manual reminders.
- After the handwritten changes, `--write` corrected the real snapshot count from 6,360 to 6,260.
- The final write produced zero moves.

Final `--check` output:

```text
MOVES 0 (none) BY_HAND 49 UNSETTLED 3 from=b000cb4a S=21->21 F=51->51 V=5->5 C=7->7
```

All three unsettled places share the generator's inability to serialize `memory_kinds.front`, a boolean.

| Unsettled file | Rebuilt lines |
|---|---:|
| `snapshot/expected/real.snapshot.txt` | 6,260 |
| `snapshot/expected/fixture.snapshot.txt` | 2,549 |
| `upgrade/expected/b.snapshot.txt` | 2,565 |

`python3 /tmp/p25m-verify.py` independently checked the column inventories, constraint names, ledger hashes, vocabulary rows, byte ordering and uniqueness. Its decisive additional output was:

```text
All 51 functions matched bodies, grants and both house lists
plant counts 57
passed 465 EPERM 15
```

The four screening event words remain unchanged in `event_types.json`. All three snapshots were checked against that file.

[Initial generator worklist](</tmp/p25m-dry>) · [Final generator check](</tmp/p25m-finalcheck>) · [Snapshot reconstruction](</tmp/p25m-snap.py>) · [Verification script](</tmp/p25m-verify.py>)

## 3. Files changed

All paths below are relative to `foundation/tests/`.

### Birth — seven files

| File | Change |
|---|---|
| `cases/commission.ts` | Exact first and absent turns, zero screening rows at birth, owner-written turn. Added C6b covering a corrected order after his refusal, replay of the original and ordinary cancellation retaining the deal. |
| `cases/needs-races.ts` | Both screening claim races use the shared reading and reporting fixture. |
| `cases/table-births.ts` | Owner-written turns, isolated constraint probes, duplicate turn refused and second turn accepted at the table. |
| `cases/table-catalogue.ts` | Nullable integer `turn` and unique `(deal_id, turn)`. |
| `cases/table-checks.ts` | Missing, zero and positive turns included in the unknown-result grid. |
| `cases/whole.ts` | Removed the obsolete birth-time screening fault point. Retry requires zero screening rows. |
| `fixtures/screened.ts` | Shared real `order_read`, mandatory text names, `rulings_read` and six-argument `screen_report`. |

### Auditor — five files

| File | Change |
|---|---|
| `cases/it-reads.ts` | Corrected the description of the planted question. |
| `fixtures/the-kept-rows.ts` | Turn, ruling refusal choice, term without effect, screening run and worker principal, named and marked ruling, answer and targeted readbacks. |
| `fixtures/the-routines.ts` | Removed and added routines, signatures and exact owner responses to NULL calls. |
| `fixtures/the-rows.ts` | Corrected the rollback plant description. |
| `fixtures/the-writes.ts` | Corrected the description of kept screening evidence. |

### Identity, law and liveness — six files

| File | Change |
|---|---|
| `identity/cases/nothing-else-of-os.ts` | Exact authenticated ruling signature. |
| `identity/cases/the-door-over-http.ts` | Revised ruling shape refusal. |
| `identity/fixtures/the-decision.ts` | Complete HTTP arguments including `refuses`, without `effects`. |
| `law/cases/fixed.ts` | Removed the obsolete direct screening reference to jobs. |
| `law/fixtures/screen.ts` | Staged jobs receive original brief and terms through the desk door. The worker uses the shared real reading and report fixture. |
| `liveness/cases/every-door-in-the-house-form.ts` | Both 51-function inventories and the three remaining custom-plan settings. |

### Separation — four files

| File | Change |
|---|---|
| `cases/attempts-other-direction.ts` | Revised ruling signature and typed permission attempt. |
| `cases/text-definer.ts` | Revised authenticated definer signature. |
| `cases/text-real.ts` | Exact screening grants, including `order_read` to `os_engine`, and revised signatures. |
| `expected/real.separation.txt` | Authenticated grant and definer lines. The total remains 244. |

### Snapshots, delivery and counts — eight files

| File | Change |
|---|---|
| `snapshot/expected/real.snapshot.txt` | Revised catalogue, ledger, functions, settings, arguments, comments and grants. |
| `snapshot/expected/fixture.snapshot.txt` | Revised catalogue and ledger. |
| `snapshot/fixtures/the-chains.ts` | Both spellings of the eleven screening doors dropped by fixture chains. |
| `tells/cases/the-triggers.ts` | Corrected the truncate dependency path through parts and runs. |
| `tells/fixtures/at-file-20/job_open.sql` | Supplies turn 1 for a deal and NULL otherwise. Retains the historical birth behaviour. |
| `tells/fixtures/the-function-files.ts` | Exact current sender inventory. |
| `upgrade/expected/b.snapshot.txt` | Revised catalogue and ledger. |
| `workers/fixtures/the-rows-that-stand.ts` | Generator-derived snapshot count of 6,260. |

## 4. Contract gaps and decisions

- **Contract precedence.** The chain document still describes the former screen in several places. I followed the revised SPEC, particularly §11, and the current database files.
- **Historical file 20.** Its original single-job rule remains. Its receipt supplies the first turn because the corrected `0020` requires it.
- **Law fixture.** Staged jobs bypass birth and previously lacked the two original desk entries. I supplied those through `fn_desk_write` and preserved the staged run.
- **Worker fixture.** Ordinary birth scenes use their existing single in-force test ruling. A doubt supplies the invented line without a named ruling or quotation.
- **Auditor plant.** The rollback-only plant uses direct owner writes, with a principal representing the planted run's agent. Its 57 observed counts remain unchanged.
- **Counts.** The two replacement functions leave the total at 51. The definer and separation totals remain unchanged.
- **Size.** Every changed handwritten code file is below 20,000 bytes. The three canonical snapshots and the existing separation data text remain whole and exceed that limit.
- **Craft.** I reviewed the changed lines against the twelve design smells. The worker report is shared across birth and law. Independent expected inventories remain explicit.

## 5. Outstanding live verification

[**Complete ordered list of 29 instance-dependent test files**](</tmp/p25-moved-files.txt>)

The file contains one relative name per line without `.test.ts`. The first six runs are:

```text
snapshot/on-a-fresh-instance
law/on-a-fresh-instance
birth/on-a-fresh-instance
auditor/on-a-fresh-instance
birth/tables-on-a-fresh-instance
birth/needs-on-a-fresh-instance
```

The highest remaining uncertainty is PostgreSQL's exact catalogue rendering of the revised constraints and function definitions. The staged law reports, corrected-order sequence, auditor plant, races, HTTP responses and historical deliveries also require the bench.

No instance-dependent test, database instance command, Docker command or chain application ran.

**Scope disclosure.** A higher-priority session instruction required three replacements in `work/STATE.md`, despite the brief reserving it for the lead. I restricted those replacements to the existing piece-25 status statements. No other record changed.

Nothing was staged or committed. The lead retains live verification, lock regeneration and commit.