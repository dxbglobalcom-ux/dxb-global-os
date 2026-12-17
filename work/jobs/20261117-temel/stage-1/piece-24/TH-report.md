# Piece 24 — second test sitting

**Test corrections written. Typecheck passed. All 11 planted-control cases passed.** The one remaining failure is the expected real-file case, pending implementation.

13 files changed under `foundation/tests/birth/`. No implementation, shared records or Git state were changed.

[Full list of 176 case titles](/tmp/birth-titles.txt)

## RT1 corrections

| # | File and case | Correction |
|---|---|---|
| 1 | `cases/needs.ts` — N5b | Dedicated approval-gate case. Restoring the tool resumes only the need job, then answers `nothing`. The four other jobs retain their original waits and event IDs. |
| 2 | `cases/commission.ts` — C1b | A message initially refused without a deal is born after a subsequent signing. |
| 3 | `cases/replay.ts` — K1b | Two subscribers submit 42 sequentially. A second connection confirms the first commit. Each redelivery returns its own job. |
| 4 | `cases/parts.ts` — P5 | Every `own` part must name its actual owner's agent and seat, including the second master. |
| 5 | `cases/needs.ts` — N5/N5b | Approval, choice, release and ruling events must have no alert. |
| 6 | `cases/replay.ts` — K1 | A changed client `said_at` returns `again`. |
| 7 | `cases/commission.ts` — C5 | Existing `gold` expectation retained at `22023`, as the revised contract specifies. |
| 8 | `cases/commission.ts` — C6 | Refusal equality compares only code, message, detail and hint. |
| 9 | `cases/parts.ts` — P2, `cases/needs.ts` — N1 | Missing called agent takes precedence over an ended job. Shape precedes isolation, isolation precedes job lookup, and sweep isolation precedes principal lookup. |
| 10 | `cases/needs.ts` — N8/N9 | Revocation occurs inside the holder's uncommitted transaction before the claim starts. The holder releases immediately upon observing the wait. |
| h | `cases/needs.ts` — N4b/N4c | Tests both tool ordering within one seat and conflicting seat/tool ordering across two seats. |

## RT2 corrections

| # | File and case | Correction |
|---|---|---|
| 1 | `cases/table-permissions.ts` — T Four real logins / T Six signatures | Removed the direct trigger-function call. Effective EXECUTE coverage remains. |
| 2 | `the-change-over-rows-that-stand-on-a-fresh-instance.test.ts` — T 0020 locks before looking | Identifies the blocker's PID and waiting relation, requiring `os.book_tools` before any granted lock on another `os` table. |
| 3 | `fixtures/files-questions.ts`, `without-the-bench.test.ts` — L A fresh SELECT INTO, `cases/commission.ts` — C2b | Unresolved assignments invalidate prior giver bindings. All four reported overwrite spellings are rejected. The behavioural case claims a real run and checks CEO giver plus master actor and run on every birth event, including waiting. |
| 4 | M handoff | No change outside the assigned directory. See below. |
| 5 | `fixtures/files-questions.ts`, `without-the-bench.test.ts` — L Reordering claim conditions | Alias numbering is local to query scope. Reordered predicates pass. Removing a condition fails. |
| 6 | Same files — L A fresh SELECT INTO | `select into who p.id from …` passes. Direct CTE-to-insert support was excluded as instructed. |
| 7 | `cases/desk-slices.ts` — D8b | Measures punctuation once. Exactly 8,000 characters must remain whole. At 8,001 the last body must be null and `whole` false. |
| 8 | `cases/desk-slices.ts` — D11b, `fixtures/desk.ts`, `cases/desk.ts` | Shared older-desk setup. Twenty-five notes without card or terms must shelter exactly the newest 23. The arithmetic distinguishes 22, 23, 24 and 25. |
| 9 | `cases/desk-slices.ts` — D8b | An 8,000-character card beside an 8,000-character spec and 200,000-character brief, including the 20,000 budget. |
| 10 | `cases/table-catalogue.ts`, `cases/table-rows.ts` — T Ordered keys / T Fixed deals | Requires `channel_uses_channel_id_fkey` by name, ordered columns, target, RESTRICT action and actual refusal. |

## Remaining contract differences

- **Message sources** — T catalogue and row cases require `message_sources_kept` alone, using `fn_keep` before update, delete and truncate. Every column and an empty update are exercised.
- **UTC years** — C5b and T Deal scope exercise boundaries under non-UTC session settings.
- **Claim freshness** — L rejects a cached needs reading reused across the lock and accepts a fresh reading on each side.
- **Needs function** — T Six signatures checks SQL language explicitly.
- **Headline count and assumptions** — D6 already checks all 56 entries including omitted names. D1/D2 already check the exact empty and populated assumptions bytes. These expectations were retained.

## Verification

`pnpm -s foundation:typecheck`

```text
Exit 0
No diagnostics
```

`pnpm -s exec vitest run --config foundation/tests/vitest.config.ts birth/without-the-bench.test.ts`

```text
Test Files  1 failed (1)
Tests       1 failed | 11 passed (12)
Exit 1
```

The sole failure is **L Real chain files have the sole creators, givers, memory readers and paired candidate tests**.

Its output identifies seven absent implementation files, `functions/run_claim.sql: candidate tests` and `fn_book_signed first form`.

Before correcting the reader, the three newly strengthened controls also failed. All three passed after correction.

Mechanical checks confirmed 176 registered titles, 13 changed files and a largest file of 17,314 bytes. The changed lines were reviewed against the twelve design smells.

## Unverified and remaining

- **Instance cases were not run**, as instructed. The database behaviour, concurrency timing, migration and permission assertions await the lead's bench.
- **M handoff — `foundation/tests/memory/fixtures/source.ts:259`.** The inherited proposal-join reader rejects `AS MATERIALIZED (` and `AS NOT MATERIALIZED (`. Its inherited handling of `pg_catalog.format` outside diagnostics also remains unchanged.
- **Card sizing assumption — D8b.** JSON punctuation remains stable across single-digit versions, with ordinary JSON escaping of control characters and double quotes. The sizing arithmetic was checked separately.
- **SQL reader limitation.** The planted controls establish the requested spellings and predicate changes. The reader remains a structural check with behavioural coverage assigned to the instance cases.

No staging, commit, lock, bench operation or shared-record update was performed.