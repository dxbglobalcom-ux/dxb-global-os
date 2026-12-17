# Piece 25 — test hand report

**The revised tests are written.** The typecheck passed. All ten planted file controls passed. The real-chain inspection is red against the standing implementation, as expected.

The database-dependent behaviour remains unverified. I did not use the bench, change `db/`, run a lock tool, stage or commit anything.

## 1. Verification

| Command | Result |
|---|---|
| `pnpm -s foundation:typecheck` | Exit 0 |
| `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts halal/without-the-bench.test.ts` | 10 passed, 1 failed |
| `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts bench/no-unchecked-removal.test.ts` | 24 passed |
| `git diff --check -- foundation/tests/halal` | Clean |

The single failing case is **L The real chain has only its writers and readers and carries no ruling rows**.

Its decisive findings were:

- Missing `functions/order_read.sql` and `functions/fn_order_texts.sql`.
- Retired names still present in the schema and standing functions.
- `fn_screen_keep` still writes screenings and their rulings.
- `job_open` lacks the revised pre-insert reach check.
- `rulings_read` lacks the revised marks reading.
- `screen_decide` lacks the principal key-share lock and subsequent authority reading.
- `screen_report` lacks the direct screening writes and marks reading.

I repeated the file inspection after the final changes. The same case remained red.

The size and filename script found no forbidden filename and no file at or above 20,000 bytes. The largest was `cases/witnesses.ts`, **17,936 bytes**. I also checked the new lines against the twelve design smells.

## 2. Files changed

All paths in this section are relative to `foundation/tests/halal/`.

| File | Work |
|---|---|
| `birth-on-a-fresh-instance.test.ts` | Registers the deal-turn cases in place of birth allowances. |
| `worker-on-a-fresh-instance.test.ts` | Registers the two-witness cases. |
| `sign-in-on-a-fresh-instance.test.ts` | Tests sign-in withdrawal at the screening, job and principal waits, with commit and rollback. |
| `without-the-bench.test.ts` | Revised real-file inspection and planted controls for writers, readers, removals, reach, authority and locks. |
| `cases/rulings.ts` | Revised API arguments, `refuses`, shapes, privacy, authority and list boundaries. |
| `cases/signing.ts` | Revised version lifecycle, replay, withdrawal, signed terms and concurrent writes. |
| `cases/matching.ts` | Revised matcher answers, scope, global reading number, term selection, overlapping matches and Unicode boundaries. |
| `cases/cost.ts` | Dense-start timing comparison over 50,000 and 200,000 characters, with a separate tail mark. |
| `cases/intake.ts` | All three birth roads, individual order texts, earlier refusals, first editions, mirrored client cards and phrase locations. |
| `cases/turns.ts` — new | Three turns, corrected orders, other job endings, mixed history and observed concurrent corrections and refusals. |
| `cases/atomic.ts` | Birth beside a changing ruling and rollback after each birth write. |
| `cases/reports.ts` | Revised readings, report shapes, authority, replay, prior allowances and worker refusals. |
| `cases/witnesses.ts` — new | Independent removal of refusal conditions, quotations, outcome and event checks, fault injection, long orders and phrase containment. |
| `cases/decisions.ts` | Updated screening cardinality and restoration of both tool grants in `finally`. |
| `cases/competing.ts` | Added `order_read` to lock races, changed-mark readings and concurrent duplicate or conflicting reports. |
| `cases/slices.ts` | Revised answer provenance, identical orders for the same client, multiple marks, oversized answers and the 8,000-character boundary. |
| `cases/catalogue.ts` | Revised table shapes, keys, indexes, turns and nullable-input grids. |
| `cases/permissions.ts` | Revised signatures, answer columns, volatility and grants. |
| `cases/row-probes.ts` | Revised constraints for rulings, terms, turns, reports, quotations, links and answers. |
| `fixtures/answers.ts` | Six-argument reports, revised ruling fixture and clear-report calls. |
| `fixtures/brief.ts` | Removed pre-birth screening helpers. Retained refusal, replay and catalogue-wide phrase checks. |
| `fixtures/record.ts` — new | Independent reading of the recorded screening, worker, named and marked links, event and alert. |
| `fixtures/rulings.ts` | Term pairs and ruling-level `refuses`. |
| `fixtures/columns.ts` | Revised catalogue expectations. |
| `fixtures/chain-files.ts` | Revised static SQL inspection. |

Three files disappeared:

- `cases/allowance.ts`
- `cases/reconsideration.ts`
- `fixtures/subjects.ts`

The unchanged form cases, part cases, migration case, table runner and supporting fixtures remain in place.

