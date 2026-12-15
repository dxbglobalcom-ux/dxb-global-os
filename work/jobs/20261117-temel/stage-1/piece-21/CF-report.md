# Piece 21 — Code hand F

**F1–F4 implemented. All four requested checks passed.** Database behaviour remains unverified in this copy.

## Changes

| Finding | File and lines | Change |
|---|---|---|
| F1 | [fn_run_over.sql](db/functions/fn_run_over.sql#L32) 3–4, 32–69, 99 | Acquires its own locks, reads fresh facts, preserves both refusals and returns exactly one `(ended_as, became)` row on success. |
| F1 | [run_end.sql](db/functions/run_end.sql#L43) 43–47 | Consumes both returned columns. Removed the second outcome read. |
| F1 | [engine_sweep.sql](db/functions/engine_sweep.sql#L119) 119 | Consumes the returned part status directly. |
| F2 | [fn_run_over.sql](db/functions/fn_run_over.sql#L78) 78–82, 95–98 | Blocks at or upon reaching the cap. Increments only below it, avoiding integer overflow. |
| F2 | [engine_sweep.sql](db/functions/engine_sweep.sql#L75) 75–82 | Uses the same threshold before locking dependent parts. |
| F3 | [0017-runs-and-the-claim.sql](db/schema/0017-runs-and-the-claim.sql#L112) 112 | Renamed the constraint to `run_attempts_other_check`. Preserved the foreign key. |
| F4 | [fn_run_may_act.sql](db/functions/fn_run_may_act.sql#L1) 1–5 | Corrected the conditions for continued authority. |
| F4 | [0017-runs-and-the-claim.sql](db/schema/0017-runs-and-the-claim.sql#L88) 88–89 | Distinguished dependent events from events of another job opened by a seat. |
| F4 | [engine_sweep.sql](db/functions/engine_sweep.sql#L1) 1–3, 48, 92–94 | Clarified possible waits, loss ordering and when the lock set is acquired. |

Reviewed the comments in all fifteen files. Also corrected misleading wording in `run_end.sql:25`, `run_claim.sql:63` and `part_transition.sql:89–90`. Those additional edits are comments only.

The mandatory session handover updated `work/STATE.md:30,102`. No tests or contract files were changed. Nothing was staged or committed.

## Lock order

All explicit row locks below use `FOR NO KEY UPDATE`.

**`run_end`**

1. L27 reads only the fixed job ID without locking.
2. L31 locks the job.
3. L32 locks the run.
4. L34–35 reads ownership, end state and engine life afresh.
5. L43 calls `fn_run_over` under those locks.

**`engine_sweep`**

1. L32 locks the engine. L36–45 reads its state and updates the look when due.
2. L50–61 reads ordered candidates without row locks.
3. L63 takes the candidate's job with `SKIP LOCKED`.
4. L68 takes its run with `SKIP LOCKED`.
5. L77–87 rereads eligibility and the cap.
6. L97–111 takes affected parts in ID order with `NOWAIT`, or the single part. An ended job needs no part lock.
7. L113–115 releases the partial set on lock contention through the exception block and continues. Earlier job and run locks remain held.
8. L119 calls `fn_run_over` under the acquired locks.

**`fn_run_over`**

1. L32 reads the fixed job ID without locking.
2. L36 locks the job.
3. L37 locks the run.
4. L39–61 reads fresh facts and judges the outcome.
5. L62–63 writes the end and captures the actual outcome.
6. L65–69 returns the frozen status for an ended job without moving its part.
7. L95 calls `part_transition`, which retakes the job at L36 and locks affected parts in ID order at L104.
8. L97 increments the already-held part only below its cap.

Retaking an existing lock uses the same strength. Foreign-key `KEY SHARE` checks remain compatible with these locks.

## Verification

| Command | Decisive output |
|---|---|
| `pnpm -s foundation:typecheck` | Exit 0 |
| `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts runs/without-the-bench.test.ts` | `14 passed (14)` |
| `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts law/without-the-bench.test.ts` | `13 passed (13)` |
| `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts passes/function-files-hold-their-function.test.ts` | `24 passed (24)` |
| `git diff --check` | Exit 0 |

Temporary mechanical checks also confirmed matching thresholds, source lock order, single helper calls, the renamed constraint, and unchanged contract bytes. The largest of the fifteen SQL files is 10,065 bytes.

## Assumptions and remaining verification

- The cap predicate must appear twice. The sweep needs it before calling the ending function, and the contract permits no additional shared door. Both sites explain this duplication.
- At an already-full cap, the loss is recorded on the run and the counter update is skipped.
- Both callers use `INTO STRICT` to enforce the helper's one-row promise.
- The twelve-smell review identified the mirrored cap predicate as the necessary duplication. No additional behavioural finding was identified.

**⚠ UNVERIFIED — database instance required.** The permitted tests cannot establish actual lock acquisition order, fresh reads after contention, PL/pgSQL execution, lowered-cap cascades, or the absence of a second outcome query at runtime. Comment accuracy also requires review. I did not run the instance, chain, bench, database-dependent cases or the independent new cases. These remain with the lead.