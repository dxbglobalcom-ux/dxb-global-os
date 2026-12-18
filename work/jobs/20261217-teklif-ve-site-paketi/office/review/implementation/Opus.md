> Independent review of the pre-correction snapshot `361b2da7`. Locations and line numbers refer to that snapshot. See the [dispositions and final checks](../../trial/Results.md).

# H7 isolated office: independent review (snapshot 361b2da7, delta since 84834e20)

**Verdict:** For an offline step-B trial, the delivery substantially does what the CEO asked. I found nothing that blocks it (no class A). Two items should be fixed before commit (B1, B2). After that it is ready for the CEO's own review; nothing here is accepted until he looks. I had no shell, so I did not re-run the suites or check `build.sha256`. The pass counts below come from the supplied traces.

## What the trial must show, and its risks

It must show five things:
- Stop, voice, authority, screening and the reserved channel are all settled before any price is looked up.
- The whole directory is searched before pricing, with at most one specialist question for a material unknown.
- The buyer's request is kept, indispensable parts are priced once, and optional work (at most two items) is shown separately. Declined work is never pitched.
- Amounts are exact cents, kept per period, in six languages, using only checked wording.
- A partial choice never loses a prerequisite, and every send, choice, signature and transfer event is replayed with zero effects.

The risks are lost or duplicated charges, mixed periods, leaked costs or other sellers, stale or duplicate events creating actions, and tests that check form rather than substance.

## Tests checked against the contract (before the code)

- The 58 tests written by the separate author cover every "Cases the tests must cover" bullet in SPEC and agree with it. The one exception is an assertion that contradicts itself (see B2).
- These tests could pass without the request being met:
  1. The five non-English texts are checked for digits, EUR, dates and numbers, not for meaning.
  2. The only condition ever tested is team-rights (see B1).
  3. The `no_pricing` guard (`office_fixtures.py:38-41`) watches only `portfolio.worksheet` and `commercial.prepare`. This code reaches `offer.prepare` only through the worksheet (`portfolio.py:78`), so this is a weakness in the test, not a defect in the delivery.
  4. `test_office_history.py:211-215` does not assert what decision an expired choice returns.
  5. In `test_phrasing.py:38`, the checks for `'7'` and `'2'` are already satisfied by the dates in the draft.
- `test_matrix` and `test_examples` add useful checks through the real command and amount checks across all six languages, but the implementer wrote them, so they confirm the implementer's own reading.

## Issues

### B1: a buyer's choice can drop a prerequisite that a confirmed condition implies (every condition except team-rights)

- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
  - Refutation tried: SPEC step 3 allows a condition to be met by a line "present explicitly", so `prepare` issuing the offer follows the contract.
  - Why it still stands: SPEC step 6 says the selection must never "drop a prerequisite", and `select` cannot see conditions at all.
- **Class:** B.
- **Where:**
  - `commercial.py:84-91`: `_resolved` accepts any matched item in `confirmed`, and `confirmed` includes requested lines (`:189`). Only team-rights gets the check that the licence is tied to the guide (`:92-94`).
  - `commercial.py:220-221`: `select` enforces only `scope.required`.
- **Smallest case:** main=`shop`, requested=`[photos]`, required=`[]`, conditions=`[missing-product-images]`, supplied=`[]`, extras=false, reference=`declined`, renewal=`none`.
  - `prepare` returns an offer, listing photos under "Other services you requested, priced separately".
  - `select(customer, ['shop'], 'en')` returns a valid selection without photos.
  - A replayed `choice` of `['shop']` returns selected/buyer_choice.
- **Evidence:** I traced the code path. A search of the tests finds conditions only at `test_commercial.py:127,142-144` and `test_matrix.py:88`, all team-rights.
- **Impact:** The protection that keeps the nine-reader licence from being dropped is not general. On any other line, current or future, one wrong role entry by the operator lets the buyer's choice quietly remove indispensable work. That is exactly what the CEO's "a store must work alone" rule is meant to prevent.
- **Fix:** In `_resolved`, accept a match only if it is the main item, included in the main item, or a `required` entry (which `select` keeps with its parent). Otherwise hold with `unresolved_requirement`. Add a test with a condition other than team-rights, including the selection. In SPEC step 3, clarify that "present explicitly" means the main item.

### B2: the implementer edited the independent author's test file (`test_commercial.py`)

- **The edit weakened the contract test: REFUTED.**
  - The original assertion (`tests.diff:9`) expected the lines shop, film and search.
  - Unchanged lines in the same test expect the only non-shop line to be film (`test_commercial.py:273`) and the monthly total to be 0 (`:274`). No implementation could pass both.
  - The replacement asserts exactly the chosen lines (SPEC step 6) and adds a second selection check.
- **The delta records neither the post-build results nor this edit: STANDS. Class B.**
  - The change list contains no results record.
  - `Before.md:19` still says the build must pass "the same contract with all five new test files".
  - `original-tests.log:61-68` shows the original file failing 1 of 58.
