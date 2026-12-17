## Piece 25 — code hand report

**All 22 assigned files are written.** The typecheck and all eight locked, instance-free halal tests passed. PostgreSQL execution remains unverified, as assigned to the lead.

No test, lock, contract, board entry or shared record was changed. Nothing was staged or committed. No real ruling or term was added.

## 1. Implementation by contract decision

Paths below are relative to `db/functions/`, except where indicated. `0021` denotes [the new schema file](db/schema/0021-the-halal-screen.sql).

| Decision | File and lines | Implementation |
|---|---|---|
| 1 | `0021:16–46`, `fn_rulings_in_force.sql:1–15` | Immutable ruling versions, predecessor keys, global numbering and latest-version selection before withdrawal and reach. |
| 2 | `0021:47–95,194–207`, `fn_ruling_signed.sql:1–27` | Numbered terms, checks, transaction-bound signing and withdrawal protection. |
| 3 | `ruling_write.sql:1–125` | CEO identity, shape, privacy, clear containment, serialization, replay, versioning and event. |
| 4 | `fn_order_screened.sql:17–23`, `fn_screen.sql:103–110` | No applicable ruling closes the birth door. |
| 5 | `fn_screen_form.sql:1–54`, `fn_screen.sql:33–95` | Unicode normalization, Turkish letter matching, three matching modes, overlapping places and whole coverage. |
| 6 | `fn_screen.sql:1–113` | Stable judgement, separate texts, global reading number, effect precedence and ordered winning terms. |
| 7 | `job_open.sql:239–296`, `fn_order_screened.sql:1–58`, `fn_screen_keep.sql:1–36`, `fn_first_parts.sql:1–30` | Subject digest, replay by message and subject, version-set comparison, retained refusals and questions, permitted births and extracted first-part creation. |
| 8 | `0021:96–220`, `fn_screen_keep.sql:13–33`, `screen_decide.sql:60–71` | Screenings, ruling links, answers, scope keys, shape checks, indexes and preservation. |
| 9 | `job_open.sql:211–238`, `fn_part_open.sql:24–26,78–90` | Independent first screening seat, one screen per job and mandatory dependencies for later parts. |
| 10 | `rulings_read.sql:1–58` | Worker authority and applicable rulings in byte order, without terms. |
| 11 | `screen_report.sql:1–114` | Report replay, privacy, current reading, ruling validity, previously answered doubts and the ruling wait. |
| 12 | `part_transition.sql:40–41,74–85` | Latest-run report required for completion. Screening failure refused. |
| 13 | `screen_decide.sql:1–90` | CEO authority, serialized answers, replay before ended-job refusal, cancellation, missing-tool alert and wake. |
| 14 | `0021:221–246`, `fn_answers.sql:1–42`, `fn_desk_write.sql:29–48,169`, `desk_read.sql:76–77,169–184`, `desk_headlines.sql:25,68–69`, `job_open.sql:291–295`, `screen_decide.sql:73–82` | One replaceable answer entry, newest allowances first, protected second position and twenty-two sheltered check notes. |
| 15 | `job_transition.sql:38–64`, `needs_sweep.sql:23–39,49–65` | Outstanding-question checks and eligible resumption in both sweep readings. |
| 16 | `db/reference/event_types.json:20–23`, `ruling_write.sql:118–119`, `fn_screen_keep.sql:23–31`, `screen_decide.sql:62–71` | Four catalogue words and content-free event payloads. |
| 17 | `0021:1–14` | Exclusive jobs lock before inspection, with refusal over any open unscreened job. |
| 18 | `ruling_write.sql:66–109`, `fn_order_screened.sql:22`, `job_open.sql:237`, `fn_part_open.sql:83`, `part_transition.sql:76–83`, `job_transition.sql:55–63`, `rulings_read.sql:42–52`, `screen_report.sql:58–101`, `screen_decide.sql:35–57` | Named `OS001` refusals without supplied text or stored values. |
| 19 | `ruling_write.sql:94–98`, `screen_decide.sql:38–48`, `rulings_read.sql:26–45`, `screen_report.sql:42–61`, `job_open.sql:94–157,239–241` | Principal serialization, question before job, job before run and post-lock readings. |

## 2. Verification

### ✓ Verified

| Command | Decisive output |
|---|---|
| `pnpm -s foundation:typecheck` | Exit `0` |
| `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts halal/without-the-bench.test.ts` | `Tests 8 passed (8)` |
| `git diff --check -- db` | Exit `0` |
| Temporary structural verification script | `signatures and grants: 12` |
| Same script | `keys: 30 foreign keys: 18 always triggers: 7` |
| Same script | `scope, size, delimiters: 22 largest: (19865, 'job_open.sql')` |
| Independent digest calculation | `digest vectors: 36` |
| Independent matching model | `50000 pairs OK` |

