**Piece 25 implementation is ready for the lead’s bench.** The typecheck and all 11 halal file tests passed. PostgreSQL execution remains unverified.

### Implementation

| File | Lines | Decisions and changes |
|---|---:|---|
| `db/schema/0020-the-birth.sql` | 180, 196–198 | **7** — Positive deal turns and uniqueness per deal and turn. |
| `db/schema/0021-the-halal-screen.sql` | 15–64, 93–147 | **1, 2, 8** — Versioned `refuses`, removal of term effects, run-bound reports, quotations, named and marked rulings, constraints and indexes. |
| `db/functions/ruling_write.sql` | 3–104 | **3, 18, 19** — Revised signature, validation, signing lock, authority recheck, exact replay and version writing. |
| `db/functions/fn_rulings_in_force.sql` | 3–15 | **1** — Returns `refuses` alongside the latest applicable version. |
| `db/functions/fn_screen.sql` | 3–69 | **6** — Marks only. Each text is normalized once per call. Each ruling stops at its lowest matching term. |
| `db/functions/job_open.sql` | 92–205, 248–308 | **4, 7, 18, 19** — Preserves message replay, checks every previous deal turn after locking, verifies ruling coverage before insertion and removes pre-birth screening. |
| `db/functions/fn_order_texts.sql` | 1–43 | **7** — New stable reader of the original brief and terms, retaining separate fields and assumption order. |
| `db/functions/order_read.sql` | 1–47 | **9, 18, 19** — New engine door for the complete original order, with service, job, run and screening-part checks. |
| `db/functions/rulings_read.sql` | 3–65 | **10, 18, 19** — Returns applicable rulings, global reading number, refusal flags and marks from one post-lock snapshot. |
| `db/functions/screen_report.sql` | 31–119, 122–193 | **11, 16, 18, 19** — Replay before run validation, quotation verification, two-witness refusal, prior allowances, preservation of every mark, events and job transitions. |
| `db/functions/screen_decide.sql` | 19–94 | **13, 16, 18, 19** — Question, job and principal locks followed by renewed authority verification. Removes message-only decisions. |
| `db/functions/fn_answers.sql` | 1–41 | **14** — Reads allowances belonging directly to the job and retains the existing JSON budget and ordering. |

Deleted `fn_order_screened.sql` and `fn_screen_keep.sql` completely. No additional function files required changes.

Decisions 5, 12, 15 and 17 retain their standing implementations. `fn_screen_form.sql` is byte-for-byte unchanged.

The revised contract governs where the older chain description differs. No ruling or term was seeded.

### Verification

**✓ VERIFIED**

- `pnpm -s foundation:typecheck` — exit `0`.
- `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts halal/without-the-bench.test.ts` — `11 passed (11)`.
- All 17 `without-the-bench` files ran individually. **527 passed, 19 failed** after isolating the sandbox’s subprocess-output problem.
- The law test initially caught a constructed event name. I changed both event calls to explicit catalogue literals and reran it — `14 passed (14)`.
- `git diff --check -- db` — exit `0`.
- Temporary verification script — `OK sizes, whitespace, parentheses, signatures, grants, guards, triggers, keys, unchanged form and removals`.

The largest changed file is `job_open.sql`, **19,982 bytes**.

| Remaining red file | Failed | Verified cause |
|---|---:|---|
| `outside/without-the-bench.test.ts` | 3 | Sandbox `EPERM` |
| `separation/without-the-bench.test.ts` | 3 | Sandbox `EPERM` |
| `snapshot/without-the-bench.test.ts` | 3 | Two outdated schema-hash expectations and one `EPERM` |
| `tells/without-the-bench.test.ts` | 1 | Function inventory still names the two deleted files |
| `upgrade/without-the-bench.test.ts` | 9 | One outdated schema-hash expectation and eight `EPERM` |

I independently checked the schema hashes against the reported differences. The four outdated expectations concern precisely the changed schemas and function inventory.

Node classified both subprocess output descriptors as `UNKNOWN`, silently discarding their output. I reproduced this with a standalone diagnostic and reran the four affected CLI test files through ordinary pipes using a temporary launcher under `/tmp`. No test or repository configuration was edited. This exposed the expected connection refusals and actual hash differences.

### Engineering choices and coverage gaps

- **Capital I ambiguity.** Decision 5’s matching relation is non-transitive. A quotation can match the order and a term separately while that term fails to mark the original order. Refusal therefore requires the named version to mark both, consistent with decision 8. This particular combination has no dedicated case.
- **Different matching terms.** The quotation may establish a different term of the same ruling. The saved mark remains the lowest matching term of the entire order.
- **Malformed ruling keys and nonpositive reading numbers.** I retained lookup-based refusal. W2 explicitly permits this interpretation.
- **Missing original desk entries.** The internal reader returns no rows if either original entry is absent. Screening cannot silently pass an empty text array.
- **Event attribution.** The screening event names the screening part and its run. The existing event writer derives the job and topic.
- **Shared logic.** The code-smell review retained the repeated run authorization sequence and capital-I pattern construction because the specified file set provides no additional shared helper. The normalization and ruling matcher remain centralized.

The static tests cannot establish PostgreSQL execution semantics, snapshot consistency during a concurrent signing, actual lock behavior, transaction rollback, or matching performance. I reviewed those paths against the standing SQL and committed cases.

**⚠ UNVERIFIED — lead’s bench required**

The fresh-instance birth, migration, ruling, sign-in, table and worker suites were not run. Neither were the live concurrency trials, Unicode sweep, timing measurements, full chain verification or independent audits.

The database can verify the quotation and the ruling evidence. Whether the worker correctly understood the sentence remains the reader’s responsibility under the contract.

No tests, locks, contracts, records or unrelated files were changed. Nothing was staged or committed.