# TEST HAND C — Piece 20 handover

**The test-side corrections are written.** Eleven files changed under `foundation/tests/law/`. The directory now contains **76 cases, up from 69**, across the same sixteen files.

Typecheck passed. All eight independent controls passed. Three tests remain red because the implementation and catalogue entries are absent.

No database implementation, lock, project record or other repository directory was changed. Nothing was staged or committed.

## 1. Changes by file

| File | Change |
|---|---|
| `cases/dependencies.ts` | F1. Added both failure scenarios and shared the blocked-chain setup with the existing repair case. |
| `cases/questions.ts` | F2. Shared the complete malformed-call list across the three contexts, added refused-pair controls and the cancelled unclear job, corrected the misleading title. |
| `fixtures/source.ts` | F3. Detects family endings in decoded literals and successive constant concatenations. |
| `without-the-bench.test.ts` | F3, F7 and §d. Added family-ownership controls, refusal-message controls and timeout controls. |
| `cases/rows.ts` | F5. Accepts exactly the reachable keepers' sentences for cascading truncation. |
| `cases/fixed.ts` | §d. Compares fixed-column arguments independently of their order while retaining duplicates and the complete trigger definition. |
| `fixtures/evidence.ts` | F6 and §d. Separated independently observed refusals from savepoint refusals. Checks message counts against recorded send timeouts. |
| `fixtures/moves.ts` | F6, F7 and §d. Removed the post-rollback comparison, checks stored words against refusal messages, accepts an exact rule name without requiring a following colon, and handles send timeouts. |
| `cases/at-once.ts` | F7 and §d. Uses the refusal checker against the state visible after the competing transaction finishes. Applies the same send-timeout treatment. |
| `cases/writer.ts` | F8 and §d. Requires `22023` with the opening `os.fn_event:` and handles send timeouts. |
| `cases/guard.ts` | F8. Checks misplaced triggers against `39P01` alone. Removed the redundant read after rolling back the probe. |

## 2. Findings and the cases that catch them

The database cases below are mapped by inspection against the corrected contract. Their execution remains with the bench owner.

| Finding | Wrong behaviour | File and case title |
|---|---|---|
| F1a | A second failure blocks already blocked dependents again, adds events for them or refuses A's failure. | `cases/dependencies.ts` — **L7 A second failure leaves the blocked chain and its events intact** |
| F1b | A failure changes a previously failed dependent to blocked or gives it another event. | `cases/dependencies.ts` — **L7 Failure after return leaves a failed dependent and its event intact** |
| F2 | Isolation is judged before malformed arguments. | `cases/questions.ts` — **L6 Job shape before isolation** and **L7 Part shape before isolation** |
| F2 | The move table is judged before malformed arguments, including either incorrect use of `waits_on`. | `cases/questions.ts` — **L6 Job shape before a refused pair** and **L7 Part shape before a refused pair** |
| F2 | An unclear job's type is judged before its cancelled status rules out routing. | `cases/questions.ts` — **L6 Pair before type on a cancelled unclear job** |
| F3 | A third file, a schema file or the opposite door builds a transition word from a family literal. | `without-the-bench.test.ts` — **L9 Only its own door may build a word from a family literal** and **L9 Real files present, one door per family and static SQL** |
| F4 | READ UNCOMMITTED is admitted. | `cases/questions.ts` — **L8 job refuses REPEATABLE READ and other non-READ COMMITTED levels**, and its part counterpart. Existing assertion retained. |
| F4 | A non-waiting event with `"on": null` is admitted. | `cases/guard.ts` — **L5 Wait alone, wrong or missing on, and on outside waiting**. Existing assertion retained. |
| F5 | A cascade succeeds, returns another SQLSTATE, or attributes the refusal to an unrelated keeper. | `cases/rows.ts` — **L3 Dependencies stay inside one job and cannot be changed or removed**. `cases/fixed.ts` — **L4 Jobs fixed by column, mutable fields and removal** and **L4 Parts fixed by column, mutable fields and removal**. |
| F6 | A refusal is accepted, returns the wrong code or leaves independently observable changes. | `cases/questions.ts` — **L6 Job malformed calls, missing row and unknown actor**, its part counterpart and the isolation cases. The vacuous comparisons were removed. |
| F7 | The door prints the stored status or wait value in its refusal. | `cases/pairs.ts` — **L6 All 64 job pairs**, **L7 All 36 part pairs**. `cases/questions.ts` — **L6 Choice holds delivery, all five waits resume without a record until their owning pieces**. Planted control in `without-the-bench.test.ts` — **L6 L7 Refusals hide stored words while allowing the rule and caller's words**. |
| F8 | An inner function raises `22023` and the writer's name appears only in the error context. | `cases/writer.ts` — **L10 Redundant ancestors and missing rows send nothing** |
| F8 | A misplaced guard accepts the operation or raises a different SQLSTATE. | `cases/guard.ts` — **L5 Misplaced guard refuses timing, level, operation and arity** |

