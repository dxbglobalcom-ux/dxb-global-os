# 1. In five sentences

**INFERRED — Muhittin Bey, keep one shared library for knowledge and methods, but do not build a library of examples for every trade.**  
**MEASURED —** Your concern about the same examples returning is justified: ten independent advertising writers all opened the Volkswagen Snow Plow card, although 230 cards were available.  
**READ —** Repetition also occurred with the library closed, and the strongest improvement came from changing how the writers developed and compared ideas.  
**READ —** The holding has decided that client work needs independent checking, but it has yet to demonstrate a qualified, independent checker for every trade.  
**INFERRED —** Start with one Web Studio job, one short working sheet and an independent Web specialist, then compare what the sheet contributes before expanding it.

*Evidence below. All dates are 2026. READ means recorded evidence, MEASURED means independently recounted here, and INFERRED means my judgement.*

# 2. The book

**READ.** Think of the page a replacement master should find on the morning they take over a workshop. It explains what the workshop promises, what must be available, what counts as finished and where its tools are. It preserves professional experience when models change.

The distinctions matter.

| Thing | What it contains |
|---|---|
| Job brief | This customer's particular request and constraints. |
| Library | Shared knowledge, sources, tools and methods available on demand. |
| Method | A way to solve a particular problem. |
| Example | Evidence of an achieved standard, or a reference expressly selected for this job. |
| Book | The enduring requirements of this kind of work. |
| Checker's sheet | What somebody else must examine on the actual delivery. |

Sources: `work/jobs/20261117-temel/PLAN.md:1201–1218,1231–1248,1307–1329,1386–1405` (hereafter **Foundation**), `board/rows/B64.md:139–143`.

The master prepares the book before work starts. A failure remains on the job record until its cause is understood, a test case exists and the smallest correction passes. At a model change, remove the book in a controlled trial and restore only the portions still needed. A customer's personal preference stays with that customer.

### Web Studio · first working sheet · proposed day one

**READ — assembled from existing requirements.**

| Heading | Actual instruction | Source |
|---|---|---|
| Our work | Build and finish the commissioned site, including its mobile experience and technical search readiness. | Foundation:1437 |
| Before starting | Establish identity, audience, product facts, sections, signature moment, desktop and phone behaviour, and completion criteria. | `board/rows/B84.md:57` |
| Reference | Use the customer's named reference when supplied. Separate observable facts from estimates. | B84:58 |
| Design | Prepare independent directions. The CEO chooses the direction for each site for now. | B84:59, Foundation:1408–1414 |
| Construction | Keep design, responsive layout and implementation together. Compose the phone experience separately. | B84:57,61, Foundation:1461–1464 |
| Tools | Browser, Playwright, Lighthouse, axe and site inspection tools. Report Lighthouse measurements without making its score a release veto. | B84:66,131,187 |
| Finished means | Real HTML content, working links, accessibility, structured data and fidelity to the selected design. | B84:61,66 |
| Independent use | Test as an impatient visitor, a sceptic, a phone visitor and someone trying to break the flow. Preserve separate evidence. | B84:187, Foundation:1285–1289 |
| Client delivery | A functioning landing page first. Obtain approval of that version before extending the site. | `ceo/00-CEO-WISHES.md:145–151` |
| Experience | Record defects, corrections and evidence. Promote a general lesson only after testing it. | B64:143 |

**INFERRED.** Call this the **Web Studio working sheet**. A checklist alone loses the tools, professional boundaries and lessons. A book invites unnecessary writing. Keep the sheet short and let the job record hold the detail. Leave its exemplary-work section empty until a genuinely excellent result qualifies.

# 3. The checkers

**READ.** The agreed system already establishes a fresh session, access to the brief and output without the maker's history, a different model provider, and an additional blind check for valuable or risky work, money and contracts. A first-of-its-kind job is itself risky. With only one provider connected, the check proceeds with the limitation recorded. Foundation:1215–1218,1283–1300. `ceo/ceo-approvals.json:4757–4762` (hereafter **Ledger**).

