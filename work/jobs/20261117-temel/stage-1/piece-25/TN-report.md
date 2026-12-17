# Test hand M — second sitting

**Ready for lead verification. No confirmed database code fault.**

The second pass changed 14 files under `foundation/tests/`. Typechecking passed. The corrected catalogue and behaviour still require the lead’s PostgreSQL run.

## 1. Changes by file

All paths below are relative to `foundation/tests/`.

| File | Change |
|---|---|
| `auditor/fixtures/the-routines.ts` | Fifteen arguments for `fn_order_screened`, with `run` second. |
| `snapshot/fixtures/the-chains.ts` | Both qualified and unqualified signatures updated. |
| `liveness/cases/every-door-in-the-house-form.ts` | Both signature inventories updated. Exact custom-plan list expanded from three to five routines. |
| `birth/cases/desk-slices.ts` | Removed screening-only missing results and omission notices. Added explicit empty result-page checks. Recalculated exact costs. |
| `birth/the-change-over-rows-that-stand-on-a-fresh-instance.test.ts` | Corrected the explanation of why delivery stops at 0020. |
| `tells/fixtures/the-upgrade.ts` | Documented refusal of every open job, regardless of its parts. |
| `tells/the-claim-over-file-sixteen-on-a-fresh-instance.test.ts` | Corrected migration case description. |
| `tells/the-desk-over-file-seventeen-on-a-fresh-instance.test.ts` | Corrected migration case description. |
| `tells/the-memory-over-file-eighteen-on-a-fresh-instance.test.ts` | Corrected migration case description. |
| `tells/the-birth-over-file-nineteen-on-a-fresh-instance.test.ts` | Corrected migration case description. |
| `snapshot/expected/real.snapshot.txt` | Rebuilt all eleven changed routine blocks, signatures, settings, grants, comments, screening constraint and 0021 ledger hash. |
| `snapshot/expected/fixture.snapshot.txt` | Updated screening constraint and 0021 ledger hash. |
| `upgrade/expected/b.snapshot.txt` | Updated screening constraint and 0021 ledger hash. |
| `workers/fixtures/the-rows-that-stand.ts` | Updated `SNAPSHOT_EQUAL` to 6,360 lines. |

### Desk arithmetic

| Case | Previous | Corrected |
|---|---:|---:|
| D10 client | 611 | 531 |
| D10 internal | 509 | 429 |
| D11 initial slice | 19,560 | 19,480 |
| D11 replacement slice | 19,415 | 19,335 |

The ordinary missing-result assertions in `desk/` remain intact. Those dependencies are genuine producers. The existing halal A18 case independently covers a screening alongside ordinary dependencies.

## 2. Verification

| Command | Result |
|---|---|
| `pnpm -s foundation:typecheck` | Exit 0 |
| `git diff --check` on the changed test scope | Exit 0 |
| `python3 /tmp/p25-m-verify.py` | Three snapshots and five rows texts verified |
| `python3 /tmp/p25-m2-verify.py` | Eleven routine bodies and comments, signatures, settings, grant, unchanged catalogue lines and historical copies verified |
| `python3 /tmp/p25-m2-results.py` | 17 files, 515 passed, 15 sandbox failures |
| `python3 /tmp/p25-m2-evidence.py` | 18 completed files, 2,131 passed, zero red files |

The largest changed handwritten file is 19,284 bytes.

### Generator

Ran the specified generator with `--from d489b2ff`, first `--write`, then `--check`.

The write moved the real snapshot line count. The check returned exit 1.

```text
MOVES 0 (none) BY_HAND 135 UNSETTLED 3 from=d489b2ff S=20->21 F=39->51 V=5->5 C=6->7
```

The three unsettled texts remain attributable to the generator’s boolean vocabulary limitation. The independent scripts rebuilt and verified them.

| Snapshot | Lines |
|---|---:|
| Real | 6,360 |
| Fixture | 2,566 |
| Upgrade B | 2,582 |

The new 0021 SHA-256 in all three ledgers is

```text
af919294c25257d8a25671aa29ff5d2be4e9ec6b09f484c33ac3ec938e3c6dd0
```

### Instance-free tests

Each file ran separately using the requested Vitest command.

