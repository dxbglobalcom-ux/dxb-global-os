# ENGINEERING — the thinker's analysis of A01, A02, A03/A10, A08, A09, A18, A28

Watch-links 2026-12-07, second stage, on the lead's brief. Written 2026-12-07 by an Opus 5.5 thinker. Nothing here
is accepted by the CEO (LAW B); nothing was bought, signed into or installed on the machine. Everything I ran ran
inside the job folder J (`/tmp/claude-1000/s/853872002895/scratchpad/wl1207/`) with its own HOME, and sent no
mail and no message. Two helpers worked beside me: one brought the law and sending facts with their sources
(`J/law/`), one read eight business-book skills whole (§4). Every figure a creator states is his claim unless
an outside source is named.

---

## BRIEF FOR THE LEAD

### A01 — rust-anything (Charles J Dove's reel; his earlier note on this creator was "repo incelemesi")

**What it really is.** `erkamyaman/rust-anything` (MIT, npm 5.2.0, created 2026-11-16) is not a translator. The
coding agent writes the Rust; the tool proves the port. It runs the original program on generated edge cases
and real inputs and saves what it returned, threw, printed, wrote and sent (`record`); it replays every case
against the new build (`diff`/`replay`); and a `gate` refuses "done" until every case matches and a list of
cheat checks passes (a port that answers from a table of recorded results, shells out to the original, edits
or shrinks the recording, deletes tests, or only fits the recorded inputs). Its whole-program half,
`app record` / `app replay`, works on any program in any language, with local sinks that catch outgoing HTTP
and e-mail and a hook that dumps the database after each case.

**What I tested.** I ran the published Linux binary (5.2.0) on a two-version job of our own kind: a small Node
command that prices a job, asks an approval endpoint and books a ledger line. Version 2 carried one intended
change (a VAT rate) and two accidents (it asked for approval twice on large German jobs and dropped the
approval status from the ledger). The original passed its own recording 6/6. Version 2 passed 2/6, and the
report separated five distinct differences: the double approval request (`effects: lines added`), the missing
ledger field in three cases, and the intended VAT change in three places. No Rust was involved.

**What the CEO saw, and the honest answer.** He saw a machine that will not let an agent say "finished" until
the new code behaves exactly like the old. That is the right instinct, and it is the half worth having.
The Rust half is truly not needed: our foundation is about nine thousand lines of TypeScript and SQL (tests
apart) whose time goes to the database and to model calls; porting shortens neither (the tool's own profiler says so of waiting
time). Nor does record-and-replay belong to the foundation's build itself: the plan forbids comparing the new
build with the earlier one (PLAN.md §2 K), and the earlier code is gone.

**Where it belongs, at its best.** (1) **B86 — the holding changes its own code as a job.** From the day a
part runs, its current version is the original for its next version. A code job records the part's real
behaviour on the bench (its door commands, its outward requests through the sinks, the rows it writes), and
the change must replay everything except the differences the job declares; the checker and, for a foundation
change, the CEO read the list of differences rather than a green tick. (2) **B42 — every tool upgrade**
(Node, the database driver, the job clock, the Agent SDK): record before, upgrade, replay. (3) **"A fix must not
break what stands around it"** becomes measured against recorded real traffic, not only against tests the writer
chose. (4) **Three ideas for the lock (PLAN.md §2 K), even now:** inputs drawn fresh at gate time so no writer
can fit only the locked cases; a self-test that plants wrong versions and requires the lock to catch each
(mutation testing of our own tests); and grouping of failures into distinct differences. (5) **Before a new
build goes live,** its `app shadow` mode puts the new build beside the running one on live requests with the
new build's mail and HTTP caught in sinks, so nothing happens twice.

**Use it or build ours.** Use it as it is for the record/replay layer: free, MIT, one binary, already handles
nondeterministic values, sinks, database dumps and request chains. Writing our own would cost weeks and give
nothing better. Never run its `setup` (it edits agent configurations) or its MCP server; pin a version; run it
inside the bench's walls. STACK.md's rule applies: it is named there when B86 or B42 starts, not before.

**Revenue.** The same proof sells. The Web Studio's site-renewal jobs (B84 decision 8) can carry a written
guarantee — "your new site does everything the old one did": every old address answers or redirects, every
form still delivers its mail, the structured data is still there — recorded from the old site and replayed
against the new one. Second: modernising a client's old business software with behavioural proof, once B86
gives the holding that skill. Rust speed-ups for client code are a narrow market and come last.

