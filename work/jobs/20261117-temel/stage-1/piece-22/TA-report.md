# TEST HAND A — Piece 22 report

**Test authoring complete. Runtime verification remains with the lead.**

I wrote 22 TypeScript files under [foundation/tests/desk/](foundation/tests/desk/), registering **192 tests and setup steps**, including 186 contract cases.

No production code, existing tests, lock files or shared work records were changed. Nothing was staged or committed. No database instance was started or used.

## 1. Verification

| Command | Result |
|---|---|
| `pnpm -s foundation:typecheck` | **PASS** — exit 0, no diagnostics |
| `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts desk/without-the-bench.test.ts` | **RED** — 11 passed, 1 failed |
| `python3 /tmp/desk_slice_arithmetic.py` | 20 exact sums checked |
| `python3 /tmp/desk_slice_large.py` | 27 combinations checked, largest calculated answer 399,280 characters |
| `python3 /tmp/desk-races-review.py` | Read costs verified at 83, 88, 89, 248 and 249 characters |
| `python3 /tmp/desk-ta-report.py` | 22 files, 192 unique registrations across the three suites, filename and size checks passed |

The largest file is `cases/rows.ts` at 19,141 bytes. Every file remains below 20,000 bytes.

### The expected red test

`L Real files have all and only the permitted direct writers and ordered job locks`

The decisive output was `issues: []` with these six missing files.

```text
schema/0018-the-desk.sql
functions/fn_desk_write.sql
functions/desk_read.sql
functions/desk_open.sql
functions/desk_headlines.sql
functions/desk_write.sql
```

All eleven planted-control tests passed. I retained the real-files failure so absence cannot produce a green result.

### What remains unexecuted

| Test file | Registrations | Required to run |
|---|---:|---|
| `on-a-fresh-instance.test.ts` | 176 | Dedicated disposable instance, real chain including piece 22, four logins, HTTP and broadcast facilities |
| `very-large-desk.test.ts` | 4 | Its own fresh instance, real chain including piece 22 and logins |
| `without-the-bench.test.ts` | 12 | Local source files only. Executed. |

The two instance suites were deliberately left unexecuted under the bench ownership instruction. Their runtime behavior, lock observations, grants, SQL assertions and performance remain unverified.

## 2. Files written

All paths below are relative to `foundation/tests/desk/`.

| File | Responsibility |
|---|---|
| `on-a-fresh-instance.test.ts` | Main suite registration and instance lifecycle |
| `very-large-desk.test.ts` | Five hundred dependencies, 200 plan replacements, three spec sizes, three check counts, three budgets and omission recovery |
| `without-the-bench.test.ts` | Real SQL reading and planted positive and negative controls |
| `fixtures/desk.ts` | Claimed runs, write arguments, temporary birth door, refusal snapshots and complete server-error comparison |
| `fixtures/slice.ts` | Independent character counting, read-ledger verification, page and opening checks |
| `fixtures/barrier.ts` | Server-observed blocking chains, simultaneous sessions, commit and rollback, losing-transaction checks |
| `fixtures/source.ts` | SQL tokenization, permitted writers and job-lock ordering |
| `cases/rows.ts` | R — accepted and refused rows, Unicode, replacement lines, references and keepers |
| `cases/rows-catalogue.ts` | R — columns, generated fields, indexes, keys, triggers and two-valued checks |
| `cases/doors.ts` | P — signatures, return columns, isolation and actor precedence |
| `cases/writers.ts` | T — ownership, personal lines, check notes, status changes, plans and decision capacity |
| `cases/validation.ts` | T — shapes, arrays, character limits, ordered refusals and handover inputs |
| `cases/requests.ts` | T — request equality, retries, broadcasts, cancellation, failed sends and birth locking |
| `cases/slice.ts` | S — isolated sections, complete answers, historical inputs, outcomes, standing and rollback |
| `cases/budget.ts` | S — exact decision 11 calculations, boundaries, reserve priority and repeated entries |
| `cases/pages.ts` | S — pagination, stable ordinals, check visibility, owner visibility and invalid arguments |
| `cases/separation.ts` | D — four mirrored desk relationships, every section, opening and refusal comparison |
| `cases/expired.ts` | E/C — ended, lost, suspended, restarted and foreign-service runs, including observed waits |
| `cases/races.ts` | C — competing writes, cancellation, owner changes and sweeps |
| `cases/races-read.ts` | C — waiting readers, plan changes and uncommitted entry numbers |
| `cases/races-claim.ts` | C — claim/spec ordering, bounded waits, alternate jobs and six concurrent workers |
| `cases/permissions.ts` | P — catalogue privileges, real logins, signed-in HTTP and closed-platform execution |

