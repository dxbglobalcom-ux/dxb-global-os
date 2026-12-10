# DxB Web Studio — the office's system, A to Z

**Status.** A plan for his eye, written 2026-12-10 by the stand-in planner for the lead and corrected the same evening
after the construction door's one blind pass (the auditor's report: the last message of `sol-plan.raw` beside this file;
each of its 19 findings is weighed in one line in `SOL.md`). Nothing is built, installed, bought or sent. It is a
**proposed adaptation of B84's plan** (`board/rows/B84.md`, agreed in the talk of 2026-11-03), not a second plan, and is
written into B84's row once he says yes: *the office starts earning now, before the foundation is finished.* §10 says
what is kept and what is adapted; each change to an approved decision is put to him as its own question. His page:
`~/Desktop/DxB-Web-Studio-Plani.html`.

**Mission** (B84, 2026-11-09): the holding's office for everything about websites, end to end — strategy, design,
content, search, commerce, motion, launch and care — for clients of every size, from local businesses to the
world's largest brands (Gucci, Louis Vuitton, Apple class). **Vision:** a web office whose work competes for first
place in the world's site awards, and that clients of every size choose because what it builds earns them more.
Nothing here narrows it: the line of §3 is the office's first line, local businesses its first clients, and §3.3 says
which kinds of work open on which proof.

