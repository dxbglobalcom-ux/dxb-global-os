# Piece 24 — Test hand M, second sitting

**Ready for lead verification. No confirmed fault in the database code.** PostgreSQL verification remains outstanding.

I changed 17 files under `foundation/tests/`. No changes to `db/`, `birth/`, locks or the generator. Nothing staged or committed.

## 1. Verification

| Check | Result |
|---|---|
| `pnpm -s foundation:typecheck` | Passed, exit 0 |
| `git diff --check` | Passed, exit 0 |
| Generator `--write` | One snapshot line-count correction |
| Generator `--check` | 0 moves, 95 BY HAND, 3 unsettled |
| Independent snapshot verification | 3 texts, 0 moves, 0 unresolved |
| Both house-form lists | 39 functions each |
| Historical file-19 copies | Passed |
| Instance-free tests | 512 passed, 15 sandbox failures |
| Largest changed handwritten file | 19,278 bytes |

### Generator

I ran the specified generator with `--from 8e8943d2`, first `--write`, then `--check`.

```text
MOVES 0 (none) BY_HAND 95 UNSETTLED 3 from=8e8943d2 S=19->20 F=33->39 V=5->5 C=5->6
```

The three outstanding checks are the known boolean vocabulary limitation in `memory_kinds.front`.

I rebuilt the affected snapshot lines using a temporary script, then independently checked the generator's derivation with boolean support and the additional argument types in memory.

```text
extended reader 3 texts 0 moves 0 unresolved
house list 1 39
house list 2 39
birth door signatures OK
file 19 copies OK
```

The repository generator remains unchanged.

| Snapshot | Lines |
|---|---:|
| `snapshot/expected/real.snapshot.txt` | 5,249 |
| `snapshot/expected/fixture.snapshot.txt` | 2,351 |
| `upgrade/expected/b.snapshot.txt` | 2,367 |

All three contain the new 0020 SHA-256.

```text
01d63790ffb704b2ed9482431bc4ba558c3b167a556bfacce240d6422fb7111b
```

### Instance-free tests

I ran each file separately with the requested Vitest command.

| File | Passed | Failed |
|---|---:|---:|
| `auditor/without-the-bench.test.ts` | 26 | 0 |
| `desk/without-the-bench.test.ts` | 12 | 0 |
| `fixed/without-the-bench.test.ts` | 2 | 0 |
| `identity/without-the-bench.test.ts` | 9 | 0 |
| `law/without-the-bench.test.ts` | 14 | 0 |
| `memory/without-the-bench.test.ts` | 16 | 0 |
| `outside/without-the-bench.test.ts` | 143 | 3 |
| `passes/function-files-hold-their-function.test.ts` | 24 | 0 |
| `runs/without-the-bench.test.ts` | 15 | 0 |
| `separation/without-the-bench.test.ts` | 92 | 3 |
| `shape/without-the-bench.test.ts` | 5 | 0 |
| `snapshot/without-the-bench.test.ts` | 45 | 1 |
| `tells/without-the-bench.test.ts` | 5 | 0 |
| `upgrade/without-the-bench.test.ts` | 94 | 8 |
| `workers/the-rows-that-stand-without-the-bench.test.ts` | 4 | 0 |
| `workers/without-the-bench.test.ts` | 6 | 0 |
| **Total** | **512** | **15** |

All 15 failures received `connect EPERM` where `ECONNREFUSED` was expected. All six empty-instance checks passed.

The first subprocess runs lost stdout and stderr. I reproduced that independently with Node's `execFile`, then reused the previous hand's temporary ordinary-pipe launcher for the four affected suites. The output was restored. No assertion was weakened.

## 2. Files changed

Paths are relative to `foundation/tests/`.

