**All nine audit corrections have test coverage.** The typecheck and all 170 permitted tests passed. The database cases await the lead’s bench run.

### 1. Cases written

Paths below are relative to `foundation/tests/`. Both gate kinds are covered wherever the rule applies.

| # | Case title | File |
|---|---|---|
| 1 | A9 — The merge keeps the answer through repair | `artifacts/cases/gate-rounds.ts` |
| 2 | A10 — Yes before the asking run ends | `artifacts/cases/gate-rounds.ts` |
| 3 | A2b — Cap one, lost or broken before and after the answer. A2c — Loss without asking blocks and alerts. A2d — A broken asking run preserves an earlier loss | `artifacts/cases/gates.ts` |
| 4 | A11 — Only this run’s completed prerequisite counts as progress | `artifacts/cases/gate-rounds.ts` |
| 5 | A12 — Failed cannot swallow a gate’s question | `artifacts/cases/gate-rounds.ts` |
| 6 | K16 — Opposite answers on one version. K17 — A later no stays with its job and version | `artifacts/cases/answers-client.ts` |
| 7 | Q5 — The question, answer and restored tool are all necessary. Q5b — A missing tool alerts on a client no, including rollback and retry | `artifacts/cases/questions.ts` |
| 8 | V3b — Private marker located without disclosure | `artifacts/cases/versions-lists.ts` |
| 9 | Take and layOut reject a different private root until the original returns | `store/paths.test.ts` |

A9 follows the repaired merge through an actual claim, reads its current instructions and verifies both artifact inputs before completion. A11 exercises work opened by a different part, by the gate itself, and by a previous run of that gate. V3b also checks that the first offending file is identified when two paths match.

### 2. Standing cases changed

- **A2**, `artifacts/cases/gates.ts` — retains the original ordinary-cap recovery, four sweep observations, desk answer, single surviving question and completed dependent. Adds exact attempt and blocking-event checks.
- **A6**, same file — moves refusals to the subsequent run. Retains the absent, empty, superseded and wrong-spec checks, both successful input lists and fault injection.
- **R5**, `artifacts/cases/races.ts` — moves the contested finish to the subsequent run. Retains both orders, commit and rollback, unchanged-state checks, current instructions and waiting/ready protections.
- **Q5**, `artifacts/cases/questions.ts` — removes the choice-only alert condition. Both kinds must produce exactly one matching alert, including after replay.
- **Client record assertions**, `artifacts/cases/answers-client.ts` — retain the exact event payload and actor checks and additionally require no alert when nothing lacks.
- `artifacts/fixtures/world.ts` — accepts an explicit gate cap, retaining the existing default of three.
- `artifacts/gates-on-a-fresh-instance.test.ts` — registers the new gate cases.

No existing test outside the two assigned directories needed changing.

### 3. Verified

`pnpm -s foundation:typecheck` exited **0**, with no diagnostics.

Each file ran separately using `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts <file>`.

| File | Passed |
|---|---:|
| `store/damage.test.ts` | 15 |
| `store/entries.test.ts` | 26 |
| `store/lists.test.ts` | 38 |
| `store/package.test.ts` | 6 |
| `store/paths.test.ts` | 38 |
| `store/races.test.ts` | 17 |
| `artifacts/without-the-bench.test.ts` | 6 |
| `bench/no-unchecked-removal.test.ts` | 24 |
| **Total** | **170** |

**Red-to-green evidence for case 9.** Against store sources extracted with `git show bb9f0002`, the paths suite reported `2 failed | 36 passed`. Take failed to reject the replacement root. LayOut returned `store.missing` instead of `store.bad_root`. The corrected working tree subsequently passed all 38.

The original store run encountered `EROFS` because its fixture creates directories under `/var/tmp`. A temporary Node preload under `/tmp` redirected only that fixture’s temporary-directory prefix to `/tmp`. No repository fixture was changed for this workaround.

`git diff --check` exited **0**. A temporary script checked all nine changed or added files, including the untracked file. The largest is **19,686 bytes**. I reviewed my lines against all twelve codebase-design smells.

### 4. Bench work outstanding

**UNVERIFIED** — I did not use the shared instance. Database regression failures against `bb9f0002` and successful execution against the corrected doors remain to be demonstrated. The positive controls intentionally preserve behavior that already worked.

The directly affected piece-26 runners are:

- `artifacts/gates-on-a-fresh-instance.test.ts`
- `artifacts/races-on-a-fresh-instance.test.ts`
- `artifacts/questions-on-a-fresh-instance.test.ts`
- `artifacts/answers-client-on-a-fresh-instance.test.ts`
- `artifacts/versions-on-a-fresh-instance.test.ts`

The older regression cases identified for the lead’s run are:

| Runner | Standing cases and source files |
|---|---|
| `law/on-a-fresh-instance.test.ts` | L5 waiting guard in `law/cases/guard.ts`, L6 answer and tool precedence in `law/cases/questions.ts`, L12 choice and rework in `law/cases/story.ts` |
| `birth/needs-on-a-fresh-instance.test.ts` | N5/N5b in `birth/cases/needs.ts`, N21 finished gates with retired tools in `birth/cases/needs-finished.ts` |
| `halal/worker-on-a-fresh-instance.test.ts` | A5 independent waits in `halal/cases/decisions.ts`, W11 simultaneous screening and choice in `halal/cases/reports.ts` |
| `halal/birth-on-a-fresh-instance.test.ts` | P4/P5 screening failure and cap behavior in `halal/cases/parts.ts` |
| `desk/on-a-fresh-instance.test.ts` | Six-status spec changes in `desk/cases/writers.ts`, claim races in `desk/cases/races-claim.ts`, refusal precedence in `desk/cases/validation.ts` |
| `runs/on-a-fresh-instance.test.ts` | Choice claims and races in `runs/cases/claims.ts` and `claim-races.ts`, waiting-job failure and alerts in `law.ts`, ordinary losses and caps in `ends.ts`, `private-ends.ts`, `caps.ts`, `at-once.ts` and `concurrent-ends.ts` |

The corresponding older source readers are `law/without-the-bench.test.ts`, `runs/without-the-bench.test.ts`, `desk/without-the-bench.test.ts`, `birth/without-the-bench.test.ts` and `halal/without-the-bench.test.ts`.

### 5. Contract assumptions

- The privacy refusal does not prescribe exact English wording. V3b accepts `name`, `line`/`about`/`description`, and `file`/`path` with its one-based position. It rejects the former generic enumeration.
- `part.gate_cannot_fail` is attributed to `part_transition`, following the screening precedent. `part.not_asked` remains attributed to `fn_run_over`.
- The failed or blocked merge returns through the existing internal part-transition door because the worker-facing repair door belongs to later work.
- The chronology cases use the standing synthetic timestamps and PostgreSQL timestamp text to preserve microsecond precision.
- The existing invented privacy marker is reused. No real credentials were accessed.

No staging, commit, implementation changes, bench operations or shared-record edits were performed.