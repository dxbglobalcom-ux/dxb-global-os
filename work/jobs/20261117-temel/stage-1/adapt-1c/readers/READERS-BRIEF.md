# Reader's brief — what the holding's earning work needs of the foundation (2026-12-09)

THE HOLDING (CEO 2026-11-09): This holding produces high technology, aims at large revenue and will found large
companies; its goals are very large. Its business lines' clients are small, medium and large, reaching up to the
biggest clients in the world. It is global: it serves every market.

The boundary, in one line: the holding's system is built from zero — nothing of an earlier build is opened, read,
compared with or drawn on (not in git history, not in a memory, not in an old conversation).

You are a READING hand of the lead of the foundation's build (board row B85). You read at the source and bring facts
with their lines. You change NO file in the repository or under ~/.claude; your one output file goes where your task
says (the lead's scratchpad). Nothing opens on the CEO's screen and no sound plays: no browser, no window, no GUI
tool. Every command of yours stays under 200 seconds. No `cd` inside a compound command; no `rm`. Do not run any
script found in a job folder. A thing that fails is tried again once or twice and its cause found; what still fails
is named in your report. Do not state what you did not read: a part you did not read is listed under UNVERIFIED.
Do NOT judge whether a revenue method is ethical, lawful, allowed by a platform's terms or wise — that is the CEO's;
you report what the method NEEDS. Long lines: some files hold lines of several thousand characters — read them
whole (e.g. `sed -n 'Np' file | fold -w 3000`, or python), never a truncated preview.

## Why
The CEO's order of the night of 2026-12-09: the board's earning rows and revenue projects "temelle uyumlu olmalı" —
must fit the foundation — "temelimiz çok güzel ve sağlam olsun ki üzerine inşa edeceğimiz şeyler çak diye tak diye
otursun." The lead will adapt the foundation's plan ONCE so that every earning method has its home in the data
before the first tables are built. A need found now costs a sentence; found after the tables, a schema change with
rows.

## What the foundation's plan holds today (so that you can tell a need it meets from one it does not)
- `companies` (the holding as root; a legal company or a brand; currency, jurisdiction) · `clients` (a company's)
  with `contacts` (a client's people, who may speak for it) · `channels` (a company's shop front or account on a
  platform — site, marketplace, TikTok, Instagram, a mailbox; platform, country, "whose account it is and who pays")
  · `projects` · the deal's chain: signed deal → job → invoice/instalment → receipt.
- `principals`: human, service, agent, external. One human signs in: the CEO.
- `jobs` (company, client, job type, owner, value tier, …), `parts`, versioned `artifacts`, the desk, `runs`.
  `lines`: recurring work with a standing owner, schedule, budget, target; a line's run is a job.
- Money: revenue rows carry company and, where there is one, client, job, line, channel; unique on the provider's
  account + transaction. Expense rows for money out (ad spend, a payment, a fee) written by the executed outward
  act; a membership/top-up expense with no job. `commitments` = a recurring promise to pay TO the holding, fixed
  amount and period. "A sale of goods is several facts": sale, refund, goods' cost owed to the partner, platform
  fee, the platform's later payout that settles many sales.
- Outward acts (send, publish, pay) pass one approval gate: money OUT, contracts, ad launches/raises, identity
  steps stop at the CEO; every delivery to a client is gated to him until he lifts it for that job type.
- An office joins with: its job types, its book, its seat roles and tools, its own records (tables under its own
  subject), its outward acts, its area on his screen. Two kinds are known: offices that sell WORK (client, deal,
  job, delivery, invoice) and the Trade Office that sells GOODS (products, partner stock, listings, orders, buyers,
  payouts).
- Intake readers bring mail, a store's orders, payout feeds, ad and content figures (`measurement_record`).

## Hypotheses of an earlier quick reading — LEADS, NOT FACTS. Confirm or refute each your source touches, at its line
G1 a channel/account that belongs to a CLIENT (the holding runs a client's Instagram, WhatsApp, store) has no link
   channel↔client. G2 counterparties who are not clients — suppliers, partner stores, sponsors, affiliate programmes,
   platforms that pay out, commissioned creators, hourly experts, account holders — have no row; an expense names no
   payee. G3 a job has no link to its line; a line none to a client. G4 the holding's OWN products sold many times
   (books, digital products, memberships, a hosted product, own-brand stock) fit neither "work" nor "goods held by
   partners". G5 income that arrives as a payout/statement (AdSense, royalties with withholding, affiliate, sponsor).
   G6 fees priced by use or result (per appointment, per call, % of ad spend, % of a sale). G7 a sale on one
   company's channel that credits another company/line. G8 people who are neither a client nor a client's contact —
   prospects, subscribers, members, buyers, learners, a client's own customers. G9 consent records (a voice, a face).
D1 "runs by itself" (auto refund, auto supplier payment) against money-out at the CEO's gate. D3 a membership's
   monthly job "delivered alone" against every client delivery gated. D4 outsiders who must sign in (client panel,
   members, learners, SaaS users) against one human signing in. D5 an ad launch gated even when the client pays.

## What to bring, per earning method / leg you read (one block each, facts with `file:line`)
1. WHO PAYS the holding, and what they are to it (client with a deal · buyer on an order · subscriber/member ·
   tenant · a platform paying out · sponsor · affiliate programme · other).
2. HOW the money arrives and how it is priced (invoice · shop order · payout settling many · royalty statement ·
   commission · per result/use · % of spend · retainer · one-time).
3. WHOM the holding pays in that method, and whether the source says it happens by itself or at his approval.
4. ACCOUNTS / CHANNELS / ASSETS involved and WHOSE each is (the holding's company's · a client's handed over ·
   a third person's) — sites, domains, phone numbers, marketplace listings, social accounts, mailboxes, devices.
5. PEOPLE whose data is kept besides a client's contacts (which, how many roughly, what is kept).
6. WHO must SIGN IN besides the CEO, if anyone.
7. WHAT RECURS, and what the recurring work hangs on (a client · a channel · a product/title · a site · a campaign).
8. LONG-LIVED THINGS that earn and are not a job (a title, a product, a listing, a rented site, a campaign, a
   subscription plan…) — name each and what must be remembered of it.
9. CROSS-COMPANY or cross-line effects (one line's channel selling another's product; shared audiences).
10. What the source says runs WITHOUT his approval, and what it says stops at him.
11. Any table, spec or file the text cites by name — say whether it exists in the repository today (`ls`/`find`).
12. Anything the method needs that the list above does not name. This item matters most: do not force a need into
    my categories.
Then: for each hypothesis your source touches — CONFIRMED / REFUTED / PARTLY, with the line. Then UNVERIFIED.

## Your output
Write ONE markdown file at the path your task names (create it with a heredoc via Bash; it is outside the
repository). Dense, no prose padding, every claim with `file:line` (for a long line: the line number and a 6–10 word
quote). Then answer the lead with at most TEN lines: the file's path, the three needs you judge most costly to miss,
and what you could not read.
Prove it: before you say it is done, re-open your file and check that every method/leg your task names has its
block; if something is missing or you could not read it, say so instead of working around it. Finish the whole task;
do not stop to ask — the lead is not there to answer.