| File | Change |
|---|---|
| `auditor/fixtures/the-kept-rows.ts` | Three-column signed need |
| `auditor/fixtures/the-routines.ts` | Fourteen-argument `fn_part_open` |
| `desk/very-large-desk.test.ts` | New ten-call performance regression case for both reading doors |
| `fixed/cases/a-removal.ts` | Restored single-column tool foreign key and revised need |
| `fixed/cases/always.ts` | Exact `books_signed` trigger and forged signing transaction refusal under replica mode |
| `law/cases/questions.ts` | Open-part refusal and completed-work release with a withdrawn tool |
| `liveness/cases/every-door-in-the-house-form.ts` | Both signature lists and exact custom-plan settings |
| `snapshot/expected/fixture.snapshot.txt` | Signing guard, trigger, keys, columns, comment and ledger |
| `snapshot/expected/real.snapshot.txt` | Complete revised catalogue, eight changed function files and settings |
| `snapshot/fixtures/the-chains.ts` | Both spellings of the fourteen-argument signature |
| `upgrade/expected/b.snapshot.txt` | Revised shared catalogue and ledger |
| `workers/cases/the-grants.ts` | Wall changed with grants beside a signed need, with full read-back |
| `workers/cases/what-a-book-needs.ts` | Three-column needs, missing seat, null seat and impossible pair refusal |
| `workers/cases/what-stays-open-once-written.ts` | Revised signed need |
| `workers/cases/what-stays-open.ts` | Revised constructor and update, reach changed with grants beside a signed need |
| `workers/fixtures/the-rows-that-stand.ts` | Real snapshot count of 5,249 |
| `workers/fixtures/the-workers.ts` | Three-column need constructor and shared signing fixture |

## 3. Regression cases

**Large desk.** The new case creates a history of 200,000 entries alongside 20,000 small desks. It uses one engine connection with automatic plan selection for ten `desk_read` calls and ten `desk_headlines` calls.

Every returned row is checked. Each door independently requires the tenth call to take:

- At most three times the median of calls one through five.
- Strictly less than 5,000 milliseconds.

**Release wait.** The new law case grants the required tool, completes the mandatory part, enters `release`, removes the grant, verifies the exact unmet need, resumes and delivers.

The earlier choice-wait refusal now has an open part, preserving its original refusal under decision 11.

**Signing.** An unwalled seat requiring a machine tool must receive `23514` with the signing guard's exact message. A forged signing transaction must receive `23001` even under replica mode.

## 4. Instance runs for the lead

**[Complete ordered list of 51 instance test files](</tmp/msecond/instance-tests.txt>)**

The list contains all 50 files in the original [TM-report.md](work/jobs/20261117-temel/stage-1/piece-24/TM-report.md), plus `birth/the-change-over-rows-that-stand-on-a-fresh-instance.test.ts`.

Recommended first ten:

```text
01 snapshot/on-a-fresh-instance.test.ts
02 tells/the-birth-over-file-nineteen-on-a-fresh-instance.test.ts
03 birth/the-change-over-rows-that-stand-on-a-fresh-instance.test.ts
04 desk/very-large-desk.test.ts
05 law/on-a-fresh-instance.test.ts
06 fixed/what-stands-fixed-on-a-fresh-instance.test.ts
07 liveness/on-a-fresh-instance.test.ts
08 workers/who-works-on-a-fresh-instance.test.ts
09 workers/the-owner-alone-and-what-stays-open-on-a-fresh-instance.test.ts
10 workers/the-menu-and-the-register-on-a-fresh-instance.test.ts
```

The earlier evidence directory contains eight successful files totaling 1,549 cases, including the previous four-case large-desk run. Those results predate these corrections.

## 5. Assumptions and outstanding verification

- The performance fixture uses the scale report's 200,000-entry history, 24,000-character slice and `open_item` page. I chose 100 surviving items and 20,000 small desks to exercise uneven desk sizes.
- Timing measures the engine query round trip, excluding assertion work.
- The snapshot uses PostgreSQL's established catalogue spelling for `before uuid[]`. The live catalogue remains decisive.
- The three canonical snapshot data files remain whole because their readers require complete, byte-ordered texts. The 20,000-byte limit was applied to handwritten code.
- I reviewed my changed lines against the twelve engineering-craft smells. Shared signing setup was factored into the existing workers fixture.

**⚠ Unverified:** The 51 instance files, the timing regression with and without custom plans, and the 15 connection-refusal cases outside this sandbox. No instance command or instance-dependent test ran.

**Scope exception:** The session-level instruction required replacement of three existing entries in `work/STATE.md`, despite the brief reserving it for the lead. I restricted that update to piece 24's status. The board and other records were untouched.

Temporary verification scripts, outputs and the instance list are under `/tmp/msecond/`. The lead retains instance verification, audit, lock regeneration and commit.