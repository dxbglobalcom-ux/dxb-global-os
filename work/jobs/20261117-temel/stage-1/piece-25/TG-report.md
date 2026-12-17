# Piece 25 — test hand report

**31 TypeScript files written** under [foundation/tests/halal/](foundation/tests/halal/). The source inventory counts 201 test registrations, including instance setup and removal. All nine requested groups have cases.

The implementation remains unwritten. The static suite is red at the real-file check, as intended.

## 1. Verification

| Command | Decisive result |
|---|---|
| `pnpm -s foundation:typecheck` | Exit 0 |
| `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts halal/without-the-bench.test.ts` | 6 passed, 1 failed |
| `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts bench/no-unchecked-removal.test.ts` | 24 passed, 24 total |
| Independent Python digest verification | 36 vectors matched |
| Decision 18 inventory | 19 refusal names, none missing |
| Filename and size inventory | 31 files, largest 14,830 bytes, no prohibited filenames |

The sole static failure was **“L The real chain has only its writers and readers and carries no ruling rows.”**

It identified the missing migration, all nine new function files, the missing screening call and two writes in `job_open`, and the missing first definition of `fn_ruling_signed`. All six planted-control cases passed.

**Unverified:** The five instance suites were not run. The bench belongs to the lead. No instance command, Docker command, lock command, staging or commit was performed.

## 2. Files and lock inventory

The lock directory is `foundation/tests/halal/`, including `cases/` and `fixtures/`.

| Test file | Registrations | Requires |
|---|---:|---|
| [rulings-on-a-fresh-instance.test.ts](foundation/tests/halal/rulings-on-a-fresh-instance.test.ts) | 21 | Fresh chain, service logins, CEO sign-in and data API |
| [birth-on-a-fresh-instance.test.ts](foundation/tests/halal/birth-on-a-fresh-instance.test.ts) | 102 | Same, with birth and concurrency fixtures |
| [worker-on-a-fresh-instance.test.ts](foundation/tests/halal/worker-on-a-fresh-instance.test.ts) | 53 | Same, with engine claims, desk and sweep |
| [tables-on-a-fresh-instance.test.ts](foundation/tests/halal/tables-on-a-fresh-instance.test.ts) | 13 | Fresh chain and four service logins |
| [migration-on-a-fresh-instance.test.ts](foundation/tests/halal/migration-on-a-fresh-instance.test.ts) | 5 | Disposable instance, schema through 0020, then 0021 |
| [without-the-bench.test.ts](foundation/tests/halal/without-the-bench.test.ts) | 7 | Repository files only |

The counts are from source expansion. The lock tool has not confirmed them.

### Case files and titles

The following lists use the case identifiers in the source. Parameterized titles expand over the alternatives indicated.

**Rulings and matching**

| File | Cases |
|---|---|
| [cases/rulings.ts](foundation/tests/halal/cases/rulings.ts) | R1 Only his sign-in writes even with a locked principal or forged claims · R2 One-based lists and the order of shape, isolation and privacy · R3 Each field, each list, normalized duplicates and empty forms · R4 Privacy and clear containment precede an obsolete base and the principal lock |
| [cases/signing.ts](foundation/tests/halal/cases/signing.ts) | R5 Versions, replay, withdrawal and return with one shared event apiece · R6 A signed list takes a savepoint, never a later term or a term on a withdrawal · R7 Concurrent writes, both orders, replay and distinct keys, commit and rollback · R8 A fault after the version, each term or the event leaves no writing or broadcast |
| [cases/form.ts](foundation/tests/halal/cases/form.ts) | F1 Form, composition, marks, scripts and boundaries · F2 Every scalar PostgreSQL text can hold between digits |
| [cases/matching.ts](foundation/tests/halal/cases/matching.ts) | F3 All sixteen letter pairs in both positions and a distinct cedilla · S1 No ruling, each reach, replacement and withdrawal · S2 A missing or malformed list and a missing reach · S3 Three match kinds at a letter and across text boundaries · S4 Effect before term number, ruling keys in byte order · S5 Each clear covers one whole place without erasing any words · S6 Two partial clears never make one whole cover |

**Birth and parts**

