## Code hand D — piece 20

**All six files are written. Typecheck and the law’s 11 non-instance tests passed.** PostgreSQL execution remains with the lead.

No test, lock, contract or work record was changed. Nothing was staged or committed.

### Files written

| File | Implementation |
|---|---|
| `db/schema/0016-jobs-parts-and-the-law.sql` | Three tables, checks, keys, dependency index, event extensions, old writer removal, guard and triggers |
| `db/functions/fn_moved.sql` | Birth and status-event guard, including transaction identity |
| `db/functions/job_transition.sql` | Job transitions, delivery conditions, lock and event |
| `db/functions/part_transition.sql` | Part transitions, dependency judgments, propagation and ordered events |
| `db/functions/fn_event.sql` | Eight-argument writer, scope resolution and job-specific broadcasts |
| `db/reference/event_types.json` | Thirteen catalogue entries, sorted by slug |

### ✓ Verified

| Command | Decisive output |
|---|---|
| `pnpm -s foundation:typecheck` | Exit 0 |
| `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts law/without-the-bench.test.ts` | `11 passed (11)` |
| Same command with `passes/function-files-hold-their-function.test.ts` | `24 passed (24)` |
| `python3 /tmp/p20d.qdi2pcJg/inspect.py` | `FK_RESTRICT 19 ALWAYS 7 GUARD_IDENTICAL` |
| Same inspection | `job matrix 15 allowed of 64 matches` |
| Same inspection | `part matrix 10 allowed of 36 matches` |
| Same inspection | `messages 17 rules 10 no stored words` |
| `git diff --check -- db/functions/fn_event.sql db/reference/event_types.json` | No errors |

The matrix inspection compared the transition expressions against the committed pair tables. It was a source check, without executing SQL.

### Other non-instance tests

I ran all 13 remaining `without-the-bench` files individually using the requested Vitest command.

Eight passed outright — auditor, broadcast, fixed, identity, roles, shape and both workers files.

The original run across those 13 files returned **315 passed, 164 failed**. Two failures concern the expected text changes. The remaining failures exposed an additional sandbox limitation.

| File | Original failures | After diagnostic output recovery | Cause |
|---|---:|---:|---|
| `outside/without-the-bench.test.ts` | 61 | 3 | Connection denied by sandbox |
| `separation/without-the-bench.test.ts` | 22 | 3 | Connection denied by sandbox |
| `snapshot/without-the-bench.test.ts` | 30 | 2 | One sandbox denial and the missing 0016 expectation at line 239 |
| `upgrade/without-the-bench.test.ts` | 50 | 8 | Connection denied by sandbox |
| `tells/without-the-bench.test.ts` | 1 | — | Lines 173 and 237 expect the old six-argument writer revoke |

I reproduced the missing subprocess output independently. Node exposed a `Writable` whose `_write` discarded the bytes. A temporary diagnostic script in `/tmp/p20d.qdi2pcJg/` forwarded the original CLI output to its existing descriptors without changing repository files or expected results.

The four diagnostic reruns returned **372 passed, 16 failed**. Fifteen failures reported `connect EPERM` where the tests require `ECONNREFUSED`. The remaining failure was the schema list.

The two outdated expectations belong to §5 M. I found no reason to challenge a law test.

### Contract decisions 1–14

Line numbers refer to the current working tree.

| Decision | File and lines |
|---|---|
| 1 — Jobs | `0016` 11–48 |
| 2 — Parts | `0016` 50–86 |
| 3 — Fixed columns and restrictive keys | `0016` 13–33, 60–68, 93–94, 107–112, 188–210 |
| 4 — Client absence and generated ownership | `0016` 15, 29–31, 104, 109–111 |
| 5 — Dependencies and retention | `0016` 88–99, 212–214 |
| 6 — Catalogue and payloads | `event_types.json` 1–15, `job_transition.sql` 56–60, `part_transition.sql` 106–110 |
| 7 — No transition alerts | `job_transition.sql` 60, `part_transition.sql` 110 |
| 8 — Event scope and writer | `0016` 101–120, `fn_event.sql` 12–61 |
| 9 — Status guard | `fn_moved.sql` 8–72, `0016` 122–186, 192–198, 204–210 |
| 10 — Job law | `job_transition.sql` 16–64 |
| 11 — Part law | `part_transition.sql` 44–116 |
| 12 — Refusal order and messages | `job_transition.sql` 16–54, `part_transition.sql` 24–67, 94–104 |
| 13 — Isolation, locking and fresh reads | `job_transition.sql` 24–32, `part_transition.sql` 28–42, 69–92 |
| 14 — Owner-only access | `0016` 9, 185–186, `fn_event.sql` 13, 60, `fn_moved.sql` 9, 71, `job_transition.sql` 8, 67, `part_transition.sql` 9, 119 |

### Choices where the contract left room

- **Catalogue descriptions.** The brief asks for descriptions, but `0015` defines only `slug`. The standing reference reader rejects unknown columns in `foundation/chain/src/reference-judgement.ts` 112–113. I preserved that schema. Each entry describes arrival at the named status.

  | Family | Meaning of each entry |
  |---|---|
  | Job | `routed` assigned its route, `working` began or resumed work, `waiting` entered a named wait, `delivered` completed delivery, `closed` reached closure, `cancelled` ended by cancellation, `failed` ended unsuccessfully |
  | Part | `ready` became eligible, `working` began work, `waiting` returned to waiting, `done` completed successfully, `failed` ended unsuccessfully, `blocked` stopped through the cap or a dependency |

- **Dependency index.** I added `part_dependencies_needs_idx (needs_id, part_id)` at `0016` line 99. The primary key supports the opposite direction. The reverse index supports failure propagation without repeatedly scanning the dependency table. The snapshot author should include it.
- **Transaction identity.** The guard reads `xmin`, reconstructs the full transaction number relative to the current top-level transaction, and requires `pg_xact_status` to report `in progress` on a visible event. This accommodates child transactions. Wraparound and frozen-row behavior remain unmeasured.
- **Propagation.** A recursive `UNION` deduplicates reachable part IDs. Only eligible dependents are selected for movement. Candidate rows are locked in UUID order, then processed with the requested move first and subsequent moves in UUID order. One readiness predicate serves both requested and automatic moves.
- **Other unspecified details.** Unnamed single-column keys use PostgreSQL’s standard names. Character limits use `pg_catalog.length`, and whitespace follows the standing POSIX convention. All refusal explanations omit row values and status words.

I checked my changes against the twelve engineering smells. The repeated guard definition is required by the chain contract and was assembled mechanically from the function file.

### ⚠ Unverified

I did not start or use an instance, Docker, the bench or `chain up`.

The lead still needs to establish PostgreSQL 17 compilation and execution, clean installation, upgrade over existing rows, real concurrent locking, savepoints and nested blocks, actual privileges, HTTP refusals, broadcast behavior, and large failure propagation.

The committed tests also leave several matters principally to code review — reading scope before sending a notification, the precise ordering of every part lock, duplicate paths through a dependency graph, large-cascade cost, transaction-number wraparound, and the static reader’s documented blind spots.

**The six files are ready for the lead’s PostgreSQL run and independent audit.**