**The important implementation gap.** The delivery function checks that reviewer and author are different principals, that the correct version passed and that required checks exist. The model register records providers. I found no provider comparison in that delivery function. The desk excludes another part's handover, although it permits the maker's short result. `db/functions/fn_action_checks.sql:8–42`, `db/schema/0013-the-menu-and-the-register.sql:60–64`, `db/functions/desk_read.sql:153–167`, `work/jobs/20261117-temel/stage-1/piece-22/SPEC.md:157–160`.

**READ — current arrangements. INFERRED — minimum additions in the last column.**

| Job and maker | Existing checking and delivery | Smallest missing arrangement |
|---|---|---|
| Website — H7 receives, Web master builds | Browser, visual comparison and four simulated visitors planned. CEO chooses and releases the sample, customer approves it. Foundation:1285–1290,1013–1026 | Independent Web specialist from another provider. Verify the actual visitor journeys and screenshots. |
| Advertising film — H7, agency, Media master | Independent full-cut review specified, including sound, proof, continuity and actual playback. `library/expert-library/dxb-advertising/review.md:3–11` | Assign a qualified audiovisual reviewer from another provider. Check the delivered file, including the last sound. |
| Script — Astra writes | Language examination was tried. Six scripts, all retained. Opus draws, Fable checks drawings. `client.md:5–15` in the same folder, `work/jobs/20261227-pastane-denemesi/RESULTS.md:14–19` | A native-language advertising reviewer checks each story before drawing. Separately check the timed, performed result. |
| Offer or letter — H7 master | Calculation and confidentiality controls designed, offline exercises conducted. `work/jobs/20261217-teklif-ve-site-paketi/office/Office.md:96–109,137–142` | Independent commercial reader checks the actual wording, promise, proof, options and recipient. A second check applies to money and contracts. |
| Client finding — H7 master | Qualification and contact verification planned. No demonstrated independent checker for the complete run. `board/rows/B83.md:513–529` | Another researcher verifies company, need, decision-maker and evidence before a letter is prepared. |
| Software or automation — engineering centre | Independent execution and deliberately wrong totals planned. Installation requires a separate target check. `stage-1/BUILD.md:691–708`, Foundation:1079–1089 | A qualified engineer runs the delivered version against independently known results, failure cases and recovery. |
| Research — research master | The expertise map asks for contrary evidence and the cheapest decisive test. No demonstrated general research acceptance workflow. `material/map.txt:194–196,500–510`, Foundation:1435–1441 | An independent subject specialist reopens decisive sources and tries to overturn the conclusion. |

**READ.** The agency's latest service provides a particularly useful counterexample. It requests a cold review of the shot plan, including language and proof, but its launch configuration supplies one Opus 5.6 High seat. A fresh session alone cannot demonstrate provider independence. `~/.local/share/dxb/ajans-ekrani-1231/service/{run.sh:5,room/seat:1,room/room.sh:9–35,src/pipeline.py:339–346,2481–2490}`.

**INFERRED.** Use two ordinary roles, master and qualified checker. K4 maintains independence and the checking method. It need not employ a universal expert or add another review to every order. The expertise map explicitly anticipates this division (`material/map.txt:500–510`). Keep one acceptance section in the working sheet. Record findings against the actual version on the existing desk. A repair invalidates the affected evidence.

The CEO's eye remains separate. Every client delivery and revision requires his release for now. Every external message requires the exact text, recipient, translation when applicable and his explicit yes. Technical approval cannot send anything. Foundation:1013–1026, Ledger:5328–5332.

# 4. What our trials showed

For compact references, **Hook** means `library/hook-library/`, **Camera** means `work/jobs/20261228-cekim-tarzlari/`, **Format** means `work/Codex/2026-12-30 - Advertising format trial/`, and **Rooms** means `~/.local/share/dxb/studies/2026-12-30-format-trial/private-rooms/`.

### The hundred items

**MEASURED.** Several different hundreds exist. The ChatGPT study supplied 100 openings for verification. The original writing comparison contains **94 opening entries across three rounds**, 30 sofa, 40 dental and 24 further sofa entries. The mature collection has 1,536 openings, 138 methods and 41 shelves. These are distinct from the 230 creative case cards and the later 175 filming suggestions.

