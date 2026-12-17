## Piece 26 — test repair report

All requested repairs are written under `foundation/tests/artifacts/`. No production code, project records or store tests changed. Nothing was staged or committed.

### Repairs by file and case

| Point | File | Case and coverage |
|---|---|---|
| 1 | `cases/races.ts` | **R5 — The merge must keep the answered version.** Both gate kinds, both transaction orders, commit and rollback. Checks `desk.answer_left_out`, the valid two-version replacement, and `part.answer_not_handed_on` while the gate is working. |
| 2 | `cases/letters.ts` | **D9 — Two verdicts measured in characters.** Measures `char_length(body)` from `os.fn_answers` and calculates the newer verdict for exactly 8,000 and 8,001 characters. |
| 3 | `cases/story.ts` | **S1 — Three designs, the chosen input, a checked merge and an unchecked successor.** Removed the ineffective working-file simulation. |
| 3 | `store/lists.test.ts` | Existing **byte order, exact list and hash, one immutable copy per digest** already changes the source after `take`, calls `layOut` and verifies the original bytes. Left unchanged. |
| 4 | `cases/versions-lists.ts` | **V2b — A malformed 600001-byte list is refused (parse order untested).** The input is exactly 600,001 bytes. |
| 5 | `cases/questions.ts`, `cases/versions-workers.ts`, `foreign-on-a-fresh-instance.test.ts` | **Q8 — Another service is refused before waiting on the job** and **V14 — Another opener is refused before the held job and after the privacy check** now run on a separate instance. Q1 and V9 retain their original principal assumptions. |
| 6 | `cases/sweep.ts`, `races-on-a-fresh-instance.test.ts` | **R6 — A newer unanswered question between sweep readings** and **R7 — A required tool withdrawn between sweep readings.** Both gate kinds, commit and rollback, with an observed database lock barrier. |
| 6 | `cases/story.ts` | **S2 — Worker doors write neither choice nor verdict, and each judgement stands alone.** Checks the independent flags after a check, pick and verdict, and the absence of worker-created choices and verdicts. |
| 6 | `cases/gates.ts` | **A8 — A fault after each write sending the gate back to ready or waiting.** Injects failures after the run update, event insertion and part update for both gate kinds and return states. |
| 6 | `cases/answers-client.ts` | **K15 — The data API denies approval to the CEO, a stranger and an anonymous caller.** Includes a valid internal approval as the positive control. |
| 6 | `cases/inputs.ts` | **D11 — Missing inputs precede stale ones across entries and versions in either order.** Exercises both combinations and both input orders. |
| 6 | `cases/letters.ts` | **D10 — A refused screening adds nothing to the verdict already on the desk** and **D10b — A direct screening refusal leaves no answer.** |

The existing **H8 — Strangers, the service and forged claims** and **L — Only each table's writer makes rows, including CTE, COPY, MERGE and quoted SQL** remain intact.

### Verification

| Command | Decisive result |
|---|---|
| `pnpm -s foundation:typecheck` | **Exit 0** |
| Vitest `bench/no-unchecked-removal.test.ts` | **24 passed** |
| Vitest `store/lists.test.ts` | **38 passed** after temporary-directory recovery |
| Vitest `artifacts/without-the-bench.test.ts` | **5 passed, 1 failed** |
| Temporary file-size, whitespace and registration check | **12 files checked**, largest 16,443 bytes |

Each Vitest file ran separately using `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts`.

The store suite initially failed with `EROFS` because its fixture creates directories under `/var/tmp`. A temporary Node preload redirected only that fixture's directory prefix to `/tmp`. All 38 cases then passed, including the 2 GiB boundary. No repository fixture changed.

The remaining failure is **L — The real chain has its files, writers, locks and seven words**. Repeating the test confirmed the missing `0022` migration, eleven new function files, seven catalogue events and the outstanding `screen_decide` writer changes. These belong to the separate database implementation session.

### Assumptions and limits

- Decision 10 leaves the sweep's response unspecified when a candidate becomes ineligible between readings. R6 and R7 follow piece 25, allowing `nothing` or `again` with a null job while requiring the job to remain waiting.
- D9 uses two equivalent jobs and fixed verdict timestamps to measure JSON overhead independently of serialization spelling.
- K15 follows the existing data API conventions for authenticated and anonymous permission failures.
- V2b proves rejection only. It makes no claim about validation timing.
- The foreign principal remains confined to its own disposable instance because its login is immutable and its run references the principal.

**Unverified:** All instance-dependent cases, including the new races and fault injections, remain unexecuted under the bench restriction. The twelve-smell review was completed against the changed lines.