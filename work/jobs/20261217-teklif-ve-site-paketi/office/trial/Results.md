# H7 office rehearsal

The [local sales desk](../../sales-desk/SKILL.md) checks an operator’s interpretation of a fictional message against the existing directory and one seller’s catalogue. A buyer can take a working store on its own. If the buyer also needs a film, the same offer shows what the film adds and how the total changes. A licence needed by nine readers cannot be dropped to make a guide look cheaper.

This is [step B](../Office.md#8-build-and-prove-in-order) of the existing design. The [contract](SPEC.md) defines the limits. The figures below are fictional, in euros excluding tax. No sale, delivery, actual customer contact or receipt of money took place.

## What changed after independent review

[Sales conversations and the market comparison](judgement/Results.md) · [Buyer view](judgement/BuyerDrafts.json) · [Technical contract](SPEC.md)

[Sol](../review/judgement/Sol.md), [Opus](../review/judgement/Opus.md) and [Fable](../review/judgement/Fable.md) independently reviewed the same H7 changes from `1640f48d` through `d7456438`. The two read-only views matched across 77 entries before and after the reviews. All three commands returned 0 after 236, 305 and 489 seconds respectively. The reviewers received the same request and the traces. Their observations apply to that snapshot, before the later instructions on the invitation, handoff and the complete library. They were not given private conversations.

| Finding | Disposition and evidence |
|---|---|
| An older checked offer gained a new option on replay and no longer matched its own receipt. | Reproduced on the earlier H7 worksheet with the original references, including one where the later option was monthly. Replay reconstitutes only an exact match to the original check, through selection, signature and assignment. Old choices never populate a new calculation. The original authority, expiry and scope restrictions still apply. |
| A shared reason could put several options into the buyer view without the master choosing. | A list of proposed IDs can name either, both or neither where compatible. A shared tag with ambiguous alternatives holds for the master. An optional bundle cannot win by being earlier. No fictitious refusal is needed. The public fields are unchanged. |
| Unreviewed optional products blocked otherwise supported offers. | The office keeps the unreviewed match private. An explicit, essential or deliberately proposed unreviewed item still holds, as does a corrupt catalogue. The old standalone helpers keep their catalogue ordering. The office ranks by need and ID. |
| Unpriced requests, repeated questions, service priority and the right to make another suggestion | All explicit requests stay in the interpretation. A new enquiry about integration goes to the centre with permission. The shop example no longer repeats a declined reference request. Open service issues and refusals take precedence. |
| A connection test and an ambiguous visit sat inside H7. | Removed the connection and repair system from the sales scope and release checks. H7 may relay a meeting request without promising attendance. The latest decision ends its technical role at a permission-limited handoff. |
| The duty at closing was unclear. | The invitation is part of the final permitted exchange if no natural opportunity arose. Attach only the best permitted verified destination where available. No footer substitute, forced assessment or later contact. Examples remain illustrations. |
| Humanizer and versioned wording | Review every message, including the fixed sheet. Withhold a defective sheet for a new wording version. Never patch a checked draft or transfer its reference. |
| Stale evidence and test limits | Removed the residual cap instruction, distinguished the seven-option CLI run from the separate selection, and left the old model trial as historical evidence only. The new criteria neither limit questions by count nor reward an unrelated proposal. |

**Recheck.** The added tests failed before the code fix. The 93 office and 59 helper tests then recorded 31 and 17 failed assertions respectively, including subtests. Two further checks reproduced the historical shared-tag and overlapping bundle cases on `d7456438`. After correction the four existing commands returned 95 office, 59 helper, three example and three matrix passes. The [four evidence tests](judgement/test_evidence.py) add 50 real command calls. The typecheck returned 0. The repeated tools run had 1,019 passes in 1,020 tests. Its only failure was the pre-existing B43 canvas comparison, outside H7. Another job reserved the foundation bench. No full locked foundation run is claimed.

## Sales judgement and option count, 18 December

The first build, audit and 138-test evidence below describe the initial trial through `c435f23f`. The CEO then specified how the holding’s sales master should handle a buyer’s current job and distinct opportunities for their company. <!-- CEO-OK: h7-sales-judgment-and-holding-context-2026-12-18 --> See the [updated sales guidance](../../sales-desk/SALES.md) and [operating design](../Office.md).

The new checks first demonstrated truncation in the worksheet and at the command. The corrected helper returned all 17 justified test items. The four-file command exposed seven eligible options and their prices. A separate three-option calculation exercised a selection retaining later items. The six offer and price pairs with exactly two additions kept their previous hashes. Offers with more use an accurate aggregate label in each language. The four commands below returned 80, 56, 3 and 3 passes respectively, with no failures or skips. This proves removal of the ceiling. It does not show that a real buyer wants the largest possible list.

The revised master guidance addresses timing, proof, specialist help and the purpose of an optional overview link. A missing rate leads to private discovery. The initial arithmetic tool still reports the gap. A standalone programme for remote access, an automatic sending channel and a production sales model are not part of this test.

## Try it locally

Run from the checkout root. The first command shows only the fictional buyer view. Remove `--customer` for the private decision and calculation. Only the exact text at `customer.draft` has passed the wording checks. The output always says `rehearsal=true`, `sendable=false` and `effects=0`.

```sh
cd work/jobs/20261217-teklif-ve-site-paketi/sales-desk
python3 -I -B office.py examples/office/store-message.json examples/office/store.json examples/directory.json examples/catalog.json --customer
python3 -I -B office.py examples/office/guide-message.json examples/office/guide.json examples/directory.json examples/catalog.json --customer
python3 -I -B ../office/trial/test_examples.py -v
```

| Fictional case | What the buyer can choose | What the trial checks |
|---|---|---|
| [Eight shoe styles](../../sales-desk/examples/office/store-message.json) and photos already available | The shop with size selection, cart, payment and confirmation costs €3,100. An optional 15-second film adds €800. Both cost €3,900 once. | No photo charge. Estimated contributions of €1,650 and €2,040 stay private. A store demo and a film concept carry separate permissions. Removing permission for the concept changes the draft and reference. |
| Store, campaign requested, film and search optional | Shop and film cost €3,900 once with no monthly fee if the campaign is dropped. Shop and search instead cost €3,100 once plus €460 monthly. | The €420 monthly campaign can be dropped. No unselected service survives. The selected projection retains only the relevant proof and renewal. |
| [A guide for nine named readers](../../sales-desk/examples/office/guide-message.json) | A €40 copy needs a €140 distribution licence, €180 in total even when extras are off. | Missing rights stop the offer. If the seller’s bundle includes them, they appear once without a second charge. |
| A service already supplied or expressly declined | No charge or pitch for that item. | A contradiction between required and excluded work stops the draft. A price question alone creates no delivery or payment promise. |

The [fixed store history](../../sales-desk/examples/office/store-history.json) begins with a check. An uncertain attempt waits for evidence. A simulated receipt resolves it without retry. One permitted and useful update becomes due, then the buyer selects just the store. A separate verified signature for that choice allows handover. A matching assignment to the account owner completes it. Replaying the same assignment has no new effect. A second assignment with another event ID conflicts. A stop before the update suppresses it and flags the request for privacy review. The [walkthrough](test_examples.py) checks the private result and public view after each step.

## Reproduce the checks

From the checkout root, with the existing local speech environment installed, run the four groups separately.

```sh
job=work/jobs/20261217-teklif-ve-site-paketi
python3 -B -m unittest discover -s "$job/office/trial/tests" -v
python3 -B -m unittest discover -s "$job/tests" -v
python3 -I -B "$job/office/trial/test_examples.py" -v
python3 -I -B "$job/office/trial/test_matrix.py" -v
```

The [matrix](test_matrix.py) uses the raw price and cost rows as its independent arithmetic reference. It tries each of eleven lines alone and with every distinct second request, in English, Turkish, German, French, Spanish and Arabic. The 726 combinations produce 726 offers and 726 price answers. They exercise 2,046 eligible ordered selections, 1,386 rejected choices without the main item and 1,452 contradictory scopes. These are structured cases, not independent human assessments of language quality.

## The original test and its correction

The [pre-build baseline](Before.md) was reproduced in a clean `84834e20` archive. All six original test-file hashes matched. The first integrated source passed 57 of the 58 checks. In `test_fresh_selection_and_one_option` line 273 required the store and film alone. Line 277 removed the campaign from the original four lines but also kept the unselected search service. The sole mismatch was `search` at 46,000 cents per month. That contradicted both the preceding zero-monthly assertion and the contract.

The [corrected case](tests/test_commercial.py) now checks complete line objects for each of the two options separately, including the second choice’s recurring price, renewal and proof. The same frozen implementation passed all 58 with only this test change. No original test method was removed. The original, corrected and final logs remain outside Git with the private H7 evidence.

## One implementation review and its corrections

The initial build is `361b2da7`. All 119 methods passed in a fresh archive. The launchers ran concurrently on 18 December, with identical briefs apart from the location of their read-only copies. The [Sol report](../review/implementation/Sol.md), [Opus report](../review/implementation/Opus.md) and [Fable report](../review/implementation/Fable.md) describe that first build. They do not certify its corrections. The lead reproduced the counterexamples and checked the repairs.

| Reviewer | Invocation | Measured result |
|---|---|---|
| Sol 6.2 | `refuter.sh --effort xhigh` with private paths denied, no enabled MCP servers and a read-only profile | Exit 0 in 224 s. Four blockers and two further findings. |
| Opus 5.5 | `fable-audit.sh … xhigh opus` | Exit 0 in 882 s. Two changes, including the record of a test correction. |
| Fable 5.2 | `fable-audit.sh … high fable` | Exit 0 in 440 s. Four principal findings and a further routing issue. |

All three started in the same recorded second. Each received the code, tests, scope and sanitized test output before the fixes. Each review view retained its 71 original file hashes. The workstation prevented a refuter write and reported no enabled servers. The two boxed readers reported ignored workspace settings. They used their reading tools and supplied traces, with no shell rerun. Verdicts and evidence views passed local secret scans. The normal subscription route was used. No paid credit job was launched for H7.

| Finding | Resolution and evidence |
|---|---|
| Sol 1, Opus B1. The buyer could drop necessary photos | A detachable request alone cannot satisfy a confirmed condition. Ambiguous dependencies hold before pricing. Link the photos to the shop and the two must travel together. Rights included in a guide travel with it and cost nothing extra. |
| Sol 2, Fable B1–B2. Catalogue and quantity could contradict the draft | The eleven reviewed descriptions and periods are checked independently of the supplied file hash. The store example confirms eight styles and a German storefront in an English exchange. The guide example confirms nine named readers. Nineteen readers exceed the ten-reader licence. Twenty-one styles exceed the twenty-style package. More than one reader requires rights even when the operator omits the tag. |
| Sol 3, Fable B3, Opus note. Clearing a current reminder lost the transfer | The consumed update keeps the permission window that applied on its day. The example retires the current window before selection and replays the assignment after expiry. An event with false permission or a wrong date fails. An old event without its own window still requires the original record evidence. |
| Sol 4, Opus expiry note. An illustration shortened the whole offer | Check the exact illustrations at review and dispatch. A selection keeps only examples authorized through the agreement’s validity. A commercial choice can still proceed without an expired illustration. Expired checks and choices are distinct from invalid actions. |
| Sol 5–6, Fable B5. Late language check, wrong gap and support routing | An unsupported reply language reaches clarification without pricing. The operator cannot diagnose an absent product from malformed commercial evidence. Support, orders and negotiation keep their own routes even with unrelated events, after higher-priority checks. |
| Fable B4 and wording tests. The English licence sentence could be read backwards | The line identifies its parent. The multilingual checks now associate price and period with each product, isolate the review and revision numbers from the dates, and test bundles. |
| Opus B2 and coverage gaps | A fresh test author independently reproduced the contradictory old assertion and confirmed the stricter replacement. A changed catalogue title now has to hold. The six-language, eleven-item privacy check retains valid titles and hides private office metadata. A separate negative test tries the original substituted titles and modified product descriptions. The profiler observes both the worksheet and the underlying calculator. |

The [review regressions](tests/test_review.py) exercise the entry point, including a declined, supplied, optional or requested film and the office, policy and gap routes. The [wording checks](tests/test_phrasing.py) and [history checks](tests/test_office_history.py) retain their original cases. The new counterexamples failed on the original code in a private control copy. A further regression test showed an unrelated future product could block an existing shop after the description checks were added. A well-formed new line can now appear in private discovery without being included in an offer. The same product as requested work or a bundle component holds before calculation until its wording is available.

## Verification after the corrections

The four commands above returned exit 0 in the working tree, a fresh `git archive aba9ac60` and a separate clean Git checkout at the same revision. All 25 files in the corrections commit matched their recorded hashes before and after the archive run.

| Scope | Methods | Passed | Failed | Skipped |
|---|---:|---:|---:|---:|
| Office and regression tests | 77 | 77 | 0 | 0 |
| Earlier sales desk, including local voice and outcome calculations | 55 | 55 | 0 | 0 |
| Customer examples, with private and public checks | 3 | 3 | 0 | 0 |
| Product and language matrix | 3 | 3 | 0 | 0 |
| **Total** | **138** | **138** | **0** | **0** |

The matrix checks the product name, cents and billing period on the same line. Changed review periods and revision counts are checked in their own sentences so a number in a date cannot pass by accident. A separate local run checked all 36 pairs of supported conversation and storefront languages in offers, factual prices and selections. After confirming a voice-derived request, changing either the number of styles or the storefront language required fresh confirmation. These checks do not replace a native reader.

- The trial store retained its original offer reference when replaying the `361b2da7` data with the corrected engine. Both that history and the configured store history still reached `transferred / assigned` with `assigned_owner=account` and zero effects on 3 January 2027, a simulated date after expiry. A further 239 private checks covered history prefixes, restrictions, redelivery, altered events, wrong recipients or sources and expired cases.
- Each installed `dxb-sales-desk` path resolved to the same desk. Running both `--customer` examples through each path produced byte-identical JSON to the archive. This tests the installed paths and command, without assuming model routing or tool choice.
- In the archive, `strace -f` covered network operations, file opens, creation, renaming, removal, truncation and process launches. The two examples in both views ran with an empty environment apart from the interpreter path, locale and a nonexistent home. Four runs produced zero network or file-write attempts, and only the initial interpreter launched.
- `python3 -I -B learn.py examples/outcomes.json` reproduced the earlier synthetic batch of one win, one loss and one open opportunity. Its two closed forecasts totalled 25,000 cents once. Two fictional reconciliations totalled 9,900 cents. Neither number is actual profit from this office.

## Surrounding checks

- `pnpm foundation:typecheck` exited 0 with the initial build and in both clean copies of the corrections. The TypeScript check covers shared project code. The Python behavior is exercised by the four commands above.
- The initial `pnpm tools:test` run passed 1,019 of 1,020 tests. The only failure was the [B43 canvas comparison](../../../../../tools/tests/studio/motion-graphics-film.host.test.ts#L604). Its last channel measured 3 units out of 255 where the fixture expects 2. Running `pnpm tools:test tools/tests/studio/motion-graphics-film.host.test.ts -t 'a still picture reads back within a level'` separately on the pre-build `84834e20` sources reproduced the same mismatch. H7 changed neither the renderer nor that test.
- The shared tools also exercise Git history. An archive without Git metadata returned 997 of 1,020 with 22 additional failures across the governance, continuity and records tests. The full repeat in a clean, detached Git checkout of `aba9ac60` with the same dependencies passed all 22 of those checks. It returned 1,019 passes, one B43 failure and no skips. The working tree stayed clean.
- The foundation’s shared bench was reserved by another active job. No foundation lock, runtime or bench file was changed by H7. H7 did not run `pnpm foundation:verify --all` on that bench.

## Scope of the evidence

The master still interprets the original enquiry. A separately supplied record can be inconsistent with the message and still be structurally valid. The local program checks that record and the fixed examples. It has no way to establish honesty, consent, true inventory, signing authority or the completeness of a history. No revenue was booked. The [speech results](../Evidence.md#voice) require a separate confirmation route. ⚠ UNVERIFIED — requires human-eye confirmation. The wording still needs native readers. Live channels and actual customer outcomes have not been tested.

Real intake, pre-sale grants, revocation, actual terms, sending, signature, finance and production require their existing owners and tests. The [pre-sale requirement](../Office.md#h7-input-for-b85-and-b64-before-stage-2-contracts) remains open before stage 2 contracts are fixed. The stage 3 seller decision, live policies, production model and launch remain with the CEO.
