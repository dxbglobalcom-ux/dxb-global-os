# Marketing Skills (snapshot `911ac97`): source assessment, 53 slugs

**Result:** 53 of 53 top-level `SKILL.md` files were read in full. About a third are usable as reading with small strips, about a third need the holding's own corrected version, and the rest only matter once a product, app, subscription or budget exists. Nothing was run, fetched, edited or sent.

## Read coverage and limits

- **F** means the top-level file carries the method. **P** means the working method sits mostly in `references/`, so the judgement covers the frame only.
- No `references/`, `assets/` or `scripts/` file was in the supplied view for any skill, so no row is a complete read of a skill.
- 45 files were read before a context compaction. Those rows are written from my notes, and their anchors were not re-opened. The other 8 were read in this pass: directory-submissions, prospecting, onboarding, site-architecture, marketing-psychology, marketing-plan, community-marketing, competitors.
- `expert-library/SKILLS.md` was read only for lines 1–45 plus one grep, so register overlaps are indicative.
- No web access, so **nothing here is verified at a primary source**. The labels are:
  - **[OBS]**: obsolete or wrong to my knowledge (cutoff June 2026); confirm once at source.
  - **[STALE]**: time-bound or dated after my cutoff; revalidate before use.
  - **[UNSRC]**: a number given without a source.

## Checks run

| Check | Result |
|---|---|
| File count (Glob) | 53 `SKILL.md` |
| ab-testing sample-size table, 4 cells recomputed | consistent with the two-proportion formula |
| offers lift arithmetic, pricing gap, churn health-score example | consistent |
| content-strategy scoring examples, social per-1,000 examples | consistent |
| marketing-plan line 186 budget formula | dimensionally consistent; the retention division is an approximation |
| marketing-plan line 190 growth rule | its gloss (doubling in years 3–7) does not match its own name (three doublings) |
| directory-submissions line 23 against line 184 | contradiction: it promises "dofollow" links, then says no such attribute exists |

## Inventory

### A. Foundation and strategy