Commands: `wc -l library/hook-library/*.jsonl` and `jq '.[]|objects|select(.openings)|.openings|length'` on `Hook/trials/2026-11-25-first-orders.json:3–1613`. See `Hook/README.md:25–36`.

### November 25 — examples first

**MEASURED.** Opus 5.5 Medium writers, three blind Opus 5.5 Medium judges, Max lead. **Model retired December 21** (Ledger:5107–5111).

On the first sofa order, the writer receiving the selected examples and rules obtained one selling and zero attention selections. The free writer received seven and eight. The knowledgeable lead received seven and seven. Close adaptations in dentistry accumulated 28 familiarity marks across 48 judgements. Developing ideas first and simplifying them performed better, including without the library.

I grouped the original entries by writer and role with `jq` and summed `verdicts.best` and `verdicts.ordinary`. `Hook/trials/2026-11-25-first-orders.json:10–1613`, `Hook/README.md:74–81`. These were model preferences, with very few writers per condition.

### November 26–27 — methods without examples

**READ.** Three Opus 5.5 Medium dental writers disappointed him. Four High writers then attempted the five-room hooks. **Retired model, December 21.** No clean comparison isolates the five-room requirement. `board/rows/B28.md:190–191`.

For the fictional patisserie, two Opus 5.5 High writers (**retired December 21**) each developed 25 ideas and returned five. One received 41 shelves and 138 methods without example openings. He preferred its first story, incorporating the other side's window and kitchen shots. Blindness of his viewing is unestablished. `Hook/trials/2026-11-26-pastane-library-vs-blank/{brief-A-with-library.md:2,brief-B-blank.md:2,A-with-library-opus-high.md:5–10,B-blank-opus-high.md:1–9}`, Ledger:4182–4187.

### December 18 — professional knowledge

**MEASURED.** Four fictional tasks, Opus 5.5 High, fresh anonymised same-provider grading (**retired December 21**). I summed `arms.bare.score` and `arms.armed.score` with `jq` in `library/expert-library/collection/Comparison.json:1–130`. Scores rose from 11/16 to 14/16. Recovery engineering and customer discovery improved. Mobile quotation remained 2/4. The revised form received no new blind grade. `collection/README.md:44–55`.

### December 27 — creative tools

**READ.** Six Astra 6.3 High patisserie scripts, three per condition. A blind Opus 5.6 High judge ranked the enhanced method first, second and fourth. The CEO preferred its second script anonymously. Several additions changed together. Both later rewrites independently invented catching crumbs under the daughter's chin. `work/jobs/20261227-pastane-denemesi/{RESULTS.md:5–19,map.json:1,round-2/a1-final.md:8,round-2/a2-final.md:17}`.

### December 28 — six cinematography trials

| Trial | READ — result checked against available outputs |
|---|---|
| 1 | Twelve Astra XHigh plans, three briefs, two blind Opus 5.6 judges. The addition won two briefs but reinforced sameness. Both judges described one hand. `Camera/trial-1/RESULTS.md:3–24`, `JUDGE-1.md:202`, `JUDGE-2.md:166`. |
| 2 | Eighteen Astra XHigh plans, three new briefs, two blind Opus judges. Stationary frames fell from 92/126 to 28/125. **The CEO chose the original guide three times out of three.** He found the alternatives difficult to understand. `trial-2/COUNT.txt:1–18`, `RESULTS.md:36–47`. |
| 3 | Eighteen plans, two briefs, Astra and Opus 5.6 XHigh, three blind judges. Different directing instructions created variety. Asking writers to discard the obvious barely helped. Judges showed provider preference. `trial-3/RESULTS.md:3–20`, `MAP-exam-3.json:1–21`. |
| 4 | Five revised plans. Opus and Astra blind judges preferred all ten revisions. However, the first judge saw every revision as A. The lift acquired disappearing passengers and a reflection. `trial-4/MAP-exam-E.json:1`, both `JUDGE-*.md:4–8`, `plans/e-3-after.md:105–116`. |
| 5 | **MEASURED** from `trial-5/PAIRS.json:1–199` using `jq` grouped by reader. Astra and Opus matched his story preference 12/12 and clarity 11/12. The question was devised after his verdict. Single-film checks had missed the problem. `RESULTS.md:5–17`. |
| 6 | **MEASURED** from `trial-6/RANKS.json:1–843` using `jq` grouped by order and first-ranked film. Twelve Astra scripts. High won the shoe brief six of eight readings, XHigh won windows eight of eight. He later distinguished a promising shoe idea from flat dialogue. `RESULTS.md:3–21`. |

