# Piece 21 — Test Hand A report

**Tests written and ready for the lead’s review.** All changes are under `foundation/tests/runs/`. The typecheck passes. The source-reading test is red for the expected missing implementation.

No database instance, lock tool, staging or commit operation was run.

## 1. Files delivered

| File | Responsibility |
|---|---|
| `on-a-fresh-instance.test.ts` | Registers the R, W, K, E, C, S and P cases. |
| `five-workers.test.ts` | Seeded five-worker trial, recovery from three losses and the 500-part measurement. |
| `without-the-bench.test.ts` | L source checks and planted controls. |
| `fixtures/instance.ts` | Fresh instance, chain, logins and teardown. |
| `fixtures/stage.ts` | Engine sessions, owner fixtures, independent observations and refusal checks. |
| `fixtures/source.ts` | SQL reader and permitted-writer checks. |
| `cases/rows.ts` | Accepted and refused rows, fixed fields, spend, removal and truncation. |
| `cases/structure.ts` | Columns, constraints, references, triggers and indexes. |
| `cases/law.ts` | Open-run guards, cascades, alerts, counter resets and wakes. |
| `cases/claims.ts` | Eligibility, ordering, worker selection, run contents and claim events. |
| `cases/ends.ts` | Seven outcomes, lease, sweep order, cap and transaction atomicity. |
| `cases/fences.ts` | Earlier lives, ended runs, cancellation, suspension and late reports. |
| `cases/spending.ts` | Attempts, replacement, overlapping calls, costs, tools and service ownership. |
| `cases/barrier.ts` | Server-observed blocking and evidence for simultaneous refusals. |
| `cases/claim-races.ts` | Concurrent claims, stale choices, cancellation, skipped jobs and timeout restoration. |
| `cases/at-once.ts` | Renewal, sweep, end, restart and overlapping-act races. |
| `cases/permissions.ts` | Signatures, effective privileges, real logins, HTTP, isolation and closed-platform operation. |

The five-worker trial uses `DXB_RUNS_SEED`. It prints the seed, trial minutes, successful claims per second and the separate failure measurement. It uses eight test connections, including the owner and independent observer.

## 2. Verification

### ✓ Verified

| Command | Decisive result |
|---|---|
| `pnpm -s foundation:typecheck` | Exit **0** |
| `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts runs/without-the-bench.test.ts` | **13 passed, 1 failed (14)** |
| `node /tmp/p21-check-a.cjs` | **17 files, 165 distinct qualified case titles, largest file 18,418 bytes** |
| `python3 /tmp/p21-a-map.py` | **30 groups, 148 case references** |

The sole Vitest failure is `L Real schema and function files have all and only the permitted direct writers`.

Its diagnosis is exact:

- Missing `0017-runs-and-the-claim.sql`.
- Missing the eleven new function files.
- `functions/part_transition.sql missing parts.attempts`.

This is the intended pre-implementation red result. All planted source-reader controls passed.

The earlier typecheck failures came from sibling files still being written. The final complete typecheck passed.

### ⚠ Unverified — requires the lead’s bench

| Test file | Requirement |
|---|---|
| `on-a-fresh-instance.test.ts` | Disposable instance, real chain including piece 21, four logins, HTTP platform and guarded superuser fixture. |
| `five-workers.test.ts` | Disposable instance, real chain including piece 21 and real engine logins. |
| `without-the-bench.test.ts` | No instance. Executed. Its final case requires the implementation files. |

The live concurrency behavior, database refusals, HTTP responses, notification delivery and performance measurements remain unverified. No performance figures have been invented.

## 3. Lock handover

**Lock:** `piece-21`  
**Test directory:** `foundation/tests/runs/`

| Group | Registered cases |
|---|---:|
| R | 12 |
| W | 14 |
| K | 18 |
| E | 42 |
| C | 50 |
| S | 4 |
| P | 5 |
| L | 14 |
| Instance setup and teardown | 6 |
| **Total** | **165** |

Several registered cases contain multiple individual row or refusal probes.

The complete, mechanically collected list of **all 165 exact titles**, including their test file and suite, is in [p21-a-titles.txt](sandbox:/tmp/p21-a-titles.txt). The collection script evaluated registration only. It executed no test bodies.

### Imports that widen the lock

All relative imports outside `runs/` are listed below, relative to `foundation/tests/`.

