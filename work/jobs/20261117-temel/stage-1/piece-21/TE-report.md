## Test Hand E — Piece 21

**All twelve findings are covered.** The suite grew from **177 to 213 unique cases**, with all 177 original titles retained. Typecheck passed, and all 15 non-bench tests passed.

Changes are confined to `foundation/tests/runs/`. Nothing was staged or committed.

### Coverage by finding

Titles containing braces represent separately registered cases.

| Finding | File and case title | Incorrect behavior caught |
|---|---|---|
| E1 | `cases/private-ends.ts` — `E fn_run_over returns one row and records {done, failed, broken, lost, outage, withdrawn, job_ended}` | Missing rows, incorrect answers, outcomes, part statuses or loss counts. Each completed run is also asked again. |
| E1 | `cases/private-ends.ts` — `waits for the job with the run still free`, `holds the job while waiting for the run`, `refuses run.not_current after the holder commits an end` | Reversed or missing locks, stale reads and guard errors escaping instead of the contractual refusal. |
| E1 | `cases/private-ends.ts` — `rejects job_ended on a live job without writing`, `overrides broken on a cancelled job`, `lost waits or refuses while the part alone is held` | Stranded working parts, incorrect cancellation outcomes and false success under contention. |
| E1 | `cases/permissions.ts` — `P Fourteen sole signatures, owners, direct and effective privileges` | Missing, mistyped or reversed `ended_as` and `became` fields. |
| E2 | `cases/caps.ts` — `E Broken immediately after lowering the cap to {2,1} blocks without another look` and `E Cap lowered to {2,1} under a run — {broken,lost} blocks once, next sweep ends the later run` | Exceeding the lowered cap, missing or duplicate alerts, incorrect sweep order and stranded subsequent runs. |
| E3 | `cases/claim-races.ts` — `C Claim waiting on its only job sees engine.life_over after restart` | Checking engine life only before waiting, or opening a stale run. |
| E4 | `cases/concurrent-ends.ts` — `C Two run_end calls, {done then broken, broken then done}, first {commit,rollback}` and `C run_end waiting on cancellation commits job_ended without counting broken` | Duplicate endings, rejecting a valid successor after rollback, or charging a cancelled job. |
| E5 | `cases/concurrent-ends.ts` — `C Two sweeps count one due fourth look and each end one silent run` and `C Two first starts with no engine row, first {rollback,commit}` | Duplicate looks, missed or repeated losses, first-insert races and incorrect life numbers. |
| E6 | `cases/claim-races.ts` — `C Two held jobs give again after one bounded wait on the first` | Returning `nothing`, waiting on the wrong job or waiting twice. |
| E7 | `cases/caps.ts` — `E One sweep blocks a silent part and two levels behind it on its third loss` and `E A held grandchild leaves the third loss untouched until release` | Incomplete cascades, waiting on downstream rows, partial writes and failed retries. |
| E8 | `cases/claims.ts` — `K Seat load counts an open run the owner wrote for another service` | Selecting the lower-ID agent because another service's open run was excluded from its load. |
| E9 | `without-the-bench.test.ts` — `E Refusal explanations exclude unsupplied outcomes even beside a rule naming one` | Leaking any of the seven additional outcome words while preserving legitimate rule names and caller-supplied words. |
| E10 | `cases/spending.ts` — `S {attempt_end,call_end} keeps its record when realtime.messages is locked` | Losing the committed record, propagating the failed send or skipping the attempted send. |
| E11 | `cases/law.ts` — `W Owner writes the ready part's own open run, entry still needs its dependency done` | Omitting the dependency check after validating the correct open run. |
| E12 | `five-workers.test.ts` — `C Five workers, forty parts, diamonds and silent losses` | Overlapping observer queries and `nothing` answers when ready work existed throughout the observed interval. |

### Supporting changes

- `cases/ends.ts` shares the seven expected outcomes and the four-look fixture.
- `cases/barrier.ts` accounts for a competing committed run end and checks refusal explanations.
- `cases/at-once.ts` supplies the caller's actual outcome to those checks.
- `fixtures/explanation.ts` centralizes message validation.
- `fixtures/stage.ts` applies that validation to ordinary refusals.
- `on-a-fresh-instance.test.ts` registers the new cases in their required order.
- `cases/claims.ts` also shares the owner-written run fixture with the law and spending cases.

### Verified

| Command | Decisive result |
|---|---|
| `pnpm -s foundation:typecheck` | Exit 0 |
| `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts runs/without-the-bench.test.ts` | `Tests 15 passed (15)` |
| `node /tmp/hand-e-count.cjs` | `total 213 unique 213`, `removed []` |
| `node /tmp/hand-e-observer.cjs` | `calls=12 max_in_flight=1 accepted=3 rejected=3` |
| `git diff --check -- foundation/tests/runs` | Exit 0 |

The counting script measured the baseline before editing. The final distribution is 192 fresh-instance cases, six five-worker cases and 15 non-bench cases. The largest file is 18,418 bytes. All filenames passed the prohibited-word check.

The observer script initially encountered a cross-context JavaScript array comparison error. Normalizing the mock's expected array resolved it. The production test needed no change for that error.

I reviewed the changed lines against the twelve design smells.

### Assumptions and outstanding verification

- **E1** accepts PostgreSQL `55P03` as a legitimate lock refusal. A successful answer while the part remains held fails the case.
- **E5** runs the rollback-first scenario before the committed first-start race to preserve the empty engine table. The original committed life-1 reader assertion is retained in the latter race.
- **E6** uses the standing 950 ms lower tolerance and 1,800 ms server timeout.
- **E7** uses a single eligible run in the held-grandchild case, making `again` the required answer.
- **E10** uses the installer-held table lock demonstrated by the existing send-failure tests.
- **E12** cannot recover the precise snapshot of a read that leaves no event. The test reconstructs the possible queue states from serialized events, rejects an impossible empty answer and separately verifies `nothing` against a stable empty queue.

**Unverified:** The 198 instance-dependent cases were not executed, as instructed. Their live PostgreSQL behavior and regression verdict remain with the lead.

The existing non-bench real-file reading case passed despite the brief's statement that no implementation stood in the tree. I did not independently inspect any piece-21 implementation files.