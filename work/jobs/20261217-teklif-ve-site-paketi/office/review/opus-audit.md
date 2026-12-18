# Blind design review: H7 Customer Reception, Sales and Marketing Office (Office.md)

**Verdict: yes, in substance.** The proposal does what the CEO asked, and I found no blocking (A) issue. Every way it is incomplete is closed safely: the case is held rather than allowed through. Seven things should be fixed before the build decision (B1–B7), and one wording error is cosmetic (B8). Two gaps exist only in documents that predate the proposal (C1–C2).

## Criteria taken from the brief, tested
| # | Condition or risk | Result | Where in Office.md |
|---|---|---|---|
| 1 | Holding-wide, every present and future revenue line; web and film are examples only | Met | :13, :51–61 |
| 2 | Full appropriate value found before the first offer | Met | :47–71 |
| 3 | Mail, site, messaging and social, in writing or by voice; meaning preserved | Partly met (B3) | :37–43 |
| 4 | One very capable owner; no broadcast to every office | Met | :18, :49, :67 |
| 5 | No office or model procession on routine messages; help only for a material unknown | Met | :67, :142 |
| 6 | Requested work stays available and separately priced; no needless extras | Met (B7 is minor) | :63–65, :90–96 |
| 7 | Cost, price and profit known privately and never shown to the customer | Met | :84, :159 |
| 8 | Natural communication | Met, apart from B5 | :47, :71 |
| 9 | Model and effort replaceable, chosen on evidence | Met | :142 |
| 10 | Commission recorded; design and isolated studies now; concrete plan before implementation | Met | :3, :140–162 |
| 11 | No launch, real messages, prices, terms, customer records, spending, permanent appointment or foundation change | Met | :3, :35, :102, :150 |
| 12 | Existing sales line, reserved platform replies and foundation order stand | Met, except the 23 Nov rule (B1) | :13, :71, :102, :148 |
| 13 | H7's external service keeps its own conditions | Met | :13, :57, :125 |
| 14 | Plan is a contract, not proof; stage-1 claims rest on pieces 24 and 27; rehearsal is fictional | Met (B8 is cosmetic) | :13, :33, :88 |

**Claims I confirmed against the snapshot:**
- **Figures:** 3,100 / 1,450, 800 / 410 and 420 per month match `sales-desk/examples/catalog.json:26-27,70-71,86`.
- **Voice limits:** 8 MiB, 90 seconds, PCM16, Opus and Vorbis match `sales-desk/voice.py:17,19,51`.
- **Optional extras:** the limit of two matches `sales-desk/SKILL.md:26`.
- **Stage-1 limits:** match `stage-1/piece-24/SPEC.md:34,116,124` and `stage-1/piece-27/SPEC.md:255-260`.
- **B64 step 5:** is at stage 2 (`reorder/ORDER.md:156`).

**Dependencies that are deliberately closed, not holes.** Each of these makes the case wait instead of letting a wrong action through:
- the pre-sale context (:33–35);
- the CEO's rule on work before a deal, which ships closed (`PLAN.md:316-319`);
- multi-office deals (:117);
- live sending (:102, :150);
- live calls (:43);
- the inbox and calendar candidates (:152);
- terms outside the CEO's approved price policy and standard contract (:103).

## A — Blocking
None.

## B — Fix now

**B1. The selling master could sign changes to its own sales method.**
- **Verdict:** conflicts with a primary reference.
- **Where:** `Office.md:138` says "Version changes follow B64's publishing authority". Under `PLAN.md:1306`, a book is "signed by the type's master", which for H7 is the selling master. `board/rows/B83.md:180` says the weekly change is one "which the selling worker never makes itself". The proposal's own `:21` ("H7 can propose a better method") pulls the same way. The rehearsal (`SKILL.md:56`, "Adopt only on his word") had a stricter step, and the proposal drops it without saying so.
- **Counterexample:** the master writes a softer objection reply. The independent scorer passes it. The master then signs the new book version itself.
- **Impact:** the seller tunes its own script, which the 23 November H7 rule forbids.
- **Minimum correction:** "The selling master proposes only. The new book version is signed by someone other than the selling master on B64's lesson path. If that path offers no such signer, H7 returns this to B64 as a named adaptation."

**B2. The pre-sale context goes back to the foundation too late.**
- **Verdict:** right gap, wrong time.
- **Where:** `Office.md:35` and `:148` raise it only "as the existing foundations arrive". In the foundation plan:
  - `PLAN.md:820` and `:1496-1497` read the Trade Office's needs before stage 2's contracts are signed.
  - `PLAN.md:1917` lists H7's expected changes as §2 H and memory only.
  - `PLAN.md:279-283` says work with no client never reaches a client's records.
  - `PLAN.md:1925` says a prospect is a client record.
- **Counterexample:** stage 2 signs the contracts for lines and for B64 step 5. A line's run for H7 then cannot read the prospect's enquiry. The fix becomes a patch to a signed contract.
- **Impact:** the office's core path sits idle behind a late foundation change. No wrong action results.
- **Minimum correction:** in step A or B, send the scoped pre-sale context to B85 now as a named need, to be read before stage 2's contracts are signed. The build order does not change.