- **Fix:** Commit a short after-run record (commands, exit codes and counts taken from the traces) plus the edit and its reason, and have the test author ratify the edit.

## Claims I tried to break that held up

- **Stops, voice, authority and screening never reach pricing.** All are decided at `office.py:23-73` before `commercial.prepare` is called at `:85`; checked under the profiler in `test_office.py:29-57`.
  - A voice message never confirms itself (`office.py:46-49`).
  - A written confirmation is tied to the exact scope and recipient (`:50-56`).
  - A stop keeps the private `service_review` and `needs_reconciliation` flags (`:24-27`, `:92-94`).
- **The film example behaves as the CEO described.**
  - Declined: it is never pitched. It is excluded at discovery (`portfolio.py:33`) and at selection (`offer.py:124-125`), and its proof disappears with the line (`commercial.py:133`).
  - Requested with extras off: it is kept, and the two-option limit never cuts a request (`offer.py:110-116`, `:132`).
- **The nine-reader licence cannot be dropped.**
  - It can never be offered as an option (`commercial.py:64`).
  - Recording it only as a need puts the offer on hold (`:79-80`).
  - It must be required for the guide or included in it (`:92-94`), and it is billed once when included.
- **The store works alone.** The shop scope includes checkout in all six languages, and the "on its own" price is shown (`phrasing.py:187-191`).
- **Periods never mix.**
  - Components inside a bundle must share its period (`commercial.py:110-111`).
  - Totals are re-checked per period (`phrasing.py:78-92`).
  - Monthly renewal follows any monthly line, options included (`commercial.py:123-124`), and is reset when the selection has no monthly line (`:228-229`).
- **Seller isolation holds.** Every catalogue item must belong to this company's seller (`commercial.py:58`), so lines from different sellers can never be mixed. Other sellers' matches stay anonymous and out of the private output (`portfolio.py:79-85`, `commercial.py:203`).
- **Event replay is sound.**
  - Identical duplicates are skipped; a changed duplicate or out-of-order day is a conflict (`office_history.py:12-25`).
  - The send receipt is pinned on every later event (`:88-89`).
  - Checks, sends, choices and signatures need the offer to be valid that day, including published proof (`:77-78`, `:90`).
  - Reconciliation is allowed after expiry.
  - A second check is allowed only after a proven non-send (`:94-96`).
  - There can be only one transfer (`:50-56`, `:113-114`).
- **The command line is safe.** No stderr; symlinks, pipes, devices, URLs and stdin are refused; 1 MiB limit; duplicate keys, NaN and broken Unicode are rejected (`office.py:105-133`).

## Who is responsible for which checks

- **`commercial.prepare`** states that it expects a shape-checked record that has already passed the entry decisions (`commercial.py:173`).
  - It re-checks intent, roles, screen, both data files, eligibility, conditions, terms, policy, proof and wording.
  - Stop, binding, authority, the reserved channel, language, voice and the reference question are the caller's duty. `office.evaluate` does all of them.
- **`commercial.select`** checks only that the offer is internally consistent (the draft must re-render identically) and that prerequisites stay with their parents.
  - Expiry, receipt and authority are the caller's duty. `office_history.replay` handles them.

## Unverified items and unsupported doubts (not blocking)

- ⚠ UNVERIFIED — requires human-eye confirmation: the meaning and register of the Turkish, German, French, Spanish and Arabic texts (`phrasing_words.py`).
- **Expiry is labelled as a conflict.**
  - A choice that was valid but has since expired returns hold/`history_conflict` (`office_history.py:118-120`).
  - An offer checked but not sent before its validity date still returns wait/`checked` after that date (`:127`).
  - The contract does not name a reason for these cases and the result is private only, but an operator could read "expired" as "corrupt record".
- **Past follow-ups are checked against the current window.** A `followed` event is validated against the record's current `follow_up` (`:100-102`), so clearing or replacing the window after use turns a valid history into a conflict.
- **Product scopes in the wording are fixed by item code, not by catalogue version** (`phrasing_words.py:5-15`; e.g. "up to 20 styles", "up to 10 readers"). Replays are safe because the reference includes the catalogue digest and wording version. This only matters once real catalogues arrive.
- **The trial-specific rules are hard-coded** for website lines, the guide licence, and the shop and film wording (`office.py:68`, `commercial.py:64,92-94`, `phrasing.py:205,219`). The contract allows this for the trial, but a new line with similar rules will need code, not just data.
- **Quantities are not modelled.** If the operator records the same scope for 19 readers as for 9, the "up to 10 readers" licence is still sold. Recording quantity correctly is the operator's job.
- **The demo can suggest something outside the scope.** The shoe demo says sold-out sizes are visible (`phrasing_words.py:31`), but the shop's scope has no stock status. This matches the fixture demo.
- **Context only:** the unrelated `tools:test` run exited with 1; the type check exited with 0.