The director's page was dropped after his verdict. The initial reason for questions before the shelf was the missing directing decision and professionals deriving technique from audience experience. The subsequent failures reinforced that concern. `Camera/PLAN.md:14–21,85,96–99`.

### December 29–30 — the strongest evidence

**READ.** In the Nuri exercise the hidden dance appeared four times in six without the guide, twice with it and zero times after changing the ideation process. Another idea repeated instead. Opus 5.6 and Astra, Medium and High, one brief, lead reading only. `~/.local/share/dxb/studies/2026-12-29-tarif-3/README.md:3–19`.

**MEASURED.** Ten matched fictional orders, Opus 5.6 High writers and independently shuffled Astra 6.3 and Sol 6.2 High readings. With no shelf, six comic treatments. Methods alone produced six or seven. Full access produced six or seven, with at least some humour in all ten.

I counted successful case reads using `jq -r '.[]|.actions[]|.[2]|select(startswith("ideas/cases/"))'` followed by `sort | uniq -c`. **89 selections, 41 distinct cards, Volkswagen ten times, GEICO seven.** The three phone outputs all used family photographs. `Rooms/proof/{cards-reads.json:1–2052,cards-counts.log:1–7}`, `Rooms/study/cards/phone-{alone,methods,full}/answer.txt:1`.

**READ.** Protecting the buyer's argument during revision won 16/20 comparisons with each reader. Generating competing directions increased distinct events from 12–13 to 30/30, yet the original approaches still won 13 of 20 final choices. `Rooms/proof/{pair-results.log:1–5,level-results.log:1–8}`, `Format/Evidence.md:53–57,85`.

**Verdict.** Repeated reading is established. Repeated invention without examples is established. A universal causal claim against libraries fails. The avoidance list produced two discarded scripts, but no controlled comparison establishes causation. Removing it remains his decision. Ledger:5551–5556.

# 5. Which trade needs what

**INFERRED.** The table translates the evidence into practice. **J** means no direct comparative evidence, judgement.

| Trade | Knowledge | Diagnostic methods | Working system | Examples | Brief and tools alone |
|---|---|---|---|---|---|
| Web | Essential, B84:57–66 | Selective, collection:51 | Essential, B84:187 | Named references | No, J |
| Film | Product truth, rights | Optional, Camera trial 3 | Essential, trials 2–5 | After original thinking | Early exploration |
| Script | Customer and language | Optional, Nuri | Variety and performance checks | No default feed | First ideas |
| Sales | Prices, scope, authority | Selective, H7 trial | Essential | No sample letters | Free wording |
| Client finding | Current market evidence | Essential, B83:523–526 | Verification and deduplication | No letter collection | No, J |
| Engineering | Documentation, versions | Supported, collection:50 | Independent execution | Tested technical patterns, J | Small known tasks, J |
| Research | Primary sources | Contrary evidence, map:194–196 | Independent verification | No answer templates, J | Simple factual lookup, J |

**MEASURED.** The 119 methods span twelve owners. `jq '.cards|group_by(.owner)[]|[.[0].owner,length]'` on `library/expert-library/collection/catalog.json:87–6111` returned product 21, growth 19, engineering 18, Web 14, editorial 8, sales 8, strategy 8, operations 7, research 6, media 5, advertising 4 and commerce 1. The sources are 53 marketing and 66 Wondelai entries. Two are held. These are not 119 advertising techniques.

### The variety rule

**READ.** I found no ledger entry establishing a minimum number of shooting techniques. The closest earlier key is `hook-library-shelves-and-methods-only-five-rooms-2026-11-26`, “En az 4'ü burada olmalı. En az 5'i.” It concerns simultaneous hook functions. Ledger:4150–4155.

