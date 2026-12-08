# Re-scan A — seven rows against the foundation plan (2026-12-08)

Sources: row files `.planning/board-rows/<ID>.md` (HEAD 3aeee3e7, clean in the working tree); PLAN = `.planning/quick/20261117-temel/PLAN.md` (1,284 lines, clean, last commit 3aeee3e7); ORDER = `reorder/ORDER.md`.
What was read: for B28, B83, B84, B43, B41 and B72 every line changed since the scan (`git diff <base>..HEAD`, bases 9eb457e7 / 10ba23e6 / 9eb457e7 / 6601b642 / d2f395fe / 3445fc3c), plus targeted lines; the unchanged rest of those files was NOT read whole. B88 (created 2026-12-01, no base) read whole (127 lines). PLAN §2 A–O, §3, §4 read whole; §5, §6, §8, §10–§12 in part.
Classes: CARRIED · PARTLY · NOT CARRIED · CONTRADICTS · NOT THE FOUNDATION'S (NTF).

## B28 — the agency  (CARRIED 13 · PARTLY 5 · NOT CARRIED 0 · CONTRADICTS 2 · NTF 2)

| need | row source | class | where the plan carries it / what is missing |
|---|---|---|---|
| launch, raise, move of ad budget gated; pause/lowering not, told | B28.md:71 | CARRIED | N.6 l.646-647 "every launch, every raise and every move of a budget passes the gate"; §10 dec. 10 l.1190 |
| hook library, every hook a row | B28.md:174 | NTF | office's own records / library content (§2 M item 4, l.470) |
| collector runs on a clock per client's trade and country | B28.md:175 | CARRIED | §2 D l.193 "lines: the line card — recurring work with its standing owner, schedule"; N.4 |
| local trained ranker sifts hundreds of pictures ("a call costs nothing") | B28.md:176 | PARTLY | lane carried: §2 F l.225 "The studio's hands: the card's real availability, read at the claim"; missing: whether a local non-language scoring model is a "carrier of a model" needing a run row (§2 G l.253 names session runtime, proxy, embeddings, auditor only) |
| several writers apart, blind choice, ten best to him, he chooses | B28.md:174, 184 | CARRIED | §4 item 3 l.892-893 "parts in parallel, a choice that waits on him and a merge part"; §2 D l.185 his verdict |
| core skills + platform adapters; voice file per client | B28.md:164 | CARRIED | part 29 l.945 library; §3 l.810-811 the client's card |
| client approves each post; his release | B28.md:162, 196 | CARRIED | N.9 l.668-672 "his rule on deliveries ... enforced at the outward door"; "the client's approval of the built sample is recorded on that version" |
| Postiz behind the outward door: executor calls its API once with the request's key; one handler | B28.md:195-196 | CARRIED | §2 M l.457 "A boxed third-party product an office runs ... sits behind the tool door"; §2 H l.323-326 |
| Postiz's own store holds the platforms' channel tokens ("Token encryption on") | B28.md:191, 195 | CONTRADICTS | PLAN M l.457-458 "its own store holds only its craft data, its keys sit with the intake or the executor" vs row l.195 "Postiz runs boxed ... its own stores, sealed ... Token encryption on" |
| intake reads Postiz analytics while the Postiz API key (which can publish) "sits with the executor" | B28.md:195 | CONTRADICTS (conditional) | N.5 l.599-600 "A credential that can also write ... is not given to the intake: that read is a trusted read operation in the executor" vs row "the intake reads the numbers through the analytics endpoints". UNVERIFIED whether Postiz has a read-only key — not checked |
| Postiz self-hosted = 9 containers with its own Postgres, Redis, Temporal | B28.md:191 | PARTLY | M l.457 admits a box's "own store"; silent on a box bringing its own queue/workflow engine; `.planning/research/STACK.md:56-57` rejects Redis and "A second job runtime" (STACK, not PLAN) |
| comments and DMs by ManyChat or its open twin (openreply) | B28.md:143, 195 | PARTLY | M l.453-454 "no outward call outside the outward door"; how a boxed tool's own automatic replies pass the executor is not stated |
| platform developer apps applied early, identity steps one click | B28.md:201 | CARRIED | §6 st.5 l.1067-1068 "one batched identity list"; §2 H l.313 identity gated |
| bench trial: same request twice publishes once; changed after approval refused; executor down; machine asleep | B28.md:203 | CARRIED | §2 H l.300-301 "a change after approval voids it"; l.323-326; N.4 l.577-579; §6 st.5 l.1078 |
| "a hundred ads before you pay" — work for a prospect before any deal | B28.md:140 | PARTLY | birth door admits "the revenue engine" (§2 D l.167); missing: a prospect as a job's client (`jobs`: company, client l.164; client must belong to company l.115) — see B83 spoken order |
| the client's ad account, card and spend are the client's | B28.md:140 | CARRIED | N.6 l.647-649 "a bill the client pays is not the holding's expense" |
| guarantee read in the client's own ad account | B28.md:140 | CARRIED | N.5 l.585-589 reader per account, `measurement_record`; §2 J l.380 refund as reverse entry |
| lead-form and click-to-WhatsApp ads — leads | B28.md:143 | PARTLY | a client's leads: §2 I l.369 "kept only in entries of the client or customer it belongs to"; the holding's own leads (prospects) have no home — see B84 |
| belief brief gate; compliance gate for ads | B28.md:133, 138 | NTF | office's check parts (§4 rule 3 l.846) |
| prize draws wait for his ruling | B28.md:145 | CARRIED | §2 H l.347-348 "his ruling asked — whatever needs interpretation stops and comes to him" |
| stops at him: account, spend, first client's contract | B28.md:167, 180, 205 | CARRIED | §2 H l.312-313 |
| social profile set-up; account access is the client's | B28.md:144 | CARRIED | §2 B l.111-112 channel "whose account it is and who pays" |