I checked the authored files against `library/engineering-craft/codebase-design.md`. Shared mechanisms are in fixtures. Expected answer rows and boundary sums remain with their cases.

## 3. Lock handover

**Lock name:** `piece-22`

**Owned directory:** `foundation/tests/desk/`, recursively including `cases/` and `fixtures/`.

[Complete numbered inventory of all 192 exact case titles](/tmp/desk-ta-titles.txt)

The inventory was generated by registering the test declarations without executing their bodies. It is a temporary handover aid. The test declarations are the durable source.

### Suite names and case ranges

| Suite | Inventory numbers |
|---|---:|
| `piece 22 — the desk` | 001–176 |
| `piece 22 — a very large desk` | 177–180 |
| `piece 22 — desk without the bench` | 181–192 |

| Family | Contract cases |
|---|---:|
| R | 22 |
| T | 22 |
| S | 25 |
| D | 4 |
| E | 19 |
| C | 78 |
| P | 6 |
| L | 12 |
| **Total** | **186** |

The remaining six registrations are `Fresh instance`, `Real chain and four logins` and `Instance down`, once for each instance suite.

### Every direct cross-directory import

Paths are relative to `foundation/tests/`.

| Imported file | Consumers |
|---|---|
| `runs/fixtures/stage.ts` | All 15 case files, `fixtures/desk.ts`, `fixtures/barrier.ts`, `fixtures/slice.ts`, `very-large-desk.test.ts` |
| `runs/fixtures/instance.ts` | Both instance test files and `fixtures/desk.ts` |
| `runs/fixtures/explanation.ts` | `fixtures/desk.ts`, `fixtures/barrier.ts` |
| `bench/fixtures/the-ceo-step.ts` | `cases/permissions.ts` |
| `identity/fixtures/the-platform.ts` | `cases/permissions.ts` |
| `liveness/fixtures/the-callers.ts` | `cases/permissions.ts` |
| `roles/fixtures/catalogue.ts` | `cases/permissions.ts` |
| `roles/fixtures/the-run.ts` | `cases/permissions.ts`, `without-the-bench.test.ts` |
| `snapshot/fixtures/superuser.ts` | `cases/permissions.ts` |

The permission and source-reading cases use existing house helpers beyond the two fixture directories named in the brief. I reused those helpers to preserve the established login, HTTP, platform-restoration and source-root behavior. These imports widen the dependency set and are disclosed for the lead's lock review.

`law/fixtures/work.ts` is reached transitively through the runs fixture.

No lock tool was run. Section M remains untouched.

## 4. Wrong-door list

The numbers below refer to the exact titles in the linked inventory. Each mapping identifies the test expected to expose the fault. These are contract-based coverage mappings. No implementation mutation was executed.