**His words, 2026-12-10** (dictated, verbatim; his own turns of 16:09, 16:24 and 16:48 in the lead's session record):
(1) *"aylardır… hiç para kazanamıyorum… bir yandan para kazanacak işler yapalım hem de bu holdingi geliştirelim…
web siteleri… iş alma… en önemlisi müşteri bulma. Tabii kendi ismimizle yani küçük bir firma olarak da çıkmak
istemiyorum."* (2) *"Animasyonlu, işte çok güzel resimler, tarz, 3D şeyler içeren içinde böyle 5-10 saniyelik
videonun işlediği WooCommerce, WordPress, ve başka tarzdaki siteler… şimdi bizimle niye çalışsınlar insanlar ki? …
Mektubun metnini ben nasıl bileyim ki?"* (3) *"Dubai merkezli web stüdyo şirketiyiz."* — e-mail goes to every
country; that decision is his and closed. (4) *"Yahu biz bir sistemi kuralım… Bir dosya mı olacak? Ayrı bir klasör
mü açılacak…? Ayrı bir Claude MD…? Ayrı bir paralel bir şirket mi kuracağız…? … A'dan Z'ye… işi 10 saat uzatmadan…
karma karışık olmadan çok yazı değil… görsel anlatımlı… masa üstüne koy."*

## 0. In one paragraph

DxB Web Studio is the holding's first office: one folder, `offices/web-studio/`, in this repository, run by one
master (his ruling of 2026-12-07) that a session becomes through one door. It presents itself as a Dubai-based web
studio working for the whole world. Its first line finds businesses in open map data, measures which have money and
a weak site, builds each chosen one a private preview of its own better home page from the studio's showpiece for its
trade, and writes to it; on a yes the offer goes out by his tap, half is paid, the site is built at the quality he
described, his eye sees it, the client sees it finished and pays the rest, it goes live on the client's domain, and
the monthly package and the review follow. Trades, countries and the daily number are settings the master proposes
from measured counts. The office sells today only what it has proven on its own bench — the preview, plain-code small
and company sites, Care; WordPress, shops, repairs, migrations and the search package open on their own proof (§3.3).
The records are kept from the first day in the shapes the foundation (B85) will take over. Built in days: the office
(day 1), the showpieces and the studio's own site on this machine (days 2–3), the line run dry with nothing published
or sent (days 3–4), his eye and his clicks (day 5), the first letters when the sending proofs pass, the first paid job
at the first yes.

## 1. His questions, one sentence each

| He asked | Answer |
|---|---|
| A file, a folder, a parallel company? | A folder of this repository, `offices/web-studio/` — not a second repository and not a second company: the holding is the company, the studio is its office, as B85 §2 M foresees ("one place per office"). |
| Its own Claude MD? | Its own rule book, `OFFICE.md`, which the door hands to the session; §2 says why a door and not a nested `CLAUDE.md`. |
| Who runs it? | One master, start to end: the book and the records carry it, any session opened through the door is it, one session at a time on a job (§2); B84's seats (decision 6) are its skill kits, by his ruling of 2026-12-07. |
| How is it done? | The twelve stations of §3, the same for every trade and country. |
| Which trade, which country? | Settings of the line (§3.2): the master proposes them on day 5 from the dry run's counts, and he says yes once. |
| Why would they work with us? | §4: they see their own home page, built, before paying anything; the price and the date are written before the work. |
| Who writes the letter? | The master, from the library and the makers' rules (§3, §5.1); he sees the first five. |

## 2. What it is and where it lives

```
offices/web-studio/
├── OFFICE.md        the rule book (thin, B85 §4 [1b]): the mission and vision; who the master is; what it sells today
│                    and what opens later (§3.3); the bar (his approved examples — none yet; the style cupboard; the
│                    reference rule of decision 3); what stops at him (§8); no steps unless a trial shows the bare master
│                    failing
├── checks.md        the one checklist of §5.1, versioned, each line naming its B84 source
├── SKILLS.md        the skill list: one line per shelf skill or tool — its path, what it does in this office, the
│                    station it serves. Links, never copies (decision 7: skills live once in the shared cupboard)
├── settings.json    the line's settings (§3.2)
├── prices.json      the price list, the standard terms and the one commercial text (§4.1) — "candidate" until his yes
├── letters/         the makers' rules (SALES-LINE §12.2 D5, §12.4 A1–A7), the gate's limits, one frame per trade and
│                    language — a starting recipe, not a cage (A7)
├── showpieces/      one showpiece per trade: the studio's best home page for that trade, built so that a client's
│                    touch is a values file (name, logo, colours, photos, services, language), never a rebuild
├── studio-site/     DxB Web Studio's own site — the first proof of quality
├── tools/           the office's own small tools, TypeScript on Node (STACK.md), in their own package with their own
│                    lockfile, outside the workspace (§7 step 1): find · measure · preview · check-page · letter-gate ·
│                    send · read · weekly · records-check · backup · run (the timer's launcher and the wall)
├── lessons.md       what the office learned, and his words for it, dated (decision 7: "its own book")
└── records/         IGNORED BY GIT — the repository is public: parties, clients, measures, artifacts, campaigns,
    │                outbox, inbox, suppression, deals, money (§6)
    ├── his/         his verdicts and yeses, with his words and date — written only by a session that heard him,
    │                read-only to the master's runs
    └── jobs/<job>/  one folder per paid job: brief, versions, checks, his verdicts, delivery, invoices, the job's lock
```

**Outside the folder, three things only:** the door, `.claude/skills/dxb-web-studio/SKILL.md` — a few lines that
open a session as the Web Studio's master and hand it `OFFICE.md`, `checks.md`, `SKILLS.md`, the settings and today's
records (the holding's doors live there, CLAUDE.md §4); one ignore rule in `.gitignore`; the README of `offices/`,
whose "Empty until the first office is tied to the foundation" is rewritten (his word of today puts the office there
first). Everything the office reaches for — the shelf (`~/.local/share/dxb/skills/`), the global skills, `tools/`,
the research door, the Media Studio — stays the holding's, shared.

**Why a door and not a nested `CLAUDE.md`:** the foundation pins an office's book by path, version and hash and
hands it to the seat it opens (B85 §2 M item 2, §4 [1b]); a door does the same today, so the hand-over is one line;
and a rule file that loads by folder would also reach construction sessions that only edit the office's code —
Claude Code loads a subfolder's `CLAUDE.md` as soon as a session reads or edits any file in that subfolder, in
headless runs too (code.claude.com/docs/en/memory.md, "How CLAUDE.md files load"; headless.md; read 2026-12-10),
and would hand such a session the master's identity. The door adds no rule of its own; the master also works under
the holding's core (the approval gate, the language, secrets, measure-never-guess).

**Who the master is.** A role, not a session: its identity is the book (`OFFICE.md`, pinned by version) and its
memory is the office's records — every decision, version, verdict and message of a job is in the job's folder, so any
session opened through the door continues where the last stopped, and nothing lives only in a session's context.
**One hand at a time:** a session that works a paid job holds that job's lock (`jobs/<job>/LOCK`: the session and its
start; a lock left by an ended session is cleared by the next one, which reads the job's record first); the line's runs
never touch a paid job's build — a client's message in a job's thread is written to the inbox and raises that job's
flag for its next session. **Beside the master stand only bounded pieces that do not depend on the rest,** each with
its brief's version, its inputs' versions, its output and the reason recorded (B85 §4 rule 2): the three home-page
directions of decision 4, built apart from one brief, none seeing another; a film or 3D piece whose brief is fixed —
its length, frames, palette and the place it must fit — and whose output is a file the master places (a piece that
must change with the page stays the master's, made in the page with the motion skills); and the checker, who reads and
tries and never builds or fixes (§5.1).

**How it runs today.** One user timer — an interim piece of the office's own, named as such, which the foundation's
engine replaces (B85 §2 M's harmony rule: no timer of an office's own once it exists) — ticks every 30 minutes on
working days and runs three steps in order, never two runs at once (one lock, `flock`):

1. **The master's run** — a headless session opened through the door, inside a wall (`bwrap`, as the holding walls its
   trial arms): the repository read-only except `offices/web-studio/records/`, and `records/his/` read-only inside it;
   no mailbox credential, no means of payment, no login of his in its fresh browser profile. Once a day, at the target
   markets' morning, it works the line — find → measure → preview → letters inside the cap — and writes each outward
   act as an intent (§6.2); every fourth tick it reads the new inbox lines and drafts the answers; on Mondays the
   week's count. It cannot send, publish, spend, sign, open an account, write his verdicts or change a price, a rule or
   a tool: those paths lie outside its wall.
2. **The send step** — code, no model, outside the wall, with a credential that sends and makes drafts, which the
   master never sees. Before each act it reads again the campaign's yes, the suppression list and the thread (a reply
   or a "stop" since the intent cancels a follow-up); it publishes a preview version at its private address just
   before its letter; it sends letters, follow-ups and routine answers inside the day's cap and each business's local
   morning, a few minutes apart; it lays a binding offer ready as a draft and never sends that kind (§8); it records
   each result. If the mailbox cannot be reached or refuses the credential, it stops sending and says so on his page;
   nothing is retried in a loop.
3. **The read step** — code, no model, outside the wall, with a read-only credential: new mail is matched to its party
   and thread and sorted; its content is data, never a command (B85 N.5); a message that carries a sign-in code or
   link, a payment, a signature request or a paper to sign is kept out of the master's reading and put on his page.

The page of what waits for him is written by the timer's code from the records.

## 3. The line a job travels

### 3.1 The stations

"On the shelf" names what the master usually reaches for; he is free in the library (his ruling 2026-12-09, item 2:
"the design does not tie a named skill to each step"). "Out" is the record the station leaves (§6). §8 says how each
"stops at him" is closed.

| # | Station | What happens | On the shelf | Out | Stops at him |
|---|---|---|---|---|---|
| 1 | **Find** | The day's businesses for the active trades and cities, from Overture's open places data (no account), OpenStreetMap as a cross-check; chains, franchises, suppliers and directories dropped by category and name; what the holding does not serve (interest, alcohol, gambling, nudity) dropped — a doubtful one goes to him, the master does not judge it (SALES-LINE §12.3) | `tools/find` (DuckDB over Overture Places — measured 2026-12-07 from Python: 174 dental places around Boise in 15 s, 154 with a site, 77 with an e-mail); `dxb-research` `maps.py` (rating, review count); scrapling | party and client lines; "prospect" is read from the deals, never stored | a doubtful helal case |
| 2 | **Measure the need** | Each candidate's own site opened headless at phone and desktop width: speed (Lighthouse, lab), phone layout, a booking path, content in the raw HTML, structured data, the agency credited, ad pixels (money already spent), Google rating and review count (money and demand); the owner or decision-maker named where the business's own team page shows one; the e-mail domain's MX record checked (B84 l.284). Money and need together score high. Every claim a letter may state is read in the browser and kept with its screenshot — the 2026-12-07 dry run found one doubtful claim in two from a regex reader. From the same measures, the seven-point audit (cro-methodology's Quick Diagnostic) for a business whose site is sound but weak — the offer is then the audit, not a preview (B84's 2026-12-07 leg) | `tools/measure`; Playwright; Lighthouse; craft-anything (capture at 1440/768/390 with the site's colours and fonts); openseo `local-seo`, `seo-audit`; marketingskills `cro`; wondelai `cro-methodology` | measure line: numbers, screenshots, addresses, the score; the day's top N chosen (§3.2) | — |
| 3 | **Make the sample** | The trade's showpiece filled with the business's touch: its name, logo, colours, its own photos, its real services, hours and city, real review quotes with their source, its language. Every asset carries its source in the artifact line; a photo not taken from the business's own site or profile is replaced from the free image roads (B84) — nothing invented, and a fact not found is left out. Published only by the send step, just before its letter, at an address made for that one business and that version — a long random path, `noindex`, linked from nowhere — and removed after 30 days or at a "no" or a "stop"; a before/after picture. In the dry run nothing is published | the showpiece's values file; scrollcraft; dxb-motion-graphics (the 5–10 s film); kisayol (`tools/studio-prompts`); emil (`animate`, `review-animations`); apple-design; reanimate | artifact version: address, hash, check record, each asset's source | the first five (§5.2); every one until D1 (§10) |
| 4 | **The letter** | Written by the master in the business's language and tone: the first line about the business (one measured fact), one link to its own preview (or its audit), the offer in one sentence from the one commercial text (§4.1) — the preview is free, the price and the date are written before any work; three to five lines, plain text, no tracking pixel, no attachment; signed by the studio — DxB Web Studio, Dubai — with the footer address and a one-line "reply stop and we never write again". Through the gate (§5.1) and the humanizer pass. Sent by the send step in the business's own morning, spaced, inside the day's cap; two follow-ups at most, each carrying something new; none after any reply | marketingskills `cold-email`, `copywriting`, `copy-editing`; wondelai `storybrand-messaging`, `made-to-stick`; the makers' rules (D5, A1–A7); humanizer; `tools/letter-gate`, `tools/send` | outbox lines: intent and result, request key, the letter's hash, the campaign | the campaign, once (decision 9); the first five letters |
| 5 | **The reply and the talk** | Replies read by the read step, matched to the business, sorted: yes · question · not now · no · stop (bounces and auto-replies apart). A stop or a complaint suppresses the address for ever. A question is answered the same working day, in their language, about their work, from the price list and the one commercial text (SALES-LINE T14) — a price said in an answer is information; an order is made only by the signed offer. "Too much" gets the menu: a fixed-price repair, once repairs are open, or the smaller site (Hormozi §2.1, §2.6). What is said about price is kept as price research | `tools/read`; marketingskills `sales-enablement`; wondelai `mom-test`, `negotiation`, `hundred-million-offers` | inbox lines; suppression | a client who asks for a call (else a recorded walk-through); anything outside the price list; a paper a client asks us to sign |
| 6 | **The offer and the price** | One page from the price list and the standard terms: scope (pages, languages, the film), the fixed price in the client's currency, the date (§4.1), what the client gives, the payment terms of §4.1. Laid ready by the send step as a draft in the client's thread; it goes out by his tap. The client's written yes — from the business's own address, in that thread, naming that offer — and the first half received (station 10) make the deal (B85 N.5: an acceptance counts only from the client, on a verified channel, for that deal and version) | `prices.json`; marketingskills `offers`, `pricing` | deal line (offer version, lines, price terms, the sent draft's message id); the first invoice | **every offer that binds — his tap on that exact version** (§8) |
| 7 | **The build** | Starts only when the first half is booked (station 10). The whole site from the accepted preview: their content and photos; the film — the showpiece's film adapted, from a road run end to end on the showpiece (§3.3); a film of their own place from their footage, or paid footage or generation, is quoted apart; a real 3D scene where it serves; motion; the phone composed on its own; plain code (WordPress or WooCommerce when their benches have passed, §3.3); document first (decision 12); the search base. Valuable work — a deal of 1,000 $ or more, his word, or risk: the first job of its kind, health (a clinic), law, personal data (a booking form), a money flow (a shop) — has its build brief written twice, apart, judged blind, and a second, blind check (§5.1; wishes §8). Decision 4: three home-page directions built apart, his choice — on every paid site job unless D2 (§10). The client hears where the work stands at least every second working day (SALES-LINE §3.4) | scrollcraft, dxb-motion-graphics, video-use (their own footage), emil, apple-design, craft-anything, reanimate, REA (a reference the client names), openseo, marketingskills (`copywriting`, `cro`, `schema`, `site-architecture`), wondelai (`refactoring-ui`, `web-typography`, `top-design`), stripe-best-practices, security-audit, the WordPress kit once open | job folder: brief, versions, checks | paid images, footage or generation (money out, in the client's name — B84's image roads) |
| 8 | **His eye** | The checklist of §5.1 first; then the version reaches him with phone and desktop pictures, the link and the before/after; one word — send, or what to change. Each revised version comes to him again | — | his verdict on that version, his words and date (`records/his/`) | every version that reaches a paying client (decision 4; wishes §9; N.9) |
| 9 | **Delivery** | The client sees the finished site whole at its preview address; on the second half received, it moves to the client's domain, on the client's own hosting account; the gates run again on the live address (canonical, sitemap, analytics firing); the client gets every key (domain, hosting, analytics, the editor) and a short recorded walk-through | `tools/check-page`; the hand-over list | delivery line naming the released version | — |
| 10 | **Money in** | Invoices from the studio's template in the seller's name he gave (§7), each with its own reference, to the collecting account; a payment is booked only from the account's own record — its provider's notice whose origin is verified, matched by reference and amount, or his word after he has seen it there; a client's message or a screenshot never books money or starts work; a short payment leaves its instalment open; one bank reference books once. Each payment a revenue row with currency, gross, net, tax and the bank's reference; a correction is a reverse entry (B85 §2 J, N.5, N.10) | the invoice template | revenue rows; settlement | — (money in does not stop at him) |
| 11 | **The monthly package** | Care offered on delivery day with its price (§4.2) — updates, backups, small edits, the monthly report; hosting stays on the client's account. Its offer binds, so it goes by his tap like station 6. Grow opens on its proof (§3.3) | openseo `seo-report`; marketingskills `analytics` | commitment line | his tap on the offer (§8) |
| 12 | **The review** | Asked on delivery day, never bought and never tied to a price: a Google review, the right to show the work (it replaces the trade's showpiece, labelled as a client's), a referral, a measured before/after (SALES-LINE §1.3) | marketingskills `referrals` | proof line | — |

### 3.2 The settings — starting values, one small box

| Setting | Starting value |
|---|---|
| Trades and countries | the dry run's candidates, the planner's: dental clinics (the trade measured around Boise on 2026-12-07) · real-estate agencies · architects and interior designers (video 1's "high-value" trades), in the United Kingdom, Germany, the Netherlands and Italy. On day 5 the master proposes the campaign's trades, countries and cities from the dry run's counts — found, with a site and an e-mail, need and money scores — and he says yes once |
| Letters a day | first letters and follow-ups counted together: 10 per sending address to start, two addresses. Raised by 5 a week only when the week before stayed inside the stop limits **and** the line kept up: the previews it needs fit the measured minutes and quota, every reply was answered the same working day, and no finished site waited on the office |
| When | prepared once a day; each letter carries its business's local morning on working days; the send step releases those whose window is open, a few minutes apart, never a burst |
| Follow-ups | two at most (day 3 and day 8), each with something new; none after any reply |
| Stop limits | bounces above 3 % or complaints above 0.1 % of an address's letters stop that address and tell him. Google's Postmaster may show no figures at this volume (measured in step 4); until it does, one complaint or abuse reply stops that address for the day and comes to his page |
| Preview kept | 30 days, or until a "no" or a "stop" |
| Languages | the business's own; the studio's site in English, German, Dutch, Italian |
| Founding price | the first three clients of each trade pay half the list; nothing is asked in return — the review and the right to show the work are asked like every client's, and a "no" changes nothing |

A trade, a country or a number changes in this box only; the line does not change.

### 3.3 What the office takes today, and what opens later

A kind of work is sold only after its road has run end to end on the office's own bench and passed §5.1 — never on a
promise. What needs the client's own footage or paid generation is quoted apart, and any spend stops at him.

| Kind of work | Sold | The proof that opens it |
|---|---|---|
| The preview, and the seven-point audit (both free) | from the first letter | the dry run's previews pass §5.1 and its letters the gate (step 3) |
| Small site and company site, plain code, from a showpiece — with its 5–10 s film made in code and a real 3D scene where it serves | from day 5 | the studio's own site passes the whole checklist; each showpiece's film and 3D are measured on phone and desktop (step 2) |
| Bespoke flagship | from day 5, quoted on a written scope | decision 4 in full and two plans (valuable work); the studio's own site is its proof |
| Care (monthly) | with the first delivery | a backup of the studio's own site taken and restored once (step 2) |
| WordPress site the client edits | when its bench passes | B84's hand-over trial: a home page rebuilt in Playground or Studio as native blocks with the Interactivity API; a non-coder changes the hero text and a button colour; the motion survives; Lighthouse of each (B84 l.323; the kit, rank step 4) |
| Shop (WooCommerce) | when its bench passes | the bench store walks the acceptance gate's payment flows in test mode with its safety handles (B84 l.187, l.276–277) under B30's trial-store condition, with the e-commerce gate lines (l.322) |
| Repairs at fixed prices | each when it has run on our bench | the speed fix on our WordPress bench site, before and after in numbers (B84 l.183); each repair's time measured and then written in its offer |
| Moving an existing site | when its bench passes | a migration list written from primary sources (the cupboard's `1-seo.md` §3.12 is not on disk), run on a bench copy with its redirect map, a crawl before and after, and a way back |
| Grow (search, content, newsletter) and a search-only job | when the loop has run once | B84's closed SEO loop: one two-week cycle on one of the holding's own sites, the report page shown to him (l.333–334) |
| Scale (ads and film, monthly) | later | B28's ad line and the Media Studio's production road (B43); its contents are written then |
| A film of the client's own place; bought footage; generated film | quoted apart, any day | their footage is cut with video-use; bought or generated footage is money out (§8); the Media Studio's form for generation is built with B43 |
| Hosting on an account of ours; shops in several languages; large companies' procurement (vendor forms, their contracts) | later | each its own proof; their accounts, money and papers are his (§8) |

## 4. Why they would work with us

The offer, in plain words — **"the site you see before you pay"** (Hormozi §2.2): the business opens our letter and
sees its own home page — its name, its photos, its services — built, before anyone asks for money; the price and the
date are written before any work; the quality is the class he described (motion, strong images, a real 3D scene where
it serves, a 5–10 second film in the first screen), and the studio's own site shows it; the code, the domain and the
accounts are the client's; 30 days of care are included. Picture: a dentist in Manchester opens a morning e-mail,
clicks, and sees his own clinic's new home page, moving, with his own photos and a film — and one line saying the whole
site is finished by the date in the offer, at a fixed price: half to start, the rest once he has seen it finished,
before it goes live.

### 4.1 The one commercial text

One text, kept in `prices.json`'s terms and used word for word by the letter, the answer, the offer, the invoice and
the delivery:

- The preview is free and binds nothing; it stays at its private address for 30 days.
- The whole site: half when the client signs the offer; the other half when the client has seen the finished site
  whole at its preview address, before it moves to the client's domain.
- A contract is made only by the signed offer and its first half; a price said in a letter or an answer is information.
- The date in the offer is set from the hours measured on our own showpieces (step 2), with a margin; a missed date
  gives a month of Care.
- Two rounds of changes inside the scope; more is a new offer.

### 4.2 The candidate price list

Hormozi §2.1–2.3, an analyst's figures from general market knowledge, not a price study; **prices and scopes are
candidates awaiting his yes**, quoted in the client's currency.

| Product | What is delivered | Candidate price | Sold |
|---|---|---|---|
| Small site | a landing page or up to five pages, one language, plain code, the showpiece's film adapted | $1,900 | from day 5 |
| Company site | up to ten pages, up to two languages, plain code | $5,900 | from day 5 |
| Bespoke flagship | a written scope; decision 4 in full | quoted on the scope, from $25,000 | from day 5 |
| Care, monthly | updates, backups, small edits, the monthly report; hosting on the client's account | $149 | with the first delivery |
| Grow, monthly | the search loop, content and the newsletter (decision 15) | $790 | on its proof |
| Scale, monthly | ads and film | $2,400 | later |
| Shop (WooCommerce) | a written scope | quoted on the scope, from $12,000 | on its proof |
| Repairs | speed fix $290 · form $190 · checkout $390 · migration repair $690 · hacked WordPress $390 · one landing page $490 | fixed | each on its proof, its time measured |
| Founding price (planner's candidate) | the first three clients of each trade; asks nothing in return | half the list | from day 5 |

**Candidate standard terms:** the one commercial text (§4.1); promises only of what is measured (Hormozi §2.5):
release gates green at launch or fixed free, the date or a month of Care; never a rank, traffic or revenue promise.

Where it comes from: the showpiece-and-touch sample (SALES-LINE §3.2; his ledger entry of 2026-12-09, item 4); the
built demo before payment (Hormozi idea 1; B84's 2026-12-07 leg); the makers' own counts are unproven (video 1: 49
written to, 15 answered, 4 yes — SALES-LINE §12.2 D8) and ours replace them from the first week.

## 5. How quality is held without his babysitting

### 5.1 The master's own check — before anything reaches him or a client

- **Every page (preview, showpiece, site):** screenshots at 390, 768, 1440 and 1920 px, read at full size — no
  sideways scroll, no clipped or overlapping text, no placeholder, the business's name, phone and address exact;
  speed measured (Lighthouse lab: LCP, CLS, weight) and recorded, never a stop (decision 12); words and links in the
  raw HTML; local-business structured data; the film plays, with a poster and a reduced-motion fallback; a 3D scene
  is real WebGL or canvas, not a picture (B84, leg of 2026-11-19); set beside his chosen showpiece and the reference,
  difference by difference; nothing on the page that the business's own pages or profile do not show.
- **Every letter:** the gate — plain text, one link, at most 120 words, no banned phrases, the address verified and
  on the record (Sellbird's gate, read in its code 2026-12-07, tightened); the first-line test — could this line go
  to another business? then it is written again (SALES-LINE A2); every claim tied to a measure line and its
  screenshot (A3); the payment words exactly the one commercial text; the humanizer pass.
- **Every paid site, before his eye — one checklist, `checks.md`, versioned, each line naming its B84 source,** run
  whole first on the studio's own site (step 2), so that it is proven on our own work before a client's:
  1. the brief with every decision made, the query, page and language map in it (decisions 2 and 6; B84 l.57, l.61);
  2. where the client names a reference: read by REA and the measuring script, the site's class taken from it
     (decision 3, l.58; the cupboard's teardown);
  3. the rounds inside the build watched live on phone and desktop with a motion recording, until the changes stop
     (decision 5, l.60);
  4. document first and the release gates: words, links and business data in the raw HTML; "Found on Google" and the
     phone list (l.182, l.273); the seven checks for a site written by AI (l.404); real 3D (l.383); Lighthouse
     measured, never a stop (decision 12);
  5. the acceptance gate: the four first users and the twelve flows, with its safety handles — a test database,
     accounts A and B, prefixed records, mail only to a test inbox, payments in test mode (l.187, l.276–277);
  6. the closing round: a fresh checker who did not build it reads it against the brief and tries what runs; findings
     go to the master, one round (decision 5; B85 §4 rule 3);
  7. the version set beside what the client approved, difference by difference (wishes §8).

  **Risk decides the second check, not the price alone:** valuable work — a deal of 1,000 $ or more, his word, or
  risk: the first job of its kind, health, law, personal data, a money flow — has its brief written twice apart and
  judged blind, and a second, blind check beside the first (wishes §8; B85 §4 rules 3 and 5). A failed check goes
  back to the master with its note.
- **Measured today:** the web cupboard's pointers to the release-gate lists are dead — six of its seven study tracks,
  the crawler's run note and the eye rig are nowhere in the tree (`library/web-cupboard/INDEX.md` → only
  `4-reklam-olcum.md` exists; `tracks/1-seo.md` has no git history either) — so step 1 writes the office's checklist
  from B84's lines, which are on disk.

### 5.2 What he sees, and when (a proposal for his yes)

- **Once, on day 5:** the studio's own site — his choice among its three directions; for each trade three showpiece
  directions built apart — his choice (decision 4, applied to the studio's own work); the first five previews and
  their letters; the campaign — trades, countries, cities, the letter frame, the daily number — proposed by the master
  from the dry run's counts (decision 9) and recorded with its date as its own yes; the price list, the standard terms
  and the one commercial text (wishes §9); the Dubai address, the seller's details for invoices and the collecting
  account; and two separate questions, D1 and D2 (§10), each with its reason and what happens on a no.
- **After that,** previews and letters run under the campaign — with D1; without it, the previews reach him in one
  batch a day and the daily number follows his pace.
- **Every offer that binds:** his tap on Send (§8).
- **Every version that reaches a paying client** — the finished site and each revised version — before it goes
  (decision 4; wishes §9; B85 N.9), until he says the rule may change for that kind of work; on every paid site job
  also his choice among three home pages, unless D2. A repair, once repairs open, is a delivery like any other.
- **Only when it happens:** a deal outside the price list or terms, a doubtful helal case, a client asking for a call,
  a paper a client asks us to sign.
- **Mondays:** one page with the week's count — to read, nothing to approve. Until the foundation's cards exist, what
  waits for him stands on one page on his desktop, written by the timer's code from the records, and the session tells
  him when he next speaks; nothing opens on his screen. His words are kept in `records/his/` with their date, written
  only by a session that heard him; an approval enters the ledger (LAW B) by job and version, never by a client's name
  — the repository is public.

### 5.3 The week's count

Per trade, country and door, read from the records, never typed: businesses found · measured · previews made ·
**cost per preview** (the master's minutes and quota) · letters sent · **previews opened** (visits to the business's
own preview page) · replies · **conversations that became a job** · yes · paid · **days to the money** (from the first
letter, and from the yes) · money in · **clients who buy again** · reviews and showpieces in the store (SALES-LINE §9)
· bounces % · complaints. E-mail "opens" are not counted: a tracking pixel harms delivery and mail apps that pre-load
images report opens nobody made; a visit to one's own preview is a real act.

## 6. The records, and how the office joins the foundation later

### 6.1 Privacy and keeping

The repository is public (`gh repo view` → `PUBLIC`, 2026-12-10) and the records hold businesses' and people's names
and addresses; `offices/web-studio/records/` is not ignored today (`git check-ignore` exit 1, 2026-12-10), so the
ignore rule is the first act of step 1, before any record exists. The mail credentials live outside the repository in
the machine's secret place — the read step's can only read, the send step's can only send and make drafts — and the
master never sees either (STACK.md §3; the core's secrets rule). A dated copy of the records is taken each night to a
second place on this machine and, encrypted (`gpg`), to a private repository of the holding's GitHub account (`gh` is
signed in as it on this machine, 2026-12-10), its passphrase in the machine's secret place and in the holding's
password vault; a restore is tried once in step 1. The holding's backup (B72) takes it over when it exists.

### 6.2 Shape

JSON Lines, append-only, one JSON Schema per file, checked by `tools/records-check`; every line carries an id (a
ULID with a prefix), its time, who wrote it (the master, him, a client by its message), and a request key where an
outward act or a payment could repeat; a correction is a reverse line, never an edit (B85 §2 J). State is read, never
stored: a client is a prospect, active or former by its deals and commitments (B85 §2 B).

**Every outward act is an intent first.** The master writes the intent — the act, the recipient, the version of what
is sent, the campaign or the deal, and a request key stable across retries — and the send step writes the result
beside it; the message carries the request key as its own message id. An intent left without a result by a cut — the
provider may have accepted it — is parked, never resent by itself: the next run looks for that message id in the
mailbox's sent mail and records what it finds, and only an act found not sent may go again (B85 §2 H's executor rule).
A payment books once per bank reference.

| File | One line is | Foundation home |
|---|---|---|
| `parties.jsonl` | a business or person we deal with by name, with its people and where each fact was found | `parties`, `contacts` (§2 B) |
| `clients.jsonl` | the studio's relationship with a party (the company is DxB Web Studio's own row, B85 §2 B), with the door it came through | `clients` (§2 B) |
| `measures.jsonl` | one measurement with its evidence | measurement rows (N.5) |
| `artifacts.jsonl` | a version of a preview, audit, showpiece, letter, offer or site: address, hash, check record, each asset's source | artifact versions (§2 D) |
| `his/verdicts.jsonl` | his verdict on a version — choice, release, change — his words, date, ledger id for an approval | verdicts (§2 D, N.9) |
| `his/campaigns.jsonl` | the campaign he said yes to: trades, countries, the letter frame's version, the cap, the ledger id | his standing rule (§2 H) |
| `outbox.jsonl` | an outward act — letter, follow-up, answer, preview published, offer drafted, invoice, delivery — its intent, request key and result | an outward request in the one registry (§2 H) |
| `inbox.jsonl` | an incoming message, matched to its party and thread, with its class | the intake reader (N.5) |
| `suppression.jsonl` | an address or domain never written to again, and why | the outward door's suppression |
| `deals.jsonl` | an offer version, the message id he sent it by, and the client's acceptance: lines naming price-list rows, price terms, currency | the deal and its chain (N.10) |
| `money.jsonl` | an invoice or instalment, a receipt with its bank reference, an expense (a domain, a mailbox), a commitment (a monthly package) | revenue, expense, commitment, settlement (§2 J) |
| `jobs/<job>/job.json` | the job: owner, client, deal, value tier and risk, brief, parts, versions, checks, verdicts, delivery | `jobs`, parts, desk, artifacts, runs (§1 decision 4) |

### 6.3 What becomes what — nothing rebuilt

| Today | On the foundation |
|---|---|
| `OFFICE.md`, `checks.md` | the job type's book and its checks: path, version, hash (§2 M item 2) |
| `SKILLS.md` | the book's list of what it needs, checked before work starts (§4 [1b] item 6) |
| the job kinds of §3.3 | menu rows with their seat role and checks (§2 M item 1) |
| `prices.json` | the catalogue and his price policy (§2 B, §2 J) |
| `settings.json` | the line's settings on its line row (§2 D) |
| the send and read steps | classified operations in the outward door's registry and an intake reader; the credentials move to the outbox executor and the intake (§2 H, N.5) |
| the timer, the wall and the door | the engine's line runs, and the seat opened with the book; all retired |
| the records | imported once by one idempotent script (ids and request keys), at the stage that brings the tables |
| the page on his desktop | his approval cards and the office's card on his screen (B32) |

**The cut-over — written now, run at the foundation's stage that brings the outward door and the money records.** In
order: the timer stops; the last send step finishes; every intent without a result is reconciled against the
mailbox's sent mail; the records are imported (run twice, the same rows); what is open stays open — an instalment not
settled, a parked send, an offer draft waiting for his tap (made again as a request on his card), a verdict still
pending (never imported as given); a reply that arrives after the stop is read by the foundation's intake from the
same mailbox and matched to its thread; the office's credentials move to the executor and the intake, and the old ones
are revoked. **Its rehearsal**, before it, on a copy of the records in the foundation's disposable bench: the import run
twice; a send cut mid-way stays parked; an open instalment settled after the import books once; a late reply finds its
thread; his verdict history reads back; the whole restored once from the off-machine copy.

The foundation's ruler will list the door, the timer and the send path as changes outside the office's place (§2 M,
"the test reports"); they are named here so that none reaches the base unseen.

## 7. The order of building — in days

**The tools, as measured on this machine on 2026-12-10** (`command -v`, the shelf folders):

- **There:** Node 22.23.3, pnpm 11.10.0, Chrome 155 (`google-chrome`), Playwright's browsers
  (`~/.cache/ms-playwright`, Chromium builds 1228–1237) — but Node's Playwright only inside the Playwright MCP
  (0.0.79), not as a library the tools can import; ffmpeg; `claude` 2.1.341; `rea`; `craft-anything-cli`; `camofox`;
  `hermes`; docker; `gh` (signed in as the holding's account); `bwrap`, `flock`, `gpg`, `dig`. On the shelf
  (`~/.local/share/dxb/skills/`): marketingskills (the 11 skills §3 names), wondelai-skills (the 9), openseo
  (`local-seo`, `seo-audit`, `seo-report`), emil (`animate`, `review-animations`), apple-design, reanimate,
  reverse-engineer-anything (REA), security-audit, stripe-best-practices, craft-anything; the global skills
  scrollcraft, dxb-motion-graphics, kisayol (with `tools/studio-prompts/`), scrapling (with its MCP server),
  video-use; `dxb-research`'s `maps.py`.
- **Not there:** DuckDB (no command, not in the system Python — the 2026-12-07 trial ran it from Python), Lighthouse,
  PHP, Composer, WP-CLI, lychee, pa11y and axe, a mail library, humanizer (only its study card and an older port in
  Hermes, B84 l.304), Sellbird.
- **Measured for the install:** a plain `pnpm install` inside `offices/web-studio/tools/` acts on the root workspace and
  rewrites the root `pnpm-lock.yaml`, which the foundation's locks hash; `pnpm install --ignore-workspace` writes the
  office's own lockfile beside its `package.json` (tried on a scratch copy of the layout, pnpm 11.10.0, 2026-12-10).

| Step | When | Done | Proven by | Needs from him |
|---|---|---|---|---|
| **1. The office** | day 1 | The ignore rule first; the folder of §2 — `OFFICE.md`, `checks.md` v1 from B84's lines, `SKILLS.md` from the measured list above, the settings, the candidate prices and the one commercial text, the letter rules, the records' schemas, `lessons.md` with his words of today; the door; the `offices/` README rewritten; the wall and the timer's three steps (not started). Each missing tool measured for its part, then named with version and reason in B84's row and one line in STACK.md §4, then installed in the office's own package with `pnpm install --ignore-workspace`: DuckDB's Node package, Playwright, Lighthouse, a mail library; humanizer onto the shelf, scanned first. The nightly copy, on the machine and off it | a session opened through the door states who it is, what it sells today and what stops at him, from the book; every path in `SKILLS.md` resolves (0 missing); every schema accepts a good line and refuses a bad one; `git check-ignore` matches the records; the root `pnpm-lock.yaml` unchanged by the install (its hash before and after); inside the wall, a write outside `records/` fails; `tools/find` (DuckDB from Node, no account) returns businesses for one trade in one city of each starting country, with the share that has a site and an e-mail; the copy restored once | his yes to this plan |
| **2. Showpieces and the studio's site — on this machine** | days 2–3 | For each starting trade three showpiece directions built apart, each fillable by a values file, each with its 5–10 s film made in code and a real 3D scene where it serves; the studio's own site in three directions — a Dubai-based studio for the whole world; the work, labelled as the studio's concepts; the offer; contact. Nothing is published: served on this machine only. Beside it, a construction hand sets up the WordPress kit (B84 rank step 4) on a bench site and runs its hand-over trial | the checklist of §5.1 run whole on the studio's site, its first bench job — each line passed or failed with its evidence; each showpiece's film and 3D measured on phone and desktop (weight, LCP, the reduced-motion fallback); the hours per site measured — the source of the date in the offer; a backup of the studio's site taken and restored once (Care's proof) | — |
| **3. The line run dry — nothing published or sent** | days 3–4 | For each trade, in one city of each starting country: about 50 found and measured, the decision-maker named where the site shows one, the top 10 chosen, 10 previews built from the showpieces and checked on this machine, 10 letters through the gate, the seven-point audit for the sound-but-weak sites. Beside it: Sellbird as it is, draft-only, on the same businesses in a walled box (B84's 2026-12-07 leg; about a day to set up, by a construction hand), its drafts and the master's graded blind; the money scenarios with invented lines (two instalments, a notice repeated, a short payment); the send and read steps tried against a local test mailbox with their faults (a send cut after acceptance, a reply arriving between intent and send, a mailbox that refuses); domain availability and today's prices of a domain and a mailbox seat read for day 5 | the counts per station in the records; claims read in the browser (held / doubtful); every preview passes §5.1; every letter passes the gate; minutes and quota per preview; Sellbird's numbers beside ours; each money scenario books once and leaves the right instalment open; each send fault ends parked, cancelled or stopped — never sent twice | — |
| **His eye and his clicks** | day 5 | §5.2's one sitting; then each click of §8 brought to its button | his words in `records/his/`; the campaign's yes in the ledger with its date | the choices and yeses of §5.2, and D1 and D2 apart; the Dubai address, the seller's name and address for invoices and the collecting account, once; money out: the main domain, the sending domain, two mailboxes; identity: the host's and the mailboxes' accounts, Google Postmaster, the free image roads' keys |
| **4. Public, then the first letters — on proof, not on a date** | from day 5 | The studio's site and the chosen showpieces published on the main domain; the sending domain's SPF, DKIM and DMARC; the previews made again from his chosen showpieces (values only); then the first day at the cap (§3.2) | before the first letter: a test letter from each address to our own inboxes at Gmail and Outlook passes SPF, DKIM and DMARC in its headers and lands in the inbox; a reply to it is read and matched to its thread; a letter to a bad address on our own domain comes back and is booked as a bounce; a "stop" suppresses; a simulated breach of the stop limit halts the address; Postmaster's figures for the domain, or their absence, recorded | — |
| **5. The first paid job** | at the first yes | Offer (his tap) → the first half booked → build, the client told every second working day → checks → his eye on the version → the client sees it finished → the second half → live on the client's domain → Care offered (his tap) → the review asked | the deal line naming the offer version he sent; the revenue rows with the account's references; the delivery line naming the version he released | his tap on each offer; his eye on each version that reaches the client |
| **Then: the other doors** | after the first letters go | Profiles on the platforms that give work (Upwork, Fiverr, Contra, Freelancer.com …) from the same showpieces; directories (Clutch first) once three to five reviews exist; the makers' partner lists once client sites exist (SALES-LINE §5). Every door writes to the same records — party, client, inbox, deal, money — with the door named on each line; each platform's card (SALES-LINE §12.6) is written when its account exists | each door's card: connected, its rung, what waits | each account and its identity check; credits and plans (money out); on a platform the words a client reads go out by his own hand (his decision of 2026-12-09), and an application's confirmation, a contract's acceptance and a withdrawal are his by the platform's rule |

"Who writes" each step is the lead's choice after his yes (dxb-team3); this plan names none.

## 8. What stops at him — closed by default, by kind of act

Until the foundation's cards exist (B32), each act below is closed unless his own click is on that exact act; a
change of account, amount or content after his click needs it again. The office cannot open any of them by itself:
its master's runs have no means to pay, no login of his, no mail credential, and cannot write `records/his/` (§2).
Wishes §9 has his approval for money, a contract or identity given on his approval card, never by voice; until the
cards exist, each row below is his click on the real thing — the provider's own button, or Send on the exact offer.

| Kind of act | What the office does | His click |
|---|---|---|
| **Money out** — a domain, a mailbox seat (€6.80 a month when read on 2026-12-07), a plan or credits (platforms, generation), paid images or film for a job (in the client's name, B84's image roads), a refund, a renewal | brings it to the provider's own pay button, with the amount and its purpose on his page; a renewal comes to his page a month ahead; no tool or MCP that can buy is connected to the master's runs (the web cupboard's note on Vercel's MCP) | he presses pay |
| **Identity** — an account opened (the host, the mailboxes, Postmaster, a Google Cloud project if the mail road needs one, the free image roads, each platform), a consent given to an app, a token made | brings it to the provider's own button; what the button makes goes to the machine's secret place by the session that opened it, never to the office's folder or the master; a client's own accounts are the client's to open and share | he presses it |
| **Contract** — every offer that binds: a new deal, a binding change of scope, a monthly package; a paper a client asks us to sign (an NDA, a data agreement) | the send step lays the offer ready as a draft in the client's thread, from the price list and the one commercial text, and never sends that kind; a client's paper goes to his page | he taps Send on that draft, or answers the paper |
| **His eye** — every version that reaches a paying client; the previews until D1 | the version with phone and desktop pictures, the link and the before/after on his page | his word on that version |
| **Once** — this plan; the campaign (decision 9); the price list, the standard terms and the one commercial text; the Dubai address and the seller's details; the collecting account | prepared for day 5 | his yes, kept with its date |
| **When it happens** — a deal outside the price list, a doubtful helal case, a client asking for a call | on his page | his word |

Money in and routine outward communication do not stop at him. Wishes §9 lets offers and contracts inside an approved
price policy and standard contract run without him; this office does not use that yet — every binding offer is his
tap until he says it may run by itself.

## 9. Risks — one line each

- A new sending address is trusted little at first: it starts at 10 a day and rises only on our own counts (§3.2).
- Complaints or bounces burn an address: a separate domain, plain text, one link, stop limits that halt it; at our
  volume Postmaster may show no complaint figure, so our own counts stand in until it does.
- A false claim about a business loses the reply: every claim is read in the browser and kept with its screenshot.
- Our reply rate is unknown: vendor averages are 0.45 % to 3.43 % of mails (Belkins 2025, Instantly 2026, read
  2026-12-07); the first two weeks' count replaces them.
- His eye on every version that reaches a client, his tap on every offer, and his eye on every preview until D1 become
  the line's narrowest point once yeses come.
- A clinic's site is health work: two briefs and a blind second check (§5.1) make it cost more of the master's time
  than its price shows; measured on the first.
- A preview's private address can be forwarded by its business; it shows only that business's own public facts and
  goes after 30 days.
- The records sit on this machine until the foundation's database takes them; the nightly encrypted copy leaves it.
- The prices and scopes are candidates, not a study; replies are read as price research and the list is re-cut on
  evidence.
- Overture's coverage and published e-mails were measured once, for one US city; Europe's share is measured in step 1.
- The office's timer, wall and send path are interim pieces; they retire at the cut-over (§6.3).

## 10. The proposed adaptation of B84

**Kept unchanged:** the mission and vision (they open `OFFICE.md`); decision 2 (every paid job from a decided build
brief); 3 (the reference rule, the design may be identical, REA's teardown); 4 (his eye on every site job's
delivery — every version, for now; his choice among three home pages on every paid site job, unless he says yes to
D2); 5 (rounds inside the build, one closing round); 7 (one shared cupboard; the office keeps its people and its book);
8 (what it sells — each kind sold once it has proven itself, §3.3); 9's form (a campaign approved once — niche, city,
template, daily cap — not message by message); 10 (the runtime on the foundation); 12 (document first, gates before
publishing, Lighthouse measured and never a stop); 15 (newsletter and links in the monthly package); the image roads
(free for samples, bought in the client's name); the 2026-12-07 leg's finding system (Overture → site read → browser
check → money and need together → a real preview **or a seven-point audit** → one plain first mail, at most two
follow-ups → replies as price research; a separate sending domain; bounces under 3 %, complaints under 0.1 %) **and
its draft comparison: Sellbird as it is, draft-only, on the dry bench** (step 3).

**Adapted — each for his yes, with its reason:**

1. Decision 9's "not now" is lifted by his yes to this plan: finding clients is the office's first line, and the office
   earns before the foundation stands. The campaign itself (trades, countries, cities, the letter frame, the daily
   number) is its own yes on day 5, kept with its date; nothing is sent before it.
2. Decision 6's seats are the one master's skill kits — his ruling of 2026-12-07 (ledger
   `one-master-per-office-a-library-of-skills-no-agent-chains-2026-12-07`: "the studio's 'directors' are therefore
   not workers: they are skill kits of the studio's one master"). The checker and the bounded pieces of §2 stand beside
   the master as B85 §4 allows; they are not a chain.
3. **D1 — the previews after the first five go out under the campaign without his eye on each** (B84:445 left it to
   him). Reason: a preview is a free sample of the showpiece he chose for that trade, filled only with the business's
   own public facts and checked by §5.1; with his eye on each, the daily number is his pace. On a no: they reach him in
   one batch a day.
4. **D2 — a small or company site built from a preview its client accepted is finished in the showpiece direction he
   chose for that trade, without three new directions** (decision 4 on line jobs). Reason: the design was his choice
   once per trade, and the client said yes to it on its own home page. On a no: three directions and his choice on
   every paid site job. His eye on every delivered version stays either way.
5. Sellbird: B84's leg runs it as it is now and our own steps on the foundation's door; this plan runs our own steps
   now and Sellbird once beside them, draft-only, as the bar — its reader was doubtful on one claim in two on
   2026-12-07, so every claim is read in a browser anyway; the records stay one store in the foundation's shape; and
   its writer working the line would be a second maker on tied work (his ruling of 2026-12-07).
6. Decision 14's "tools at B84's rank": the rank is his yes to this plan for the tools the line needs (§7 step 1, the
   WordPress kit beside step 2); the SEO core's blind trial keeps its own place.
7. "At B84's rank" steps 5 and 6 (the job type on B64's desk, the studio's area on his screen) wait for the
   foundation; the records are kept now in its shapes so that those steps import rather than rebuild.
8. The weekly count reads "previews opened", not e-mail opens (§5.3).
9. The studio presents itself as "DxB Web Studio, a Dubai-based web studio working for the whole world" (his word of
   today); letters are signed by the studio, never by an invented person; a showpiece is shown as the studio's
   concept for its trade, never as a client's site (the holding's principle: no deceit).

**Not used yet:** wishes §9's allowance for offers inside an approved standard contract — every binding offer is his
tap (§8).

**For the lead, when registering (LAW A):** his word of today — e-mail goes to every country — deletes the
2026-12-07 leg's "another road where consent comes first (Germany, Spain, Italy, the UAE, Saudi Arabia)"
(B84:497–499); B84 decision 6's seat list is rewritten to the one master's skill kits; the `offices/` README's
"Empty until the first office is tied to the foundation" is rewritten. His words of today go into the ledger.

## 11. Not measured — UNVERIFIED until the step that measures it

- Overture's coverage, and the share of businesses with a site and a published e-mail, in the starting countries
  (measured only for Boise, US, 2026-12-07) — step 1.
- DuckDB's Node package reading Overture's public bucket without an account (it was read from Python on 2026-12-07)
  — step 1.
- The hours one site of each kind takes, and so the date in the offer — step 2.
- Whether the WordPress hand-over trial passes — beside step 2.
- The minutes and quota one preview costs, and so how many a day are sustainable — step 3.
- Sellbird's drafts and claims against the master's — step 3.
- Domain availability for the brand and the sending domain; today's prices of a domain and a mailbox seat — step 3,
  for his clicks on day 5.
- The free static host's limits and terms for private previews — step 3.
- Whether the mail road is an app password or the provider's API (a Cloud project, his click), and the narrowest read
  and send credentials it offers — step 4.
- Whether Google's Postmaster shows figures at 10–60 letters a day — step 4.
- How the collecting account's notice can reach the read step with its origin verified — on day 5, with its details;
  until then his word books a payment.
- The reply, yes and pay rates of this line — the first two weeks.

## 12. Not in this plan

The foundation's own build (B85); the Media Studio's platform (B43) and its generation form for this office (B84's
leg of 2026-11-18); the SEO core's blind trial and OpenSEO's install (B84, "SEO tools"); the platform doors' own
campaigns (the sales line's, SALES-LINE §5–§12); the holding's site (Y11, ORDER 47); the marketing library's day (B41).
