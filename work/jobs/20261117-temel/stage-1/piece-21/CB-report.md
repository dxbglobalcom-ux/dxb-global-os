## Piece 21 — implementation report

**All 15 requested SQL files are written.** The two required offline suites are green. PostgreSQL execution and concurrency verification remain with the lead.

I changed no test, lock, contract or work record. Nothing was staged or committed. I did not access the original repository or start an instance.

## 1. Files delivered

| File | Implementation |
|---|---|
| `db/schema/0017-runs-and-the-claim.sql` | Four tables, constraints, references, guards, indexes, upgrade protection, existing-row initialization and removal of the three old signatures. |
| `db/functions/engine_start.sql` | First start and serialized restarts, preserving the look count. |
| `db/functions/engine_sweep.sql` | Look counting, ordered candidates, nonblocking row acquisition, fresh eligibility checks and one end per call. |
| `db/functions/run_claim.sql` | Ordered job selection, independent locking, fresh part selection, worker assignment and atomic claim. |
| `db/functions/run_renew.sql` | Current-run validation and renewal without taking the job lock. |
| `db/functions/run_end.sql` | Worker outcome validation, job-before-run locking and reporting the actual end. |
| `db/functions/fn_run_may_act.sql` | Shared authority and current-run check for worker acts. |
| `db/functions/fn_run_over.sql` | Single writer of run ends, loss counting, outcome overrides and part transitions. |
| `db/functions/attempt_start.sql` | Model eligibility, replacement validation and attempt creation. |
| `db/functions/attempt_end.sql` | Exact spend validation, ownership, serialized completion and late reporting. |
| `db/functions/call_start.sql` | Tool existence, seat-role authorization and call creation. |
| `db/functions/call_end.sql` | Serialized completion and late tool reporting. |
| `db/functions/fn_event.sql` | Run-aware event writing and validation before broadcasting. |
| `db/functions/job_transition.sql` | Run-aware job moves and engine wakes on routing and resumption. |
| `db/functions/part_transition.sql` | Working-run invariant, refusal precedence, loss resets, cap alerts, cascade attribution and readiness wakes. |

## 2. Verification

### ✓ VERIFIED — offline

`pnpm -s foundation:typecheck` exited **0**.

Each Vitest file was run separately with:

```bash
pnpm -s exec vitest run --config foundation/tests/vitest.config.ts <file>
```

| Required or additional check | Result |
|---|---:|
| `runs/without-the-bench.test.ts` | **14/14 passed** |
| `law/without-the-bench.test.ts` | **13/13 passed** |
| `passes/function-files-hold-their-function.test.ts` | **24/24 passed** |
| Auditor | 26/26 passed |
| Broadcast delivery watch | 14/14 passed |
| Fixed | 2/2 passed |
| Identity | 9/9 passed |
| Roles | 20/20 passed |
| Shape | 5/5 passed |
| Workers, both offline files | 10/10 passed |

`git diff --check` exited **0**.

A separate mechanical check against the committed declarations, trigger lists and requested file list produced:

```text
VERIFIED 15 paths 14 signatures 9 grants 11 guards
10 restricted foreign keys largest 9996
```

The largest file is 9,996 bytes. All files are below the 20,000-byte limit.

### Other offline failures

I ran every `without-the-bench` file twice. The final results include two distinct causes.

| Suite | Passed | Failed | Cause |
|---|---:|---:|---|
| Outside | 85 | 61 | Empty subprocess output |
| Separation | 72 | 22 | Empty subprocess output |
| Snapshot | 16 | 30 | 29 empty subprocess outputs and one old schema list |
| Tells | 3 | 2 | Old function list and old `fn_event` signature |
| Upgrade | 52 | 50 | Empty subprocess output |

**Three failures are the expected locked-text changes.** Snapshot still lists sixteen schema files. Tells still lists eleven functions and expects the former writer signature.

**The other 162 failures have an independent environment cause.** I could not honestly attribute them to the new SQL. Of these, 147 received empty stdout and 15 received empty stderr.

