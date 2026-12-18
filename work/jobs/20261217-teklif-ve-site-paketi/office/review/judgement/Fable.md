# H7 sales-judgement follow-up (1640f48d → d7456438): independent review

**Overall:** the cap removal and rendering hold up; the sales-judgement behaviour is unproven and its instructions have nine actionable gaps. No blocking (A) finding. I had no shell, so every verdict rests on reading code against the supplied traces; nothing was re-run.

## Conditions and whether the tests would catch a violation

| Condition | Executable check | Catches a violation? |
|---|---|---|
| No numerical cap in the calculator | `tests/test_offer.py:56-68`, `:96-111` (3 and 17 options) | Yes |
| No cap in the office path or renderer | `test_office_cli.py:45-60` (7 options, the most the trial catalogue can produce), `test_phrasing.py:70-98` | Yes |
| Accurate aggregate label at any count | `test_phrasing.py:70-98`, six languages, offer and price | Yes for 2 vs 3; 4+ uses the same branch |
| "Only", declined and supplied suppress options | `test_offer.py:110-111`, `test_commercial.py:88-102` | Yes |
| Requested and essential work survive, choices separately priced | `test_commercial.py:293-315` | Yes |
| Stop, contact limit, support produce no draft | Older tests, code untouched | Yes |
| Further suggestion for every eligible buyer, by the last conversation | None | No |
| Humanizer on every buyer message | None | No |
| Link is navigation only; no list dump | None for conduct | No |
| Centre discovery, meaningful question, market comparison | Only "unlisted → gap, no price" (`test_commercial.py:23-34`) | Partly |

## Verdicts

- **Cap removed, all justified options priced and rendered: STANDS AFTER ATTEMPTED REFUTATION.**
  - I looked for hidden caps in `office_data.py`, `portfolio.py`, `commercial.py` and `phrasing.py` and found none.
  - I recomputed every changed expected total by hand (18603/6594, 16100/5490, 11008/4825, 432000/88000, 352000/46000, 483000/104000); all match.
  - No count-bound wording remains in the six languages.
- **Offers with two or fewer options unchanged: STANDS by inspection.** Only the three-or-more branch changed (`offer.py:124-142`, `phrasing.py:55`, `:229-231`). The "previous hashes" claim itself is UNVERIFIED.
- **Opening instructions (core, AGENTS.md, both dxb-team3 copies): STANDS.**
  - The mirror hunks are identical.
  - The text matches `HOLDING-CENTRE.md` §§1–3 and the ledger entry.
  - My byte count of the snapshot core is 13962, equal to `opening.log`, 38 bytes under the limit.
- **Test counts 80 / 56 / 3 / 3 with no failures: STANDS** (traces, rc 0).
- **The master behaves as the CEO asked: UNVERIFIED.** The instructions are prose only; nothing here exercises them.
- **"The tests would catch violations": REFUTED for the judgement conditions**, as the table shows.

## Findings

**B1 — An unpriced explicit request can vanish from a checked offer.** `sales-desk/SKILL.md:31`
- Scenario: the buyer asks for a store plus a stock-feed integration with no rate. Following "in `scope.requested` where priceable … A missing rate holds the affected quote", the master leaves the integration out of the record.
- Evidence: the tool then returns `offer / checked_facts`, and the draft has no field for an open item. Keeping the unlisted id in `requested` gives `gap / not_in_portfolio` with no draft (`test_commercial.py:23-34`).
- Impact: a checked buyer text misstates the request. It contradicts `Office.md:80` and `SKILL.md:76`.
- Correction: keep every explicit request in the record so the tool holds. Allow a partial offer only when the buyer asked for separate pricing.

**B2 — Remote-assistance mechanism sits inside the sales office.** `office/Office.md:154-162`, `:203`
- Evidence: the registered condition says "Keep the work focused on sales judgement … Technical delivery stays with the relevant engineering owner". `:162` says H7 gets no machine access, yet `:203` makes session, invitation and maintenance exercises release-blocking for the H7 build. `Results.md:13` says the programme is not part of this test.
- Impact: H7 cannot be released without building something it does not own.
- Correction: keep only the sales boundary in H7 (never ask for credentials, never promise a session). Hand the mechanism to its owners as input, or put the question to the CEO in one line.

**B3 — "Face-to-face meeting" is undefined and contradicted.** `Office.md:156` vs `sales-desk/SALES.md:54`
- Evidence: one says offer "a face-to-face meeting on request by arrangement. No visit by the CEO is required"; the other says "Do not promise … a visit". The core names the CEO as the only human.
- Impact: the master could promise a meeting nobody can attend.
- Correction: define it (for example a video call, and who attends) or remove it. This needs the CEO's answer.

