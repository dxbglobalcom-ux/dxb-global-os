# Piece 26 — database implementation report

**All 26 assigned files are in the working tree.** Decisions 1–17 are implemented. The artifact suite without the bench passed all six tests. PostgreSQL execution remains unverified, and the shared typecheck is red.

No tests, locks, contracts, records or store files were changed. Nothing was staged or committed. I did not start, stop or administer the bench.

## 1. Implementation by decision

Schema line references below refer to [0022-what-a-job-makes.sql](db/schema/0022-what-a-job-makes.sql). Function references are under `db/functions/`.

| Decision | File and lines | Implementation |
|---|---|---|
| 1 | Schema 26–69 | Version identity, predecessor, exact hash key, maker, run and immutable rows. |
| 2 | Schema 56–62, `artifact_put.sql` 26–80 | Manifest length, format, path order, folder collisions, file count, byte sum and privacy checks. |
| 3 | `fn_artifacts.sql` 1–48 | One stable reading of versions in force, effective checks, choices and approvals. |
| 4 | `artifact_put.sql` 81–139 | Ownership, job lock, replay before run validation, maker, base, competing work, version allocation and event. |
| 5 | `artifact_open.sql` 1–45, `artifacts_read.sql` 1–44 | Current-run access to the job’s version list and exact manifests, including superseded versions. |
| 6 | Schema 71–98 | Immutable checker records, actor, run, version, result and words. |
| 7 | `artifact_check.sql` 1–90, `call_start.sql` 3–57, schema 263–274 | Independent checking, replay, effective version, tool measurement keys and fixed columns. |
| 8 | Schema 100–148 | Questions and ordered offers, composite keys, uniqueness and lookup indexes. |
| 9 | `artifact_ask.sql` 1–109 | Question shape, replay, matching gate, offered versions, alert and job wait in one transaction. |
| 10 | `job_transition.sql` 43–45, 65–83, `needs_sweep.sql` 31–36, 61–66 | Require an unanswered question to enter the wait and its newest answer to resume. Both sweep readings apply the condition. |
| 11 | `fn_part_open.sql` 13–28, 60–77, 110–136, `fn_gate_met.sql` 1–14, `fn_run_over.sql` 41–87, 96–119 | Owner assignment, client requirement, gate outcomes, retry handling and new prerequisites before the caller’s working gate. |
| 11 | `part_transition.sql` 43–46, 123–142, `fn_desk_write.sql` 190–205 | Positive answer required for completion. Current dependent instructions must contain the selected version and retain it on replacement. |
| 12 | Schema 150–172, `choice_decide.sql` 1–88 | CEO identity checks before and after the locks, offered-version enforcement, replay, decision, alert, desk entry and wake. |
| 13 | Schema 239–261, `verdict_write.sql` 1–85 | Immutable verdicts, globally unique request, replay after later verdicts, concurrent request collision handling and post-delivery verdicts. |
| 14 | Schema 176–237, `fn_approval_give.sql` 1–131 | Client approval keys, source serialization, message replay, authority, channel, commission and exact version checks. |
| 15 | Schema 287, `fn_answers.sql` 1–77, `fn_answers_write.sql` 1–18, `screen_decide.sql` 76–80 | Event-ordered answers, exact record lookup, character limit, speaker counts, client-text exclusion and one desk writer. |
| 16 | Schema 276–285, `desk_write.sql` 3–6, 42–73, 119–130, `fn_desk_write.sql` 5–9, 54–86, 103–188, 236–246 | Mixed inputs, four-list validation, replay, missing and stale references, ordered persistence. |
| 16 | `desk_open.sql` 7–8, 74–78, `desk_read.sql` 9–10, 128, 169–188, 211–259, `desk_headlines.sql` 8–9, 62–64, 130, 172–193 | Version headlines, current standing, successor number, budget accounting and entry counts. |
| 17 | Schema 1–22, 290–295 | Ordered locks, refusal over orphan waits and existing live gates, removal of six old signatures. |

[Event catalogue](db/reference/event_types.json) lines 2–7 and 30 contain the seven new words in byte order.

## 2. Verification

### ✓ Verified without an instance

The requested command

```bash
pnpm -s exec vitest run --config foundation/tests/vitest.config.ts artifacts/without-the-bench.test.ts
```

returned:

```text
Test Files  1 passed (1)
Tests       6 passed (6)
```

I also ran every `*without-the-bench.test.ts` file individually with the same command form.

| Result | Files |
|---|---|
| Green | artifacts, auditor, birth, broadcast, desk, fixed, halal, identity, memory, roles, runs, shape, both workers files |
| Red | engine, law, outside, separation, snapshot, tells, upgrade |

The final results across those 21 files were **403 passed, 172 failed**.

Additional checks:

| Command | Decisive result |
|---|---|
| Vitest `passes/function-files-hold-their-function.test.ts` | 24 passed |
| `python3 /tmp/p26static.py` | 26 assigned paths, 30 restricted foreign keys, 29 event words. Signatures, grants, trigger settings and sizes checked. |
| `python3 /tmp/p26keys.py` | All 30 foreign keys matched their targets’ ordered types and unique keys in the schema files. |
| `python3 /tmp/p26vectors.py` | 16,383 path sets matched an independent prefix check. Twelve manifest pattern vectors passed using Tcl’s regular-expression engine. |
| `git diff --check -- db` | Clean |