## 3. Deleted cases and their reasons

Parameterized titles below represent every expansion of that title.

### Term effects and clearance

Decisions 2, 3 and 6 remove term effects and clearance. A term contributes a mark. The ruling carries `refuses`.

| File | Deleted title |
|---|---|
| `rulings.ts` | R9 A clear cannot silence a whole word refusal or question |
| `rulings.ts` | R10 A word clear can share its form with a start or anywhere hit |
| `matching.ts` | S5 Each clear covers one whole place without erasing any words |
| `matching.ts` | S6 Two partial clears never make one whole cover |
| `matching.ts` | S8 Only capital I bridges the two small letters in a clear |
| `cost.ts` | S9 Dense starts with only the final hit covered |
| `cost.ts` | S10 Dense starts with every hit covered |
| `cost.ts` | S11 Five hundred questions each silenced by its own clear |

The surviving portions of R4, S4 and S7 were rewritten. New S5, S6 and S8 cover overlap, array bounds and the letter-pair distinction.

### Birth-time reports and allowances

Decisions 4, 7 and 8 remove screening before a job exists. Decision 13 makes his answer specific to a question of that job.

| File | Deleted title or former subject |
|---|---|
| `intake.ts` | B3 `{mail, order, own} / {words, headline, output, done, measure, budget, first, middle, last} / {asked, refused}` |
| `intake.ts` | B4 Separate texts pass with one brief |
| `allowance.ts` | B6 Two rulings, one allowance, the original question and the next order |
| `allowance.ts` | B7 The message, its client, company and every subject field bind an allowance |
| `allowance.ts` | B8 His no holds, a corrected delivery uses the untouched deal |
| `allowance.ts` | B9 Only the latest matching ruling set can carry his yes |
| `allowance.ts` | B9 The last number wins when the clock ties and then goes backwards |
| `atomic.ts` | B11 Concurrent `{asked, refused} / {client, ceo} / {commit, rollback}` |
| `atomic.ts` | B15 Fault after each write / `{asked, refused, allowed, passed}` |
| `slices.ts` | A17 The first worker doubt keeps the birth allowance and its two ruling names |

B3 now expects birth. B8's continuing requirement is covered by B17. B10 moved to `intake.ts`. B12–B15 were rewritten around the new birth behaviour. A17 now checks the worker's two marks.

### Overtaken questions and message locks

Decisions 7, 8, 11, 13 and 19 remove the pre-birth question, its replacement history and its message locks.

The following former titles disappeared with `reconsideration.ts`:

- B17 His no survives narrowing, withdrawal, another question and a refusal
- B18 An intervening code refusal retires his yes
- B18 His words survive a silent list
- B20 A later question of the same subject cannot bury his no
- A20 Both answers are too late
- A21 A different pending subject leaves the first question live
- A22 Birth holds the message while he answers
- A23 His answer holds the message through redelivery
- A24 A refused, passed or allowed brief cannot take an answer
- B19 Only the event names the ordering run

The former sign-in variants `brief question`, `client message` and `own message` disappeared. The new principal wait is covered directly.

The digest vectors in `fixtures/subjects.ts` disappeared because decision 7 binds redelivery through the existing birth.

### Catalogue and file inspection

Decision 8 replaces the former report shape. Decisions 7 and 19 remove the old message lookup and ordering-run handoff.

Removed:

- L The birth hands the ordering run to the screen after the actor
- L Neither message lookup loses the source column of the index to a null-safe comparison

Rewritten or split:

- T Brief and part fields, source, digest, scope, follow-up, one brief and one report
- T Links hold kind, answer and term together, and only a question takes an answer
- L Kept words, principal, job and question locks, the in-force reading and the code step
- L Each message lock follows the question and both doors read his right anew after waiting

## 4. The list of wrong doors

These are the cases intended to turn red for each defect. The instance-dependent results still require execution.