The Unicode ranges were generated from Perl's Unicode property data. The independent comparison against the committed normalization oracle found exactly **4,175 pre-composition removals and 916 additional post-composition losses**, with an empty symmetric difference.

The signing guard's complete function file occurs byte-for-byte in `0021`.

The independent scripts are under `/tmp/dxb-screen.075ZDX/`. They check structure and model behaviour without executing PostgreSQL.

### Other instance-free tests

I ran every `without-the-bench.test.ts` file separately using the prescribed Vitest command.

Eleven files passed completely, including `halal`. The remaining six produced the following results after diagnosing the sandbox's subprocess output problem.

| Suite | Passed | Failed | Remaining cause |
|---|---:|---:|---|
| `law` | 13 | 1 | Catalogue expects 18 words, now 22. |
| `tells` | 4 | 1 | Function inventory expects 39 files, now 51. |
| `snapshot` | 44 | 2 | Schema inventory expects 20 files, now 21. One sandbox connection refusal. |
| `outside` | 143 | 3 | Sandbox connection refusals. |
| `separation` | 92 | 3 | Sandbox connection refusals. |
| `upgrade` | 94 | 8 | Sandbox connection refusals. |

**Combined diagnostic result — 523 passed, 18 failed.** Three failures concern the expected chain inventories. Fifteen expect `ECONNREFUSED` and receive `EPERM`.

The original unmodified commands produced 376 passes and 165 failures. Node's child processes discarded stdout and stderr in this sandbox. I reproduced that independently, then reran the four affected suites with a temporary Node launcher supplying ordinary pipes. No test source, assertion or CLI implementation was changed.

One genuine implementation defect surfaced during the first `law` run. The event writer required literal event names. I corrected `fn_screen_keep` to call `screen.refused` and `screen.asked` explicitly. The corresponding test then passed.

I found no piece-25 test that contradicts its contract.

## 3. Implementation choices and remaining risks

| Open detail | Choice and reason |
|---|---|
| Integer limit for `base` | Reject `2147483647` as `22023`, since its successor cannot fit the specified integer column. |
| Malformed worker ruling keys and reading numbers | Treat them as lookup and reading mismatches after the required shape checks. The locked cases expressly permit this interpretation. |
| Unicode source version | Used locally available Unicode 15.0 property data. The 15.1 additions do not alter the required removal sets. Verified against the committed exhaustive oracle. |
| Capital `I` preservation | Temporarily reserve U+0001 after normalization, moving an original U+0001 to its eventual separator first. This preserves capital `I` without allowing an input character to impersonate it. |
| Matching implementation | Folded literal search eliminates misses. Exact letter patterns determine hits. Zero-width splits enumerate overlapping places, and the furthest end of a single applicable clear determines coverage. |
| Answer ordering | Screening numbers determine newest first, preserving order through clock corrections. The displayed timestamp remains the CEO's actual decision time. |
| Answer serialization | PostgreSQL JSON arrays retain the compact separators used for the terms. The budget measures the complete serialized object. |
| Birth allowance authorship | The desk answer names the CEO who decided it. The screening itself names the birth actor. |
| Missing-tool count | Include `lacking` only when positive. A job without a pinned book has no missing book grants. |
| Brief events | Decision 7's prescribed `fn_order_screened` signature carries no run. Brief screening events therefore have no run, consistent with the currently available birth routes. |

**One contract edge remains worth the lead's attention.** Decision 14 requires the newest allowance to remain whole and describes the 8,000-character limit through omission of older answers. A single birth allowance could itself exceed 8,000 characters if exceptionally many rulings were named. I preserved the newest allowance whole. The contract supplies no rule for shortening its ruling list.

I checked the changed lines against the twelve design smells. The repeated worker authorization sequence, the matching pattern shared by validation and screening, and both sweep predicates remain explicit because the prescribed file set and existing authorization and locking rules require those checks at their respective doors.

### ⚠ Unverified — lead's bench required

I did not start or access an instance, run Docker, apply the chain or execute an instance-dependent test.

The following still require the lead's first PostgreSQL 17 run.

- SQL compilation and runtime name resolution.
- The exhaustive server-side Unicode and matching cases.
- Actual transaction rollback, concurrent lock ordering and replay.
- Data API authorization, effective grants, alerts and notifications.
- Upgrade behaviour, full-desk arithmetic and performance measurements.

The independent checks cannot establish PostgreSQL's actual regex execution, chosen query plans, temporary-file usage or timing under long and heavily overlapping texts. Those remain particularly important during the bench measurement.

**The code is ready for the lead's review and first instance run.** No acceptance or full-suite claim is made.