| Slug | Read | Judgement | Primary anchor | Main correction or limit | Trial and measure |
|---|---|---|---|---|---|
| product-marketing | F | Real need (every other skill reads it). Own version: keep the content, not the file. | Section list; "Learnings" row; "agent may / may not" block | Creates a second positioning record with a "retire, never delete" changelog, against one-record and LAW A. Auto-draft from a codebase is description, not proof. | Map its sections onto existing records for one line; count sections with no current home. |
| customer-research | F | Real need. Safe reading. | "Research Quality Guardrails" | Line 182 tells the researcher to hide the call's purpose: strip. Incentives are money OUT. The 40% fit mark is [UNSRC]. | Desk run on permitted material already held; share of findings with ≥5 data points. |
| marketing-plan | P | Real need for client lines. Own version. | Lines 99–102 (closed-window rates, allocations sum exactly); "What every plan must customize" | VC/SaaS frame. Strip the "15–20-person org" claim, "139 proven", the 8–12k word target and the separate `~/marketing-plans/` state store. Budget output is a forecast. | One plan for H7 in the holding's own record; open decisions named; forecast against actual at 90 days. |
| marketing-ideas | P | Index only; low value alone. | ID-range index | "Proven" is unproved; ideas sit in an unseen reference; one ID looks misfiled (#133). Giveaways and lifetime deals go to the CEO. | Master picks ≤3 ideas with a stated mechanism; outcome per idea. |
| marketing-psychology | F | Partial need. Own version. | "Foundational Thinking Models"; line 250 (scarcity only when genuine) | No sources or replication status. Pre-selected opt-out (line 169) is [OBS] for EU consent. Decoy tier (272–275), door-in-the-face (258–260), low-stock warnings and raised switching costs fail the İlke. "Rule of 7" is folklore. It claims to judge honesty but gives no test. | Own list where each tactic must be true and acceptable if disclosed; tactics removed; complaints where applied. |
| marketing-council | P | Low. Keep three devices only. | Disagreement map; "what evidence would settle it" | Simulated named living marketers are not evidence and carry reputational risk. Advisory only. | Unnamed dissenter role on one decision; did it raise an objection data later confirmed. |
| marketing-loops | P | Real need; fits the self-running OS. Own version on the holding's runtime. | Nine-part anatomy; "When NOT to loop" | Catalog and guardrails unseen. `/loop`/cron scheduling and `.agents/` memory would be a second runtime and second record: strip. | Specify one read-only loop; unattended runs, false alarms, checkpoints hit. |
| launch | F | Real need per release. Reading with limits. | "Readiness Gate"; ORB | "Stop polishing, ship" yields to the Ferrari standard and LAW B. Anecdotes unverified. Waitlist exclusivity only if real. Product Hunt rules [STALE]. | Readiness review before one release; items failed at review against found after. |

### B. Offer, pricing, sales

| Slug | Read | Judgement | Primary anchor | Main correction or limit | Trial and measure |
|---|---|---|---|---|---|
| offers | P | Real need; direct fit for services. Reading plus CEO gate. | "The Value Equation"; "When NOT to Use Offer-Design Tactics" | "Skip any one and conversion suffers" makes scarcity mandatory. Lift and churn figures [UNSRC]. Guarantees and payment plans go to the CEO (contracts, interest). Overlaps the Hormozi offers study. | One offer for one H7 service, every claim deliverable; acceptance rate with n. |
| pricing | F | Partial (SaaS-centric). Reading for product lines. | "Rollout Methodology"; line 166 | Price-ladder rule, raise thresholds and annual-discount range [UNSRC]. "Don't grandfather forever" yields to contracts. | Paste-test one pricing text; later a new-customer-only test; revenue per customer. |
| sales-enablement | F | Real need. Safe reading. | "Claims Reps Can Defend"; "Win-Loss Analysis" | Calculator outputs are forecasts: label them. "Reps" means AI seats. Urgency slide only if true. | Claim audit of one sales asset; sourced against unsourced claims. |
| revops | F | Real need (Customer Reception). Reading with strips. | Lifecycle and routing; scoring with holdout | "5 minutes = 21×" is an old, misattributed study: keep the direction, strip the number. Benchmarks [UNSRC]. Enrichment is personal-data purchase. | Paper stages and handoff SLA for H7; time to first response; stage counts. |
| prospecting | P | Real need. Reading for guardrails; own version for compliance scope. | Lines 110–121 "Compliance Guardrails"; confidence levels | Names GDPR, CAN-SPAM and CASL only, too narrow for every country. Visitor-ID tools and email-pattern guessing contradict its own guardrail 3. Cohort sizes and "3×" come from one project. Credits are money OUT. | ICP and pass/fail checklist for one line; later 25 leads from public business pages; share with two independent sources. |
| cold-email | F | Real need later; sending out of scope. Reading for writing and result-reading. | "Writing for a List"; "Reading Results" | Thresholds are the maintainer's small samples. Secondary domains and warm-up go to the master as an identity question. EU/UK law only. Gmail note [STALE]. | Swap test on a draft; when authorised, replies and positive replies as counts. |
| referrals | F | Conditional (repeat customers). | Program design; share mechanics | "Typical findings" and the effectiveness ranking [UNSRC]: strip. Commissions are money OUT. | Later: referred against non-referred retention on matched cohorts. |

### C. Copy and conversion

| Slug | Read | Judgement | Primary anchor | Main correction or limit | Trial and measure |
|---|---|---|---|---|---|
| copywriting | F | Real need. Safe reading; closest to the İlke. | Lines 101–117 (supportable claims); three-question gate | Line 84 cites lift figures from the maintainer's book, against its own rule: strip. The AI-tell list is English-only. | Claims gate on one page's text; unsupported claims found. |
| copy-editing | F | Real need. Safe reading. | Seven Sweeps; mode selection | "Expert panel" is self-scoring. Sweep 5 invites invented precision. Spam-word list [STALE]. | Sweep one document; edits that removed or changed a claim. |
| cro | P | Real need for own pages. Reading. | Page-analysis order | "In order of impact" is asserted. Outputs are hypotheses without traffic. | Hypothesis list for one page; test only where traffic permits. |
| signup | F | Conditional (account signup). | Field-reduction guidance | Flag tests on implicit terms acceptance and dropped email verification. Domain enrichment is personal data. | Later: step completion with downstream activation. |
| onboarding | F | Conditional (product). Client-project onboarding is barely covered. | Lines 78–86 (cohort method); tour default | "+40%" (line 47) is [UNSRC] and does not match the original study as I recall it. A pre-completed step must be real. | Later: activation defined on a fully observed cohort; confirm on a second. |
| popups | F | Low now. Reading with strips. | Trigger and frequency rules | Line 78 back-button trigger conflicts with seo-audit: strip. Benchmarks [UNSRC]. Countdowns only with real deadlines. | If used: dismissals and complaints beside conversion. |
| paywalls | F | Conditional (freemium or trial). Safe reading. | "Respect the No"; "Anti-Patterns" | Mobile reference unseen. | Later: upgrade rate with refunds beside. |
| churn-prevention | F | Conditional (subscription). Own version then. | Health score; cancel flow | Line 380 cites the FTC click-to-cancel rule, [OBS] likely (vacated July 2025). Strip "offer expires when you leave". No late fees. Save rates [UNSRC]. | Later: save rate with 90-day re-churn. |
| ab-testing | F | Real need as discipline. Safe reading. | Statistics section; sample-size table | Most holding pages lack the traffic. Velocity targets [UNSRC]. No sample-ratio or A/A check. | Compute required n from real traffic first; "infeasible" is a valid result. |

### D. Search and site

| Slug | Read | Judgement | Primary anchor | Main correction or limit | Trial and measure |
|---|---|---|---|---|---|
| seo-audit | F | Real need. Safe reading. | Technical checks; JS-injected schema caveat | "Helpful content system" name [OBS]. Title lengths and first-100-words are folklore. December 2026 note [STALE]. Overlaps register #1. | Audit one holding site with permitted access; findings by class, re-checked after fix. |
| ai-seo | F | Real need, high. Safe reading. | Line 34 (source weighting); official stance against multi-platform reality | Vendor stats, engine-index claims and llms.txt uptake [STALE]. Strip maintainer and partner tools. Register #3 and #67 hold the fuller protocol. | Register #3 prompt set; named, recommended, linked over 3–5 runs. |
| schema | F | Real need. Reading plus verification. | "Check Google Feature Support First" | "Required properties" table partly [OBS] (Article has none required). FAQ end date [STALE]. | Validate one page against Google's gallery; eligible features. |
| site-architecture | F | Real need. Safe reading. | URL principles; redirect rule | No locale or language URL treatment, a gap for a two-locale global holding. 3-click rule, links per 1,000 words and nav-item counts [UNSRC]. | URL map for one site with locales; orphans and redirect coverage. |
| programmatic-seo | P | Later. Own version. | Core principles | Must name Google's scaled-content-abuse policy. Profile pages are personal data. | One template with unique data, a handful of pages; indexed share. |
| content-strategy | F | Real need. Safe reading. | Line 58 (information-gain gate) | Scoring weights arbitrary (self-flagged). Reach and effort figures [UNSRC]. Stat round-ups recycle unsourced numbers. | Gate five topics; share rejected; enquiries per piece. |
| link-building | F | Later. Own version. | "Step 1: Confirm Links Are the Bottleneck"; line 98 | Facilitates buying followed links and names marketplaces: strip. Policy date [STALE]. | Bottleneck check for one site before any outreach. |
| directory-submissions | F | Conditional (products, MCP servers). Own version. | Lines 129–132 (safety gate); 179–186 (verify the link) | Nearly every number [UNSRC]. Tiers 8–12 read as old link-scheme tactics. Hunter-account warm-up and paid review incentives go to the CEO. Account creation is an identity step. | Readiness assessment for one product; if approved, ≤5 genuine-fit listings; referral signups per listing. |
| aso | F | Conditional (app). | Brand-maturity tiering | Many platform facts [STALE]. Keyword density dated. | Only when an app ships. |

### E. Competitive

| Slug | Read | Judgement | Primary anchor | Main correction or limit | Trial and measure |
|---|---|---|---|---|---|
| competitors | F | Real need. Safe reading. | Lines 67–73 "Evidence Discipline"; 217–231 asset audit | Line 205 "sign up, use it" is an identity step; register #66 already forbids false identity. Comparative-advertising law varies by country (Turkey: revalidate whether a rival may be named). | Audit one set of comparison claims; overclaimed and unverifiable counts. |
| competitor-profiling | F | Real need. Method safe; tools gated. | "Facts Over Opinions" | Depends on paid scraping. Third-party SEO metrics are estimates. Overlaps `dxb-rival-intel` and register #66. | One profile from public pages; share tagged observed against inferred. |
| reverse-engineer-marketing | P | Partial. Evidence standard only. | "Evidence Standard" | Scripts not to be run. Stage 3 means sign-ups and purchases (identity, money OUT). Industry packs include gambling, alcohol, lending, insurance and crypto: CEO-only. | None beyond the labels. |

### F. Channels

| Slug | Read | Judgement | Primary anchor | Main correction or limit | Trial and measure |
|---|---|---|---|---|---|
| emails | F | Real need later; sending out of scope. | Segment swap test; "Correcting an Existing Sequence" | No consent, unsubscribe or bulk-sender rules in the main file. Day and word counts are conventions. Gmail note [STALE]. | Swap-test one draft; later replies and unsubscribes as counts. |
| sms | F | Low now; WhatsApp part relevant. | Compliance-first opening | US-centric. Open-rate and revenue figures [UNSRC]. Newer FCC revocation rule not reflected. | None until a consented list exists. |
| social | F | Real need. Safe reading. | "Check Engagement Quality"; drafts-first | Frequencies and caption lift [UNSRC]. Hooks need true stories. An AI seat posting as a person is an identity step. | Draft-only batch; later qualified replies per 1,000 impressions. |
| video | F | Reference only. | Tool tables (dated 2026-11-19) | Tables [STALE]. "85% without sound" is an old figure. Avatars and voice clones need consent and disclosure. | None. |
| image | F | Reference only. | Model table; "use real screenshots" | Model and shutdown dates [STALE]. Check licence limits per model. | None. |
| community-marketing | F | Low now (no member base). | "Value must flow to members first"; health metrics | Thin. Line 82 and the 20% mark [UNSRC]. Seeded posts must not become staged activity by AI seats. Ambassador rewards need disclosure. | Later: new-member post rate, non-staff share. |
| influencer-marketing | F | Later; money OUT. Own version. | Disclosure section | Line 114 claim about the FTC and #ad is not a real finding: strip. Brand-run "UGC" accounts and account warming go to the CEO. | None without a budget decision. |
| public-relations | P | Partial. Reading. | Pitch quality bar; measurement | Platform list [STALE]. Needs founder time. | One pitch draft against the bar, unsent. |
| events | F | Low; webinar part only. | Selection-first logic; measurement tiers | In-person is largely not applicable. Decay and dinner claims [UNSRC]. Sponsorship is money OUT. | One webinar plan; meetings booked. |
| co-marketing | F | Later. Reading. | Partner scoring; agreement outline | Stats [UNSRC]. "Permissionless" use of others' brands is a trademark risk. Lead sharing lacks consent. | Score three partners on paper. |

### G. Paid and measurement

| Slug | Read | Judgement | Primary anchor | Main correction or limit | Trial and measure |
|---|---|---|---|---|---|
| ads | F | Belongs to B28; reading only. | "Audit & Recommendation Guardrails" | Folklore thresholds and unverified ROAS claims. "Compounding split tests" contradicts its own rigour. Overlaps register #6. | Left to B28. |
| ad-creative | F | Belongs to B28; reading only. | "Grounded Inputs"; "Test Hypotheses That Can Lose" | Fake-native "reveal" formats and fabricated AI answers are deception: strip. Character limits [STALE]. | Left to B28. |
| analytics | F | Real need. Safe reading. | Principles 5–8; UTM conventions | "IP anonymization" [OBS] (pre-GA4). "Conversions" naming [OBS] (now key events). Consent line too coarse. | UTM convention and event list for one site; events arriving against firing. |
| attribution | F | Real need, light. Safe reading. | CRM as source of truth; self-reported source | Identity stitching and visitor de-anonymisation lack consent: strip. Volume guidance [STALE]. | "How did you hear" at H7 intake; fill rate and agreement with CRM. |
| conversion-tracking | F | Real need. Safe reading. | "Non-negotiables" | Shopify dates and loss bands [STALE]. Strip the partner marker. Hashed identifiers need consent. | Paper spec for one conversion; later platform against backend counts. |

### H. Assets

| Slug | Read | Judgement | Primary anchor | Main correction or limit | Trial and measure |
|---|---|---|---|---|---|
| free-tools | F | Real need; strong fit for an engineering firm. | Scorecard (max 40) | Thresholds arbitrary. Tool list [STALE]. Lead capture needs consent. | Score three ideas, build one; qualified leads per use. |
| lead-magnets | F | Real need. Safe reading. | Format selection; agent skills as a magnet | Benchmarks [UNSRC]. Open rate as a basis [OBS] since mail privacy changes. Double opt-in missing. | One magnet; qualified enquiries per download. |

## Conflicts between skills

- **LTV:CAC:** ads calls the ratio useless; revops gives 3:1 as a benchmark.
- **Back button:** popups uses it as an exit trigger; seo-audit checks it as hijacking.
- **Thin pages:** programmatic-seo says noindex them; seo-audit's locale advice differs.
- **"Best X" pages:** content-strategy, programmatic-seo and directory-submissions recommend them; ai-seo warns against them. Line 117 of competitors partly reconciles this.
- **FAQ markup:** directory-submissions calls it heavily weighted; schema says to check feature support first.
- **Experimental budget:** marketing-plan gives 10–20% on top and also 70/20/10; marketing-psychology gives 80/20. None is sourced.
- **Listing copy:** directory-submissions says to vary the description per directory; register #2 wants the same sentence everywhere.
- **Visitor identification:** prospecting lists the tools; attribution gives them no consent treatment.
- **Duplicates:** AI-tell lists appear in six skills, ORB in two, Product Hunt in two.

## Strip from every skill

- The `.agents/product-marketing.md` opening step, which creates a second record.
- Maintainer-built and partner-marked tools, and links to the maintainer's registry.
- Every script, CLI and install command.
- References to skills that are not among the 53.

## For the CEO only (flagged, not decided)

- **Chance-based or interest-adjacent:** giveaways and contests (co-marketing, marketing-ideas), payment plans and guarantees (offers), dunning fees (churn-prevention), industry packs (reverse-engineer-marketing).
- **Identity steps:** secondary sending domains, brand-run "UGC" accounts, hunter-account warm-up, signing up to rivals, AI seats posting as persons.
- **Money OUT:** review incentives, commissions, enrichment credits, sponsorships, paid links.

## What the master could do

1. Treat the 53 as a reading shelf picked at the moment of need, with no chain between them.
2. Start with the rows that need no access or spend: copywriting's claims gate, the competitors asset audit, content-strategy's information-gain gate, the ab-testing feasibility calculation, the prospecting ICP checklist and the attribution intake question.
3. Write own versions first for marketing-psychology, prospecting compliance, directory-submissions, link-building and marketing-loops.
4. Before any [STALE] or [OBS] item is used, check it once at its primary source and date the check.
5. Keep ads and ad-creative with B28.

Not done here: no references were read, no primary source was checked, and no trial was run.