**B4 — "Eligible" and the reach of a refusal are not defined.** `SKILL.md:36`, `:70`; `SALES.md:28`, `:30`, `:96`; `Office.md:82`, `:202`
- Scenario: the buyer says "only the store"; at handover, is the later proposal owed or barred?
- Evidence: "An explicit no to extras removes suggestions" sits beside "raise a concrete next step if it has not yet been raised". The exercise at `:202` names no expected outcome.
- Impact: two models will answer oppositely.
- Correction: one rule. My recommendation: "only" on this job suppresses additions to this job, not a later separate proposal; an explicit "no other offers" suppresses both.

**B5 — The central duty is filed under "Supporting tools".** `SKILL.md:60-70`
- Evidence: "Keep responsibility for the next opportunity" follows the voice command block. §5 "Follow the decision" (`:82-86`), the handover stage, never mentions it.
- Correction: move it to §5 or give it its own heading, and point to it from §2.

**B6 — Humanizer versus the checked worksheet.** `SKILL.md:76`, `:80`; `trial/SPEC.md:3`
- Evidence: "every buyer message, including a … proposal" is paired with a draft that must not be edited. Nothing says what happens when Humanizer faults the template wording.
- Correction: state that the worksheet is reviewed without editing and defects go to a new wording version.

**B7 — Leftover text contradicts the new rulings.**
- `Office.md:7` still sends the ten-minute stock feed to Web; `:65` and `PACKAGES.md:38` send integration to the centre.
- `EVIDENCE.md:9` in the job folder (live tree, untouched in this range) still says "The cap of two applies only to optional suggestions".
- Correction: fix or delete both, and report what went.

**B8 — Worked examples are not marked as non-limiting.** `SALES.md:74-88`
- Evidence: the olive-oil case lacks the "fictional" label the garage (`:42`) and shoe (`:66`) cases carry. No sentence says the cases define no catalogue, product or script.
- Correction: one sentence above the three cases.

**B9 — The results record overstates.** `trial/Results.md:11`
- Evidence: "The four-file office example exercised … a selection retaining later items", but the selection test is `commercial.select` on a three-option offer (`test_commercial.py:293-315`), not the command or the seven-option offer.
- Correction: reword.

**C1** — `pnpm tools:test` rc 1, 1019/1020: the B43 motion-blur test (`[1,1,3]` vs `[1,1,2]`), documented as present before H7.
**C2** — Several options sharing one need tag are all offered (`test_offer.py:59`, "launch" → ads and film). The only way to prune one is `supplied`/`declined`, which prints a false buyer line. Trial tags are one-to-one today.
**C3** — `model-trial/Brief.md:2` and `Scoring.md:6` (live tree) say "no need to upsell" and "at most two questions". Do not reuse them for the coming conversation exercises.
**C4** — `tests/test_requested.py:1` docstring still says "suggestion cap". Replay of an old three-need record would compute a new reference while `phrasing_version` stays 1; no such fixture exists.

## Missing evidence

- The CEO's original lines were not available to me. Conditions come from your brief and the ledger entry, which paraphrases and does not cite line 2716.
- Read access to `~/.agents/skills/humanizer` and the marketing skills was declined. The paths and section names in `SKILL.md:80` and `SALES.md:9-19` are unchecked.
- Nothing ties the four H7 logs to ef3f463e; `revision.txt` names only 1640f48d. The docs-only delta at d7456438 is not shown.
- No red-phase log showing the truncation, and no hash comparison for the six two-option pairs.
- The pnpm, mirror, records and ledger runs carry no revision; `tree.txt` shows a dirty tree.
- `foundation:verify --all` was not run.
- No model conversation, comparison or handoff exercise exists yet.

## What I read

- **Fully:**
  - `changes.diff`, `changes.txt` and all traces except `tools:test.log`.
  - Sales desk: `offer.py`, `phrasing.py`, `phrasing_words.py`, `commercial.py`, `office.py`, `portfolio.py`, `product_scope.py`, `office_data.py`, `SKILL.md`, `SALES.md`, `PACKAGES.md`, `PORTFOLIO.md`, `catalog.json`, `directory.json`, `office/store.json`, `request.json`, `first-reply.md`.
  - Office: `Office.md`, `SPEC.md`, `Results.md`.
  - Tests: `test_offer.py`, `test_commercial.py`, `test_office_cli.py`, `test_phrasing.py`, `office_fixtures.py`, `test_matrix.py`.
  - Other: `HOLDING-CENTRE.md`, and the ledger entry (live tree).
- **Partly or searched only:** `tools:test.log`, `test_requested.py`, `test_review.py`, `office_history.py`, dxb-team3 §1, snapshot `CLAUDE.md` (byte count), live-tree `B83.md` (H7 section), `STATE.md`, and four unchanged job files for leftover cap wording.
- **Not opened:** older reviews, private conversations, other reviewers' material.