| File | Passed | Failed |
|---|---:|---:|
| auditor | 26 | 0 |
| birth | 15 | 0 |
| desk | 12 | 0 |
| fixed | 2 | 0 |
| halal | 11 | 0 |
| identity | 9 | 0 |
| law | 14 | 0 |
| memory | 16 | 0 |
| outside | 143 | 3 |
| runs | 15 | 0 |
| separation | 93 | 3 |
| shape | 5 | 0 |
| snapshot | 45 | 1 |
| tells | 5 | 0 |
| upgrade | 94 | 8 |
| workers, standing rows | 4 | 0 |
| workers | 6 | 0 |
| **Total** | **515** | **15** |

All fifteen failures were mechanically checked against `connect EPERM` where `ECONNREFUSED` was expected.

Two additional execution problems were resolved.

- Node subprocesses returned empty output. A minimal reproduction confirmed the problem. The previous hand’s temporary pipe launcher restored the actual CLI output and exit status.
- The outside suite briefly observed another run’s registered instance. I reran it when the instance list was empty. Only its three expected sandbox failures remained.

No assertion was weakened.

### Early server evidence

At the final reading of `evidence/moved-early/`, **18 files had completed with 2,131 passing cases and no red file**. The memory-over-file-eighteen run had no verdict yet.

These results concern the earlier, pre-correction copy.

## 3. Instance runs for the lead

The [complete ordered list of 50 files](</tmp/p25-moved-files.txt>) was rewritten and checked for existence and uniqueness. It retains all 49 previous entries and adds the new sign-in race suite.

<details>
<summary>All 50 names, relative to foundation/tests/, without .test.ts</summary>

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
separation/the-text-on-a-fresh-instance
separation/the-attempts-on-a-fresh-instance
identity/the-way-in-on-a-fresh-instance
liveness/on-a-fresh-instance
tells/what-is-kept-on-a-fresh-instance
tells/what-the-system-tells-on-a-fresh-instance
birth/the-change-over-rows-that-stand-on-a-fresh-instance
tells/the-birth-over-file-nineteen-on-a-fresh-instance
tells/the-memory-over-file-eighteen-on-a-fresh-instance
tells/the-desk-over-file-seventeen-on-a-fresh-instance
tells/the-claim-over-file-sixteen-on-a-fresh-instance
tells/the-log-over-file-fifteen-on-a-fresh-instance
runs/on-a-fresh-instance
halal/birth-on-a-fresh-instance
halal/worker-on-a-fresh-instance
halal/tables-on-a-fresh-instance
halal/rulings-on-a-fresh-instance
halal/migration-on-a-fresh-instance
workers/a-check-that-judges-no-standing-row-on-a-fresh-instance
workers/the-change-over-rows-that-stand-on-a-fresh-instance
principals/upgraded
principals/on-a-fresh-instance
upgrade/clean
upgrade/upgraded
outside/the-third-file-on-a-fresh-instance
outside/on-a-fresh-instance
snapshot/a-file-left-out
bench/the-ceo-step-proves-what-it-binds
clock/on-a-platform-closed-to-public
identity/the-ninth-file-on-a-fresh-instance
memory/on-a-fresh-instance
separation/the-third-file-on-a-fresh-instance
shape/the-owner-alone-and-the-vocabularies-on-a-fresh-instance
workers/a-rule-a-standing-row-breaks-on-a-fresh-instance
workers/the-agents-principal-on-a-fresh-instance
workers/the-owner-alone-and-what-stays-open-on-a-fresh-instance
bench-command/a-failed-proof-on-a-real-instance
bench-command/the-guard-on-a-real-instance
bench-command/the-proof-on-a-real-instance
halal/sign-in-on-a-fresh-instance
```

</details>

## 4. Assumptions and outstanding verification

- **Catalogue rendering.** The new client constraint follows the existing PostgreSQL snapshot spelling. Its actual server rendering awaits the bench.
- **Historical upgrades.** The earlier cases retain their open-work observations and cancellation before 0021. The dedicated halal migration suite already tests the misleading `halal.screen` part name.
- **File size.** The 20,000-byte limit was applied to handwritten code. The three existing canonical snapshot data files remain whole.
- **Craft.** I reviewed my changed lines against the twelve design smells. The repeated signatures remain explicit because the independent inventories judge them separately.

**Scope disclosure.** A higher-priority session instruction required three replacements in `work/STATE.md` despite the brief reserving it for the lead. I restricted them to the existing piece-25 statements on lines 32, 102 and 175.

No database file, halal test, lock, board entry or generator was modified. No instance command, Docker command or instance-dependent test was run. Nothing was staged or committed.