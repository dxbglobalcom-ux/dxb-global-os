Reading is finished. Here is the review.

# H7 SPEC.md review: interface and failure cases

**Short answer:** not yet. Isolation and scope hold. The CEO's selectable-offer rule, the complete-offer wording and the after-send lifecycle do not. Three issues are blocking, 13 should be fixed now, and 5 are pre-existing.

What holds:
- Local only, with no sends, scheduler, credentials, installs or approval claims (`SPEC.md:3,7,21,33`).
- A stop outranks history (`:29`).
- Money is integer cents. Periods and sellers are never added together (`:41,:43`).
- Other sellers' matches stay anonymous (`:39`), and a consult never calls another office (`:30`).

Paths below are relative to `blind/`. `portfolio.py`, `offer.py`, `catalog.json` and `directory.json` live under `work/jobs/20261217-teklif-ve-site-paketi/sales-desk/` (the JSON files in `examples/`).

## A: Blocking

**A1. Requested, indispensable and optional work are collapsed into one list. Refuted against the CEO's offer rule.** `SPEC.md:18,34,43`
- **Counterexample:** a buyer wants the guide for nine named colleagues. The record has `main=guide`, `required=[]`, `needs=[team-rights]`.
  - With `extras=false`, discovery skips the licence (`portfolio.py:33`) and the tool prices the guide alone at €40, so nine people read it unlicensed.
  - With `extras=true`, the licence appears as an *option*. The buyer drops it at `choice` and the deal reaches `transferred`.
  - The reverse also fails. A buyer asks for a store plus campaign management, so `ads` goes in `required`. The projection labels it required work, which is untrue, and at `choice` the rule "retain all mandatory items" either forces it back in or rejects the choice.