| # | Wrong door | File and rejecting case |
|---:|---|---|
| 1 | Number looked up without the run's job | `separation.ts` 071–074 — D Same company, different clients, and the other three mirrored relationships |
| 2 | Global count, page, input or needed result | `separation.ts` 071–074, `slice.ts` 048 — All eleven sections in order, `very-large-desk.test.ts` 179 |
| 3 | Foreign part distinguishable from an absent part | `separation.ts` 071–074 — complete server-field equality |
| 4 | Act check before the job lock, or desk reading before the act check | `expired.ts` 082–101 — waits across a restart, `without-the-bench.test.ts` 185–189, 192 |
| 5 | Reading door without a job-row lock | `expired.ts` 087–101, `races-read.ts` 136–159 — Plan change, both orders and distinct runs |
| 6 | Ended, earlier-life or foreign-service run accepted | `expired.ts` 075–081 — all four doors, including the lost-run successor |
| 7 | Replaced or closed entry in the slice | `slice.ts` 048 — All eleven sections in order, live lines, direct needs and inputs in spec order |
| 8 | Branch, loop, changed part or successor after closure | `rows.ts` 019 — A replacement line never branches, loops, changes desk, kind or part, or continues after closing |
| 9 | Unrequested plan replacement | `writers.ts` 035 — Three plans, one standing, no implicit replacement |
| 10 | Owner powers given to an ineligible run | `writers.ts` 025–030 — Owner powers and personal lines, and A new owner takes over |
| 11 | Owner or addressed part closes a check's note | `writers.ts` 031–032 — Only the author part settles a check or walk note on its next run |
| 12 | Owner cannot close another ordinary note | `writers.ts` 033 — Owner may settle but never rewrite another part's ordinary note or open item |
| 13 | Two live notes from one part to another | `writers.ts` 031–033 — duplicate before closure and new note after closure |
| 14 | Duplicate request, changed request or replay after run end | `requests.ts` 042–043, `expired.ts` 080, `races.ts` 114–121 |
| 15 | Byte counting, off-by-one limits or capped brief | `validation.ts` 039 — Character limits, joined emoji and a hundred thousand letter brief |
| 16 | Spec changed beneath an active worker | `writers.ts` 034 — Spec changes follow the part through all six statuses, `races-claim.ts` 160–163 |
| 17 | Wrong fortieth or forty-first decision | `writers.ts` 036 — Forty decisions, replacement at capacity, withdrawal and reuse of the slot, `races.ts` 106–109 |
| 18 | Input silently advanced or stale body handed | `slice.ts` 049 — Old inputs name their original, last successor and closure without stale bodies |
| 19 | Broken run's result handed as a completed need, or outcome lost | `slice.ts` 050–052 — Handover and result after broken, lost and done retain their outcome |
| 20 | Missing spec, brief or result concealed | `slice.ts` 047, 050–054 — minimal desks, earlier work, taken-back results and empty desk |
| 21 | Decision 11 formula altered | `budget.ts` 055–059, 062 — Budget H, odd half, both sheltered M boundaries, input words and newest checks |
| 22 | Walk stops at the first row that cannot fit | `budget.ts` 056 — Odd half leaves room past a skipped headline for the shorter one behind it |
| 23 | Sheltered row dropped, handover or check note crowded out | `budget.ts` 057–058, 062, `very-large-desk.test.ts` 179 |
| 24 | Incorrect `left_out`, missing notice or unrecoverable omission | `budget.ts` 056–062, `very-large-desk.test.ts` 179, with `fixtures/slice.ts` ledger checks |
| 25 | Body repeated or `whole` incorrect | `budget.ts` 055, 060–061 — held and left-out input bodies, `slice.ts` 049 |
| 26 | Incorrect section or row ordering | `slice.ts` 048, `very-large-desk.test.ts` 179 |
| 27 | Page restarts, skips, repeats or reports the wrong `desk_at` | `pages.ts` 063–066, `races-read.ts` 134–159, `very-large-desk.test.ts` 179 |
| 28 | Opening loses or reverses inputs | `validation.ts` 038 — Arrays are all present, one-based, flat, aligned and name distinct inputs, `slice.ts` 048 |
| 29 | Missing, duplicate or incorrectly charged read row | `slice.ts` 054, `budget.ts` 055–062, `races-read.ts` 134–159, with `fixtures/slice.ts` |
| 30 | Missing or misplaced look, refusal/read broadcast, failed send undoing work | `requests.ts` 042–045 — private look, rollback, timeout and cancellation, `slice.ts` 054, shared refusal and reading observers |
| 31 | Refusal exposes stored or supplied words | `requests.ts` 042–043, `writers.ts` 035, `validation.ts` 039–040, `separation.ts` 071–074 |
| 32 | Wrong isolation accepted, excess grant or readable table | `doors.ts` 023–024, `permissions.ts` 172–175 — signatures, isolation, real logins, HTTP and closed platform |
| 33 | Competing faults judged in the wrong order | `validation.ts` 040–041, `doors.ts` 024, `writers.ts` 030–033, `expired.ts` 075, 079, 081 |
| 34 | Taken-back result still stands, or another kind has `stands` | `slice.ts` 053 — A result taken back keeps its outcome and loses standing everywhere, plus `fixtures/slice.ts` |
| 35 | Closure between pages hides an entry, or count used as ordinal | `pages.ts` 063–066 — Page two keeps entry 51 after another run closes 1, for all four sections |
| 36 | Maker history reaches a check through reading, opening or input | `pages.ts` 067–068 — Maker history withheld, own history and maker result visible, `validation.ts` 041 |
| 37 | Oldest checks sheltered, or unsheltered row takes reserved room | `budget.ts` 062 — An older check yields exactly the room of the newest twenty-five, `very-large-desk.test.ts` 179 |
| 38 | Owner rewrites another part's line | `writers.ts` 033 — Owner may settle but never rewrite another part's ordinary note or open item |
| 39 | Invisible-only words accepted or joined emoji refused | `rows.ts` 003–006 — Unicode edges, controls, joined emoji and visibility, `validation.ts` 038–039 |
| 40 | Catalogue check returns unknown | `rows-catalogue.ts` 009 — No catalogue check answers unknown on any combination of nullable fields |
| 41 | Wrong read counts or absent empty-page record | `slice.ts` 054 — Empty desk, empty page and rollback of each reading, `pages.ts` 063–066, `very-large-desk.test.ts` 179 |