Stage (ORDER l.65 "an office (§2 M), after B43 and B84's client-finding leg"): still fits; the Postiz bench trial needs the executor and intake (stage 2).

## B83 — the revenue lines  (CARRIED 22 · PARTLY 8 · NOT CARRIED 1 · CONTRADICTS 1 · NTF 2)

| need | row source | class | where the plan carries it / what is missing |
|---|---|---|---|
| speed to lead: answer in 60 s, booked, reminded, nightly scoring | B83.md:174 | CARRIED | N.4 l.574 `wake_at`; N.5 intake; ORDER l.83 "H7's 60-second answer stands on N.4 and N.5" |
| the weekly change is never made by the selling worker itself | B83.md:174 | CARRIED | §2 I l.366-367 "the law that an author never approves its own part" |
| proof ledger: measured before/after per delivery, re-read at 90 days | B83.md:177 | PARTLY | N.4 due time; `measurement_record` is written by intake readers (N.5 l.586-589); a seat-measured before/after kept beyond the job (desk lives with its job, §3 l.808) has no named home |
| weekly bottleneck, standing skill of the management worker | B83.md:179 | CARRIED | §2 D l.193 lines; part 29 library |
| fixed-package order completes without him | B83.md:181 | CARRIED | N.9 l.668-670 "gated to him until he lifts it for that job type (B15 carries the lift)" |
| telephone number per client = money out; no cold voice call | B83.md:174-175 | CARRIED | §2 J l.392-394; §2 H l.299-300 locked rules |
| own instalments at the same total; Islamic questions to him | B83.md:181 | CARRIED | N.10 l.680-682 "the invoice or instalment → the receipt"; §2 H l.336-353 |
| 30-day rule: cash vs cost of winning and serving a client | B83.md:172 | PARTLY | revenue carries the client (§2 J l.381); expense rows carry "company, job or line, channel" (l.389-391) — the cost of winning a client is not attributable to the client |
| H7 intake: mail, form, WhatsApp, Instagram → ticket with client, office, channel, order or job | B83.md:203-204 | CARRIED | N.5; §2 D l.192 `inbound_messages`; M l.511-512 |
| paths per office per question type, versioned | B83.md:205-206 | CARRIED | §2 D l.192 `job_patterns` (versioned); part 29 l.945 |
| edit ledger: every edit a row (draft, sent text, editor, reason) | B83.md:208-209 | PARTLY | §2 H l.319-320 "approves with changes" is a recorded act; l.300-301 hash voided on change; a row of draft vs sent text, editor and reason is not named |
| sending by itself per path, per client, after N unedited tickets; money promise never alone | B83.md:212-213 | PARTLY | line's "autonomy step" (§2 D l.194); N.9 lift per job type; a per-path, per-client lift driven by a count of unedited sends is not stated; money out stays gated (§2 H l.313) |
| lesson gate (B64's playbook law) | B83.md:210-211 | NTF | B64's; PLAN §4 l.866 |
| weekly themes routed to the office that makes the thing; personal data removed | B83.md:214-217 | CARRIED | §2 D l.167 one birth door; §2 I l.369-370 "cut from anything shared wider" |
| three layers; sector lessons only where the client's contract allows | B83.md:218-220 | PARTLY | §2 I l.368-373, §3 l.813-816 carry the boundary and who accepts; the client's contract clause as a condition of a sector lesson is not named |
| Chatwoot inbox; obsei, BERTopic | B83.md:220-221 | CARRIED | M l.457 names Chatwoot |
| the desk later sold to other firms (their staff approve) | B83.md:222-225 | CARRIED (deferred) | §2 A l.99-101 "a client's own workspace ... is not a sign-in to this instance; where clients sign in is designed with that office" |
| packaging (title, thumbnail) by the strongest model | B83.md:250-252, 269 | CARRIED | N.11 l.690-691 "a part a human will see ... stays on the strongest" |
| videos from MoneyPrinterTurbo (a tool that makes its own model calls) | B83.md:247 | PARTLY | §2 G l.253 "Every carrier of a model passes it"; M l.457-459 names a box's keys and spending, not how its own model calls get a run row |
| topic trial read at day 7/30; outlier engine; YouTube numbers read back | B83.md:263, 289 | CARRIED | N.4; N.5 `measurement_record` |
| publishing: YouTube's own scheduling, Postiz, device farm (B89) for IG/TikTok | B83.md:287 | PARTLY | §2 H l.304-309 second way names "a browser, Hermes" and leaves the mechanism undesigned; B89 / phones appear nowhere in PLAN (grep: 0 hits); N.4 l.580 "This is the only timer work has" — a platform-side schedule is not addressed |
| sponsor desk and its ledger | B83.md:292 | CARRIED | §2 J l.381-383 revenue; l.404-406 commitments |
| Shorts' own earnings, affiliate earnings per programme, AdSense payout | B83.md:336, 357 | CARRIED | §2 J l.381-383 revenue by channel, provider's account; l.408-410 payout settles, books none |
| affiliate test ledger (use, dates, measures, defects, footage), quarterly re-read | B83.md:354-357 | NTF | the line's own records (§2 M item 4) |
| each affiliate product passes İ3 (his one-by-one approval) | B83.md:363 | CARRIED | §2 H l.313 "the subjects he marks" |
| channel setup: separate Google account, ID verification | B83.md:338 | CARRIED | §2 H l.313 identity step gated |
| book line: publish to every marketplace, Etsy, stock, own store | B83.md:396 | CARRIED | M l.507-509 "a publication to many channels is one request the others join" |
| one ledger per title (copies, royalty, ad cost, sales per film) | B83.md:401 | PARTLY | §2 J revenue by company/line/channel; l.384-385 "names the order in the office's own records"; no reference from revenue to a product/title or to the film that sold it |
| US withholding depends on where the publishing company sits | B83.md:~419-420 | CARRIED | §2 B l.109 "currency, jurisdiction"; §2 J l.382 "gross, net and tax" |
| every page carries a record of how it was made | B83.md:422 | CARRIED | §2 D l.180-184 versioned artifacts; N.6 l.617-618 attempt rows name the engine |
| Good Friday weekly per line (Mon/Wed/Thu/Fri, after the Friday prayer), Friday's net per line | B83.md:455-466 | CARRIED | §2 D l.193 lines with schedule; N.4; §2 J l.403-407 derived headline numbers |
| subscribers' early access; free pages for an e-mail address; opt-ins | B83.md:461, 413, 178 | NOT CARRIED | people who are neither client nor customer have no home: §2 I l.369 "a person's data is kept only in entries of the client or customer it belongs to" |
| spoken order: page records a would-be client's voice, transcript read back, a sample comes back before any deal | B83.md:477 | CONTRADICTS | PLAN l.125-127 "A mail to the holding is an inbound message ... the job opens at the signed deal" (and l.175) vs row "a sample comes back to the client"; also N.5 l.613 "Not designed here: how a webhook is exposed". The row marks it "Not planned, not built; an input for H5's and H7's design" |
| three functions as legs (bookkeeping B05, agents' lifecycle B64, legal B88) | B83.md:453 | CARRIED (lifecycle) | §2 O #4 l.727 "the lifecycle door HR works through"; §6 st.4 l.1023-1024; bookkeeping and legal are B05's and B88's |

Stage (ORDER l.83): fits, with one tension — B83.md:408-409 "the first two must be submitted by about 2026-12-28" (Ramadan books on Amazon) against ORDER l.83 "sale after it [the key]" and ORDER §4 "no line sells before the key is turned".

## B84 — the Web Studio  (CARRIED 10 · PARTLY 5 · NOT CARRIED 1 · CONTRADICTS 0 · NTF 1)

| need | row source | class | where the plan carries it / what is missing |
|---|---|---|---|
| public, ungated measuring tools on our own domain; output opens an approach | B84.md:393 | PARTLY | N.5 l.585 "a signed webhook"; l.613 "Not designed here: how a webhook is exposed (the server's row)"; §6 st.5 l.1079-1080 "nothing of this instance is reachable from outside" — how a stranger's use reaches the holding is not stated |
| Search Console / Google account read by workers; connecting is his click | B84.md:405 | CARRIED | N.5 l.601-603 "A seat's on-demand read that needs a credential is a request classified as reading" |
| weekly lines: interview engine, page-two worker, cohort report, local presence pack | B84.md:416-421 | CARRIED | §2 D l.193; N.5 l.587-589 |
| Business Profile notifications same day; nightly diff vs client master data; client owner, office manager | B84.md:431 | CARRIED | N.5 reader per account; §2 B l.111-112 "whose account it is" |
| review requests to the client's customers (2 h after visit, ≤2 reminders) | B84.md:421 | CARRIED | N.4 `wake_at`; §2 H l.312 routine outward not gated |
| page-change guard; platform-change ledger; uniqueness gate | B84.md:419-420, 433 | NTF | office's checks and records (§4 rule 3; M item 4) |
| price list, terms, guarantees at him | B84.md:444 | CARRIED | §2 H l.310-311; N.10 l.677-678 "approved once" |
| DataForSEO credit each purchase his click; OpenSEO boxed | B84.md:468, 451 | CARRIED | M l.458-459 "its own spending is bounded by a balance he tops up" |
| AI-distribution loop: own YouTube/IG/LinkedIn/Reddit/Medium accounts, link exchange, AI-citation tracking | B84.md:468 | CARRIED | §2 B l.110-112 channels; §2 H; N.5 `measurement_record` |
| cold outreach on the outward door: drafts for approval, opt-outs stop for ever, per-country first-touch law, daily cap, stop on bounces >3 % / complaints | B84.md:482, 497, 500-507 | PARTLY | N.6 l.630-631 "a daily cap); whether an outreach campaign rides it is decided at those rows' ranks"; rule table §2 H l.297-303. Missing: an opt-out record that stops every later send, the recipient's country/consent as a classifier input, a stop on bounce/complaint rate |
| prospects' data (businesses, decision-makers, addresses) | B84.md:482, 504 | NOT CARRIED | §2 I l.369 "kept only in entries of the client or customer it belongs to"; §2 B l.108-110 clients/contacts — no home for a prospect |
| work for a prospect before a deal (one-page preview, seven-point audit, "the site seen before it is paid for") | B84.md:440, 495 | PARTLY | revenue engine may open jobs (§2 D l.167); a job's client must be the company's client (l.115, l.164) — a prospect is none |
| outreach sold to others runs on API billing, not the subscription | B84.md:507 | PARTLY | §2 G l.262-264 subscription vs key route; §12 l.1259 "the maker's line on claude.ai login in third-party products | stage 1"; no routing rule by whom the work is sold to |
| separate sending domain for cold mail | B84.md:507 | CARRIED | §2 B l.110-111 a mailbox channel |
| boxed tools that drive a model themselves (Sellbird's headless `claude`, Craft Anything's rebuild loop) | B84.md:456, 482 | PARTLY | §2 G l.253 "Every carrier of a model passes it"; M l.457-459 says nothing of a box's own model calls. Sellbird "now" is the construction's side bench (B84.md:500) |
| seats: three core + called specialists | B84.md:61 | CARRIED | §4 rule 2 l.842-844 (not reconciled in the row with the one-master ruling of B41/B43 — row's own) |
| accounts and spend: Google account, DataForSEO, company-registration listings | B84.md:445 | CARRIED | §2 H l.313 |

Stage (ORDER l.84): fits; client-finding is held "not now" (decision 9, B84.md:~446) and its foundation side is the outward door at stage 2 (B84.md:500-501).

## B43 — the Media Studio  (CARRIED 4 · PARTLY 2 · NOT CARRIED 0 · CONTRADICTS 0 · NTF 3)

| need | row source | class | where the plan carries it / what is missing |
|---|---|---|---|
| one master per office, skill kits, tools are instruments not workers | B43.md:387-388, 476 | PARTLY | §4 rule 2 l.842 "The master of the job's type owns the job — chosen by the job, not by the department"; l.902 "Not decided here ... whether a working team's result is better than one master's". The ruling of 2026-12-07 is not in PLAN; the owner is per job type, not per office |
| outside platforms: subscriptions over MCP first, API second (Higgsfield, TopView connected over MCP) | B43.md:314, 472-474 | PARTLY | N.6 l.632 "the key stays where B43 put it — in the proxy"; l.629 "a route with no enforceable maximum cannot go on a card"; N.1 l.532 liveness per "connector and tool server". Missing: a paid generation route through an MCP-connected subscription — where its sign-in lives, its run row and its maximum; M l.486-488 lists only "B43's remote lane ... and its pass-through paths in the proxy" |
| a paid plan on either = money out at him | B43.md:314 | CARRIED | §2 J l.392-394 "a membership, a subscription fee ... one expense row" |
| studio seats are named employees; HR opens a seat as a hire | B43.md:22 | CARRIED | §2 O #4 l.727 |
| five skill kits over one production core | B43.md:387-392 | CARRIED | part 29 l.945 |
| trial measures: card hours, takes per accepted shot | B43.md:398, 441 | CARRIED | N.6 l.617-618 "the usage (seconds on the local card ...)" |
| `persona.md` that grows with a cast member | B43.md:407 | NTF | the studio's asset (M item 4); PLAN l.887-888 "No character file is written, loaded or shown" is about workers — same word, other subject |
| presenters present the Trade Office's goods | B43.md:~484 | NTF | studio/B88/B89 work |
| B64's second trial and the directors' four briefs as one set | B43.md:477-478 | NTF | trial design |

Not counted: "a small free 'make a short video' tool on the Web Studio's site" (B43.md:449) — the row's "can put", an idea. Stage (ORDER l.70 "after stage 2"): fits; its named changes to the foundation now also need the MCP-subscription route.

## B88 — the Trade Office  (CARRIED 11 · PARTLY 3 · NOT CARRIED 1 · CONTRADICTS 0 · NTF 1)

| need | row source | class | where the plan carries it / what is missing |
|---|---|---|---|
| goods kind joins; product, stock, listing, order kept apart | B88.md:7, 50-63 | CARRIED | M l.496-506 "The Trade Office (B88; its first brand is Outlet Euro) sells *goods*" |
| many accounts per country/platform, "in any number", every country at once | B88.md:7, 96 | CARRIED (open, deferred) | §2 B l.123; M l.513-518 "volume ... is found in the Trade Office's own plan ... before stage 2 signs the full contracts"; §8 items 18, 20 |
| orders, payouts, Merchant Center reports, dispute ratios read every morning | B88.md:58-60, 88 | CARRIED | N.5 l.584-585 "a store's orders, a payout feed, advertising and content figures"; M l.506-507 |
| listings, repricing, answers; one publication on many channels | B88.md:51-53, 82-86 | CARRIED | M l.507-509 |
| suppliers and shippers messaged automatically | B88.md:38-40 | CARRIED | §2 H l.312 "Routine outward communication is not gated" |
| sales automatic, "biz sadece izleyeceğiz" — per-order supplier payment, refunds, creators' commission | B88.md:38-40, 96 | PARTLY | M l.509-511 "A refund is money out and stops at him ... until he decides otherwise in the Trade Office's talk ... Paying a partner store its share of a sale is money out too"; the only standing-rule door is N.6 l.639-641 / §10 dec. 9 (generation cards) — no mechanism for a standing money-out rule per order |
| expected returns and chargebacks booked on the day of sale | B88.md:62-63 | NOT CARRIED | §2 J l.408-410 keeps sale, refund, cost, fee, payout apart; no expected (provisional) return or chargeback entry |
| tax and duty per country (VAT, €3 duty) | B88.md:64-65, 89 | CARRIED (the record) | §2 J l.382 "gross, net and tax"; l.389-391 expense rows; the rates are the office's own (B88.md:87-89) |
| paid Shopping bidding on profit; ad money on films | B88.md:53-54, 96 | CARRIED | N.6 l.646-647 |
| comment → DM on Meta's free API, in our system | B88.md:23 | CARRIED | N.5; §2 H; M l.453-455 |
| buyers', prospects' and subscribers' personal data; the e-mail office | B88.md:61, 117-119 | PARTLY | buyers: M l.505-506 "A buyer is a customer on an order — personal data"; prospects and e-mail subscribers: no home (§2 I l.369) |
| standard documents for his one approval | B88.md:121-123 | CARRIED (contract) | §2 H l.310-311 "the standard contract he approved once"; privacy text, legal notice, returns text are the sites' |
| legal entity in Germany, VAT number, EU bank account | B88.md:96 | CARRIED | §2 B l.108-109 "a legal company or a brand ... currency, jurisdiction" |
| nightly page-agreement check, product file, shop protection | B88.md:25, 51-57 | NTF | B88.md:87-90 "Pieces no row holds, which the office's plan must own" |
| AI desks in place of staff | B88.md:58-60 | CARRIED | M item 3 l.469 |
| presenters' accounts posting via the device farm (B89) | B88.md:84 | PARTLY | §2 H l.304-309 second way: "a browser, Hermes" — mechanism not designed; B89 not in PLAN |

Stage: B88 has no line in ORDER.md (grep 0 hits; opened 2026-12-01). PLAN places it: §6 st.2 l.1015-1016 "Before this stage's contracts are signed, the Trade Office's plan (B88) is read against §2 M" — while B88.md:3 says "Nothing is planned or built".

## B72 — the backup  (CARRIED 4 · PARTLY 2 · NOT CARRIED 0 · CONTRADICTS 0 · NTF 1)

| need | row source | class | where the plan carries it / what is missing |
|---|---|---|---|
| drill of the new instance: database, artifact store, configuration, list of secrets, from the first night | B72.md:107-110 | CARRIED | §6 st.5 l.1071-1072 "The backup (B72) covers the database, the artifact store, the configuration and the list of secrets together from the first night" |
| restored DB believed on chain green + snapshot equal; rows, sequences, passwords as the drill's proofs | B72.md:126 | CARRIED | l.1073 "a restored database is believed on its snapshot, its rows and its logins"; §2 K l.427-429 |
| the image's default privileges (anon, authenticated, service_role) cleared before any real restore | B72.md:82-85 | PARTLY | §12 l.1271 platform points at stage 5; the snapshot would detect them (l.1073); the restore step that clears them is not stated |
| the vault's root key travels with the backup once the vault is used | B72.md:86-89 | PARTLY | "the list of secrets" (l.1072), "the secret store for the logins' passwords" (l.1042); the platform vault's per-container root key file is not named |
| roles are not in a dump | B72.md:68 | CARRIED | §2 A l.70-71 "The chain creates the service roles without passwords" |
| a failed night's alert on his phone | B72.md:66 | CARRIED | §5 part 28 l.944 "it reaches his screen and his phone" |
| off-site home (GitHub, encrypted), the key's copy, gh token in the keyring | B72.md:77-81 | NTF | §11 l.1239-1240 "the backup (B72)" |

Stage (ORDER l.86): fits — its closing cell already names the drill of the new instance at stage 5.

## B41 — the supply chain  (CARRIED 2 · PARTLY 6 · NOT CARRIED 4 · CONTRADICTS 0 · NTF 1)

| need | row source | class | where the plan carries it / what is missing |
|---|---|---|---|
| the holding's own library of skills; the grant hands them to employees | B41.md:84-86 | CARRIED | part 29 l.945 "The library — books, skills and examples as rows with version and hash (their content is B64's and B41's)" |
| the library is never loaded whole | B41.md:102 | CARRIED | §3 l.788 "the job book's short part (its files and examples are opened on need)"; l.818 "nothing is poured in whole" |
| one master per office, a library of skills, no agent chains | B41.md:104-107 | PARTLY | as B43: §4 rule 2 l.842; l.902 leaves team vs master undecided; ruling not in PLAN |
| (1) the book shrinks: at each new model generation run without the book, put sections back | B41.md:130, 156-158 | NOT CARRIED | §4 item 4 l.896-900 runs with/without a book once, at stage 1, for one job type |
| (2) every book starts thin — bar, done-checks, tools' places, no steps | B41.md:158-161 | NOT CARRIED | l.866 "The job type's book is B64's ... prepared ahead and checked" — the book's form is not stated |
| (3) a script written twice enters the book as a tool | B41.md:162 | PARTLY | l.375 "lessons are proposed into the book's notes"; a script becoming a book's tool is not named |
| (4) size limit checked at signing; no rule in two books | B41.md:163-164 | NOT CARRIED | — |
| (5) trial cases travel with the book's version | B41.md:164-166 | PARTLY | M item 2 l.467 "Its book — a row with path, version and hash"; the cases are not on the version |
| (A) the book names what it needs; code checks it against the seat's tool rows before the job starts | B41.md:167-170 | PARTLY | §4 item 3 l.894-895 "a seat's tools as part of what it is given"; the pre-start check is not stated |
| (B) done-checks as tools; the part's result carries their output | B41.md:170-173 | PARTLY | §2 H l.327-329 "its result names what was made, where it lies and how it was checked" |
| (C) a part's spec carries its inputs; the slice is cut from that list | B41.md:173-176 | PARTLY | §3 item 3 l.783-784 slice = brief, plan, "its own part's spec", results, notes; item 7 l.799-800 openings counted — the slice is not cut from an inputs list |
| the brief lists its assumptions (candidate for stage 1's brief test) | B41.md:176-177 | NOT CARRIED | l.903 "stage 1's test of the brief (§6) stays a test" |
| record-and-replay gate (rust-anything) | B41.md:~195-200 | NTF | the row: "named in STACK.md when B86 or B42 starts" |

His yes (B41.md:154-155, CEO-OK three-links-additions-and-the-clients-card-his-yes-2026-12-07): "they enter the plan as one adaptation by the foundation's lead" — PLAN holds no such adaptation (grep "three-links", "shrinks", "names what it needs": 0 hits).
Stage (ORDER l.59 "stage 3 ... stage 4 for the tool gateway"): fits for the chain; the additions touch §3/§4 and stage 1's with/without trial, which ORDER does not name.
