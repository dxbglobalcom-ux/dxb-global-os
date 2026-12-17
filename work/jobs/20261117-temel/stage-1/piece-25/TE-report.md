Implemented all 13 requested test areas under `foundation/tests/halal/`. **14 files changed, 3 new.** Nothing staged or committed.

## Case report

The red and green assessments below are predictions from reading `75d06971`. The instance cases remain unexecuted.

| # | Cases and files | Expected against `75d06971` |
|---|---|---|
| 1 | `cases/reconsideration.ts` — **B17** His no survives narrowing, withdrawal, another question and a refusal. **B20** A later question of the same subject cannot bury his no. | **Red.** The audited lookup forgets his refusal when the list falls silent or a later question stands. B17 covers all three birth roads and a corrected message. |
| 2 | `cases/reconsideration.ts` — **B18** His words survive a silent list. **B18** An intervening code refusal retires his yes. | **Red** for the silent list because the audited birth loses the allowance and desk entry. **Green** for the intervening refusal, preserving B9. |
| 3 | `cases/reconsideration.ts` — **A20** Both answers are too late. **A21** A different pending subject leaves the first question live. **A22** Birth holds the message while he answers. **A23** His answer holds the message through redelivery. | **Red** for A20, A22 and A23. The audited decision takes no message lock and has no overtaken check. **Green** for A21 and identical-answer replay. Both lock orders cover commit and rollback. |
| 4 | `cases/reconsideration.ts` — **B19** Only the event names the ordering run. `cases/permissions.ts` — **T** Each signature, volatility, answer columns, direct grants and effective rights. **T** Four real logins cannot read tables or enter a private door. | **Red.** The audited private function lacks the run argument, and both events lose it. |
| 5 | `sign-in-on-a-fresh-instance.test.ts` — **R** Sign-in changed while ruling_write waits for his principal. **A** Sign-in changed while screen_decide waits for the part question, job, brief question, client message or own message. | **Red** on committed rebinding. Both doors trust the initial identity. The old message-lock paths also fail the waiting checks. Rollbacks provide the positive controls. |
| 6 | `cases/rulings.ts` — **R9** A clear cannot silence a whole word refusal or question. **R10** A word clear can share its form with a start or anywhere hit. | **Red** for R9. The audited writer accepts differing matches and raises `22023` for duplicate word matches. **Green** for R10. |
| 7 | `cases/form.ts`, `fixtures/vanishing.ts`, `cases/matching.ts` — **F1** Form, composition, marks, scripts and boundaries. **F2** Every scalar PostgreSQL text can hold between digits. **F4** Capitals that compose only after lowering meet their small letters both ways. | **Red.** The audited form loses the combining mark following lowercase conversion. Cases include `ǰ`, `ẖ`, `ẗ` and composition through all 4,175 ignorables. |
| 8 | `cases/matching.ts` — **S7** Hits and clear boundaries after two-, three- and four-byte letters. **S8** Only capital I bridges the two small letters in a clear. | **Green by reading.** The audited matcher uses character positions and distinguishes the lowercase pair after candidate selection. These cases protect the replacement matcher. |
| 9 | `cases/cost.ts` — **S9** Dense starts with only the final hit covered. **S10** Dense starts with every hit covered. **S11** Five hundred questions each silenced by its own clear. | **Expected red** for S9 and S10 because each start occurrence rereads a suffix. S11's timing is uncertain. All three enforce time, growth and tenth-call limits. |
| 10 | `cases/slices.ts` — **A15** At 20000 exactly 603 spec characters fit and only the oldest check costs a notice. **A18** The screen takes no result position beside a maker and a check with no result. **A19** A single oversized allowance keeps every ruling and his escaped words until a newer answer. | **Red** for A15 and A18 because the screen consumes a result position. Corrected A15 charge is **19,480**. **Green** for A19 because the audited writer already preserves the newest oversized allowance. |
| 11 | `migration-on-a-fresh-instance.test.ts` — **T** 0021 refuses every open job even with a halal.screen part and preserves ended jobs. `cases/row-probes.ts` — **T** Brief and part fields, source, digest, scope, follow-up, one brief and one report. `cases/catalogue.ts` — **T** Ordered keys, restricted deletes, lookup and partial unique indexes. | **Red** for the labelled open job and clientless client brief. **Green** for `screenings_job_idx`, already present in the audited commit. |
| 12 | `cases/reconsideration.ts` — **A24** A refused, passed or allowed brief cannot take an answer. `cases/decisions.ts` — **A25** One allowance and one owner-written no keep both resume paths closed. | **Green** for A24. **Red** for A25's direct transition because the audited law checks for an answer without requiring an allowance. |
| 13 | `fixtures/chain-files.ts`, `without-the-bench.test.ts` — **L** The birth hands the ordering run to the screen after the actor. **L** Each message lock follows the question and both doors read his right anew after waiting. **L** Neither message lookup loses the source column of the index to a null-safe comparison. | **Red** for the audited real chain on the missing argument, locks, identity rereads and old lookup spelling. The planted controls pass. |

`worker-on-a-fresh-instance.test.ts` registers the new birth and decision cases. `rulings-on-a-fresh-instance.test.ts` registers the cost cases. The new sign-in runner uses the existing `instance()` fixture with its `afterAll`.

## ✓ Verified

| Command | Decisive output |
|---|---|
| `pnpm -s foundation:typecheck` | Exit **0**, no diagnostics |
| `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts halal/without-the-bench.test.ts` | **1 file passed, 11 tests passed** |
| `git diff --check -- foundation/tests/halal` | Exit **0** |
| `python3 /tmp/halal25-verify.py` | `14 changed, 3 new, forbidden names 0, oversized 0` |

The largest changed file is 15,827 bytes. The independent Unicode calculation confirmed 4,175 plus 916 disappearing scalars. The workload generator confirmed both requested text lengths and 500 distinct phrase pairs.

**No file-reading case remained red** during the final run against the shared tree.

## Assumptions and unresolved points

- **Item 6 conflicts with §2.3's validation order.** I followed the explicit request for `ruling.clears_whole` with every clear match, including `word` against `word`. The existing `22023` cases for duplicate non-clear terms remain intact. The lead should reconcile this precedence with the contract.
- For timing, I used the median of five measurements at each size, ten consecutive large calls per workload in one backend, and the specified absolute ceilings. The dense text has a leading blank to reach the exact requested length.
- For `all`, I retained genuine desk entries, including the screen's specification. The screen contributes no synthetic result or omission.
- The identity tests use a temporary account, restore the original binding in cleanup and check his original sign-in again. The decision path uses an allowance.
- The silent-list allowance expects the current ruling watermark and the original question's ruling links.

## ⚠ Unverified

I did not run any instance, migration, concurrency, identity, matcher or timing case. The bench belongs to the lead. Actual red over `75d06971`, green over the corrected implementation, measured performance and deadlock freedom remain for that run.

The signature references outside `halal/` in the auditor, snapshot and liveness fixtures still showed the earlier argument list when inspected. I left them untouched for their assigned hand.