I reproduced the problem outside Vitest. A direct invocation of the missing-file snapshot check returned `SNAPSHOT_REFUSED no-expected`, exit 2. The same command through Node's `execFile` returned exit 2 with both streams empty. A minimal child printing ordinary text reproduced the loss. Direct refusal checks for absent and empty files returned the expected answers for all four affected commands.

The sandbox also refused process tracing. I changed no test or subprocess implementation to conceal the failures.

### ⚠ UNVERIFIED — instance required

As instructed, I did not run:

- `runs/on-a-fresh-instance.test.ts`
- `runs/five-workers.test.ts`
- `law/on-a-fresh-instance.test.ts`
- The upgrade over standing rows, catalogue, HTTP permissions or closed-platform cases.
- The bench, chain application or complete lock verification.

Consequently, PostgreSQL 17 compilation, actual lock interleavings, notification delivery, throughput and the 500-part failure measurement remain unverified. The offline checks do not establish those outcomes.

## 3. Contract coverage

All function references below are under `db/functions/`. Schema references are to `db/schema/0017-runs-and-the-claim.sql`.

| Decision | File and lines | What holds it |
|---:|---|---|
| 3 | `0017` 25–43 | Engine state, finite timestamps, positive life, nonnegative looks, fixed and kept guards. |
| 4 | `0017` 45–86 | Run identity, seven outcomes, references, numbering, unique open-run index and both fixed guards. |
| 5 | `0017` 93–141 | Attempts, same-run replacement, self-replacement refusal, spend and immutable ends. |
| 6 | `0017` 143–171 | Tool-call ownership, outcomes, failure codes and guards. |
| 7 | `0017` 8–23, 89–91 | Upgrade refusal, existing rows initialized to 0 and 3, defaults removed, ready index and event reference. |
| 8 | `0017` 174–176, `fn_event.sql` 11–64, `job_transition.sql` 7–71, `part_transition.sql` 8–143 | New signatures, run validation, working invariant, alert, resets, attribution and wakes. |
| 9 | `run_claim.sql` 25–35, 101–128, `fn_run_may_act.sql` 20–51, `fn_run_over.sql` 28–71 | Session authority, service ownership and event attribution. All nine public doors have individual grants. |
| 10 | `fn_run_may_act.sql` 14–51 | Run lock, fresh authority reading and ordered refusals. |
| 11 | `run_claim.sql` 19–132 | Eligibility, ordering, lock by key, bounded fallback, fresh selection and atomic writes. |
| 12 | `run_renew.sql` 9–28, `engine_sweep.sql` 41–46, 53–56 | Renewal, thirty-second look interval and four-look loss threshold. |
| 13 | `engine_start.sql` 11–33 | Concurrent first starts, subsequent life increments and preserved looks. |
| 14 | `engine_sweep.sql` 21–122 | Engine lock, ordered sweep, skipped locks, fresh checks, one end and three answers. |
| 15 | `run_end.sql` 14–48 | Worker outcomes, ownership, currency of the run and actual result. |
| 16 | `fn_run_over.sql` 33–92 | Single end writer, overrides, frozen jobs, counted losses, cap and dependency fallback. |
| 17 | `run_end.sql` 27–35, `engine_sweep.sql` 32–117, `part_transition.sql` 85–103, `attempt_end.sql` 40–45, `call_end.sql` 28–33 | Ordered locks, consistent explicit strength and fresh readings. Isolation checked in every changed or new door. |
| 18 | `attempt_start.sql` 12–47, `attempt_end.sql` 14–59 | Current-run check, active model, replacement, exact spend and late serialized completion. |
| 19 | `call_start.sql` 12–44, `call_end.sql` 12–44, `attempt_start.sql` 46, `attempt_end.sql` 59 | Seat-role tool grants and one job-topic look for each start and end. |
| 20 | `fn_event.sql` 54–64, `fn_run_over.sql` 59–64, `part_transition.sql` 128–136 | Existing event vocabulary, run attribution and a look for a frozen job. |
| 21 | `run_claim.sql` 19–35, `fn_run_may_act.sql` 14–50, `attempt_end.sql` 14–58, `call_end.sql` 12–43 | Shape, isolation, actor and rule precedence, qualified argument references and caller-specific errors. |
| 22 | `run_claim.sql` 1–3, `run_renew.sql` 20–28, `engine_sweep.sql` 41–46 | Sleep handled by looks. Future stop and lane locks identified without implementing stage 2. |
| 23 | `job_transition.sql` 67–70, `part_transition.sql` 135–137 | Bare `NOTIFY os_wake` statements. No advisory-lock function or `pg_notify()` call. |

