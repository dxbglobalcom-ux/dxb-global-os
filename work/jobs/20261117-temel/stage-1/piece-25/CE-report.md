Implemented all 12 audit corrections in 12 SQL files. **67 bench-free tests passed.** No tests, shared records or Git state were changed by me.

### Changes by audit number

| # | File and lines | Correction |
|---|---|---|
| 1 | `fn_order_screened.sql:31–70` | Any prior personal refusal for the subject stands. A silent list preserves the latest allowance, including its original ruling and term pairs. |
| 2 | `fn_order_screened.sql:31–38` | Index-compatible message lookup on every screening decision. |
| 3 | `fn_order_screened.sql:5–8,65–75`, `job_open.sql:239`, `fn_screen_keep.sql:17–31` | Pass the originating run to refusal and question events. Brief rows retain an empty `run_id`. |
| 4 | `screen_decide.sql:41–87` | Lock the question, then its job or message source. Preserve existing-answer replay and reject displaced questions with `screen.overtaken`. |
| 5 | `ruling_write.sql:104–110`, `screen_decide.sql:53–57` | Recheck CEO authority and the original principal after locking, in a fresh statement. |
| 6 | `ruling_write.sql:94–103` | Reject whole-word suppression with `ruling.clears_whole` after `ruling.clears_nothing`. |
| 7 | `fn_screen_form.sql:47–48` | Compose again with NFKC after lowercasing and restoring capital `I`, before removing marks. |
| 8 | `fn_screen.sql:12–175` | Replace repeated suffix scans and occurrence sorting with shared word-end positions, per-ruling coverage and ordered early exits. |
| 9 | `job_transition.sql:57–63`, `needs_sweep.sql:1–3,21–22,48,84` | Require every question to be allowed, reject an empty question set, and update sweep documentation. |
| 10 | `desk_read.sql:129–139`, `desk_headlines.sql:131–141` | Exclude screening dependencies before numbering results, including paginated results. |
| 11 | `0021-the-halal-screen.sql:1–12,142` | Reject every unfinished job during upgrade and require a client on client-origin briefs. |
| 12 | Comments alongside the changes above | Updated explanations of replay, locking, matching, runs, result numbering and upgrade behavior. |

### Verification

| Command | Decisive output |
|---|---|
| `pnpm -s foundation:typecheck` | Exit 0 |
| `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts halal/without-the-bench.test.ts` | 11 passed |
| Same command, separately for `birth`, `desk`, `law`, `runs` | 15, 12, 14 and 15 passed |
| `git diff --check` | Exit 0 |
| Independent matcher model | 15,000 judgments, 571,543 place comparisons, zero mismatches |
| Independent replay model | 180,968 decisions, zero mismatches |
| Mechanical file and signature checks | All passed. Largest file `job_open.sql`, 19,879 bytes |

The matcher model includes all three match kinds, overlapping places, multiple clears, separate texts and the requested Turkish letter combinations. Temporary verification scripts remain under `/tmp/screen25-code.opuPq24k/`.

### PostgreSQL and concurrency review

- A birth and a decision on its unanswered question serialize on the same message lock. A committed birth displaces the question. A committed refusal prevents birth. Rollback leaves the other caller free to proceed.
- The question’s `FOR NO KEY UPDATE` lock remains compatible with the birth’s foreign-key `KEY SHARE`.
- A decision on an existing job retains question-before-job ordering. The sweep rechecks allowances after acquiring the job.
- Ruling publication rechecks authority before reading the latest version. The STABLE matcher retains one snapshot throughout its loops.

**Generic plans:** I set `force_custom_plan` on `fn_order_screened` and `screen_decide` so PostgreSQL can simplify the nullable source predicate for each actual message. I left `fn_screen` without a new setting. Its database reads use ruling identity and a fixed traversal, while occurrence processing happens in memory. Actual execution plans remain unmeasured.

### Implementation choices and remaining risks

The contract left the matcher’s internal representation open. I chose shared character coordinates across separately searched texts and a prefix maximum of individual clear endpoints. This preserves whole-cover semantics without combining partial clears. Memory grows with normalized text length. The maximum intake length remains piece 28’s responsibility.

An allowance recovered after a silent list retains today’s `ruling_at` and copies the original question’s ruling and term pairs.

The design-smell review retained two deliberate repetitions. Both CEO doors perform their own fresh authorization check, and both desk readers apply the same dependency predicate. The fixed file scope and existing door interfaces favor these local checks. The desk predicates were mechanically compared.

**⚠ UNVERIFIED — requires the lead’s bench.** I did not run PostgreSQL, instance tests, migrations, live two-session schedules, catalogue comparisons or timing measurements. The independent models cannot establish PostgreSQL regex behavior, array-update costs, actual index selection, generic-plan performance or lock behavior. The new function signature, planner settings and changed migration also require the lead’s catalogue and upgrade verification.

No staging or commit performed.