| File | Cases |
|---|---|
| [cases/intake.ts](foundation/tests/halal/cases/intake.ts) | B1 Empty, out of reach and last withdrawn close every road · B2 A planted phrase in an unrelated row is found by the catalogue scan · B3 `{mail, order, own} / {words, headline, output, done, measure, budget, first, middle, last} / {refused, asked}` · B4 Separate texts pass with one brief, each road · B5 A hit loses to each earlier birth refusal and to committed replay · B16 Both commission roads use client reach and only internal work uses own |
| [cases/allowance.ts](foundation/tests/halal/cases/allowance.ts) | B6 Two rulings, one allowance, the original question and the next order · B7 The message, its client, company and every subject field bind an allowance · B8 His no holds, a corrected delivery uses the untouched deal · B9 Only the latest matching ruling set can carry his yes · B10 Mirrored client cards are read but never screened as orders |
| [cases/atomic.ts](foundation/tests/halal/cases/atomic.ts) | B11 Concurrent `{asked, refused} / {client, ceo} / {commit, rollback}` · B12 A new ruling commits during the deal wait · B13 Client birth finishes beside an uncommitted ruling · B14 A ruling finishes beside a pending client judgement · B12–14 each with commit and rollback · B15 Fault after each write, for asked, refused, allowed and passed |
| [cases/parts.ts](foundation/tests/halal/cases/parts.ts) | P1 Invalid first screen, for absent, second, twice, owner, studio, machine, plan, work, walk and origin · P2 Implicit, explicit and late needs survive taking back the screen · P3 Bad kind, origin and lane precede a second screen, a valid duplicate cannot stand · P4 Silence, another part, stale runs and failed cannot finish a screen · P5 Broken at cap blocks the screen and its dependents with one alert |

**Workers and answers**

| File | Cases |
|---|---|
| [cases/reports.ts](foundation/tests/halal/cases/reports.ts) | W1 Only key, version, words and global number, in byte order after replacement and withdrawal · W2 Shape, isolation, lookup, authority and a private line · W3 A clear stands once, another part, stale life, suspended and ended runs lose both doors · W4 Owner supplies another service's run, refused while its job is locked · W5 An allowed doubt stays answered only for the same question, named and unnamed · W6 A fault after any doubt write rolls back its record, alert, move and sends · W9 A company run sees its own scope, and the same words under another ruling are new · W10 A service missing its principal is refused before lookup |
| [cases/decisions.ts](foundation/tests/halal/cases/decisions.ts) | A1 Other account, nobody, installer, service and forged claims cannot answer · A2 His shape before isolation, isolation before privacy, privacy before lookup or replay · A3 A pass has no answer through his door or at the key, an ended job takes none · A4 A question alone starts the wait, only an answer and the tool together resume it · A5 Restoring a need leaves his question open, his answer leaves three other waits intact · A6 An owner-supplied ruling wait with no question cannot resume · A7 One answer, one wake and one effect even on replay, yes and no · A8 A fault in either answer leaves the same open question and no sends |
| [cases/competing.ts](foundation/tests/halal/cases/competing.ts) | W7 Job before run, no engine row and a fresh reading, both doors · W8 Both doors with a broken seat, both orders and endings · A9 Answer twice, allow/refuse, repeated/reversed, both endings · A10 Refusal beside run end, both orders and endings · A11 Sweep skips an open question and rechecks the grant under the lock · A16 The next question appears between the sweep's two readings, both endings |
| [cases/slices.ts](foundation/tests/halal/cases/slices.ts) | A12 Two allowances replace one desk line, shown second to both seats, never writable by either · A13 Eight long allowances keep the newest five whole and count the older three · A14 A fresh question at the same desk number of a sibling job is independent · A15 At 20000 the answer, forty decisions and twenty-two newest checks fit with exactly 603 spec characters · A17 The first worker doubt keeps the birth allowance and its two ruling names |

**Tables and files**