## 4. Choices where the contract left room

- **Private end result.** `fn_run_over` returns the actual part status as text. `run_end` reads the recorded outcome to distinguish `withdrawn` and `job_ended`. The sweep returns the actual status.
- **Lock ownership.** Both callers acquire the job and run before entering `fn_run_over`. This lets the worker wait and the sweep skip while sharing the same end implementation.
- **Count write order.** The cap decision is read under the job lock. The counter is written after `part_transition` has acquired the affected parts in ID order. This avoids taking the parent part first when a dependent has a smaller ID.
- **Additional sweep protection.** The sweep also tries affected part rows with `NOWAIT` before writing. A directly held part cannot stall it. On a capped loss, it checks the affected dependency chain in ID order.
- **Exact ties.** Equal part event numbers are resolved by part ID. Equal sweep urgency and renewal timestamps are resolved by run ID.
- **Stale sweep candidates.** A candidate that ceased to qualify is skipped. `again` is used when a qualifying candidate was inaccessible, and `none` when no qualifying or inaccessible candidate remains.
- **Upgrade protection.** The migration locks `os.parts` before checking for working rows, preventing a concurrent move between the check and the schema change. Its refusal uses SQLSTATE `55000`.
- **Unspecified constraint names.** I used `run_attempts_run_id_key` and `run_attempts_replaces_check`. Unnamed single-column references use PostgreSQL's generated names.
- **Character validation.** Failure and currency patterns use the `C` collation to keep the specified ASCII ranges independent of database locale.
- **Error forwarding.** The three callers of `fn_run_may_act` preserve its rule and SQLSTATE while replacing the private function's name with the public door's name.

No committed test was changed or identified as contradicting the piece's contract.

## 5. Growth and remaining review points

**Claim.** The initial query groups eligible parts by job and orders the resulting jobs. It uses the partial ready index and indexed dependency relationships. Each acquired job receives a fresh eligibility reading. Open-run load is calculated for the selected unnamed seat, without a separate whole-job query for every ready part. Candidate storage grows with the number of eligible jobs. Under contention, the claim can visit every candidate job once, followed by at most one bounded wait.

**Sweep.** It orders qualifying open runs and performs indexed job and run probes until one can end. A normal return locks one part. A capped loss additionally traverses the reachable dependency graph before the law performs its cascade. The sweep ends at most one run. These are structural observations, not measured execution plans.

**Points for the independent auditors that the offline suites cannot establish:**

- Runtime PL/pgSQL name resolution and execution of every branch.
- Preservation of the caller's timeout across successful, empty, lost-race and exceptional claims.
- The ordering of locks when a capped part has lower-ID dependents.
- Directly held part rows during a sweep, including held descendants.
- Agent authority changing beside a worker end, and an engine restart between claim selection and insertion.
- The internal requirement that both callers enter `fn_run_over` with the job and run held.
- The cost of the repeated eligibility predicate and the extra capped-loss traversal at production scale.

I completed the engineering-craft review over my changes. The repeated eligibility predicates are intentional because the two readings require different snapshots. The repeated session checks and declaration text follow the contract's individual-door requirements.

**Handover state:** the 15 SQL files are ready for the lead's first instance run and independent audit. The required offline checks pass. No database-level success or owner acceptance is claimed.