**F1:** Both new cases reach every status through the doors. The existing whole-record comparison requires exactly A's new event and preserves every other row, event number and prior event.

**F5:** The cascade allows `os.jobs`, `os.parts`, `os.part_dependencies`, `os.events` and `os.alerts`. Both starting tables reach events, and the `status_event_id` references lead back to jobs and parts. The exact keeper sentence and `23001` remain mandatory. Non-cascading operations retain their original table-specific requirement.

**F6:** I dropped both post-rollback comparisons because the test's own rollback guarantees their result. Autocommit refusals still compare the complete before-and-after records through the independent reader. Transactional probes still require an actual server refusal and its contractual identity.

**F7:** The checker removes the verified door and rule names before comparing whole words, case-insensitively. It excludes the caller's requested status and wait value when identical to the stored word. A waiting job holding `choice` and asked for `need` must still keep `choice` private. The checker also covers the parent status for `part.job_ended`. PostgreSQL's own foreign-key detail remains outside this assertion.

## 3. Audit §d and interpretive choices

- **Send timeout.** Following `tells/` T4.6, only `55P03` excuses a missing look. A timed-out send with a message, a successful send without one, and an unrelated failure code all fail the planted controls.
- **Rule punctuation.** Decision 12 fixes the opening and exact rule name. I treated the trailing colon as illustrative. A longer or different rule name still fails.
- **Fixed-column order.** Decision 3 fixes membership. I treated argument order as immaterial for `fn_fixed` alone. Duplicate, missing and additional columns remain detectable.

Two other limits are explicit. An absent identifier has no source status against which to break a pair, so the missing-row and present-row cases make separate assertions. A stored word identical to a caller-supplied word cannot be attributed reliably from the message alone, so distinct-word cases carry that proof.

F9 remains assigned to the implementation audit. A rolled-back send cannot establish whether the writer read the row before attempting it. The L9 limitations recorded in SPEC §9 also remain.

## 4. Verification

### ✓ VERIFIED

| Command | Decisive result |
|---|---|
| `pnpm -s foundation:typecheck` | Exit **0** |
| `git diff --check -- foundation/tests/law` | Exit **0** |
| `node /tmp/p20-test-c.Fk0sgimT/count.cjs` before editing | `files: 16, total: 69, largest: 12029` |
| Same counting script after editing | `files: 16, total: 76, largest: 11814` |

The counting script parses TypeScript registrations and expands the registration loops without executing instance tests. Every file remains below 20,000 bytes.

I ran the new F3 control before changing the reader. It failed on `'job.' || v` with `expected [] to include 'job.'`. It passed after the correction.

Final command:

```bash
pnpm -s exec vitest run --config foundation/tests/vitest.config.ts law/without-the-bench.test.ts
```

```text
Test Files  1 failed (1)
Tests       3 failed | 8 passed (11)
```

The three remaining failures are accounted for individually.

| Case | Observed cause |
|---|---|
| **L5 The first form in 0016 equals the function file** | `functions/fn_moved.sql` absent. Zero forms found, one required. |
| **L9 Real files present, one door per family and static SQL** | Four missing files — `0016-jobs-parts-and-the-law.sql`, `fn_moved.sql`, `job_transition.sql`, `part_transition.sql`. The reader reported `issues: []`. |
| **L9 The catalogue has exactly the thirteen move words** | The existing catalogue contains `[]`. Thirteen entries are required. |

The first two failures are absent-file failures alone. The third is missing catalogue content.

I also checked the changed lines against the twelve engineering-craft smells. Shared setup, malformed calls, refusal judgement and timeout handling each have a single implementation.

### ⚠ UNVERIFIED

The remaining **65 instance-dependent cases**, including the new F1 and F2 scenarios, were not run. The bench belongs to the lead. No instance command, database-writing suite or lock operation was performed.

The test-side diff is ready for the lead's review and commit.