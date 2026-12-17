**Piece 24 — audit corrections implemented in nine SQL files.** All 71 file-only tests passed. PostgreSQL execution and performance verification remain with the lead.

## Changes

All line numbers refer to the current working tree.

| Brief | File and lines | Change |
|---|---|---|
| 1 | `db/schema/0020-the-birth.sql:4–69` | Locks books before needs. Adds only the seat-role ID and its foreign key. Preserves the tool key. Installs both always-enabled signing triggers. |
| 1 | `db/functions/fn_book_signed.sql:7–34` | Rejects a foreign signing transaction with `23001` and an impossible seat/tool pair with `23514`. |
| 2 | `db/functions/job_open.sql:209–235` | Reads the type, owning seat, master, highest book, parts and dependencies in one statement. Invalid references and actor kinds produce `22023` before `birth.no_master`. |
| 3 | `db/functions/fn_part_open.sql:3–134` | Adds `before`, validates both lists, checks waiting dependents, detects direct and indirect circles using recursive `UNION`, and writes both dependency directions. |
| 3–4 | `db/functions/job_open.sql:282–292` | Passes NULL for `before`. Retains the birth wait because every newborn job has open parts. |
| 4 | `db/functions/job_transition.sql:49–56` | A missing tool prevents entry into working only while a part remains open. |
| 4–5 | `db/functions/needs_sweep.sql:19–63` | Both readings apply the same open-part and missing-book conditions, before and after the job lock. |
| 5 | `db/functions/run_claim.sql:4–8,49,98` | Replaces array comparisons with `NOT IN` and forces custom plans. |
| 5 | `db/functions/desk_read.sql:4–11` | Forces custom plans for desk slices. |
| 5 | `db/functions/desk_headlines.sql:4–10` | Forces custom plans for section and cursor selection. |
| 6 | All affected files | Corrected comments about signing, dependencies, finished work and planning costs. |

## Verified

| Command | Decisive result |
|---|---|
| `pnpm -s foundation:typecheck` | Exit 0 |
| `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts birth/without-the-bench.test.ts` | 14 passed |
| Same command, `law/without-the-bench.test.ts` | 14 passed |
| Same command, `runs/without-the-bench.test.ts` | 15 passed |
| Same command, `desk/without-the-bench.test.ts` | 12 passed |
| Same command, `memory/without-the-bench.test.ts` | 16 passed |
| `git diff --check` | Exit 0 |

A separate script verified the complete signing guard is **1,809 identical bytes** in both files, the 14-argument signature and caller agree, both sweep predicates are identical, and all changed files remain below 20,000 bytes. `job_open.sql` is 19,093 bytes.

No red results occurred. I checked my changes against the twelve design smells.

## Concurrency review and choices

I walked the changed statements against a second-session timeline by inspection.

- Signing and migration now acquire their tables in the same order. Savepoints retain the signing transaction's identity.
- Concurrent publication of a book and its policy cannot split the birth's policy reading across snapshots.
- Part opening holds the job before examining either dependency direction. A waiting dependent that becomes ready before the lock is acquired fails `part.not_waiting`.
- Both claim and sweep reconsider eligibility after locking. Grant changes after the final reading retain the ordering chosen in §10. Desk readers retain their existing job locks.

I retained the permanent `signed_in` default under decision 10 despite the general chain rule about dropping backfill defaults. I treated duplicates within either dependency list as malformed and overlap between the lists as a circle, subject to the specified refusal order. I added no compatibility overload because file 0020 has not been deployed.

## Unverified and remaining risks

**No database instance was used.** PostgreSQL compilation, trigger execution, concurrent schedules, upgrade behavior, snapshot reconciliation and actual execution plans remain unverified. The file tests cannot establish those properties.

Additional statements worth measuring under generic plans, unchanged as instructed:

- `fn_desk_write.sql:129–135,169–184` — large desks and historical note or decision checks.
- `fn_memory_last.sql:33–42` — substantially different memory sizes between clients.
- `memory_propose.sql:144–147` — long proposal histories.
- `part_transition.sql:91–109` — widely varying dependency fan-out.

`fn_needs_unmet.sql:5–11` also merits a single-book versus all-books measurement. Its SQL-language implementation has a different planning risk. None of these additional regressions is established by timing.

No tests, shared records or unrelated SQL files were changed. Nothing was staged or committed.