December 28 explicitly recorded five or six approaches as an illustration (`Camera/PLAN.md:139`). December 30's headphone exercise subsequently required five distinct techniques per film. He liked the variety. One proposed film listed six but contained only four clearly different capture methods. `work/Codex/2026-12-30 - Headphone directions/Summary.md:13–27`, `~/.local/share/dxb/studies/2026-12-30-matched-k1.jvg1uG82/Astra/Results.md:340–346`.

**READ.** The separate no-library trial produced 180 proposals. Encouraging combinations raised useful filming combinations from 17 to 28 of 60, while both readers preferred the new version only nine times in twenty. Four possible brief conflicts appeared. Opus 5.6 High writers, Medium readers. `Format/Agency.md:9–46`, `~/.local/share/dxb/b43-nolib-1230/logs/count-mixtures.log:1–8`.

**INFERRED.** Put the minimum on exploration. For an open 15–30-second commission, try five genuinely different combinations internally, extending towards ten when they remain useful. For longer films, reconsider the possibilities at each major change of story. Preserve a clear control version. Ask the checker to identify what each technique reveals and whether the viewer still understands the offer.

Never force five movements into every finished film. The 2026 Opus 5.6 XHigh camera study found six of sixteen honoured advertisements largely stationary. Telstra's 26 fifteen-second films each used one static shot. `Camera/HONOURED-16-ads-and-their-camera.md:6–10,133–138`. A continuous 3D journey can deliver several discoveries.

Do not build sample-letter libraries, compulsory plot collections or a permanent shelf of the CEO's favourite looks.

# 6. December as a whole

**MEASURED.** `jq 'keys|map(select(test("2026-12-[0-9][0-9]$")))|length' ceo/ceo-approvals.json` returned **175**, exceeding the estimate.

**READ / INFERRED — conflicts and governing scope.**

| Pull between decisions | What governs and what needs repair |
|---|---|
| One master versus specialist chains and three Web directions | One owner for coupled work. Independent alternatives and checks survive. Clarify who produces the third Web direction under the two-designer arrangement. Ledger:4558–4562,5083–5087,5488–5494, B84:59–61. |
| Prepared book versus prescribed procedures | December 7's thin book governs. B64's older step-heavy wording should be reconciled. Foundation:1313–1329. |
| Master signs lessons versus nobody accepts their own proposal | Preserve the master's signature and require an independent reproduction before promotion. Foundation:1241–1245, B64:143. |
| Reference sites versus creative freedom | Retain addresses and uses. Opening references immediately risks steering the work. `library/source-shelf/README.md:6–12`, Ledger:5123–5129,5519–5523. |
| Eight advertising examples versus questions first | The live guide still requires about eight cards. Its compulsory reading is weaker than the tested selective approach. `dxb-advertising/creativity.md:7–19`, Format/Evidence.md:31–35. |
| Different-provider checks versus Fable checking Opus drawings | Keep his specific drawing assignment. Fable and Opus share a provider. Preserve separate cross-provider final verification. Ledger:4757–4762,5559–5564. |
| Six scripts versus later four or five voiced scripts | The six-script guide remains current. The later private exercise never entered it. Client presentation remains held. `20261229-senaryo-tarifi/README.md:15–23`, `2026-12-29 - Dialogue trial/Summary.md:144–148`. |
| Fixed glossy design versus freedom and job-specific quality | December 30 confines universal visual instructions to the OS and briefs specifying them. Verification remains universal. Ledger:5203–5207,5480–5494,5595–5601. |
| Routine mail or campaign approval versus individual previews | December 23 governs every message. Correct the older exceptions in B84:64 and H7 Office.md:137. Ledger:5328–5332. |
| Web earning plan versus meticulous studio construction | December 15 parked the December 10 proposal. Its automatic previews and repeated sector designs could sacrifice individual examination and originality. Retain the agreed November requirements. Ledger:4805–4809, `20261210-web-studio-sistemi/PLAN.md:478–485`. |
| General model changes versus trade assignments | Construction staffing does not appoint holding workers. Retain the agency-specific split and replaceable seats. Ledger:5107–5111,5488–5494,5559–5564. |

### Client finding reconstructed