**The creator.** Charles Dove publishes one page, `charlieautomates.com/free-resources/`, with 465 linked
entries (counted today), "updated regularly": repository lists ("10 Free Repos That Replace Paid
Subscriptions", "10 Claude Code Repos You Have Not Heard About Yet"), a cold-outbound skill pack, a
deliverability fix, "Book to Skill", "Your Skills Need a Table of Contents". Many links carry his affiliate
codes. A weekly diff of that page's entry list costs one free fetch and is the cheapest standing watch of his
work for B82/B42; rust-anything itself is not on it yet.

**Where the lead should look himself.** (a) My trial is one small program, not a real office; open
`J/try-ra/app/rust/app-cases/replay-report.md` to see the report's form. (b) The project is three weeks old and
very large (about 374,000 lines of Rust with demos); pin and re-test before relying on it.

### A03 and A10 — Sellbird (his words: "gerekli mi", "var mı", and today "Sellbird'e biz niye para veriyoruz ki? O bedava olması lazım")

**What it really is.** `ethanplusai/sellbird` 0.5.0 (formerly Harvey; AGPL-3.0 from 0.4.0, MIT before), about
46,000 lines of Python, runs on one computer with a local SQLite database. Read in its code, its six steps are:
(1) **find businesses** from a listings or search provider — the free default is OpenStreetMap's public
Overpass server; DataForSEO, Serper and others are paid; (2) **read each business's own site** with three or a few
more plain HTTP requests and regular expressions — no model — for signals such as ad pixels, no booking link,
missing structured data, the agency credited in the footer, the platform, open jobs; (3) **find the decision
maker** on the site's own team pages, at most two a company; (4) **find and check the address** — the domain's
pattern from a cache, Hunter's free search or addresses on the site, then a verdict from Reoon, ZeroBounce or
Hunter, or a direct SMTP check only for small self-hosted servers; catch-all domains are marked risky; only
verified (optionally risky) addresses are ever sent to; (5) **write and send** — the model writes a 30–50 word
first mail that states one finding as fact, its cost to them and one offer; a code gate then refuses banned
phrases, over-long mails, more than one link, unfilled merge tags and unverified addresses; by default **every
mail waits for a person's approval**; sending keeps to each recipient's office hours, a daily cap and a warm-up
ramp, through Gmail, Microsoft 365, SMTP or (legacy) Instantly; (6) **handle replies** — opt-outs in four
languages caught by rule and stopped at once and for ever, legal threats sent to a person, and in autopilot any
draft that carries a foreign link, a foreign phone number or a request for money held back as a possible
planted instruction.

**How it uses the Claude subscription.** It calls the `claude` command headless with every customisation off
(`--safe-mode`, no tools, no settings, no saved transcript, an empty folder, the prompt on stdin) and refuses to
run if those switches are missing. To throttle itself it reads the OAuth token from `~/.claude/.credentials.json`
and asks an undocumented Anthropic endpoint for the quota. Anthropic's own page says the plans' limits "assume
ordinary, individual usage of Claude Code and the Agent SDK", and that developers may not route Free, Pro, Max or
Ultra credentials "on behalf of their users". Running it for the holding's own outreach is our own use; selling
outreach to other businesses on our subscription is not allowed and would need API billing.

**What I tested (nothing was sent, no model was called).** In a contained home: 26 free signals confirmed; then
discovery of dentists around Boise, Idaho. **The free default failed**: Overpass answered Sellbird with 406 (my
own request got "server at capacity"), and its mirror answered with a database error. Overpass's usage policy also
says commercial use of the main instance is against policy in nearly all cases. **The free source that worked:**
Overture Maps' open places data (release 2026-11-18.0, no account), read with DuckDB straight from its public
bucket — 174 dental places in that area in 15 seconds, 154 with a website, 172 with a phone, 77 with a published
e-mail. I then ran Sellbird's own site reader on six of them: two sites did not answer, one was a dental
supplier (a wrong target a category filter must drop), three were read. I checked its "no online booking"
claim by hand on two: true for one; doubtful for the other, whose home page links a "Request Your Appointment"
page. Sellbird's own documentation warns of exactly this; a mail that states a false finding as fact loses the
prospect.

**The answer to his question.** We pay Sellbird nothing: the program is free. The "7 $ a month" in the first
pass was a Google Workspace mailbox on a separate sending domain, never Sellbird. A free mailbox that can be driven
by software and whose rules allow cold outreach was not found at the source: Zoho Mail's free plan has a custom
domain but no IMAP/POP; Brevo's and Resend's free plans forbid scraped lists and cold outreach in their own
terms; cloud servers block the mail port. So the free road is built this way: **the first arm sends nothing** —
it finds, reads, verifies the claims and writes drafts, and its quality is judged; **the live arm's one
unavoidable cost is a separate domain** (about 10–11 $ a year, a secondary figure), with the mailbox either on an
account the holding already pays for, or Workspace at €6.80 a month (€3.40 the first year) as the named paid
fallback. Both are his click. Warm-up networks that send fake opens and replies are not used: they manufacture
engagement to mislead the mail providers; a slow real ramp does the same job honestly.

**The system at its best (B84 "client finding", and every office).** Data from Overture (free, global,
permissive licence) with OpenStreetMap extracts as a cross-check; Sellbird's free site reader for signals; every
claim that will appear in a mail re-checked in a real browser (our Playwright/Scrapling) before it is written;
targeting by what shows money and need together (already spending on ads, an agency credited, many reviews and a
weak site), with chains and suppliers dropped; **the offer is a real thing made for them** — the studio's
one-page preview of their better home page or a seven-point audit of their own site (B84's "firm-specific
demo") — built only for the top of the list because it costs studio time; one plain first mail, at most two
follow-ups each with a new reason; replies sorted and answered for approval; every reply read as price research
(what feels acceptable, expensive, prohibitive). Countries by law: e-mail first in the US, UK (companies, not
sole traders), Canada and Australia (address published by the business, mail relevant to its role), Türkiye
(traders, with İYS registration) and France (relevant to the person's job); **not** by cold e-mail in Germany,
Spain, Italy (prior consent even for businesses), and not in the UAE or Saudi Arabia (consent), where the
first touch is another road.

**Use Sellbird or build ours, weighed.** Now: Sellbird as it is, on the construction's bench, in approval mode,
draft-only first — about one day to configure, about 30 model calls a day on the subscription, good writer and a
sound gate; its weaknesses (the failing free source, home-page-only claims, its own database and its own sending
outside our doors) are acceptable for a measured pilot, not for the running holding. Later: our own six steps on
the foundation (the intake reader for replies, the outward door for sends, one approval per campaign as B84
decision 9 says), written in our own words — its code is AGPL, so it is read for ideas, not copied into a
service we offer others. Sellbird's measured numbers become the bar ours must beat. Ours pays when the
foundation's outward door exists (stage 2) and the claim check and the demo artifact are added; before that,
building ours costs weeks for nothing measurable.

**Revenue, widened and ranked by profit for effort.** (1) The Web Studio's local-business pipeline with the demo
as the offer — highest. (2) The agencies credited in footers, approached as partners for white-label sites and
films — one deal brings many clients. (3) The SEO monthly service sold to businesses ranked 11–30 for their own
search. (4) The Media Studio's ad films sold to businesses already running Meta ads (the hook library's Ad
Library collector already finds them). (5) The Trade Office's outreach to boutiques and resellers for Outlet
Euro. (6) Client-finding as a service for others — last, because it needs API billing and our own code.

**First trial and its measure.** Draft-only: one niche in one city in one lawful market, 50 businesses from
Overture; measured — share of usable prospects after filtering, share of claims that survive the browser check,
the lead's or the CEO's grade of 20 drafts, and hours spent. Then, after the domain: 20 a day for four weeks;
measured — bounces (stop above 3 %), complaint rate in Google Postmaster (under 0.1 %), positive replies,
meetings, deals.

**Where the lead should look himself.** (a) Whether the holding already pays for a Google Workspace that could
carry a second domain at no extra cost — I did not find it in my reading. (b) The contact-form road (sending the
first note through the business's own site form) costs nothing and has perfect delivery; I believe German law
treats it like e-mail, but I did not verify that; it stays out until read at the source. (c) Belkins' 0.45 % and
Instantly's 3.43 % reply rates are vendors' figures with different definitions; our own pilot is the number.

### A09 and A28 — ICM ("folders over agents") and Anthropic's "Don't build agents, build skills"

**What they really are.** ICM (Jake Van Clief and David McDermott, arXiv 2603.16021; repository
`RinDig/Interpretable-Context-Methodology`, MIT) organises one agent's work as numbered stage folders: a
short always-loaded map, a routing file, one contract per stage (inputs with the exact section to read, steps,
outputs, human checkpoints, a quality audit), reference files under 200 lines and routing files under 80. Its own
paper says it is for sequential, human-reviewed work and not for concurrent, real-time, many-user systems, and
that its evidence is community observation, not measurement. Anthropic's talk (Barry Zhang and Mahesh Murag)
does not say agents are a waste of time — that is the reels' exaggeration. It says: stop building a separate
agent per domain; give one general agent a library of skills (folders with a short description always
visible, the body opened when needed), MCP for connections, and treat skills as software with tests and
versions. OpenAI's `mcpfs` is a demo its README calls "not production ready".

**What the CEO asked — "important for Claude and for the holding?"** Yes, and measurably so, but as a ruler and a
format, not as a new method: our construction already works this way (one map file, doors opened when a job
needs them, one home per fact, the plan written once), and the foundation's plan already designs AI employees as
"agents in seats" with a job book opened step by step (PLAN.md §3, §4). I applied ICM's ruler to us today:

- Before the CEO's first word, every construction session carries about **68 KB of our own text** (roughly 17–20
  thousand tokens): the project CLAUDE.md 13.9 KB, the memory index 22.2 KB, the start hook up to 8 KB, the
  global CLAUDE.md 1.5 KB, and the descriptions of 64 skills — our 18 doors 5.0 KB, 9 global skills 5.6 KB, and
  **37 skills of the claude-mem plugin 11.6 KB**.
- The construction door `dxb-team3` is **424 lines, 38 KB** (about 9,500 tokens), read whole at every job; ICM's
  caps are 80 lines for a routing file and 200 for a reference.
- `dxb-team2`, kept "for comparison", shares **2,314 eight-word runs** with `dxb-team3` and is still listed as a
  door in every session.
- The one-home rule holds: between CLAUDE.md, the memory index and every other door, fewer than eight shared
  eight-word runs per pair. That is better than most repositories.

**Improvements to the construction, each with its gain.** (1) Split `dxb-team3` into a routing file of about 120
lines (the flow, and at each step the file and section to open) and section files for effort, seats, the
audit, long commands and handover, and the Fable prompts — about 6,000 tokens less at every job start, and the
parts a job does not reach are never read. (2) Move `dxb-team2` out of the skills folder into an archive folder
— one door less in every session, no wrong-door risk; it was kept on his word, so it is his decision. (3) Split
the memory index into short "always obey" lines and one-line triggers for situational lessons, each pointing to
its file — roughly half of its 22 KB (an estimate). (4) Ask him whether the claude-mem plugin's 37 skills can be
switched off while its memory and hooks stay (11.6 KB in every session; whether the CLI can do that per plugin
is unverified). (5) Build B41's registered skill test (a headless run judged over its transcript) on the doors
first.

**Improvements to the AI employees' design (B41, the job book of B64, PLAN.md §3).** (1) One book format, ICM's
stage contract: inputs (source, file, section, why), steps, outputs (artifact, place, form), checkpoints (after
which step, what is shown, who decides), audit (check and its pass condition), and the value the job must
deliver. The plan says the desk read is "cut by code"; the inputs table is the interface that code reads. (2)
Size limits checked when a book version is signed: its short part under about 80 lines, each reference under
200, references opened by section. (3) A book is software: each version carries three to five golden briefs
that are re-run when it changes and judged blind against the last version's results, plus tests that it loads
when it should and not otherwise — rust-anything's record-and-replay idea applied to books, where outputs are
judged rather than byte-compared. (4) Tools as well as skills by progressive disclosure: B41 measured 37 % less
input when a seat finds its tools by search. (5) The "day 30 better than day 1" loop: lessons proposed at a job's
close enter a new book version only through the tests of (3).

**Not taken.** The ICM repository as a whole: it bundles Anthropic's proprietary `pptx` skill under an MIT label
(`workspaces/course-deck-production/skills/pptx/LICENSE.txt`: "© 2025 Anthropic, PBC. All rights reserved"), the
same kind B27 records as not copyable. mcpfs: watched; Claude Code already defers tool schemas.

**Revenue.** Jake's own move — a folder others run like software — fits the holding: an office's job books are
products. The Web Studio or a consulting line can set up "an AI operating folder" for a small business (its
map, its stage folders, its voice and price files) and keep it current monthly. Medium effort, real demand in
his community's numbers (self-reported).

**Where the lead should look himself.** The 68 KB is from file sizes; tokens are estimated, not counted; Turkish
text costs more tokens per byte than English.

### A18 — wondelai/skills (Joanna's reel; no note)

**What it really is.** An MIT library of 199 skills (66 business frameworks and the rest technical) written from
bestselling books, already on the shelf (`~/.local/share/dxb/skills/wondelai-skills/`). I read three whole
(negotiation, CRO methodology, Monetizing Innovation); a helper read eight more whole (§4). Fidelity is high:
the core ideas of each book are present and correctly stated, each skill carries a diagnostic table and a
scoring rubric, and the marketing ones carry their own "ethical boundary" lines. Weaknesses an expert would
name: the negotiation skill lacks Voss's most usable tool, the one-page negotiation sheet; it gives the
seller's side of Ackerman bargaining one line, and we are usually the seller; it repeats the 7-38-55 "body
language" rule, a known misreading of Mehrabian; and its copy pattern "I've gone back to my team…" is a lie
unless it happened. The Monetizing Innovation skill's "70/20/10 tier split" is not something I can place in the
book. Of the helper's eight, two are of the same quality (Mom Test, StoryBrand), and the rest carry errors an
expert would not let through: the $100M Offers skill puts the offer above the market (Hormozi puts the market
first) and its value-equation arithmetic contradicts itself (I checked the line); the influence skill instructs
"Always frame the desired behavior as the norm, even if statistically it isn't" (checked) and puts invented
percentages inside copy templates a worker would fill in.

**What the CEO saw, and the use.** He saw books turned into working method, and for most of these he is right.
Five go into office kits as they are, with named lines struck: Monetizing Innovation (pricing the Web Studio's
packages, the Trade Office, the Good Friday offers), CRO methodology (site audits, and the seven-point audit
that is also the client-finding offer), Mom Test (client finding and first calls), StoryBrand (landing pages and
studio copy) and negotiation (the call after a reply). Four are rewritten into our own expert library with their
errors fixed ($100M Offers, the one-page marketing plan, jobs-to-be-done, influence's ethics audit only). Two are not
worth taking (Drive; Predictable Revenue). Our expert library is better where it overlaps — the Hormozi offers and
sales playbooks are cited to the minute and built for the holding — and it has nothing for StoryBrand, Mom Test,
jobs-to-be-done or a whole marketing plan, which is where these fill a real gap. The library is never loaded whole:
its 66 distinct skills' descriptions alone are about 12,500 tokens.

### A02 — three sites (his note: "gerekli mi sence?")

**What they are.** Particles Casberry (a particle simulator with code export; no licence or price stated on its
page), OriginKit (`originkit.dev`, 873 animated components, a daily copy limit on the free plan; its terms page
answers "404 — that page doesn't exist", so no licence for client work is published), daisyUI (MIT, a Tailwind
theme kit).

**The honest answer.** For the award-level work the studio exists for, none of the three is needed: signature
moments are built for each site (B84 decisions 3–5, Motion, the wow catalogue), and daisyUI's themes give exactly
the template look he rejects. What he saw is real, though: a bin of ready, beautiful moving parts makes a site
faster. That serves the studio's fast tier — the local-business sites the client-finding machine will bring, and
the demo previews used as its offer. Take that bin from libraries with a licence that allows client sites:
Magic UI (MIT, 24,062 stars, pushed 2026-12-01) and React Bits (MIT with Commons Clause — allowed inside a
website or product, not for resale as a library; 53,672 stars). OriginKit and the particle site stay visual
references only, because nothing tells us we may ship their code to a client. Two of the three are truly not
needed; the third points at a real gap that licensed libraries fill.

### A08 — the Instagram agent skill pack (his note: "bu sanki vardı? bizde")

**Yes, we have it on the board.** B28's leg of 2026-11-24, on his word, takes Jake Schincariol's four MIT packs
(Instagram, YouTube, LinkedIn, X) as the base of the social-media team's skills, with TikTok and Facebook written
by us; nothing is installed. Checked today: the Instagram pack has had no commit since 2026-09-13 (12,505 stars),
so nothing new arrived after the board leg. Our own hook library (1,536 winning openings, 138 methods with their
proof, B28's leg of 2026-11-25) and its planned scorer already go beyond the pack's 26 formulas. New from the same
author since: `closer-skill` (a sales team: leads, outreach, follow-ups, contracts; MIT) and `whale-skill`
(pre-sales) — reading material for client finding; `ecom-skill` (2026-12-06: find a store that sells, take it
apart, launch your own) — reading material for the Trade Office; `oracle-skill` is a Polymarket betting pack and is
excluded.

### What the first pass should change, in one paragraph

The table's "Not needed" for A01 and A02 becomes the honest split above (Rust no; the proof layer yes, for
B86/B42/B84 renewals; two UI sites no, a licensed parts bin yes). Sellbird's leg loses "~7 $ a month" as its cost
and gains: we pay nothing for Sellbird; the free road is draft-only first, the one cost a domain; the free data
source is Overture, not Overpass; claims are browser-checked; the offer is a real demo; selling the service to
others needs API billing. A09/A28's "watch; one measurement" becomes the measurement done and ten concrete
changes. A18's "four are tried" becomes five into the kits, four rewritten into our expert library, two not taken.
Details in §7.

---

## 1. A01 — rust-anything, read in its source and tried

### 1.1 What the reel says and what is true

The reel (74 s) shows the repository with "12.4K GitHub stars, Fork 1k" and claims Rust is "10–100× faster at a
fraction of the RAM" and that "Discord, Cloudflare, Microsoft, AWS" moved key parts to Rust. The reader's notes
(`notes/A01.md`) are right on the repository facts; the README itself is more honest than the reel: "Rust is not
automatically fast", a port called once per item across the bridge can be slower than a JIT, with its own
measured 0.2–0.4× and 0.54× cases; its best measured gains are 7–32×, mostly from moving a whole loop ("batch")
into Rust. The "10–100×" is advertising.

### 1.2 The mechanism, read in `docs/how-it-works.md`, `docs/whole-apps.md` and the CLI

Clone: `J/src/rust-anything` at `6beb1929` (2026-12-07). Unit loop: `profile → analyze → bridge → record → (agent
writes port.rs) → diff → bench → shadow → gate → enable/disable`.

- **record** runs the original on generated edge cases (non-ASCII, emoji, `-0`, NaN, overflow edges, float
  printing, map order), on every "semantic trap" per parameter, on the original's own test suite
  (`--from-tests`) and on your inputs; for classes it explores every reachable state breadth-first and records
  the calls that tell states apart (a W-method over the class as a state machine). It also records arguments
  changed in place and what was printed. It saves `cases.jsonl` with a fingerprint of the source files and of
  the recording (line count and hash).
- **diff** replays every case and reports each failure at its first difference (`return`, `throw`, `call N`, a
  JSON path), grouped into *distinct differences* so 40 failures from one bug read as one line.
- **gate** refuses "done" unless: format and lint clean, tests pass, every error path of the original has a
  recorded failing case, no `unwrap/panic` where the original returns an error, the recording is not stale,
  edited, missing its manifest or smaller than at the last pass, no new "known differences" accepted silently,
  the port starts no process and loads nothing outside itself, it is not more than 3× the original's lines (unless
  a written decision allows it), the test count did not drop, and — the strongest check — **held-out inputs**:
  fresh inputs drawn from a new seed at gate time and recorded calls with one thing changed, run through both the
  original and the port. A port that memorised the recorded cases fails here.
- **selftest** "checks the checking": it plants wrong ports (no-op, wrong error, hard-coded table, shell-out,
  deleted cases, raised tolerance) and requires the right check to refuse each. Its own table, measured
  2026-12-01: 34 rows, 30 caught, 2 known gaps (a port that prints extra output), 2 correct ports passed.
- **app record / replay** (any program, any language): runs each case twice and turns what differs between the
  two runs (times, ids) into wildcards; `--effects http,smtp` starts local sinks and records every outgoing
  request and mail per case, compared in count and order; `--db-reset/--db-dump` resets and dumps a database
  around each case; servers are recorded as HTTP cases, with request chains that carry a created id into later
  requests. **app shadow** puts a proxy in front of the original and a new build: the original answers, the
  build gets the same request, its outbound HTTP and mail go to sinks and its files to a copy, and mismatches are
  logged as shapes only.

### 1.3 My trial (`J/try-ra/`)

Binary: `rust-anything-linux-x64@5.2.0` from npm, unpacked into J (`npm pack`, no install, no scripts), run with
HOME and the cache inside J. Program: `J/try-ra/app/quote.mjs` (v1) and `v2/quote.mjs`, six input cases.

```
rust-anything app record <app> --inputs inputs.jsonl --no-traps --fresh data \
  --effect-env WEBHOOK_URL=http-url --normalize uuids --normalize timestamps -- node quote.mjs
→ Recorded 6 cases … Obligations without a recorded case: env:WEBHOOK_URL, the two error exits
rust-anything app replay <app>                         → 6/6 cases passed
rust-anything app replay <app> --build "node …/v2/quote.mjs"
→ 2/6 cases passed; 5 distinct differences in 4 cases:
     3  file data/ledger.jsonl $.approval (missing key)      ← accident
     1  effects (lines added)                                ← accident: approval asked twice (de-large)
     1  stdout $.vat (value)                                 ← intended (TR VAT)
     1  effects (text)                                       ← intended, follows from it
     1  file data/ledger.jsonl $.vat (value)                 ← intended, follows from it
```

The report (`rust/app-cases/replay-report.md`) shows each as a diff. The random id and the timestamp in the output
were recorded as `[..]` and did not cause false failures. Its "obligations" line is a useful extra: it names
behaviour no recorded case exercises.

### 1.4 Where it fits the holding — and where it does not

- **Not the foundation's build from zero.** PLAN.md §2 K: "No test is drawn from an earlier build's test, function
  or behaviour, and none compares with one." There is no original to record; the old system was removed.
- **Our lock already does part of it.** Stage 0 piece 2's lock fails a piece when a locked path, helper,
  configuration or lockfile differs, or a locked case did not run and pass. What rust-anything adds that we lack:
  (a) held-out inputs drawn at gate time (property-based checking against the contract), (b) a self-test that
  plants wrong implementations and measures whether the locked tests catch them — mutation testing; StrykerJS
  does this for TypeScript for free — which answers the question our locks cannot yet answer: *are the locked tests
  strong enough?*, (c) distinct-difference grouping in failure reports. These are inputs for §2 K, not mechanisms
  decided here.
- **B86, B42, B76 and "a fix must not break what stands around it"** — as in the brief above.
- **Rust ports.** Measured today: `foundation/` holds chain 4,098 lines, seat 1,527, lock 1,458, bench 1,442,
  additions 352, clock 34 (code), tests 26,753. The work is database calls and model calls. The media studio's
  heavy work is already native (ffmpeg, ComfyUI on the GPU). The voice line's 1.0–1.3 s budget (B12) is spent in
  the speech and language models. No hot path of ours would pay for a port today. If one appears, the tool's own
  `profile` decides it, and the port is checked by the same gate.

### 1.5 The creator's channel, for a standing watch (B82/B42)

`charlieautomates.com/free-resources/`, read today (895 KB, 465 entries): a running catalogue of "skills, hooks,
repos and MCP servers we use daily", with repo lists, a 29-skill cold-outbound pack
(`growthenginenowoslawski/coldoutboundskills`, whose own stack he prices at "$360 for your first 2,000-lead campaign
and about $130/month"), "Book to Skill" (`virgiliojr94/book-to-skill`, "MIT, 17,500+ stars"), a deliverability
page recommending a paid warm-up service under his affiliate link, and his own MIT repos
(`charlesdove977/advertising-ops`, `carousel-builder`, `re-walkthrough-pro`). He sells a Skool community ($27 a
month per the search result; self-reported) and consulting. The watch: one fetch a week of that page, the list of
entry anchors compared with last week's, new entries handed to the watch door; free and machine-readable, where his
Instagram is behind a bot wall.

---

## 2. A03 and A10 — Sellbird, read in its code and tried

### 2.1 What the two reels said, and what was missing

Tyler Quinn (43 s) and Karri Dileep (61 s) both present the README's story; Karri's caption still says "it sends
through Instantly", which is the old Harvey guide (the current code supports Instantly only as a legacy path and
holds its campaigns when approval is on). Neither reel says what it costs to *send*, that the free data source is a
volunteer server whose policy excludes commercial use, or that the site signals are regular expressions over a home
page.

### 2.2 The code, step by step (clone `J/src/sellbird` at `6b118c61`, 2026-12-04)

| Step | What runs | What leaves the machine, to whom |
|---|---|---|
| Discover | `collectors/discover.py`: providers `osm` (Overpass, free), DataForSEO listings/SERP/maps, Serper, TinyFish, Scavio; a mandatory cost estimate and a budget check inside the loop; junk filtering by domain patterns (directories, social, job boards) | the category and coordinates (or search phrase) to the provider; Nominatim for geocoding a city |
| Profile | `collectors/profile.py`: home page, robots.txt, sitemap, team/about/careers pages, public job-board feeds (Greenhouse, Lever, Ashby, Workable); regex for ad pixels, booking hints, JSON-LD, agency credit, tech, people; a random desktop Chrome user-agent; bot challenges recorded as "challenged", never as "empty" | plain GETs to the business's own site |
| People | names and titles from the site's own pages, at most two a company | nothing |
| Address | `integrations/email_finder.py`: MX classification; pattern from cache → Hunter domain search (monthly cap) → addresses found on the site → default (`{f}` for small firms); verification by Reoon, ZeroBounce or Hunter; SMTP RCPT only for small self-hosted servers ("raw SMTP probing is largely dead against Google Workspace and Microsoft 365"); catch-all → "risky" | the domain to Hunter; the candidate address to the verifier |
| Write | `agents/writer.py` with `prompts/writer.md` and `skills/email_frameworks.md`; model calls through `claude_runtime.py` | the prompt (with the prospect's facts) to Anthropic through the `claude` CLI |
| Gate | `gate.py`: banned phrases, ≤ 90-char subject, ≤ 220 words, ≤ 1 link, no HTML body, no unfilled tags, deliverable status, recipient = database record | nothing |
| Approve | default `require_approval: true`; autopilot only by typing "autopilot"; turning it off pulls back every mail autopilot approved and not yet sent | nothing |
| Send | Gmail API, Microsoft Graph, SMTP, or legacy Instantly; recipient's office hours by time zone; warm-up ramp; daily cap (50 default); postal address and opt-out line added to every cold mail | the mail; optionally the recipient's address, names, country and our product description to `precleared.dev` for a legal check |
| Replies | `agents/handler.py`: opt-outs by rule in English, Hebrew, Spanish, French and by model otherwise; legal threats to a person; quoted text set aside; autopilot holds for foreign links, foreign phones, money requests, leaked instructions | answers through the same mailbox |

Stored: `data/sellbird.db`, 32 tables (companies, prospects, observations, outbox, conversations, suppressions,
consents, mailboxes, meetings, leads, social posts and more). I found no command that erases one person's data by
name (searched `state.py`); suppression exists.

### 2.3 The dry run (`J/try-sb/`, scripts in `J/try-sb/scripts/`)

- Private Python environment in J; Sellbird installed into it from the clone; HOME, SELLBIRD_HOME and
  XDG_DATA_HOME inside J, so the real `~/.claude` credentials were out of its reach.
- `sellbird signals --confirm free` → "26 signal(s) confirmed".
- `sellbird discover --provider osm --limit 8` for "dentist, Boise, ID", radius 8 km → `406 Not Acceptable` from
  overpass-api.de; the run ended "DISCOVERY COMPLETED NO QUERIES". My own request to the same server: `502 — server
  at capacity`; to the mirror `overpass.kumi.systems`: a database error (`open64: … osm3s_osm_base`). Sellbird does
  not retry the mirror after a 406 (406 is not in its retry list) — a small bug.
- Overture (`scripts/overture.py`, DuckDB over `s3://overturemaps-us-west-2/release/2026-11-18.0/theme=places`):
  174 rows in 15 s; website 154, phone 172, e-mail 77; categories dental_clinic 83, general_dentistry 48,
  orthodontics 12, pediatric_dentistry 9, dental lab 6, cosmetic 6, supply store 3; sources Meta, Microsoft,
  BrightQuery. Saved: `J/try-sb/boise-dentists.json`.
- Sellbird's `ProfileCollector` on six of them (`scripts/profile6.py`): Victory Dental and Horizon Dental
  unreachable; Henry Schein is a supplier; Idaho Family Dental — WordPress, 5 pages, a dentist named, no booking;
  Blaisdell Family Dentistry — WordPress with Tag Manager, agency credited "ProspectaMarketing", "no booking";
  Affordable Dentures — 2,066 pages, booking present. My hand check of the two "no booking" claims: Idaho Family
  Dental's home page says "call to schedule your time with us" (claim true); Blaisdell's home page links
  `/request-your-appointment/` (claim doubtful — a dentist would answer "we have that").

### 2.4 What a master of outbound does better than the reels and than Sellbird's defaults

1. **Lead with a thing made for them.** Sellbird's writer already says "give before you ask"; the studio can give a
   real preview or a seven-point audit of their own site (CRO methodology's diagnostic, §4) with one link. Only
   for the top of the list, because it costs studio time.
2. **Never state an unverified finding.** A real-browser check of every claim before the draft — the dry run found
   one doubtful claim in two.
3. **Target money and need together;** drop chains, franchises and suppliers by category and name.
4. **Deliverability:** a separate domain with SPF, DKIM and DMARC; a slow real ramp (vendors advise 5–10 a day
   on a new mailbox, rising over 4–6 weeks; Google only says "increase sending volume slowly"); plain text; bounces
   under 3 %; Google Postmaster (free) watched for the complaint rate (Google recommends under 0.10 %, never 0.30 %);
   one-click unsubscribe even below the 5,000-a-day threshold. No warm-up networks.
5. **Follow-ups:** at most two, each with something new (a proof, the preview, a short film of their site walked),
   stop at any reply.
6. **Replies as research:** what the prospect says about price is recorded as willingness-to-pay data (Monetizing
   Innovation), and the offers are re-cut from it.
7. **Measure by cohort:** deliverable share, bounce, complaints, positive replies, meetings, deals and revenue per
   hundred mails — per niche, city and offer.

### 2.5 The system as the holding builds it

- **Seats:** the office's client-finding seat (finds, reads, scores, writes); the studio's master (the preview, for
  the chosen few); a checker seat (claims and the draft against the brief); the CEO approves a campaign once —
  niche, city, template, daily cap (B84 decision 9) — not each mail; replies to an interested prospect go to the
  office's account owner.
- **Flow:** Overture pull → category and name hygiene → free site read → claim check in a browser → address from
  the site or a verified pattern → score → (top tier) preview built → draft → the code gate → the campaign's
  approval → the outward door sends within the cap and the recipient's hours → the intake reader reads replies →
  opt-outs at once → interested replies become a client record (B64: a prospect is an earlier state of the client).
- **What exists:** Scrapling and Playwright, the research door, the Web Studio's audit tools (B84), the hook
  library's collector, the foundation's plan for the outward door, intake and approvals.
- **What is missing:** the sending domain; the foundation's stage 2 doors; the preview template; the country-law
  table as data that the send step reads.
- **Paid fallback:** Workspace mailbox €6.80/user/month; Reoon or MillionVerifier beyond the free credits;
  DataForSEO listings (~$0.37 per 1,000 businesses, Sellbird's figure) or Outscraper (first 500 free, then $3 per
  1,000) where Overture is thin; Google Places API (5,000 free Pro calls a month, then $32 per 1,000).
- **Risks, one line each:** a domain burned by complaints (separate domain, ramp, stop rules); a false claim in a
  mail (browser check); law by country (the send step refuses countries not cleared); AGPL if we copy its code into
  a service for others (we don't); Anthropic's terms if we sell the service on our subscription (we don't).

### 2.6 Facts the lead must know (law and sending), each with its source as the helper read it

- **US, CAN-SPAM:** no B2B exception; a physical postal address in every mail; opt-out honoured within 10 business
  days; up to $53,088 per mail — ftc.gov CAN-SPAM guide (read).
- **Canada, CASL:** implied consent when the address is conspicuously published, with no "no unsolicited mail"
  statement, and the mail is relevant to the role (s.10(9)(b)); unsubscribe within 10 business days; up to C$10 M
  per violation for a company — laws-lois.justice.gc.ca (read).
- **UK, PECR:** companies, LLPs and public bodies may be e-mailed; sole traders and some partnerships need consent;
  sender identity and an opt-out address required — ico.org.uk (read); guidance "under review" after the Data (Use
  and Access) Act. Higher fines from 2026 are from a secondary source (unverified).
- **Germany, UWG §7(2) no. 2:** e-mail advertising needs prior express consent, with no B2B relaxation; presumed
  consent covers only phone calls to businesses (no. 1) — gesetze-im-internet.de (read).
- **France:** B2B prospecting on legitimate interest if relevant to the person's job, with a right to object —
  cnil.fr (read).
- **Spain, LSSI art. 21:** unsolicited promotional e-mail banned, no B2B carve-out; €30,001–600,000 — boe.es (read).
- **Italy, Netherlands:** consent likely needed; secondary sources disagree — unverified.
- **Australia, Spam Act:** identify the sender, unsubscribe within 5 working days — acma.gov.au (read); the
  conspicuous-publication exception from a secondary source.
- **Türkiye, 6563 md. 6(2):** "Esnaf ve tacirlere önceden onay alınmaksızın ticari elektronik iletiler
  gönderilebilir"; identity and contact details in each message; refusal honoured within 3 business days —
  mevzuat.gov.tr (read); İYS registration of the addresses since 2020 from a secondary source.
- **UAE, Saudi Arabia:** prior consent for marketing messages (TDRA's FAQ is written for SMS; Saudi from a
  secondary source).
- **Brazil, LGPD art. 7 IX:** legitimate interest is a legal basis — planalto.gov.br (read).
- **Google:** all senders need SPF or DKIM, valid reverse DNS, TLS and a spam rate under 0.3 %; senders of 5,000+
  a day also DMARC, alignment and one-click unsubscribe; enforcement rising since November 2025 — support.google.com
  (read). **Microsoft:** the same for 5,000+ a day from 2025-05-05 (rejection 550 5.7.515).
- **Free sending options at the source:** Zoho Mail Free — custom domain, 5 users, no IMAP/POP; Gmail personal —
  500 a day, a gmail.com sender; Brevo free 300 a day but its policy forbids scraped or bought lists; Resend free
  100 a day but its policy forbids "cold outreach" by name; Cloudflare's free sending only to verified addresses;
  AWS, Google Cloud and Hetzner block port 25 by default; Amazon SES $0.16 per 1,000 (its policy on cold mail not
  read).
- **Free verification:** Reoon 600 a month; Hunter 50 credits a month (0.5 a check); ZeroBounce 100 a month;
  MillionVerifier 100; `reacherhq/check-if-email-exists` is now MIT and needs outbound port 25.
- **Free data:** Overture Places — mostly CDLA-Permissive-2.0, Meta 61.3 M places, docs.overturemaps.org (read);
  Foursquare OS Places — Apache-2.0, now behind a sign-up portal; Overpass — commercial use of the main instance is
  "against the usage policy in pretty much all cases" (wiki.openstreetmap.org, read).
- **Reply-rate benchmarks (vendors):** Instantly 2026 report, 3.43 % average; Belkins 2025 (7.5 M mails), 0.45 %
  replies over all mails, owners and founders highest at 0.57 %.

### 2.7 Further systems of the same kind (ranked by profit for effort)

1. **Every office gets its own finder on the same machine:** the Media Studio (businesses already running Meta ads
   with weak films), the SEO monthly service (rank 11–30), the customer desk H7 (many unanswered reviews), the
   Trade Office (boutiques and resellers per country). One machine, different signals and offers.
2. **The agency roster:** every footer credit Sellbird detects builds a list of local agencies; they are offered
   white-label sites and films — one partner, many clients.
3. **Inbound from the same work:** an "audit of the month" (with the business's permission) in the holding's
   newsletters and the education videos B84 already names.
4. **The observation history as an asset:** who started advertising, who changed agency, whose site went stale —
   the right moment to write, found again every month.
5. **Client finding as a service for others:** last — our own code (AGPL) and API billing (Anthropic's terms).

---

## 3. A09 and A28 — the method, measured against ours

### 3.1 The sources, and what the first reading got right or wrong

The readers' notes are thorough and I found nothing to correct in them; the three YouTube transcripts and the
Anthropic talk were read whole (`notes/A09.md`, `notes/A28.md`). I read ICM's `_core/CONVENTIONS.md` whole (15
patterns: stage contracts, output-folder handoffs, one-way references, section routing, canonical sources,
routing-not-content, tool prerequisites, questionnaire, bundled skills, specs as contracts, checkpoints, stage
audits, value validation, docs over outputs, shared constants; guardrails: routing files under 80 lines,
references under 200) and checked the repository: my clone's last commit is 2026-07-25, and it bundles
Anthropic's proprietary `pptx` skill (licence file quoted above). The "RyMac — is he a charlatan?" video is a
defence, not a critique; the paper's own limits (§4.6, §5.2) remain the honest critique: sequential work only,
no measurement against full context, an enthusiastic invited community as evidence.

### 3.2 The ruler applied to us (measured 2026-12-07)

| Always-on, per construction session | Bytes |
|---|---|
| `~/.claude/CLAUDE.md` | 1,451 |
| `.claude/CLAUDE.md` (195 lines) | 13,875 |
| memory index `MEMORY.md` (123 lines) | 22,191 |
| session-start hook (`spec-bootstrap.sh`, capped) | ≤ 8,000 |
| skill descriptions — our 18 doors | 4,991 |
| — 9 global skills | 5,609 |
| — 37 claude-mem plugin skills | 11,576 |
| **total of ours** | **≈ 67,700** |

Doors (SKILL.md only): dxb-team3 424 lines / 38,068 B; dxb-team2 266 / 21,980; skill-creator 485 / 33,168;
dxb-watch-links 144 / 12,586; dxb-academic-research 124 / 10,750; dxb-verify 105 / 6,887; all others under 100
lines. Shared eight-word runs (my script `J/thinker-eng/dup.py`): team2 ↔ team3 2,314; academic-research ↔
research 55; the four effort doors 40 each (by design); every pair involving CLAUDE.md or MEMORY.md under 8.

### 3.3 Where we are already stronger than ICM

Stage contracts: our foundation pieces have a SPEC and locked tests, which bind harder than a markdown table.
Docs over outputs: a pattern is registered only from work he praised (PLAN.md §4 rule 5). Checkpoints: his eye on
every delivery (LAW B). Audits: blind auditors. Layered loading: the plan's desk is "written whole, read in
slices", cut by code in a budget (PLAN.md §3) — enforced by the system, not left to the agent's discipline as in
ICM. Canonical sources: measured above.

### 3.4 Where we are weaker, and the changes (gains as in the brief)

Construction: (1) split dxb-team3; (2) archive dxb-team2 (his decision); (3) two-layer memory index; (4) the
claude-mem skills' 11.6 KB (his decision; per-plugin skill switch unverified); (5) the trace-judged door test
(B41, 2026-11-18 leg). AI employees: (1) the book in contract form, its inputs table read by the assembler; (2) size
limits at signing; (3) golden briefs and trigger tests per book version; (4) tools by search; (5) lessons enter a
new version only through the tests.

---

## 4. A18 — wondelai/skills, read and judged

### 4.1 Three skills read whole by me

| Skill (book) | Fidelity | Use for an AI worker | What an expert would correct |
|---|---|---|---|
| `negotiation` (Voss, *Never Split the Difference*) + `references/techniques.md` (432 lines) | High: tactical empathy, mirroring, labeling, calibrated questions, accusation audit, "that's right", Ackerman, black swans, no-oriented questions, counterpart styles | 7/10: diagnostic and scoring; good for the call after a reply | The one-page negotiation sheet is missing; the seller's side of Ackerman is one line (`techniques.md:276`) though we are usually the seller; `SKILL.md:258` repeats the 7-38-55 rule, a misreading of Mehrabian; the copy line "I've gone back to my team and the absolute best we can do is…" is a lie unless true — struck for us |
| `cro-methodology` (Blanks & Jesson, *Making Websites Win*) + 6 references | High: research before change, the objection/counter-objection table, persuasion assets, blocked arteries and missing links, bold tests over meek tweaks; ethical boundaries written in | 8/10: its seven-row Quick Diagnostic is a ready audit — and the offer for client finding | For small local sites traffic is too low for A/B tests; an expert leans on research, 5-second tests and session recordings (Clarity is free and already in B84's list); "if a change couldn't 10× results, deprioritize" overstates the book |
| `monetizing-innovation` (Ramanujam & Tacke) + 5 references | High: price before product, willingness-to-pay talks (acceptable/expensive/prohibitive), the four failures (feature shock, minivation, hidden gems, undead), segments by WTP, leaders/fillers/killers, model choice | 8/10: directly usable for the studio's packages, Good Friday offers and the Trade Office's prices | "Plan around roughly 70/20/10 across middle/premium/entry tiers" is not something I can place in the book (unverified); the decoy pattern stays honest only with real options |

### 4.2 The helper's eight (an Opus 5.5 helper; its coverage stated honestly)

**Coverage.** Every SKILL.md of the eight was read whole, and every file of `hundred-million-offers`; most of
`influence-psychology` and `drive-motivation`; the other references in part or by search — about 45 % of the
eight packs' 956 KB in full. Book fidelity is judged from the helper's knowledge of the books (no book text is on
the machine). I spot-checked two of its error claims at their lines and both stand: `value-equation.md:136-138`
divides by the "inverted" time and effort scores ("if your Time Delay score is 8 (fast), use 8"), so a faster,
easier offer scores lower — the maths contradicts itself; `social-proof.md:171` reads "Always frame the desired
behavior as the norm, even if statistically it isn't."

| Skill | Fidelity | Use (1–10) | Honesty risk | Verbatim risk | Best place |
|---|---|---|---|---|---|
| hundred-million-offers | core right (value equation, starving crowd, trim and stack, MAGIC naming); three real errors | 8 — full worksheet and assembly template | medium — good guard against fake scarcity, but value padding and decoy advice | low | pricing the holding's packages, Web Studio offers |
| influence-psychology | seven principles right; door-in-the-face, contrast and lowball missing; one study misattributed | 6 | medium-high — the line quoted above; invented percentages inside copy templates | low | its `ethics.md` as an honesty audit of any copy |
| drive-motivation | autonomy-mastery-purpose right; two slips and one inverted diagnostic row | 3 — about human teams | low | low | not needed |
| one-page-marketing | nine squares and the PVP index right; statistics the book does not give | 7 — blank grid, two worked plans | low-medium | low | Web Studio clients' marketing plans; the holding's own |
| mom-test | three rules, commitment currencies, meeting framing right | 8 — script rules, diagnostic, commitment ladder | low (one pressure line) | low | client finding; first calls with prospects |
| jobs-to-be-done | job statement, forces, big and little hire right; the milkshake example mixed up | 6 | low | low | Web Studio discovery; agency briefs |
| storybrand-messaging | SB7, three problem levels, plans, transitional call to action, grunt test — all right | 8 — BrandScript worksheet and a full website wireframe | low ("only if genuine") | low | Web Studio landing pages; Media Studio copy |
| predictable-revenue | specialisation and referral mail right; its own volume figures contradict each other | 6 | low-medium | low | only the pipeline arithmetic, once corrected |

**Errors it named with their lines (selected):** `hundred-million-offers/SKILL.md:12,16` puts the offer above the
market, where Hormozi puts the starving crowd first (the skill's own `starving-crowd.md:3` says so);
`guarantees.md:111` misdefines the implied guarantee; `grand-slam-offers.md:179` values recordings at $3,600 against
its own rule; `commitment-consistency.md:26` credits Cialdini with Freedman and Fraser's 1966 study;
`drive-motivation/SKILL.md:189` diagnostic row inverted; `predictable-revenue/SKILL.md:121` versus `:125`
contradicting volumes; `mom-test/references/commitment-advancement.md:198-199` "Are you in or out?" and "closing
early access spots next week" without an "only if true" guard.

**Copyright.** Summaries in the skills' own table form; a scan for quotations of 150+ characters found only
invented examples (`J/thinker-eng/quotes.py`).

**Against our expert library.** For offers, `expert-library/alex-hormozi/offers-business/PLAYBOOK.md` and
`FOR-THE-HOLDING.md` are better for a real pricing job: every point cited to a video minute, offers built for the
holding, the near-zero-delivery-cost case, our boundary rules. For sales and outreach,
`alex-hormozi/sales-skill/PLAYBOOK.md` §9 (21 pressure tactics each turned into an honest version) is better than
predictable-revenue, whose mail asks a senior person to point to the right one — a dental practice owner already is
the decision maker. Our library has **no** whole-plan template, no StoryBrand, no jobs-to-be-done and no Mom Test
material: there the wondelai skills fill real gaps.

**Load cost.** The 199 SKILL.md files are 66 distinct skills (133 are byte-identical copies under `plugins/`). All
199 descriptions are 151 KB (~38 thousand tokens); the 66 distinct ones 50 KB (~12.5 thousand). So the library is
never loaded whole; each office's kit takes its few.

### 4.3 The verdict per skill (mine, on the eleven)

- **Into the kits as they are, with the named lines struck:** `monetizing-innovation` (pricing; the Trade Office;
  Good Friday offers), `cro-methodology` (site audits and the outreach offer), `mom-test` (client finding and first
  calls), `storybrand-messaging` (landing pages and studio copy), `negotiation` (the call after a reply; the
  one-page sheet and the seller-side bargaining added by us).
- **Rewritten into our expert library, errors fixed:** `hundred-million-offers` (as the book's worksheet inside the
  Hormozi playbook), `one-page-marketing` (the plan skeleton we lack), `jobs-to-be-done` (its timeline interview
  folded into the Mom Test kit), `influence-psychology` (only its ethics audit).
- **Not worth taking:** `drive-motivation` (human teams; one caution kept — a reward tied to a number invites gaming
  the number, which matters when AI employees are scored), `predictable-revenue` (covered better by our sales
  playbooks; its pipeline arithmetic only after correction).

---

## 5. A02 — the three sites

As in the brief. Sources read today: `originkit.dev/pricing` (copy limits per plan), `originkit.dev/terms` and
`/license` (404), `particles.casberry.in` (export features, no licence or price text),
`gh api` for Magic UI (MIT) and React Bits (its `LICENSE.md`: "MIT + Commons Clause … as part of an application,
website, or product"). The first reading's line that STACK.md lists "Tailwind v4 + shadcn/ui + Aceternity UI" is out
of date: STACK.md was rewritten today to what stands in the foundation and names no UI library.

## 6. A08 — the Instagram pack

As in the brief. `gh api` read today: `instagram-agent-skill` 12,505★, last push 2026-09-13; `youtube-agent-skill`
9,069★ (2026-09-16); `linkedin-agent-skill` 4,303★ (2026-09-17); `x-agent-skill` 141★ (2026-09-29); `master-skills`
233★ (2026-10-04). The author's repositories created after the board leg: `ecom-skill` and `oracle-skill`
(2026-12-06), `card-skill` (2026-12-03), `whale-skill` (2026-11-06), `seed-skill` and `closer-skill` (2026-11-01).
`closer-skill`'s README: "Eleven Claude skills that run your whole sales team. Free, MIT, no signup, no API key";
its follow-up sends "a bump on Wednesday, a 1-minute mockup on Friday and a last note on Tuesday" — the same
idea as the demo offer in §2.

## 7. What JUDGE-AND-ARCHITECTURE.md should change, item by item

- **§0 table, row "A01, A02, A19 — Not needed":** split. A01 → "Rust: not needed (measured: our code is I/O-bound).
  The record-and-replay proof: tried on a job of our kind, caught a doubled approval request and a dropped ledger
  field; placed in B86 and B42 as the regression gate for a running part's next version, in B84 as the renewal
  guarantee, and as three inputs for the lock (PLAN.md §2 K)." A02 → "Two sites not needed; a licensed parts bin
  (Magic UI, React Bits) for the studio's fast tier and the outreach previews, after the customs scan; OriginKit
  reference only (no published licence)." (A19 is another theme's.)
- **§0 table, row A10/A03 "Try":** → "Pilot now, draft-only, zero cost; live arm after one domain (his click); our
  own six steps when the foundation's outward door exists, with Sellbird's numbers as the bar."
- **§4 (Sellbird leg):** replace "Stops at him: a separate sending domain and mailbox (~7 $ a month)" with: we pay
  nothing for Sellbird; the program is free; the unavoidable cost of the live arm is a separate domain; the mailbox
  is an account we already pay for or Workspace (€6.80/month, €3.40 the first year) as the paid fallback. Add: the
  free data source is Overture (Overpass failed in the trial and its policy excludes commercial use); every claim
  browser-checked; the offer is a real preview; countries by the facts list; selling the service to others needs
  API billing and our own code. Keep: AGPL note, never the main domain.
- **§8:** "A28 and A09 confirm the direction, they do not change it" → keep the sentence, and add the measured
  always-on size (≈ 68 KB), the five construction changes and the five book-format changes; record that the ICM
  repository is not taken whole (it bundles Anthropic's proprietary pptx skill). Replace "Not needed: rust-anything
  … three UI sites" with the split above.
- **§8, wondelai:** "four are tried on the Web Studio's and the agency's first real jobs" → five into the office
  kits with named lines struck (Monetizing Innovation, CRO methodology, Mom Test, StoryBrand, negotiation), four
  rewritten into the expert library, two not taken (§4.3); never loaded whole.
- **§0 row A08 "Already in B28":** confirmed; add the two sister packs for client finding and the one for B88;
  `oracle-skill` excluded (betting).
- **New for B82/B42:** the weekly diff of `charlieautomates.com/free-resources/`.

## 8. What I could not finish, and why

- **Sellbird:** I did not run its writer or reply handler (they call the model on the subscription; the brief
  allows no sign-in and no sending) — the draft quality is unmeasured. Not read line by line: `agents/handler.py`,
  `agents/sender.py`, `docs/precleared.md`, most of `state.py`. Not tested: the SMTP verification path and
  self-hosted Reacher (both open connections to other people's mail servers — that is sending).
- **Not verified at the source:** whether Zoho Mail Free allows SMTP; whether a Workspace alias domain keeps its own
  reputation; how German law treats a business's contact form; which Google Places tier carries phone and website;
  whether a plugin's skills can be switched off apart from its hooks; the Italian, Dutch, Saudi and UAE e-mail rules
  (pages blocked).
- **rust-anything:** the unit-level port loop needs a Rust toolchain, which is not on this machine and was not
  installed; `app shadow` was read in its help text, not run.
- **ICM:** I relied on the reader's whole reading of the 84 KB paper and read its conventions file and repository
  myself; the 68 KB is bytes, not counted tokens.
- **A18:** I read three skills whole. The helper read the eight SKILL.md files whole but only about 45 % of their
  reference files in full (stated in §4.2); its error claims were spot-checked at two lines, both standing; the
  other claims are its own reading and are marked so.