```text
bench/fixtures/ordered-steps.ts
bench/fixtures/real-bench.ts
bench/fixtures/the-ceo-step.ts
broadcast/fixtures/the-door.ts
chain/fixtures/command.ts
chain/fixtures/throwaway-database.ts
identity/fixtures/the-platform.ts
law/fixtures/work.ts
liveness/fixtures/the-callers.ts
roles/fixtures/bench-command.ts
roles/fixtures/catalogue.ts
roles/fixtures/the-run.ts
shape/fixtures/the-shape.ts
snapshot/fixtures/superuser.ts
workers/fixtures/the-workers.ts
```

Other imports are `@dxb-foundation/bench`, `pg`, `vitest`, `node:crypto`, `node:fs`, `node:path` and `node:timers/promises`.

The only imported law file is the permitted `law/fixtures/work.ts`. The source reader follows the law reader’s approach independently.

No lock file was written. M remains with the other assignment.

## 4. Wrong-door coverage

The [complete wrong-door register](sandbox:/tmp/p21-a-wrong-doors.txt) contains the expanded file names and exact case titles for all 30 kinds. The table below identifies the principal cases. Paths are relative to `runs/cases/` unless otherwise indicated.

These are intended detection cases. Their effectiveness against an implementation has not yet been measured.

| # | Wrong behavior | File and principal case title |
|---|---|---|
| 1 | Trusts the stale claim reading | `claim-races.ts` — `C Two claims on one part, first commit` and `C Two claims on two parts of one job, first commit` |
| 2 | Returns `nothing` for held work | `claim-races.ts` — `C The one-second wait gives again and restores the caller's lock_timeout` |
| 3 | Waits behind a held job | `claim-races.ts` — `C Held first job does not delay a claim on the second` |
| 4 | Leaves another job locked | `claim-races.ts` — `C Claim holds only the job it took, including after a stale first choice` |
| 5 | Changes the caller’s timeout | `claim-races.ts` — `C The one-second wait gives again and restores the caller's lock_timeout` |
| 6 | Missing or reversed ordering key | `claims.ts` — all five `K Order by` cases, covering priority, earlier due, undated last, eligible event, part event and job ID |
| 7 | Missing eligibility condition | `claims.ts` — `K Lane, readiness, dependencies, job status and time windows`, `K A single unmet dependency among completed ones excludes the first job`, and `K Only ready parts enter the lane, including after a worker leaves` |
| 8 | Ineligible agent assigned | `claims.ts` — `K Named worker on seat requires active status and a principal`, with the corresponding machine and studio cases |
| 9 | Earlier engine life accepted | `fences.ts` — `E Fenced at every act, late records alone survive one start` and `two starts`. The waiting-act and old-sweep races are in `at-once.ts`. |
| 10 | Ended run accepted | `fences.ts` — `E Fenced at every act, late records alone survive swept`, `successor` and `worker ended` |
| 11 | Foreign service reaches a run | `spending.ts` — `S Owner writes another service's run, no act, spend or sweep crosses services` |
| 12 | Late end refused or renews work | `fences.ts` — the five `E Fenced at every act` cases, plus cancellation and withdrawal cases |
| 13 | Wrong fourth-look boundary | `ends.ts` — `E A day without looks does not end a silent run until its fourth look` |
| 14 | Duplicate looks | `ends.ts` — `E Look threshold 29, 30, many calls and a clock ahead` |
| 15 | Clock used as lease | `ends.ts` — `E A day costs one look, a beat resets four looks and sends nothing`, plus the unswept renewal and finish cases |
| 16 | Non-loss counted | `ends.ts` — `E Three times outage costs no loss`, `E Three times withdrawn costs no loss` and the `job_ended` cases |
| 17 | Loss or alert missing or doubled | `ends.ts` — `E Three silent losses stop the part and alert once`. `law.ts` — `W Only the asked block alerts, the entire cascade carries its run` |
| 18 | Counter reset on the wrong move | `law.ts` — all three `W Count survives until` cases and `W Unasked ready and waiting retain the count and carry the acting run` |
| 19 | Run and part changes separated | `ends.ts` — `E A vetoed part move rolls back the claim or the whole end`. `at-once.ts` supplies commit and rollback races. |
| 20 | Sweep waits, ends two or hides available work | `at-once.ts` — both `C Sweep skips the first held` cases. `ends.ts` — `E Sweep orders job end, outage, withdrawal, loss and oldest beat, one per call` |
| 21 | `again` confused with `none` | `at-once.ts` — `C run_renew before fourth sweep, first commit` and `C run_end before fourth sweep, first rollback` |
| 22 | Working part and open run disagree | `law.ts` — `W Entry needs this part's open run, after pair and routing, before readiness` and `W Open run bars all five exits even without the run argument`. Also the independent trial observer. |
| 23 | End overwritten | `rows.ts` — `R Owner writes an ended run — fixed columns, end, beat and removal`, plus all seven end-table cases |
| 24 | Event loses run or actor | `claims.ts` — `K Whole run, next number, service events and one routing move`. `law.ts` covers the cascades and `ends.ts` covers outcome actors. |
| 25 | Missing, repeated or rolled-back wake | `law.ts` — `W Three readies wake once at commit, never on rollback, route and resume wake, claim does not` and `W False wake changes nothing, missed wake costs no part` |
| 26 | Zero cost or unknown spend written as zero | `rows.ts` — `R Attempts — zero counts, unknown spend, positive finite cost with currency`. `spending.ts` covers door inputs and whole rows. |
| 27 | Incorrect grant or readable table | `permissions.ts` — `P Fourteen sole signatures, owners, direct and effective privileges`, real-login and signed-in HTTP cases |
| 28 | REPEATABLE READ accepted | `permissions.ts` — `P Nine doors require READ COMMITTED and an actor, with shape before isolation and isolation before actor` |
| 29 | Renewal waits for job | `at-once.ts` — `C Renewal never waits for the job` |
| 30 | Two acts deadlock | `at-once.ts` — `C Two acts on one run each renew without a lock upgrade` |