| File | Cases |
|---|---|
| [cases/catalogue.ts](foundation/tests/halal/cases/catalogue.ts) | T No seeds, five owned tables, generated fields, always-on guards and four event words · T Ordered keys, restricted deletes, lookup and partial unique indexes · T No check answers unknown for any subset of its nullable columns |
| [cases/permissions.ts](foundation/tests/halal/cases/permissions.ts) | T Nine signatures, volatility, answer columns, direct grants and effective rights · T Four real logins cannot read tables or enter a private door |
| [cases/row-probes.ts](foundation/tests/halal/cases/row-probes.ts) | T Versions, predecessor, signature, identity and the terms of a single transaction · T Brief and part fields, source, digest, scope, follow-up, one brief and one report · T Links hold kind, answer and term together, and only a question takes an answer · T A desk answer has a body, no run, one first line and a headlines section · T Even the owner cannot update, delete or truncate any of the five tables |
| `migration-on-a-fresh-instance.test.ts` | T 0021 refuses each live status whole and preserves every ended status and an open screened job · T 0021 waits before looking at a job writer, then sees its commit or rollback · T A writer waits for the jobs lock through the file's commit or rollback |
| `without-the-bench.test.ts` | L Empty scans and missing files fail, the whole planted set passes · L The signing guard has one identical first form through the closing tag · L A ruling, term, screening, link or answer has only its named writers · L Only the step, writer and guard read terms, and no file supplies initial rows · L Kept words, principal, job and question locks, the in-force reading and the code step · L The inherited giver, candidate, scope, proposal, net and writer controls still bite · L The real chain has only its writers and readers and carries no ruling rows |

The shared instance registrations are `Fresh instance`, `Real chain and four logins`, `Instance down`, and where applicable `B His own sign-in reaches the data service`.

### Fixtures

| File | Responsibility |
|---|---|
| [fixtures/first.ts](foundation/tests/halal/fixtures/first.ts) | Exported `ready(w)` provides the requested ruling and independent first screening seat. `screeningFirst(w)` supplies just the seat and type arrangement. |
| `fixtures/rulings.ts` | Signed-in ruling writes and explicit owner rows for transaction probes |
| `fixtures/answers.ts` | Worker scenes, reports, decisions, refusals and observed outcomes |
| `fixtures/watch.ts` | Second-session state comparisons including all five new tables |
| `fixtures/brief.ts` | Committed birth judgements, links, event and alert accounting, catalogue-wide phrase search |
| `fixtures/subjects.ts` | Fixed SHA-256 vectors for both message representations |
| `fixtures/vanishing.ts` | Independently generated Unicode property ranges |
| `fixtures/gate.ts` | Deferred trigger barriers, server-observed waits and forced rollback |
| `fixtures/columns.ts` | Column expectations and constraint probes |
| `fixtures/chain-files.ts` | SQL and reference-file inspection, inherited checks and new writer and reader restrictions |

`ready(w)` expects a fresh birth scene and the enclosing instance's CEO sign-in.

## 3. Wrong-door coverage

Case identifiers below refer to the file and title inventory above.

| # | Wrong behaviour | Cases that reject it |
|---:|---|---|
| 1 | Unauthorised ruling or answer | R1, A1, T permissions |
| 2 | Mutable, duplicate or resurrected versions and incorrect reach selection | R5–R7, S1, T versions and keepers |
| 3 | Phrase disclosure or indication of terms | R1–R5, B2–B3, B6, W1, W3, W5, L term readers |
| 4 | Birth without a reaching ruling | B1, B16, S1 |
| 5 | Omitted input or a phrase spanning texts | B3–B4, B16, S3 |
| 6 | Hit raised as an error or missing committed record | B3, B11, B15 |
| 7 | Partial work left after a refusal or doubt | B3, B5, B11, B15 |
| 8 | Duplicate judgement, stale judgement or changed-message replay | B6–B9, B11–B14 |
| 9 | Allowance escaping its subject, ignored refusal or consumed deal | B6–B9, A14, A17 |
| 10 | Invalid or overreaching clear | R4, S5–S6 |
| 11 | Wrong match boundaries or missed later occurrence | S3, S5 |
| 12 | Wrong effect, term number or ruling order | S4, W1, A17 |
| 13 | Incorrect letter equivalence, invisible characters and marks | F1–F3, S3 |
| 14 | Worker ruling, silence, failure, stale or foreign report | P2–P5, W2–W6 |
| 15 | Stale, withdrawn, repeated or swallowed questions | W1, W5, W7, W9 |
| 16 | Work preceding screening or screening on the wrong seat or lane | P1–P3, B16 |
| 17 | Missing question, premature resume, permanent wait or interference between waits | A4–A7, A11, A16 |
| 18 | Missing, writable, overlong or incorrectly costed answer | A12–A15, A17, T desk answer |
| 19 | Two answer effects, ended job or non-question | A2–A3, A7–A10, T links |
| 20 | Unsafe upgrade, nullable-key gap or unknown check | All five migration registrations, T catalogue and row probes |
| 21 | Wrong isolation, refusal precedence or lock order | R2, R4, R7, B5, B11–B14, P3, W2, W7–W8, A2, A9–A11, A16, L locks |
| 22 | Excess privileges or seeded ruling rows | T permissions, T no seeds, L writers, term readers and real-chain scan |