| # | Wrong door | File and case |
|---|---|---|
| 1 | Someone else writes a ruling or answer | `rulings.ts` — R1 Only his sign-in writes even with a locked principal or forged claims. `decisions.ts` — A1 Other account, nobody, installer, service and forged claims cannot answer. |
| 2 | Closed terms extended or withdrawn version revived | `signing.ts` — R6 A signed list takes a savepoint, never a later term or a term on a withdrawal. `matching.ts` — S1 No ruling, each reach, replacement and withdrawal. |
| 3 | Phrase copied into another record or message | `intake.ts` — B2 A planted phrase in an unrelated row is found by the catalogue scan. `witnesses.ts` — W23 Only the signed phrase, original words and quote carry the marker. W26 A marked question and his answer carry no copy of the phrase. |
| 4 | Birth without a reaching ruling | `intake.ts` — B1 Empty, out of reach and last withdrawn close every road. B5 Each earlier refusal and committed replay precede birth.no_rulings. |
| 5 | A word stops birth or asks a question | `intake.ts` — B3 A marked order opens only the screening seat, every road and text. |
| 6 | Screening absent or work begins too early | `parts.ts` — P1 Invalid first screen. P2 Implicit, explicit and late needs survive taking back the screen. P4 Silence, another part, stale runs and failed cannot finish a screen. P5 Broken at cap blocks the screen and its dependents with one alert. |
| 7 | Refusal without his flag | `witnesses.ts` — W13 Only his refuses flag is absent. |
| 8 | Quotation lacks the named ruling's term | `witnesses.ts` — W14 The term is outside the quote, both variants. W20 The quoted term need not be the first mark of the ruling. |
| 9 | Missing or invalid quotation | `reports.ts` — W2 Shape, isolation, lookup, authority and a private line. `witnesses.ts` — W18 Two witnesses from the order. W19 A quotation has two word boundaries and one source. |
| 10 | Old reading permits refusal | `witnesses.ts` — W15 An older reading cannot refuse even when only an unrelated ruling changed. `competing.ts` — W7 Job before run, no engine row and a fresh reading. |
| 11 | Refusal after his allowance | `witnesses.ts` — W16 A prior yes protects the order, same, other, unnamed and replaced variants. |
| 12 | Refusal after another part ran | `witnesses.ts` — W17 A past run of another part protects the order. |
| 13 | Downgraded refusal lacks an alert or leaves work running | `witnesses.ts` — W13–W17, through the shared outcome checks. |
| 14 | Refusal has an alert, wrong actor or claimable work | `witnesses.ts` — W12 Two witnesses end the job once even if the answer is lost. W18 Two witnesses from the order. |
| 15 | Marked order passes without explanation | `witnesses.ts` — W21 Two marks survive the report and its replay / pass. |
| 16 | Marks omitted from a pass or question | `witnesses.ts` — W21 Two marks survive the report and its replay, pass, named and unnamed variants. |
| 17 | Deal released incorrectly or spent twice | `turns.ts` — B17 Three turns, three refusals, one job per message. B18 No return for another state. B18 Cancellation after a question. B19 His no after another seat ran leaves the deal taken. B20 An earlier cancellation still counts behind a later screen refusal. B21 Two corrections through two sources. B22 A correction cannot spend a pending refusal. B23 An earlier correction reads a refusal after the deal wait. |
| 18 | Refused message screened again | `turns.ts` — B17 Three turns, three refusals, one job per message, including replay after withdrawal. |
| 19 | Later edition, card or instructions judged | `intake.ts` — B6 The initial brief and terms outlive replacements and his answer. B10 Mirrored client cards are read but never screened as orders. `witnesses.ts` — W24 The worker receives all 200000 characters and only the original editions. |
| 20 | Duplicate refused or different report accepted | `reports.ts` — W3 A pass survives run end, suspended, stale and other runs cannot act. W5 An allowed doubt stays answered only for the same question. `witnesses.ts` — W12 and W21. `competing.ts` — W27 A refusal meets the same report / another quotation. |
| 21 | Ruling wait entered or ended improperly | `decisions.ts` — A4 A question alone starts the wait, only an answer and the tool together resume it. A6 An owner-supplied ruling wait with no question cannot resume. A25 One allowance and one owner-written no keep both resume paths closed. |
| 22 | Worker receives shortened or mixed order | `witnesses.ts` — W24 The worker receives all 200000 characters and only the original editions. W26 also excludes his answer. `intake.ts` — B10 mirrored cards. |
| 23 | Lost answer cannot be recovered | `signing.ts` — R5 Versions, replay, withdrawal and return with one shared event apiece. `decisions.ts` — A7 One answer, one wake and one effect even on replay. `witnesses.ts` — W12. |
| 24 | Answer written after sign-in withdrawal | `sign-in-on-a-fresh-instance.test.ts` — R Sign-in changed while ruling_write waits for his principal. A Sign-in changed while screen_decide waits for the part question, job or principal. |
| 25 | Quadratic matching | `cost.ts` — S9 Dense starts grow at most sixfold over four times the text. |

Additional atomicity coverage remains in R8, B15, W6, A8 and the new **W22 Faults after each refusal write leave the job working**.

## 5. Older tests affected — left unchanged

These are predicted incompatibilities from reading the tests. I did not run them.

