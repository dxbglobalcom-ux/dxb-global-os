# Piece 21 — Code hand report

**All 15 requested SQL files are implemented. The typecheck and both required test files are green, with 27 of 27 tests passing.** PostgreSQL execution and concurrency verification remain with the lead.

The working tree contains exactly 12 new files and three modified files. No tests, locks, contracts, records or other repository files were changed. Nothing was staged or committed.

## 1. Files delivered

Paths are relative to `db/`.

| File | Work delivered |
|---|---|
| `schema/0017-runs-and-the-claim.sql` | Upgrade refusal, four tables, counters, event attribution, constraints, indexes, permanent guards and three obsolete signature drops. |
| `functions/engine_start.sql` | First start and serialized restarts, preserving the look count. |
| `functions/engine_sweep.sql` | Look accounting, ordered candidate selection, fresh judgment under locks and one termination per call. |
| `functions/run_claim.sql` | Ordered eligibility, bounded contention handling, worker selection, run creation and transitions. |
| `functions/run_renew.sql` | Renewal under the run lock using the engine’s current look count. |
| `functions/run_end.sql` | Worker reports, ownership and life checks, and the worker-facing result. |
| `functions/attempt_start.sql` | Model eligibility, replacement validation and attempt creation. |
| `functions/attempt_end.sql` | Spend validation and exactly-once completion, including late reports. |
| `functions/call_start.sql` | Tool existence, seat-role authority and call creation. |
| `functions/call_end.sql` | Exactly-once tool reporting, including late reports. |
| `functions/fn_run_may_act.sql` | Shared authorization and freshness checks under the run lock. |
| `functions/fn_run_over.sql` | Sole run-ending writer, loss accounting, cap enforcement and part disposition. |
| `functions/fn_event.sql` | Run validation and attribution on events. |
| `functions/job_transition.sql` | Run propagation and wake notifications on routing and resumption. |
| `functions/part_transition.sql` | Open-run invariant, refusal ordering, cap alert, counter resets and ready notifications. |

## 2. Contract coverage

Line references are against the delivered files. `0017` denotes the schema migration. All other names denote their corresponding `.sql` files in `db/functions/`.

| Decision | File and lines | Implementation |
|---|---|---|
| 3 | `0017:26–44` | Engine state, positive life, nonnegative looks, finite times and permanent guards. |
| 4 | `0017:48–90` | Run identity, ownership, numbering, seven outcomes, one-open-run index and immutable completed runs. |
| 5 | `0017:94–142` | Attempts, same-run replacement, spend, failure codes and immutable completion. |
| 6 | `0017:144–172` | Tool-call records, outcomes, failures and guards. |
| 7 | `0017:8–24,175–177` | Upgrade protection, existing-row initialization, removal of defaults, ready index and event foreign key. |
| 8 | `0017:179–181`, `fn_event:12–63`, `job_transition:7–71`, `part_transition:8–144` | Signature replacement, run attribution, ordered judgments, alert, wakes and the three counter resets. |
| 9 | `run_claim:26–29,86–129`, `fn_run_may_act:21–52`, `fn_run_over:30–60`, `attempt_end:34–51`, `call_end:23–40` | Service authority, worker selection, ownership and event attribution. Each public door contains its own actor check and explicit grant. |
| 10 | `fn_run_may_act:15–53` | Run lock, fresh reading and ordered refusals. |
| 11 | `run_claim:6–136` | One-second function setting, unlocked ordered reading, key-only job locks, fresh selection, single `nothing` path and ordered writes. |
| 12 | `run_renew:7–25`, `engine_sweep:41–46,52–85` | Renewal, thirty-second look interval and four-look loss threshold. |
| 13 | `engine_start:11–32` | First life, concurrent first starts, subsequent life increments and preserved looks. |
| 14 | `engine_sweep:20–98`, `fn_run_over:79–98` | Engine serialization, ordered reasons, skipping busy rows, fresh checks, one end and the three answers. |
| 15 | `run_end:14–45`, `fn_run_over:35–60` | Worker outcomes, ownership, freshness and overriding termination reasons. |
| 16 | `fn_run_over:35–117`, `run_end:27–44`, `engine_sweep:65–89` | Shared termination under the callers’ job and run locks, loss counting, blocking, dependency fallback and frozen jobs. |
| 17 | `engine_sweep:31–89`, `run_claim:64–129`, `run_end:27–44`, `fn_run_may_act:26–39`, `fn_run_over:64–116`, `part_transition:35–109`, `attempt_end:39–45`, `call_end:28–34` | Ordered locking, consistent explicit row-lock strength, fresh reads and READ COMMITTED checks. |
| 18 | `attempt_start:11–44`, `attempt_end:15–59` | Model authorization, replacements, spend validation, late completion and duplicate refusal. |
| 19 | `call_start:11–40`, `call_end:12–45`, `attempt_start:43`, `attempt_end:59` | Tool authority, late completion and job-topic broadcasts for all four operations. |
| 20 | `run_claim:126–129`, `fn_run_over:93–116`, `fn_event:54–63` | Existing event vocabulary, run attribution and the frozen-job broadcast. |
| 21 | `fn_run_may_act:15–52`, `run_claim:20–38`, `engine_sweep:20–39`, `run_end:14–41`, `run_renew:7–20`, `attempt_start:11–38`, `attempt_end:15–51`, `call_start:11–34`, `call_end:12–40`, `part_transition:24–84` | Shape, isolation, identity and rule checks, fixed messages, SQLSTATE handling and qualified ambiguous names. |
| 22 | `run_claim:20–40`, `run_renew:18–25`, `engine_sweep:41–46` | Sleep recovery through looks. Stop and capacity remain reserved for stage 2. |
| 23 | `job_transition:68–70`, `part_transition:137–139` | Static `NOTIFY os_wake` statements outside caught blocks. No new platform privilege or advisory-lock dependency. |