## 4. Cross-directory imports

Direct imports outside `halal/` widen the lock to these existing fixtures, relative to `foundation/tests/`.

- `birth/fixtures/` — `files-controls.ts`, `files-sql.ts`, `files.ts`, `part-opening.ts`, `scene.ts`, `table-probes.ts`, `work.ts`
- `desk/fixtures/` — `barrier.ts`, `desk.ts`, `slice.ts`
- `identity/fixtures/the-platform.ts`
- `memory/fixtures/` — `comparisons.ts`, `doors.ts`, `samples.ts`
- `runs/fixtures/` — `instance.ts`, `stage.ts`

Package imports are `@dxb-foundation/bench`, `@dxb-foundation/chain`, `pg` and `vitest`. Node built-ins are `fs`, `os`, `path` and `timers/promises`.

## 5. Contract gaps and assumptions

- **Unicode.** F2 tests all 1,112,063 scalar values PostgreSQL text can represent, excluding NUL and surrogates. Independent Perl Unicode 15.0 property and normalization data avoids the host's newer Unicode additions. Unicode 15.1's additions do not change the tested disappearance sets. The expected sets contain 4,175 removals before normalization and 920 additional removals afterwards.
- **Ruling keys.** The inherited lowercase, digit and hyphen slug grammar is used. A ruling without terms uses three SQL NULL lists.
- **Digest.** The digest uses the established terms representation, including an empty array for absent assumptions and compact `text[]` separators. Expected hashes were generated independently with Python `hashlib`.
- **Answers.** Single-object JSON bytes are checked directly. The contract leaves the separator between multiple answer objects less explicit, so the two-object case permits both established comma spacings. The equipped case permits absent or zero `lacking`.
- **Reports.** Replay identity includes `ruling_at`. A malformed ruling key or nonpositive reading number must be refused. W2 accepts either the shape error or the corresponding lookup refusal where the contract does not distinguish them.
- **Tables.** Unnamed primary constraints are discovered through the catalogue. Source, digest and line checks without prescribed names are verified through the actual rejecting constraint. An invalid `what` is also tested against its named expression independently.
- **Origin.** The existing type table prevents an otherwise valid screening row with another origin. P1 temporarily removes the two conflicting checks within a rolled-back transaction to isolate the birth door's own judgement.
- **Internal evaluation count.** The tests establish observable screening results and volatility. They do not prove the exact number of internal form evaluations.
- **Static analysis.** L covers direct SQL, nested quoted bodies and planted spellings. It cannot establish arbitrary dataflow through independently constructed views.

No §5 group was omitted from the written suite. Runtime verification remains outstanding for every instance-dependent case.

## 6. Older tests requiring the separate M pass

The main affected paths are:

- `birth/fixtures/scene.ts` and the birth cases relying on its existing single first part, especially `commission.ts`, `parts.ts`, `before.ts`, `desk.ts`, `desk-cards.ts`, `desk-slices.ts`, `needs.ts`, `needs-finished.ts`, `needs-races.ts`, `replay.ts`, `publication.ts`, `whole.ts` and `table-rows.ts`.
- `law/cases/questions.ts`, particularly L6's unconditional ruling wait.
- `identity/cases/nothing-else-of-os.ts` and `separation/cases/{attempts-other-direction,text-definer,text-real}.ts`, which enumerate the CEO's existing doors.
- The chain counts, house-form lists, auditor fixtures, snapshots, upgrade expectations and other mechanical inventories governed by `the-chain.md` §8.

These are predicted movement points from source inspection. The older suites were neither modified nor executed.

**Scope disclosure.** The test files are confined to `foundation/tests/halal/`. A higher-priority session closeout instruction required three replacements in `work/STATE.md`, despite the brief's instruction to leave records untouched. That was the only additional repository change.

**Ready for the lead's review and red run.** The test suite remains uncommitted and unlocked.