### Decision 7 — deal turns and birth without a screening row

Under `foundation/tests/birth/`:

| File | Affected cases |
|---|---|
| `cases/commission.ts` | C1 Signed mail, C2 His commissioned order, C3 His own work, C8 The first fault wins. |
| `cases/table-births.ts` | C Each subset of the seven outside fields on both paths. C The birth binds the job, client, work, deal, giver, authority, use and source. T The birth checks the key in bytes, digest, finite instants and their order. |
| `cases/table-checks.ts` | T No new check answers unknown on any combination of empty columns. |
| `cases/table-catalogue.ts` | T Columns, generated fields, guard operations and new event words. T Ordered primary, unique and foreign keys, delete restrictions and the open jobs index. |
| `cases/whole.ts` | W1 Rollback after each write, including the former brief-screening trigger and readback. |

These cases expect the earlier receipt shape, unique deal alone, a birth-time screening, or owner-written deal receipts without `turn`.

### Removed functions and changed signatures

| Location | Affected case or expectation |
|---|---|
| `birth/fixtures/screened.ts` | The five-argument report in `doubt`, used by `needs.ts` N5 and N5b and `needs-finished.ts` N21. Decision 11. |
| `law/fixtures/screen.ts` | The five-argument report used by `questions.ts` L6 and `story.ts` L12. Decision 11. |
| `law/cases/fixed.ts` | L4 Jobs fixed by column, mutable fields and removal. The direct screening-to-job reference changes under decision 8. |
| `tells/fixtures/the-function-files.ts` | `tells/without-the-bench.test.ts` T4.10 one sender. The function inventory names both removed functions. |
| `liveness/cases/every-door-in-the-house-form.ts` | Both §6.3 item 3 inventories and the custom-plan case naming the former screening message lookups. |
| `snapshot/fixtures/the-chains.ts` | `THE_SCREEN_DOORS` and identified signatures used by the fixture drop list, including snapshot B.6 and outside B.3. |
| `outside/cases/the-third-file-on-shapes.ts` | C1 chain inventory. |
| `separation/cases/text-definer.ts`, `text-real.ts`, `attempts-other-direction.ts` | C3 and C.7, the screening definers, grants and old ruling signature. |
| `auditor/fixtures/the-routines.ts`, `the-kept-rows.ts` | §7.4 catalogue, definition and write probes. The kept-row fixture also uses the former ruling terms, screening shape and deal receipt. |
| `identity/fixtures/the-decision.ts`, `identity/cases/nothing-else-of-os.ts`, `the-door-over-http.ts` | T1.4 and T1.5 requests and signature expectations for `ruling_write`. |

The snapshot, separation and related expected texts will also need their normal movement after the new files stand.

## 6. Contract gaps and assumptions

- **Timing.** I interpreted “about six times” as a maximum ratio of six between warmed medians of nine calls at each size, alternating the measurement order.
- **Term number width.** Decision 2 specifies the range without fixing the PostgreSQL integer width. The catalogue accepts integer widths for that column.
- **Malformed ruling keys and reading numbers.** The contract does not settle every boundary between shape rejection and lookup rejection. Those probes accept the applicable `22023` or named lookup refusal.
- **JSON separators.** Decision 14 fixes the object fields and their order. It does not settle spacing between adjacent answer objects. The tests allow the compact and spaced comma forms. The boundary cases were independently counted at 7,999–8,000 and 8,001–8,002 characters.
- **Standing private signature.** `fn_first_parts` retains its existing signature because the revised contract does not specify another.
- **Completed jobs.** Both `delivered` and `closed` are tested under piece 20's job law.
- **Mixed deal history.** B20 uses a temporary owner trigger to construct a history the correct birth door cannot create. The trigger is removed in `finally`.
- **Ordinary fixtures.** An omitted `refuses` option supplies false. Withdrawal supplies NULL. The tests explicitly exercise true, false and invalid absence.
- **Static inspection.** The file reader checks SQL constructions and planted controls. Runtime cases carry the behavioural proof of the conditions and their order.

The changed contract takes precedence over the earlier piece-25 descriptions still present in `the-chain.md`.

## 7. Remaining verification and scope

**Unverified:** all fresh-instance cases, real server refusals, transaction races, fault injection, migration behaviour, data API calls and matcher timing. These require the lead's bench.

The session's mandatory continuity instruction conflicted with the test-only path restriction. I replaced three existing status lines in `work/STATE.md` to record the handoff. That was the only change outside `foundation/tests/halal/`.

The revised tests are ready for the lead's diff review and the separate implementation session.