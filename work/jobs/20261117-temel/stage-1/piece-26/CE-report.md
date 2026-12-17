## Piece 26 — audit corrections

**All eight requested corrections are implemented.** The typecheck and all 202 permitted tests passed. Live PostgreSQL verification remains with the lead.

### Changes by file

| # | File and lines | Correction |
|---|---|---|
| 1 | [fn_desk_write.sql:190–205](db/functions/fn_desk_write.sql#L190) | A finished gate's answer must remain in every dependent work spec, including failed and blocked parts. Existing refusal precedence is preserved. |
| 2 | [fn_run_over.sql:75–110](db/functions/fn_run_over.sql#L75) | Recognises completed prerequisites opened by this run through job-scoped `part.opened` events. An asking run with an early positive answer returns to `ready` when handoff is incomplete. Other runs remain subject to the law. |
| 3 | [fn_run_over.sql:75–79, 122–145](db/functions/fn_run_over.sql#L122) | A lost or broken asking run consumes no attempt. Other losses retain their existing cap behaviour. |
| 4 | [part_transition.sql:43, 89–91, 131–145](db/functions/part_transition.sql#L89) | Refuses `part.gate_cannot_fail`. The handoff predicate remains aligned with `fn_run_over`, with reciprocal comments. |
| 5 | [fn_approval_give.sql:77–145](db/functions/fn_approval_give.sql#L77) | Reads conflicting answers alongside the four existing conditions. Refuses `approval.overtaken` after those conditions. Adds the missing-tool count and alert using the choice door's rule. |
| 6 | [artifact_put.sql:77–87](db/functions/artifact_put.sql#L77) | Identifies the name, description or first offending file number without revealing its value. |
| 7 | [folders.ts:90–97](foundation/store/src/folders.ts#L90) · [index.ts:16–27](foundation/store/src/index.ts#L16) | Captures the opened root's device and inode. Every subsequent call checks the opened directory's identity before creating anything beneath it. |
| 8 | [fn_artifacts.sql:30–31](db/functions/fn_artifacts.sql#L30) and comments beside the corrected SQL | Updated explanations of answer ordering, handoff, retry accounting and spec preservation. |

### ✓ Verified

`pnpm -s foundation:typecheck` — exit **0**, no diagnostics.

Each test file ran separately using `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts <file>`.

| Test group | Passed |
|---|---:|
| Artifacts, without the bench | 6 |
| Birth, without the bench | 15 |
| Law, without the bench | 14 |
| Runs, without the bench | 15 |
| Desk, without the bench | 12 |
| Store — damage | 15 |
| Store — entries | 26 |
| Store — lists | 38 |
| Store — package | 6 |
| Store — paths | 38 |
| Store — races | 17 |
| **Total** | **202** |

The initial store run failed during fixture creation with `EROFS` because `/var/tmp` is read-only in this environment. A temporary Node preload under `/tmp` redirected only the fixture's directory prefix to `/tmp`. All 140 store cases then passed. Repository tests remained untouched.

`git diff --check` — exit **0**.

`python3 /tmp/p26-code-check.py` — **PASS** for SQL signatures, catalogue texts, wake and exception-handler counts, file sizes, unchanged `0022` and `engine_sweep`, and mechanical equivalence of the handoff and missing-tool predicates.

Largest changed file measured **15,972 bytes**.

### Concurrency and PostgreSQL review

I walked the changed statements against PostgreSQL 17 semantics and competing transactions.

- **Desk and gate completion.** Both serialize on the job row. Whichever writes first determines whether the gate's completion check or the subsequent spec-preservation check refuses the missing answer.
- **Run completion and answering.** The job lock orders the answer, question and dependency readings. The asking run alone receives the early-answer exception. A later run cannot inherit that exception.
- **Sweep.** Its conservative lock set remains safe. An unnecessary conflicting dependent lock can cause `again`, without ending the run or emitting an event. Its existing comment remains accurate.
- **Approval.** Source, question and job lock order remains unchanged. Replay precedes the new refusal and cannot duplicate the alert. The conflicting-answer query uses the same snapshot as the four existing facts.
- **Store.** Each operation uses the directory descriptor whose identity it checked. A subsequent pathname replacement cannot redirect that operation into the replacement directory.
- **Notifications.** No new exception-catching block was introduced. Both wake paths remain outside the sweep's lock-conflict handler.

### Assumptions and remaining verification

- An unfinished prerequisite retains precedence over an early positive answer, as decision 11 specifies.
- File numbering starts at one, excluding the manifest header.
- Root identity takes precedence over list validation when both are invalid. The internal `withStore` helper receives the expected identity. Public store and SQL signatures remain unchanged.
- The two handoff predicates intentionally remain duplicated under the prohibition on new SQL functions. Their equivalence was checked mechanically. The twelve-smell review found no other outstanding issue in my changes.

**⚠ UNVERIFIED — bench required.** I did not run instance-dependent cases, `runs/five-workers.test.ts`, migrations or `foundation:verify`. The permitted tests cannot establish actual PostgreSQL execution, query-plan index selection, concurrent lock schedules, rollback behaviour or notification delivery. Those remain live verification obligations.

No tests, schema files, board entries or shared records were changed. Nothing was staged or committed.