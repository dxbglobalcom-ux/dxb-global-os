# H7 sales judgement follow-up (1640f48d → d7456438): independent review

**Overall:** The cap is gone. It was removed from `offer.py` and `phrasing.py`, and no count limit remains in `commercial.py`, `portfolio.py`, `office.py`, `office_history.py` or `product_scope.py`. The new tests would catch the cap coming back. The sales-master instructions match the brief on timing, refusals, Humanizer, the overview link and discovery at the engineering centre. One finding is in code: one need can still produce several options the master never chose. The other findings are contradictions or gaps in the instructions. No severity-A finding.

## Findings

**B1. One need tag turns into every item that carries it, so the tool decides how many options the buyer sees.** STANDS AFTER ATTEMPTED REFUTATION
- **Where:** `sales-desk/offer.py:124-141`, `commercial.py:76-79`, codified in `tests/test_offer.py:59` and `office/trial/tests/test_commercial.py:98-102`.
- **Scenario:** In `test_offer.py`, a single `launch` need produces both `ads` (campaign management) and `film`. In `test_commercial.py`, the shared tag `same` produces both `dub` and `film`. Both tests assert this as correct.
- **Why it matters:** The master can only drop one of these by removing the need, which loses the good option too, or by marking it `declined`. `declined` is shown to the buyer as "Declined · X" (`phrasing.py:201-204`), which tells the buyer they refused something they never refused. The cap used to keep this to two items; now there is no bound. That goes against "the master decides fit" and "no list dump". SALES.md also says a launch slot "does not imply the buyer wants campaign management".
- **Refutation attempted:** The trial `catalog.json` uses one tag per item, and `SKILL.md:36` says to hold when the tool can't represent the job. It still stands: the changed tests treat fan-out as correct, and `directory.json:2-3` already shares `local-enquiries` between a rented lead source and a directory listing, which `Office.md:69` says must be kept apart.
- **Fix:** Let the record name the chosen option IDs, or hold when one need matches more than one eligible item. Replace the fan-out assertions with a test that requires this.

**B2. The instructions both offer and forbid an in-person meeting.** STANDS
- **Where:** `office/Office.md:156` says "Offer a conversation, including a face-to-face meeting on request by arrangement. No visit by the CEO is required." `sales-desk/SALES.md:54` says "Do not promise … a visit".
- **Why it matters:** The CEO is the only human and the holding works online with no local presence. It is unclear who would attend, so the master could promise something nobody can deliver, against the İlke ("yapamayacağımız işin sözünü vermeyiz").
- **Fix:** This is a real ambiguity for the CEO. If he meant a video call, say "video call" in both files. Otherwise remove the offer.

**B3. Remote-session exercises block H7's release, but that capability is switched off and outside this job.** STANDS
- **Where:** `Office.md:203` lists forwarded or reused invitations, withdrawal mid-session and change attempts under view-only consent as release-blocking for H7. `Office.md:162` says "H7 gets no machine access. Keep assistance off until the respective owners prove each path." `trial/Results.md:13` excludes remote access from this test, and the brief rules out any new runtime.
- **Why it matters:** Either H7's release now waits on a remote-access capability owned by others and never commissioned, or the exercise passes trivially because no access exists, and proves nothing.
- **Fix:** Make it conditional ("if the owners enable assisted inspection") or move it to those owners' rows. Ask the CEO once whether assisted inspection is commissioned at all.

**B4. The follow-up duty is weaker in the guide the master actually reads.** STANDS (minor)
- `SALES.md:30` says every eligible relationship "should receive" a further proposal. `Office.md:82` says "must", and the CEO's requirement is mandatory.
- `Office.md:82` also lists refusal, stop and contact restriction but leaves out unresolved service issues, which `SKILL.md:70` includes.
- **Fix:** Use "must" in SALES.md and add service issues to Office.md:82.

**C1 (existing before this change).** When `offer.py` or `portfolio.py` is run on its own, options come out in catalogue order, not the buyer's priority order, and the earlier catalogue item wins an overlap. Only the office record path follows `SKILL.md:33` ("in buyer priority order").