- **Impact:** the rule the CEO approved after the explanation depends on the master alone. The tool cannot catch an omission, and the buyer-facing labels can be false.
- **Minimum fix:**
  - Split scope into `requested` (the buyer's explicit lines) and `required` (indispensable, each `{id, for}` naming the line it serves).
  - Add `conditions` (confirmed buyer facts) separate from `needs`.
  - An item triggered by a condition must appear in main, requested, required or includes, whatever `extras` says. Otherwise return hold `unresolved_requirement`.
  - Carry both lists into the projection.
  - At `choice`, requested lines can be chosen independently. Required lines follow the line they serve. A choice that drops a needed line is a hold, never a silent add.
  - Test the nine-reader guide with extras both off and on.

**A2. A complete offer must state terms that no input supplies. Unimplementable without inventing them.** `SPEC.md:19,43,47`
- **Counterexample:** `intent=offer`, `standard=true`, `version=3`. `render` has to state exclusions, prerequisites, revisions, acceptance, tax conditions and the buyer's material and feedback duty. Line 19 says these are "described below", but they never are. One implementer writes "two revision rounds, 10-day acceptance" and another writes "one round". Both pass, and the ref is identical because it covers `version`, not the wording.
- **Impact:** a "checked" buyer text carries commercial terms made up by a developer. That is neither truthful nor testable.
- **Minimum fix:** make `terms.standard` a typed object: `{revisions, acceptance_days, prerequisites[], exclusions[], buyer_inputs[]}`. Include it in the ref and the offer projection, and render only from it.

**A3. The event lifecycle is not a closed state machine, and `unknown` is a dead end.** `SPEC.md:32-35`
- **Counterexample:** `[checked, unknown]` gives `reconcile`.
  - If reconciliation finds the receipt, appending `sent` is forbidden ("No other event after an unknown").
  - If it proves the offer was never sent, no event can express that, and a new `checked` also counts as "after an unknown".
  - Yet line 32 says "Resolve uncertain outcomes before a new attempt."
- **Also undefined:**
  - two `sent` events with different ids and receipts;
  - a second, different `choice` before signing;
  - `declined` after `choice` or `signed`;
  - any event after `transferred`;
  - events on a `price` decision.
- **Impact:** every uncertain send kills the opportunity for good. "Impossible transition → hold" cannot be tested, so implementations will differ on duplicate sends.
- **Minimum fix:**
  - Write one table of state × event → state or decision, where anything not listed is a hold.
  - Add a `reconciled` event with outcome `sent{receipt}` or `not_sent`. `not_sent` allows one new `checked` on the same ref.
  - A second `sent` → hold.
  - A later `choice` before `signed` supersedes the earlier one. After `signed` → hold.

## B: Fix now

1. **Decision and reason codes are not listed.** `:11,29-35`
   - About 19 decisions are scattered through the prose, and no reason codes exist.
   - The "privacy disposition" is undefined.
   - "Support with its owner" does not fit, because `owner` can only be `sales` or `account`.
   - **Fix:** one table giving each decision, its reasons, exit code, whether customer and ref are present, and its private fields.
2. **An open-world request has no gap route.** `:18,30,39-41`
   - **Counterexample:** `main=mobile-app` could be invalid, hold or clarify.
   - The reused discovery returns the same hold for a corrupt directory (`portfolio.py:40-43`).
   - **Fix:** a code that matches no directory row gives decision `gap`, reason `not_in_portfolio`, exit 0 and no customer facts. This stays separate from `hold` (listed but not ready or priced) and from `invalid`.
3. **A replay reprices before it reads the history.** `:27,31-33,41`
   - **Counterexample:** after an `unknown` send, the film demo's proof expires. The recomputed ref changes and the result is hold, so the reconcile signal is lost. A transferred deal replayed after `terms.until` also comes back as hold.
   - **Fix:** `checked` carries its check day, and the ref is recomputed at that day. The current `as_of` applies only to new transitions.
   - Only invalid input or a stop outranks an existing state. A stop still reports a signed deal privately to its service owner.
4. **Which message goes with a history, and buyer replies have no intent.** `:16,31-34`
   - **Counterexample:** the buyer's "store only, please" is passed as MESSAGE with intent `offer`. It gets a new binding and a new ref, so either a second offer goes out while one is already sent, or every event goes to hold.
   - **Fix:** state that a history is evaluated with the message that produced its ref. Replies to a sent offer come in only as events. A mismatched binding gives hold `history_other_message`, with stop still checked first.
5. **The voice gate can be bypassed with a text follow-up.** `:16-17,30`
   - **Counterexample:** a voice note says "nine or nineteen readers". The buyer answers "yes" by text (kind `text`, `voice=null`), and the voice-derived scope is priced on a bare assent.
   - **Fix:**
     - The scope records its origin and the binding of its source message.
     - A voice-origin scope needs a `voice` object whatever kind the current message is.
     - Its confirmation is the digest of `[source binding, confirming binding, client, contact, scope]`.
6. **"Current versions" cannot be checked with the fixed schemas.** `:41` vs `:7`
   - The catalogue has no version and no `valid_from` (`catalog.json:1-7`), and directory rows have no version.
   - **Fix:** define current as: `valid_from ≤ as_of ≤ valid_until` on the directory, `as_of ≤` the catalogue's `valid_until`, both hashes match, and `terms.version ≥ 1`.
7. **The ref's contents are ambiguous.** `:31`
   - "Speaker" is not a field, and it is unclear whether the draft is hashed.
   - Hashing the draft breaks every historical ref when a wording fix lands. Not hashing it leaves the wording unbound.
   - **Fix:** hash a fixed named object that excludes the draft and includes a `phrasing_version`, with speaker = owner.
8. **The terms gates are unspecified.** `:19,41`
   - Open questions:
     - Does `policy`, `standard` or `capacity` being false go to the CEO or to hold?
     - What is `renewal` when only an option is monthly (store plus maintenance)?
     - What happens when the seller ≠ the company?
     - Is `until` inclusive?
     - "Due dates later than the underlying validity" names no field.
   - **Fix:**
     - `policy=false` → CEO.
     - The other false flags, or seller ≠ company → hold.
     - Monthly renewal if any line in `with_options` is monthly.
     - All `until` dates inclusive.
     - `terms.until` no later than both `valid_until` dates.
9. **Exclusions and supplied material are missing from the projection.** `:18,43,47`
   - `exclude` mixes "the buyer already has it" with "the buyer refused it". For example, photos supplied and photos refused give identical records, so an offer cannot name its exclusions.
   - **Fix:** add `supplied[]` and `declined[]` to the scope, the projection and the ref.
10. **Option totals.** `:43,34`
    - With two options, "store plus the film only" is left to the master's arithmetic.
    - `selected_totals` are private, so the chosen total has no safe buyer-facing source.
    - **Fix:** per-option `{once, month}` totals, and a customer projection for `selected`.
11. **The text the buyer would read is never checked.** `:11`
    - The master's natural rewrite is the real buyer text, but only the template draft is tested.
    - **Fix:** either say that only `draft` is buyer-readable in this step, or add `phrasing.check(text, customer, language)`. It fails on any amount, period, date, term or proof that is not in the projection, and on any offer field that is missing.
12. **Reference-site gate.** `:30`
    - The web list is hard-coded, against the rule of no product-specific hard-coding.
    - `na` on a store request and `missing` on a non-web request are undefined.
    - **Fix:**
      - Declare site, store and booking a trial constant.
      - When one of those lines is present, a reference must be supplied or declined, otherwise clarify.
      - When none is present, the field must be `na`, otherwise invalid.
13. **Smaller ambiguities:**
    - **Negotiation:** "verified new scope" has no field. Fix: negotiation always → `next`.
    - **Proof:** "contact scope" has no field. Say that `client` on a demo means its recipient.
    - **"Ambiguous lists":** define the term.
    - **`record.source ≠ trial`:** line 16 implies invalid, line 29 says hold. Pick invalid.
    - **Arabic:** digit style for `ar` is unstated.

## C: Pre-existing in the existing sales-desk code

1. `offer.py:118-137`: options are the first two matches in catalogue order. A third is dropped as `option_limit` whatever its fit, so "only justified options" depends on file order.
2. `catalog.json:146-160`: the fixture models the distribution licence as a trigger-driven extra (`team-rights`). This is the root of A1.
3. `portfolio.py:42-43,87-88`: type, value and key errors all collapse into one hold. This blocks B1 and B2 unless the new module validates first.
4. `offer.py:42,47,66-67`:
   - It requires a free-text `scope` string. The new scope is an object, and the SPEC doesn't say how the mapping is built.
   - It allows a price of 0 with no ceiling, while the SPEC wants positive prices up to 10^12.
   - It accepts source `verified`, which a direct `prepare` call doesn't pin to trial.
5. `portfolio.py:96-98`, `offer.py:197-198`: the existing command-line tools read files with no size, regular-file or symlink limits. The SPEC should state that `office.py` does its own reading.

The blind folder had no snapshot of the existing code, so I read the files cited above from the live job tree. I also read the H7 section of `board/rows/B83.md` (lines 492-499). I opened no reviews, evidence or conversations.