**READ.** December 9 ordered worldwide platforms, tailored applications and different filters according to application cost. December 18 commissioned H7 across all revenue lines. December 22 moved finding clients from Web into H7, including maps, platforms, agencies, the holding's pages and a better alternative to Sellbird. H7 owns the commercial relationship. The producing office creates the sample. Ledger:4676–4688,4965–4999,5195–5225.

**The missing distinction is between two Nates.**

- **Nate Herk** supplies the Clay prospecting workflow. December 26 explicitly preserved England, Dubai, Türkiye and Saudi Arabia, local language, alternative buyers, independent discovery and a build-versus-buy comparison. B83:521–529.
- **Nate Gaffney** supplies the 100-Reel audience-building study. Its recorded destination is presenter channels and Ömer's method. I found no recorded connection to H7 acquisition. `library/watch-links/2026-12-22-nate-gaffney/NOTES.md:3–23`.

**MEASURED.** The Clay pilot records nine valid results in thirteen rows. Four first-round misses remain important. `work/Codex/2026-12-26 - Clay account review/pilot/trials.csv:1–14`. The five-draft demonstration reused addresses. Fresh discovery through to independently verified contact remains unproven.

**INFERRED.** Connect Gaffney-style demand creation to H7 when a prospect responds. Keep the Sales Factory and Outlet Euro separate from client acquisition. Ledger:5187–5193,5243–5279. The ten-clinic unsent rehearsal remains the appropriate sales test.

# 7. The first three steps

**INFERRED — recommendations only.**

1. **One Web working sheet.** Fable and Astra reconcile the existing Web decisions, identify the qualified checker and show the CEO the single page. Resolve the third-direction question here.
2. **One functioning sample.** Use one realistic fictional order. The Web master builds the selected landing page. An independent Web specialist exercises it using existing Playwright, axe and Lighthouse capabilities. Show the page, the faults found and the corrected result.
3. **One blind comparison.** Repeat the same task with and without the sheet, holding model, tools, instructions and checks constant. Show both results anonymously, together with the time and cost. Keep only the parts that demonstrably helped.

This uses the existing Foundation:1362–1366,1416–1421,1461–1464 and `stage-1/BUILD.md:676–689`. Ready tools belong on the bench before custom machinery is commissioned. `library/STACK.md:55–73`, B84:131,187.

Do not build four books, a new knowledge engine, a permanent checker department, another workflow runtime or a compulsory creative catalogue yet.

# 8. For his decision

- Begin with the single Web Studio exercise? **Yes.**
- Make creative examples optional after independent thinking? **Yes.**
- Trial five combinations during exploration? **Yes.**
- Impose five shooting techniques on every final advertisement? **No.**

# 9. Your own lens

**INFERRED.** The greatest risk is a checker that appears independent yet shares the maker's assumptions. A different session helps. Another model provider helps further. Neither proves trade competence.

I would qualify the first Web checker with a deliberately defective page containing a broken purchase path, misleading price, mobile failure and divergence from the selected design. It must find the defects without being told where they are. Then give it a correct page and see whether it invents objections. That tests the checker itself within the second step.

# 10. Read whole / read in part / only searched

**Whole:** Foundation §§3–4.1, the six Camera `RESULTS.md` files, agency client and review pages, Nate Gaffney notes, principal comparison tables and selected raw score files.

**In part:** All named board rows, December ledger entries relevant to the questions, CEO wishes, Web proposal and audit, advertising scripts, camera studies, hook evidence, H7 records, Clay pilot, expertise map, production studies, recipe cupboard, database functions and current agency service. The additional evidence most material to my conclusion was the private December 30 reading distribution, the no-library combinations trial and the different Nate workflows.

**Only searched:** Remaining December decision titles, wider ledger for shooting minimums, related job inventories and provider enforcement references.

**Limits.** No films, recordings or desktop screens were viewed. The anonymous original drawings in Camera trial 2 and the finished *Grafit ile Kum* pair require actual viewing to independently judge the CEO's visual preferences. No trial scripts or suites were executed. One overly broad search was blocked and replaced with narrower searches. Read-only boundaries were preserved. No approval, implementation or transfer is claimed.