**C2 (unrelated).** `tools:test` exited 1 on a single failure: `motion-graphics-film.host.test.ts:604`, a host graphics readback (`[1,1,3]` instead of `[1,1,2]`). It has nothing to do with H7.

## Concerns refuted
- **Cap still present somewhere:** no. Putting it back would fail `test_all_matching_options_even_beyond_ten` (17 options), `test_all_seven_relevant_options_reach_the_buyer` (7, through the full command) and `test_two_and_three_option_totals_use_the_right_quantity` (3, where `render` would return None).
- **Requested work and prerequisites surviving a choice that includes later options:** I recomputed the totals in `test_late_options_and_prerequisite_survive_selection` by hand (328,000/42,000 requested; 432,000/88,000 with options; 352,000/46,000 selected) and they are correct. A selection missing `rights` is rejected.
- **Two-vs-all total label:** correct for 2 and for 3 or more, in all six languages, for both price and offer.
- **Older trial histories:** an offer stored under the cap whose needs matched more than two items will now produce a different offer reference on replay. The replay stops with `history_conflict` (`office_history.py:72-76`), so it fails safe. No test covers this.
- **Humanizer, link and examples:** the checked `customer.draft` stays fixed, and Humanizer applies to the master's own free-text reply. Links are navigation only and never appear in the controlled draft. The workshop, marketplace and olive-oil examples add no catalogue, directory or wording items.
- **Generated opening instructions:** the AGENTS.md and `.agents` copies match the `.claude` originals, and mirror.log shows SYNC_OK. The opening budget check passes at 13,962 of 14,000 bytes for the core, which leaves 38 bytes.

## UNVERIFIED and missing evidence
- **CEO authority for the core and door changes:** the new identity paragraph and the "Before reasoning… follow `dxb-team3` §1" rule (`.claude/CLAUDE.md:8-14`, `dxb-team3` §1) carry no CEO-OK marker, unlike the CEO-derived lines around them. The identity sentence is grounded in the CEO's 2026-12-09 decision (CEO-OK marker in HOLDING-CENTRE.md, the file the new door text cites). Whether he gave his explicit word to make the reading rule standing (CLAUDE.md §2) cannot be checked, because `ceo/ceo-approvals.json` is not in the bundle.
- **Two claims in `Results.md:11` have no supporting trace:** that the new checks "first demonstrated truncation" (no failing run is attached), and that "the six offer and price pairs… kept their previous hashes" (no command or output). The 80/56/3/3 pass counts do match the traces.
- **Language quality:** the expected labels in `test_phrasing.py` are copied from `phrasing_words.py`, so the test checks which label is chosen, not the translations. I read the six new strings and they look idiomatic, but no independent review is recorded.
- **Local skill paths:** I could not check that the marketing-shelf sections named in SALES.md or `~/.agents/skills/humanizer/SKILL.md` exist, because read permission was denied.
- **Master behaviour:** timing, the further proposal at handover, Humanizer use, discovery at the centre and link use have no tests. This is by design and left to the separate model-conversation step; `Office.md` says so honestly in its closing status paragraph.
- I did not see the CEO's original lines (2041–2716) or the record-only files (B83, board, STATE, Summary).

## Coverage
- **Read in full:** changes.txt, changes.diff, all traces, `offer.py`, `phrasing.py`, `commercial.py`, `portfolio.py`, `office.py`, `product_scope.py`, `office_fixtures.py`, `test_commercial.py`, `test_office_cli.py`, sales-desk `SKILL.md`, `HOLDING-CENTRE.md`, `catalog.json`, `directory.json`.
- **Read in part:** `Office.md` (lines 55–94 and 150–221), `Results.md` (lines 1–55), `test_offer.py` (lines 1–160). SALES.md, PACKAGES.md, PORTFOLIO.md, SPEC.md, `test_phrasing.py` and the opening files only through the diff.
- **Searched only:** `phrasing_words.py`, `office_history.py`, `office_data.py`, the example `needs` fields, and every file for leftover cap wording.
- **Not read:** `test_office.py`, `test_office_history.py`, `test_review.py`, `test_matrix.py`, `test_examples.py`, `Before.md`, `learn.py`, `voice.py`.