**B3. A voice reading can be confidently wrong and still go to the buyer for confirmation.**
- **Verdict:** gap in meaning preservation.
- **Where:** `Office.md:41`, `:43`, `:146`, `:149`. Evidence from Voice.txt:
  - All 28 readings that went to confirmation were either preserved or compromised (14 each); none was held (`Voice.txt:1`).
  - Eight compromised readings had a language score of 0.90 or more (`Voice.txt:22`).
  - All five language mismatches went to confirmation (`Voice.txt:5`).
  - All four Polish readings were compromised (`Voice.txt:16`).
- **Counterexample:** `tr1.wav` scored 0.9161 with the wrong language and a compromised meaning, and it still went to confirmation. A read-back "in the buyer's language" would then go out in the wrong language. None of the proposal's uncertainty triggers fires on this case.
- **Impact:** buyers are asked to confirm wrong summaries. Unconfirmed facts still cannot be priced, but a careless "yes" fixes a misheard scope.
- **Minimum correction:**
  1. Take the read-back language from the thread, the contact or the written text. If it disagrees with the language the speech model detected, hold the case.
  2. Enable voice per language and format only after a declared ceiling on compromised readings that reach confirmation, measured on the held-out set. Otherwise that language uses the text route.

**B4. The drafter decides whether a "factual answer" counts as an offer.**
- **Verdict:** this decision must be made by code at the outward door.
- **Where:** `Office.md:80` says "If those words would function as an offer on this channel…". This runs against `board/rows/B84.md:521-522` (an incomplete offer is refused at the outward door) and `PLAN.md:490` (an agent cannot name its own class).
- **Counterexample:** a reply says "The store is €3,100, live in ten working days". The master labels it non-binding, so it goes out as routine, ungated mail without validity, tax, payment or cancellation terms.
- **Impact:** an incomplete offer could go out once live. The intent at `:86` and `:156-157` is right, but nothing mechanical triggers it.
- **Minimum correction:** "Code at the outward door classifies every outgoing H7 text. A text with no amount, date commitment or term is a clarification. Any amount, date commitment or term must come from authorized fields and pass the factual-answer check or the full offer check, decided by channel rule and never by the drafter's label."

**B5. The proposal forbids any acknowledgement of a stop request.**
- **Where:** `Office.md:29` says "Do not send a final pitch or acknowledgement."
- **Counterexample:** a German buyer, in the proposal's own example market, writes "Bitte keine Werbung mehr". My reading is that GDPR Art. 21 treats this as an objection to direct marketing and Art. 12(3) requires telling the person what action was taken. ⚠ This is unverified: nothing in the snapshot was checked, and it belongs with the legal study.
- **Impact:** a possible legal breach, and an unnatural silence.
- **Minimum correction:** "No pitch. Where the market requires it or the person asks, send a plain confirmation of the stop and nothing else, through the shared contact authority."

**B6. The missing legal seller is not shown as a dependency on the CEO.**
- **Where:** `Office.md:5` names only the pre-sale context, but `:75` and `:81` require a legal seller. `PLAN.md:158-160` and `:229-230` say the holding names no legal seller until the CEO names one at stage 3. The offices are the holding's own departments today (`PLAN.md:250-253`).
- **Impact:** no complete offer can be issued for any of the holding's own lines until he decides, and his decision page does not say so. The case is safely closed (`:75`), but he cannot see it.
- **Minimum correction:** add one line to :5: "Complete offers for the holding's own lines wait on his naming its legal seller. Clarifications and factual answers do not."

**B7. The CEO's "always ask for a reference site" has been weakened.**
- **Where:** `Office.md:69` only says what a requested reference does. Compare `board/rows/B83.md:483` ("Mutlaka referans site isteriz") and `SKILL.md:17`. The opening example at `:7` does not ask for one.
- **Minimum correction:** "On a website enquiry, ask for a reference site unless one was supplied or declined."

**B8. The rehearsal is misquoted (cosmetic).**
- **Where:** `Office.md:7` and `:88` say eight styles. The rehearsal says twelve (`examples/first-reply.md:7,11,21`).
- **Impact:** the price is unchanged, because the catalogue item covers up to 20 styles (`catalog.json:24`).
- **Minimum correction:** say "twelve", or drop "from the local rehearsal".

## C — Gaps in existing documents only
- **C1.** The foundation plan's list of H7's expected changes (`PLAN.md:1917`) has no place for a pre-deal sales run. Runs exist only inside jobs (`PLAN.md:328-329`), and a message from an outsider with no deal is refused (`piece-24/SPEC.md:124`). The proposal identifies this gap correctly, and B2 corrects it.
- **C2.** The rehearsal voice tool already sends compromised readings to confirmation (Voice.txt). This is the rehearsal's own behaviour, not the design's. B3 fixes it for the design.
