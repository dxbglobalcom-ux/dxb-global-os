# H7 office rehearsal

The [local sales desk](../../sales-desk/SKILL.md) checks an operator’s interpretation of a fictional message against the existing directory and one seller’s catalogue. A buyer can take a working store on its own. If the buyer also needs a film, the same offer shows what the film adds and how the total changes. A licence needed by nine readers cannot be dropped to make a guide look cheaper.

This is [step B](../Office.md#8-build-and-prove-in-order) of the existing design. The [contract](SPEC.md) defines the limits. The figures below are fictional, in euros excluding tax. No sale, delivery, actual customer contact or receipt of money took place.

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

The four commands above returned exit 0 in the checkout. The office suite ran 77 tests, the earlier desk ran 55, and the customer examples and language matrix ran three each. All 138 passed. Both the original and the configured store histories still reached the account owner with zero effects. The configured example also retires the consumed reminder window.

## Scope of the evidence

The master still interprets the original enquiry. A separately supplied record can be inconsistent with the message and still be structurally valid. The local program checks that record and the fixed examples. It has no way to establish honesty, consent, true inventory, signing authority or the completeness of a history. No revenue was booked. The [speech results](../Evidence.md#voice) require a separate confirmation route. The reader’s assessment of the six texts and real channel behavior remain unverified.

Real intake, pre-sale grants, revocation, actual terms, sending, signature, finance and production require their existing owners and tests. The [pre-sale requirement](../Office.md#h7-input-for-b85-and-b64-before-stage-2-contracts) remains open before stage 2 contracts are fixed. The stage 3 seller decision, live policies, production model and launch remain with the CEO.
