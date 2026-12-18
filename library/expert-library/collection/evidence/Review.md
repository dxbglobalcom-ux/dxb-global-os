# Shared method library implementation review

18 December 2026 · [Inventory](../../../../work/Codex/2026-12-17%20-%20Teklif%20ve%20site%20paketi/Holding%20skills.html) · [Method selection](../README.md) · [Sales decisions](../../../../work/jobs/20261217-teklif-ve-site-paketi/sales-desk/SALES.md#choose-the-reading-before-you-write) · [Independent report](../../../../work/jobs/20261217-teklif-ve-site-paketi/office/review/library/Opus.md)

The holding needs a master to find a method by the decision at hand, open the corrected version and know what that method permits. The two shelves contain 119 source entries, including 66 Wondelai files whose titles may refer to a book or a method. They are available for inspection in both languages. The two held entries remain outside normal search and cannot be opened for use.

## Review and scope

GPT-6.3 Astra on Persistent took over the verified build at `979c1b62`. Opus 5.5 at xhigh independently reviewed only the shared library and its callers in `228d4f17..979c1b62`. The earlier [H7 offer review](../../../../work/jobs/20261217-teklif-ve-site-paketi/office/trial/Results.md#what-changed-after-independent-review) ended at `d7456438` and was not repeated. The review used `tools/scripts/governance/fable-audit.sh` with the pinned build and a read-only evidence packet. It returned `FABLE_AUDIT_DONE exit=0` in 599 seconds. All 47 packet hashes matched afterward. The separate input and response scans reported no leaks.

The reviewer found no blocking issue, two corrections within the delivery and one earlier issue outside H7. Opus 5.5 at high drafted corrections in separate writing sessions. The lead reproduced the failures, checked and refined the changes, and ran the final checks. The independent report describes the original snapshot. Its sample included 12 complete cards and targeted checks across the others. See [source coverage](Sources.md) for what the initial readers covered. The review did not re-read every upstream file or verify current external claims. Reading `979c1b62:ceo/ceo-approvals.json` confirmed both commission entries in the committed tree. The earlier suite trace was a working-tree trace.

## Findings and retests

**B1. Use the checked method at the sales desk.** The guide called the raw section names provenance, yet it pointed the sales master to buyer psychology when deciding whether to suggest work. That reading can only test an existing draft for a fair choice. The risk was in the instructions. The worksheet did not execute upstream advice.

The [guide](../../../../work/jobs/20261217-teklif-ve-site-paketi/sales-desk/SALES.md) now sends the decision about buyer benefit to permitted customer evidence. Each of the 13 decisions gives a method ID, mode and example. Both [client instructions](../../../../work/jobs/20261217-teklif-ve-site-paketi/sales-desk/SKILL.md#2-decide-before-drafting) use the same local reader. Missing or changed sources leave a gap. A raw passage cannot fill it. A [regression test](../../../../work/jobs/20261217-teklif-ve-site-paketi/office/trial/judgement/test_evidence.py) failed on the earlier table, then passed against the current modes. A separate run opened all 13 in both languages and verified each limit.

**B2. Find the method through ordinary Turkish and English questions.** The old search matched the price in a product data field and missed the negotiation method. A longer comparison request fell outside the first six results. The short Turkish example in the guide already worked. It did not expose either failure.

The shared [search](../methods.mjs) recognizes common plural, possessive and case endings on words of at least five letters in the Turkish fields. These matches rank below the same field's exact word. An explicit keyword such as “discount” carries more weight than an incidental mention of a buyer. Added search terms cover negotiation, competing quotes, service options, package value and previous attempts to solve a problem. The search uses both languages regardless of display language. It still requires a recognized ending, respects explicit filters and keeps an exact method ID exact. It does not interpret intent or authorize a discount.

| Need tested | Result on the build | First result after correction |
|---|---|---|
| A high price, in inflected Turkish | Only `m/schema` | `w/negotiation` |
| A buyer saying another firm quoted less, in Turkish | Sales comparison absent from the first six | `m/sales-enablement` |
| A discount in either language | No result for the single-word requests | `w/negotiation` |
| Optional extras | Popup design | `m/offers` |
| What the buyer previously tried | An unrelated lead magnet or no result | `w/mom-test` |
| Product price as a structured data field | `m/schema` | `m/schema` |
| A short competing-quote question | `m/sales-enablement` | `m/sales-enablement` |

Both new [search tests](../lookup.test.mjs) failed before correction and passed afterward. A focused set of 41 examples included the failures, alternate spellings and controls. Six of these came from a follow-up check of how a master finds previous attempts to solve the problem. All six missed the intended reading before extra discovery terms were added. The expected method came first in 10 before and 41 after. All 18 negative cases stayed empty. This was a targeted regression exercise using known examples. It does not estimate performance on unseen sales conversations.

## Verification

Run the following from the checkout root with the installed shelves. The four H7 suites use fictional inputs only.

```sh
lib=library/expert-library/collection
job=work/jobs/20261217-teklif-ve-site-paketi
node --test "$lib/lookup.test.mjs"
node "$lib/lookup.mjs" verify
node "$lib/render.mjs" --check
python3 -B -m unittest discover -s "$job/office/trial/tests" -v
python3 -B -m unittest discover -s "$job/tests" -v
python3 -I -B "$job/office/trial/test_examples.py" -v
python3 -I -B "$job/office/trial/test_matrix.py" -v
python3 -I -B "$job/office/trial/judgement/test_evidence.py" -v
```

| Check | Observed result |
|---|---|
| Library and H7 commands above | 9 library tests, 95 office tests, 59 sales tests, 3 examples, 3 matrix tests and 5 evidence tests passed. 174 total, none skipped. |
| Source and document verification | `verify` returned `ok=true`, `m=53` and `w=66`. `render.mjs --check` verified 119 entries. Byte comparison against each pinned Git blob, SHA-256 and heading line agreed for every entry. The shared instructions and both installed sales desk links resolved to the intended files. |
| Exhaustive local reader checks | 117 available methods read in both languages, 234 successful reads. Four attempts to read the two holds failed. Both localized titles and questions returned the intended card first. All 1,044 search terms found their own card in the default window. |
| Existing exercise replay | Replayed 57 recorded searches across [18 buyer turns](../../../../work/jobs/20261217-teklif-ve-site-paketi/office/trial/judgement/Conversations.json). Five lists differed from the dated records, three of them already different at the verified build. The correction reordered two occurrences of the same query. All 15 opened selections and the five in the [four paired exercises](../Comparison.json) remained available with matching source hashes. Original answers and scores were preserved. |
| Offline browser | Headless Chromium opened all 119 cards and source disclosures in both languages at widths of 320, 368, 390, 768, 959, 960, 1280, 1366 and 1920 pixels. No horizontal overflow, broken related links or missing fields were observed. On the actual generated file at 390, 1366 and 1920, all 41 questions in both locales returned the expected first result. Using `w/ux-heuristics`, the lead tried an incompatible filter, switched language and corrected the filter. The query survived, the empty result cleared and the right method returned. Direct links, keyboard selection, reset and the two holds worked without network requests. |
| Surrounding checks | `pnpm foundation:typecheck` exited 0. `pnpm tools:test` exited 1 with 1,019 passes, one failure and no skipped tests. |

The supplementary checks were local, with scripts and full outputs kept outside Git. The source check used `git ls-tree` and `git show` at each [pinned revision](Sources.md#coverage), then `lookup.mjs read` for the desk references. The coverage and replay checks used `coverage.mjs`, `queries/assess.mjs` and `replay.mjs`. The browser checks used `ui.sh`, `verify-user-path.cjs` and `recovery.cjs`. They used fictional search text and did not ask a model to regrade the answers.

**C1. Shared tools.** The B43 motion-blur comparison in `tools/tests/studio/motion-graphics-film.host.test.ts` failed on the build and on the rerun. This was the sole shared failure on both. It remains with the studio tool owner. No B43 file changed. The observed pixel difference was `[1, 1, 3]` against `[1, 1, 2]`. The tools run covered the corrected implementation. A final update added six discovery terms to one card and four test inputs. The page outside the embedded data remained byte-identical. The library, H7, browser and type checks were run again after that update. The full locked foundation run uses a bench reserved by a separate job. No foundation run or change to that job was made here.

## Limits

Drive and Predictable Revenue remain visible with alternatives and unavailable for use. Influence is limited to the ethics check. The method library is a local reference. It changes no grants, seller, price, technical access or publishing permissions. Sales may transfer only the relevant technical facts to engineering with the buyer’s permission. No real contact, live account, remote assistance, campaign, tracking, funding, spending or release was part of this verification.

⚠ UNVERIFIED — requires human-eye confirmation. The CEO’s review of the inventory, examples and sales language is outstanding. The automated checks and fictional trials establish neither live operation nor a sales result.