## 3. Verification

### Required checks

| Command | Decisive result |
|---|---|
| `pnpm -s foundation:typecheck` | Exit 0 |
| `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts runs/without-the-bench.test.ts` | **14 passed (14)** |
| `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts law/without-the-bench.test.ts` | **13 passed (13)** |
| `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts passes/function-files-hold-their-function.test.ts` | **24 passed (24)** |
| `git diff --check` | Exit 0 |

### All without-the-bench files

I ran all 15 files individually using the requested Vitest command.

**488 passed out of 506.** The 18 failures divide into three outdated expectations and 15 sandbox connection errors.

| Suite | Passed | Failed | Cause |
|---|---:|---:|---|
| `outside` | 143 | 3 | Sandbox `EPERM` |
| `separation` | 91 | 3 | Sandbox `EPERM` |
| `snapshot` | 44 | 2 | One outdated schema list and one sandbox `EPERM` |
| `tells` | 3 | 2 | Outdated function list and `fn_event` signature |
| `upgrade` | 94 | 8 | Sandbox `EPERM` |

The other ten files passed completely, including both required files.

The three outdated expectations are individually accounted for.

- `snapshot/without-the-bench.test.ts` expects the schema list to end at `0016`. Decision 7 and §4 introduce `0017`.
- `tells/without-the-bench.test.ts` expects 11 function files. The delivered directory contains 22, as §4 requires.
- The same file expects the eight-argument `fn_event` revoke. Decision 8 requires the nine-argument signature.

I found no contradictory expectation in the piece 21 tests or the moved law tests.

**Test-environment recovery.** Four CLI suites initially lost child-process output. I reproduced the failure independently and traced it to Node’s handling of the sandbox’s child output streams. A temporary launcher in `/tmp` supplied anonymous pipes to the same Node executable. I reran those suites individually with their original arguments and assertions. Their remaining failures are included above.

### Mechanical checks

Temporary scripts under `/tmp/dxb-p21-a-check/` checked the delivered files against the committed declarations, guards and permitted writers.

```text
FILES_OK paths=15 largest=10473 bytes
DOORS_OK signatures=14 grants_to_engine=9 internal=5 old_drops=3
SCHEMA_OK guards=11 always=11 refs=10 columns_matched=true
ARGUMENT_CHECK_OK shared= 20
```

I also reviewed the implementation against `codebase-design.md`, inspected the SQL statement by statement and walked the competing-session paths for claims, starts, renewals, sweeps, worker reports and duplicate accounting reports.