The largest assigned file is `0022-what-a-job-makes.sql`, **17,585 bytes**. Every assigned file is below 20,000 bytes.

I reviewed the changed lines against the twelve design smells. The repeated worker authorization sequence and desk shape validation remain because the contract fixes the function inventory and requires those checks at each respective entry point.

### Failures and causes

| Check | Result and diagnosis |
|---|---|
| `pnpm -s foundation:typecheck` | Exit 2, repeated. Five errors under `foundation/tests/engine/`. Missing `@dxb-foundation/chain/types`, `@dxb-foundation/chain/doors`, `runEngine` and `EngineRefused`. No diagnostic named an assigned file. |
| `law` | 13 passed, 1 failed. The expected catalogue still contains 22 words. The implementation contains 29. |
| `tells` | 4 passed, 1 failed. The expected function list still contains 51 files. The implementation contains 62. |
| `snapshot` | 14 passed, 32 failed. The schema inventory still ends at 0021. Other failures involved the occupied-instance precondition and subprocess output. |
| `outside` | 84 passed, 62 failed. The empty-instance precondition failed and command subprocesses returned empty output. |
| `separation` | 73 passed, 23 failed. Same environment conditions. |
| `upgrade` | 52 passed, 50 failed. Command subprocesses returned empty output. |
| `engine` | 2 passed, 3 failed. Missing clock import, missing `dxb-engine.service`, and `listen EPERM` on loopback. |

One failure was mine. The first `law` run rejected a computed event name in `artifact_ask`. I replaced it with the two explicit catalogue literals and reran the suite. That check passed. Only its earlier catalogue expectation remains red.

I reproduced the subprocess problem independently with Node’s `execFile`. A child using ordinary stdout returned an empty string, while a child using `fs.writeSync` returned the expected text. I left the test harness and environment unchanged.

The old chain counts explain the `law` and `tells` failures and one `snapshot` failure. **They do not explain all remaining failures.**

### ⚠ Unverified — database execution

The 14 artifact test files requiring a fresh instance were not run. Neither were the clean installation, upgrade, real concurrency trials, data API calls, rollback injections or scale measurements.

I reviewed the SQL statically against the standing schema, function signatures, lock order and test scenarios. The independent manifest expression check is supporting evidence only. PostgreSQL 17 must still exercise the actual expressions and function bodies.

## 3. Contract interpretations

| Point left open | Choice and reason |
|---|---|
| `chosen` in decision 3 | A positive answer from a choice gate sets `chosen`. A client approval sets `approved`. Both kinds can supply a required desk input. This agrees with `gates.ts` line 72 and the separation of the four records. |
| Newest client answer | Ordered by question number for each exact artifact. One question at a time gives this order without relying on clocks. |
| Supporting indexes | Added `artifact_checks_job_idx`, `approvals_job_idx` and `asks_job_idx` to provide job-scoped access for the effective-version reading and sweep. |
| Manifest enforcement | The table checks the list’s line format, length, count and exact hash. The writing door additionally enforces total size, strict byte order, uniqueness and folder conflicts. |
| Folder collisions | A second ordering translates `/` to `!`, which sorts before every legal path character. The first descendant then immediately follows its parent. This avoids comparing every file against every other file. |
| Gate agent | An explicitly supplied agent must be the owner. Merely sharing the owner’s seat role is insufficient. |
| Positive answer with a new unfinished prerequisite | The gate returns to `waiting`, retaining its positive answer. This preserves piece 20’s dependency invariant until the prerequisite finishes. |
| Verdict request race | Two jobs can contend for the same request. The unique constraint serializes the insert, followed by another identity check after the possible wait. |
| Verdict privacy and wake | Used `verdict.looks_secret`. A verdict creates no wake because it resolves no job wait. |
| Approval source key | Applied `job_open`’s one-line shape, including visible edges, and rejected tag characters. The secret detector examines the client’s words. |
| Approval identity | A missing or mismatched source/use pair is `22023`. A missing authority or contact principal is `approval.not_authorised`. |
| Nonpositive artifact numbers | Worker lookups treat absent numbers as `artifact.no_such`. Structural desk and answer arguments reject nonpositive numbers as `22023`. |
| Desk replay | An omitted artifact list and an aligned all-NULL list represent the same entry-only inputs. Stored rows cannot distinguish them. |
| Shared answer writer | `fn_answers_write` returns `void`. Its caller already holds the job lock. |

## 4. Remaining audit risks

The following points deserve particular attention beyond the passing static cases.

- PostgreSQL’s actual time and memory use for a 2,000-file manifest, and the effective-version query with many unrelated jobs.
- Two simultaneous gate prerequisites on the same dependent work part.
- A positive answer arriving while the owner adds an unfinished prerequisite.
- An approved, subsequently superseded version used in a later spec.
- An owner identity change during a cross-job verdict request collision.
- A clock correction during client approval and exact timestamp boundary behavior.
- Replay of entry-only specifications with omitted versus explicitly empty artifact slots.
- Permissions, trigger execution, generated columns and SQL name resolution on a clean PostgreSQL 17 build.

I found no piece-26 test that required changing the contract’s intended behavior. The older `desk/fixtures/slice.ts` exact row expectations also omit the new `artifact` field and will need the test side’s attention when those cases run.

**Handover status:** implementation written, artifact static suite green, broader verification incomplete. The files are ready for the lead’s first database run and independent audit.