## 5. Contract gaps and decisions

- **Time windows.** Decision 11 explicitly excludes `wake_at` and `not_after` from claim eligibility. Section 7 mentions an expired `not_after` as a reason work remains ready. I followed decision 11 and tested both future and expired windows.
- **Job-ID tie.** Genuine ready events have distinct numbers. The final job-order key therefore needs a synthetic tie. The owner temporarily equalizes the event pointers on the disposable instance, restores the guard before the claim and restores the pointer in `finally`. Both statuses are reached through the law.
- **Sweep of an ended job.** The contract fixes the run outcome and the frozen part. It does not unequivocally specify whether `became` reports `working` or `job_ended` in this case. The tests accept either and independently verify both stored states.
- **Empty sweep answers.** I interpreted absent `run` and `became` values on `again` and `none` as null.
- **Return types.** I used `bigint` for engine life, `text` for `run_end` and `void` for the doors returning nothing. Row answers accept equivalent TABLE, OUT or named composite forms. `fn_run_over`’s unspecified return type remains unconstrained.
- **Unnamed constraints and triggers.** Where names are unspecified, the tests inspect their definitions or discover the actual name by column. Self-replacement is treated as an unnamed check yielding `23514`.
- **Competing constraints.** Where an isolated fixed-column probe cannot otherwise be constructed, only the competing constraint is removed inside a transaction, with rollback in `finally`.
- **Atomicity.** A temporary owner trigger refuses the part move to prove the encompassing claim or end rolls back. The private act check is exercised through a temporary owner-defined test function without changing the private function’s grants. Both probes are removed in `finally`.
- **Source reading.** The reader permits migration-only initialization of `attempts` in `0017`. M must verify the upgraded values. The reader checks direct SQL targets and prohibited SQL builders. It cannot establish arbitrary indirect effects through views.
- **Concurrent orders.** Where the contract permits an act that already read the old state to finish beside a cancellation or restart, the barrier accepts either a witnessed wait or completion while the holder remains open. Required waits and skips have distinct assertions.
- **Timeout measurement.** The claim-bound test inspects the normalized function setting, requires an observed wait of at least 950 ms and uses a 1.8-second statement bound to accommodate scheduling overhead.
- **Five hundred parts.** I interpreted this measurement as one failed root with 499 direct dependents. Its elapsed time and observed result are printed without a performance threshold.
- **PUBLIC restoration.** The closed-platform case restores and rechecks effective EXECUTE privileges in `finally`. As T-a records, the restored ACL can remain explicit until disposal.

I reviewed the new files against the engineering-craft checklist. The duplicate fixture logic that remains outside `law/fixtures/work.ts` is intentional under the import boundary.

The existing `temel-p20` continuity reservation already covers `foundation/` and identifies the two test hands. A separate reservation was unavailable under this session’s permissions. I left the lead’s reservation, shared state and unrelated files untouched.

**Handover:** the lead can now review the 17 files, establish `piece-21`, and run the live pre-implementation red pass on the reserved bench.