## 4. Choices where the contract left room

| Area | Choice and reason |
|---|---|
| Upgrade refusal | Acquire the parts table lock before checking for working rows. Raise SQLSTATE `55000` on refusal. This closes the interval in which the old law could start work during migration. |
| Existing counters | Use temporary defaults of 0 and 3, then drop both in the migration. Existing rows acquire their values without leaving defaults for future parts. |
| Unspecified constraint names | Use `run_attempts_run_id_key` and `run_attempts_other_check` for the replacement pair and self-reference prohibition. |
| Claim queue | Materialize ordered job IDs in a UUID array. This preserves the first reading independently of subsequent locking statements. |
| Exact ordering ties | Use part ID after equal part event numbers and run ID after equal sweep beat times, providing deterministic results. |
| Concurrent engine restart | Read the engine without taking its row during a claim, then check its life again in the run insertion statement. This permits claims alongside a sweep. |
| Sweep contention | Skip busy job and run rows. For separately held parts, use ordered `NOWAIT` locks before writing. A failed acquisition returns no helper row and lets the sweep continue. |
| Disappearing candidates | A stale candidate is skipped. A still-busy candidate preserves `again` if no other run is ended. |
| Private termination result | `fn_run_over` returns `ended_as` and `became` so the worker and sweep can return their different required answers. Both authorized callers acquire the job and run locks before entering it. |
| Cap traversal | Pre-lock the affected parts in ID order when the next counted loss reaches the cap. This prevents the counter update from acquiring a higher-ID part before a lower-ID dependent. |
| Refusal messages | The three doors using `fn_run_may_act` preserve its SQLSTATE and replace its message prefix with the calling door’s name. |
| Clock readings | Use a shared timestamp for each pair of times required to be equal, and sample restart time after any wait for the engine row. |

## 5. Growth and repeated execution

**Claim.** The first reading examines eligible lane parts and their dependencies, groups them by job and orders the resulting jobs. For \(J\) eligible jobs, the ordered queue uses \(O(J)\) space and its sort costs \(O(J\log J)\). There are at most \(J\) skipping job probes and one bounded waiting probe. Each acquired job receives a fresh eligibility reading. The load comparison runs for the selected unnamed seat, across open runs and eligible agents.

There is no loop that scans a whole job once for every part in that job. The migration supplies `parts_ready_idx` and `runs_one_open_idx`. The unique part-number key supports finding the next run number.

**Sweep.** Each call examines the relevant open runs and orders the actionable candidates. For \(R\) open runs examined and \(C\) candidates, the expected scan and ordering work is \(O(R+C\log C)\), followed by keyed lock probes. One call ends at most one run. Repeated calls can repeat the scan and sort.

An ordinary loss touches one part. A cap-reaching loss traverses the reachable dependency graph, orders the affected IDs and lets the law perform its cascade. The traversal uses deduplication for diamonds. The pre-lock traversal and the law’s traversal are both retained to preserve lock order and the law’s ownership of status changes.

These are implementation-level growth estimates. Query plans, throughput and elapsed times remain unmeasured.

## 6. What remains unverified

**The instance was deliberately left untouched.** Under the hand assignment, I did not run:

- `runs/on-a-fresh-instance.test.ts`
- `runs/five-workers.test.ts`
- `law/on-a-fresh-instance.test.ts`
- Any other instance-dependent suite, migration execution, platform privilege trial or database benchmark.

The static checks cannot establish PostgreSQL 17 runtime parsing of every statement, actual trigger execution, transaction rollback behavior, notification delivery or absence of deadlocks.

The following details deserve particular attention during the independent audit because the committed cases do not individually establish every one of them.

- A restart committing specifically between the successful eligibility reading and the run insertion.
- Exactly equal sweep timestamps and equal part event numbers.
- A sweep encountering a separately locked dependent during a cap-reaching loss.
- The private termination helper’s reliance on both callers already holding the required locks.
- The distinction between candidates that became stale and candidates that remain held.
- Timestamp sampling after a blocked restart.
- Actual query plans and repeated-sweep cost on large populations of open runs.

**Handover status:** implementation complete within the assigned file boundary. Required offline checks green. Database behavior and the five-worker trial await the lead’s first instance run.