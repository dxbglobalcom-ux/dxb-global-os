> Independent review of the pre-correction snapshot `361b2da7`. Locations and line numbers refer to that snapshot. See the [dispositions and final checks](../../trial/Results.md).

Analysis is finished; here is the review. I had read-only tools, so every pass claim rests on the supplied traces and my reading of the code — I did not re-run anything or check `build.sha256`.

## Verdict

**Fit to commit as an offline rehearsal, with corrections. No class A blocker found.** Four class B items should be fixed or recorded as named limits before step C. Nothing here is evidence for a live route, a model appointment or real terms.

## What the trial must show, and the risks

- **Must show:**
  - what the buyer asked for is kept;
  - indispensable parts are priced once;
  - useful extras are priced separately in the same offer;
  - the store stands alone with checkout;
  - a film is optional, requested or suppressed according to the facts;
  - speech never prices without a separate confirmation;
  - the draft is in the buyer's language;
  - zero effects.
- **Main risks:**
  - a price or scope promise with no source behind it;
  - a prerequisite lost in a partial choice;
  - once and monthly amounts mixed;
  - private figures leaking;
  - a stale or duplicate event authorising an action;
  - tests that pass on the fixtures alone.

## Tests against the contract

- **Test-first holds.** Only `test_commercial.py` changed among the 58 baseline methods; the other four files and the fixtures are not in `changes.txt`.
- **The one revision is a legitimate fix.** The original assertion required a film-and-shop selection to keep the unchosen `search` option, which contradicts SPEC §6 (`traces/original-tests.log:61-68`). The new assertions are stricter.
- **Supplied traces:** office 58 OK, matrix 3 OK, examples 3 OK, original sales 55 OK, typecheck rc 0. `tools:test` rc 1 is one B43 motion-blur test, unrelated (class C).
- **Gaps in the tests:**
  - consult, gap and price-exception are tested only through `commercial.prepare`, never through `office.evaluate`;
  - there is no film-declined case, only the analogous care and photos case (`test_commercial.py:96-97`);
  - bundle wording is exercised in English only.

## Issues

**B1 — "The price and the words agree"**
- **Verdict:** REFUTED for scope wording.
- **Where:** `sales-desk/commercial.py:113`, `sales-desk/phrasing_words.py:5-15`, `office/trial/tests/test_phrasing.py:88-100`.
- **Scenario:** the seller issues a catalogue where `rights` covers five readers, or `shop` ten styles, under the same id with a new hash bound in the record.
- **Evidence:** the offer still says "up to 10 named readers" / "Up to 20 styles". Prices come from the catalogue, but scope sentences are static per id and only id membership is checked. The placeholder-title test confirms the wording is detached from the catalogue.
- **Impact:** a scope promise the seller's catalogue does not support passes every check and gets a valid ref.
- **Correction:** pin phrasing v1 to the scope it was reviewed against (structured limits or a per-id scope digest in the catalogue) and hold on mismatch. Keep the no-raw-title rule.

**B2 — "Nine readers need the licence" is proven**
- **Verdict:** UNVERIFIED; the quantity is never an input.
- **Where:** `sales-desk/office_data.py:84-105`, `sales-desk/commercial.py:75-94`, `office/trial/test_examples.py:64-72`.
- **Scenario:** the same record with a body saying nineteen colleagues.
- **Evidence:** the result is the identical 180.00 EUR offer. The scope has no quantity; "nine" exists only in the body, which has no authority. The same applies to eight versus twenty-five styles.
- **Impact:** tier fit is entirely the master's duty; the wording discloses the cap but the tool cannot hold an over-tier quote (Office.md §3, §5).
- **Correction:** carry the confirmed quantity or tier as a structured fact and hold above the catalogue limit, or state in the evidence that tier fit is unproven and rename the test.

**B3 — "A signed or transferred deal survives"**
- **Verdict:** REFUTED when the consumed follow-up window is cleared.
- **Where:** `sales-desk/office_history.py:44-46,100-102`.
- **Scenario:** the published store history at its last step with `follow_up: null`, or a new later window.
- **Evidence:** the past `followed` event is checked against the current window, so the result is hold / history_conflict instead of transferred / assigned. The walkthrough keeps the window unchanged, so it never sees this.
- **Impact:** a false conflict on a closed deal. It is safe, but the record lies about the state.
- **Correction:** validate `followed` against a window carried with the event, or state in SPEC and SKILL that the consumed window must stay on the record, and add the test.

**B4 — Required work is distinguishable in English**
- **Verdict:** REFUTED (wording).
- **Where:** `sales-desk/phrasing_words.py:26`, `traces/guide-private.json`.
- **Evidence:** under the licence line the draft reads "Required for this item · Digital guide", which can be read as the guide being required for the licence. The Turkish and German strings are unambiguous.
- **Correction:** change to "Required for {0}".

**B5 (minor) — Entry order follows the table**
- **Verdict:** REFUTED for one case.
- **Where:** `sales-desk/office.py:40-41`.
- **Scenario:** events present with intent `support`, `order` or `negotiation`.
- **Evidence:** the result is hold / history_conflict before the language and support rows, where first-applicable gives support / existing_account.
- **Impact:** safe, but a complaint is held instead of routed.
- **Correction:** move the check after the support rows or amend the table.

## Stands after attempted refutation

- **Store alone and film:**
  - the "on its own" line and each option total are separate;
  - a requested film is a requested line;
  - a supplied or declined film is excluded from options and proof (`offer.py:124`, `commercial.py:128-138`).
- **Indispensable once:** included rights are not billed twice; omitted, misplaced, option-only or detachable rights hold.
- **Partial selection:** the main line is mandatory, parent and prerequisite move together, and renewal is recomputed.
- **Arithmetic and privacy:** integer cents, once and month never summed, no cost, floor or other seller in public output.
- **Voice:** a voice message never prices; only a distinct text confirmation with the exact digest clears it.
- **Stops:** checked first, no pricing call, reconciliation flag kept.
- **Replay:** duplicates, unknown outcomes, expiry, wrong receipt and second transfer behave as specified.
- **Zero effects:** no writes, network or clock.

## Unsupported doubts (kept apart)

- An expired but only-checked offer still returns wait / checked.
- Non-English wording quality needs a native eye: ⚠ UNVERIFIED — requires human-eye confirmation.
- `Evidence.md`, `Review.md` and `review/contract-audit.md` are linked but absent from the blind snapshot, so I could not confirm the evidence record.