## 5. Contract gaps and interpretations

| Point | Interpretation used |
|---|---|
| Fifty-one decisions versus the forty-decision ceiling | The case proves the forty-first refusal first. The owner then plants eleven additional decision rows solely to exercise the required fifty-row pagination boundary. |
| Open-item pages for nonowners | Decision 9 explicitly gives pages to every run. Both `open_item` and `all` are tested accordingly. |
| Brief with a complete run pair | Decision 1's “neither only on a brief or a spec” was read as permitting a complete pair. The raw check expression is probed separately. Actual briefs use the temporary birth door without a run. |
| Missing spec | Its `part` is NULL. Decision 9 specifically names the part for a missing result. |
| Missing place or absent inputs | SQL NULL is used. A zero-length array is refused. |
| Replaced input without a body | `whole` remains true because there was no body to withhold. |
| Unnamed primary keys and finite read timestamp check | Primary-key names are obtained from the catalogue. The timestamp refusal asserts the code and table without inventing a constraint name. |
| Return representation | Ordered field names and types are checked for named outputs and composite results. Entry numbers are treated as PostgreSQL integers. |
| Physical table-column order and foreign-key update actions | No additional requirement imposed. The contract fixes the keys and delete behavior. |
| Refusal prose | Exact door and rule openings are asserted. Argument identification accepts ordinary English variants and numeric or written input positions. The contract supplies meaning without prescribing all prose. |
| Longest inputs on the large desk | Nineteen maximum-size specs and one maximum-size handover, with maximum places and reasons. The handover is subsequently replaced. |
| Concurrent repetition | The six-session competition runs eight rounds per ordering and transaction ending. Blocking is established through `pg_blocking_pids`. Skip-locked behavior uses a separate visibly blocked probe. |
| Static SQL reading | The scanner checks direct SQL, including quoted spellings, comments, nested statements and planted alternatives. Unresolved dynamic statements and Unicode-escaped identifiers fail conservatively. It cannot establish arbitrary runtime-built SQL, view indirection or semantic control flow. |
| Additional indexes | The catalogue expects the contract's current three partial indexes alongside key indexes. A later measured index decision will require corresponding review. |

**Handover position:** the test files and complete title inventory are ready for the lead's review. The typecheck is green, the real-source test is red for the six expected absences, and all instance-dependent verification remains outstanding. No acceptance or lock-green claim is made.