# Audit of adaptation [1c] — blind, read-only

Nothing was written into the repository. Paths: `PLAN` and `BUILD` are the adapted files under `adapt-1c/blind/`; `REV` is `.planning/research/REVENUE-OPPORTUNITIES.md`; `KAGIT` is `20261130-outlet-euro/KAGIT-TR.md`; `ORTAK` is `yeniden-2026-12-01/ortak-hesap-ve-odeme.md`.

**Not read, so nothing below rests on it:**
- The board file itself; rows were read from their row files.
- B43:121–377 and B84:342–515; B64.
- The Trade Office's four `oe-*.md` files and the `tur2-*` files.
- Readers R1, R2, R4, R5 beyond searches; R3 was read from line 228.
- PLAN §3, §4, §7–§9, §11.
- `foundation/contracts/the-chain.md` §9, so the new §12 row is UNVERIFIED against its source.
- The approvals ledger entry for the 2026-12-09 order.

---

## PART 1 — conditions and risks

Written before the adapted plan, WEIGHED.md or the readers' records were opened; repeated here unchanged.

**What the foundation must hold so these methods sit without a later change to its first tables**

1. **Who pays is not always "a client of a job."** The sources' payers are: clients (H5–H9), tenants (H1), sponsors and advertisers (H4, H2), platforms that pay by statement (Amazon, Etsy, AdSense, a merchant of record, affiliate programmes), partners who collect in their own name and pay later (`ortak-hesap-ve-odeme.md:22`), consumers buying goods, members (4.99), and buyers of an asset (a directory sold at ~3× revenue, #18). A money row that requires a client and a job cannot book most of these.
2. **Who is paid is not only a supplier of tools.** Stores holding the goods (KAGIT §9: "the agreed price of a collected product is paid to the store"), refunds to buyers ("at once, does not come to you"), platform fees and withholding, outside creators on commission, a tax adviser.
3. **One party, several relationships, more than one company.** A directory business is a prospect of H5 and H7 (#18); the membership is "the shared client account of H5, H6, H7 and H9" (#23); one tenant rents several sites; a partner is account owner, collector and debtor at once. Party identity must be separate from the relationship, and the relationship must carry the company.
4. **The line between a person held as a record and a crowd held as a number** must be decidable for: Outlet Euro buyers (order, refund, 14-day return), marketplace buyers the holding never sees, H1 callers (number and recording sent to the tenant), a client's leads on the H7 desk (per-appointment fee depends on each one), newsletter subscribers, intake applicants with a consent step and a delete code, paid-community members, imported dormant lists.
5. **Accounts: owner ≠ operator ≠ payee.** Brand → country → platform (KAGIT:14); partner-owned stores run through sub-accounts; clients' own ad accounts, calendars, numbers; payment accounts; tracking numbers that move from tenant to tenant; 300 farm accounts. Needed from day one: owning party or legal entity, operating company, country, platform, payout destination, health. Secrets never in the row.
6. **The seller of record is not the OS "company."** "The selling company is not the Lithuanian company" (KAGIT:43); where the publishing company sits changes withholding (#19); a merchant of record sells in its own name. Invoice numbering without gaps is per legal entity (B05).
7. **Money shapes the sources actually use:** gross, fee, withholding, tax, net; statement period then payout (two events, one revenue); receivable from a partner; refund and chargeback as reversals; expected returns booked on the day of sale (B88); money held but not ours (a client's ad spend); internal work between offices (not revenue at holding level); usage-metered fees (per shown appointment, per call, per ticket, % of spend); multi-currency including non-convertible payouts (CNY to Alipay); deposits (POIZON); periods (rent, membership, annual plans).
8. **What is sold and on what terms:** package, retainer, subscription with an entitlement (one job a month), product version and language, rent of an asset, sponsorship, affiliate link per product (İ3, one by one), price per country and currency. The foundation needs the agreement and the charge basis; the catalogue's craft belongs to the offices.
9. **Assets that earn** (sites, directories, channels, book titles) need an identity revenue can hang on, since they are rented, re-let and sold.
10. **Attribution:** a sale to its film, link, post, channel, order; "a post traced to the paying customer" (B28).
11. **Isolation:** a client's box, the office's cupboard, the holding (B83, 2026-12-07); a partner sees only its own accounts.

**Where the gate is at stake.** The sources already contain rules he approves once: the outreach campaign (B84 decision 9), standard terms and price list, the supplier-payment rule and the refund rule (KAGIT §9), pausing or lowering ad spend. They also contain things that stop at him each time: every site job's delivery (B84 decisions 4–5), each affiliate product (İ3), every account (identity), every contract, "whether a standard fixed-package order completes without him" (B83, 2026-11-23). A standing-rule mechanism is sound only if: the rule is his, registered with his words; it names the class of act, the counterparty scope, a cap per act, a cap per period and a total reserved ceiling; its condition is checked in records at execution time, not at request time; it expires and can be withdrawn; requests in flight are re-checked; and it can never cover contracts, identity steps, the Islamic boundaries or a new class.

**Where such an adaptation usually goes wrong**

- A "home" is a sentence naming a table, never walked leg by leg (statement → payout → refund).
- One polymorphic table (party, channel) whose kind column erases the constraints that kept things apart, especially payment accounts beside social accounts.
- Keys chosen for the agency case (company + client) that the trade and asset cases break.
- Gate softened by wording: "a rule lets it run" without saying whose rule, its bounds, or its withdrawal.
- Internal work and pass-through money counted as revenue.
- His open decisions closed silently; office craft (stock, orders, listings, tickets) pulled into the foundation; promises the foundation cannot keep.
- The plan stops existing once: [1c] sentences contradict unmarked ones, or BUILD.md and PLAN.md diverge.

---

## PART 2 — the audit

### The first question: does every earning method have its home, and is each home right?

**No, not yet.** The direction is right: parties, a held channel, statement income, settlement, price terms and attribution are the shapes the sources ask for. Two defects block signature (A1, A2); both sit in the pieces built next. Thirteen more are fixed in the text now (B1–B13). Some sixteen legs of the sources have no home or the wrong one (section d). The gate is not lifted anywhere by [1c] as written; it is under-bounded in one place (B4) and widened without his word in another (B5).

---

### Class A — the plan must not be signed with these

**A1 · Parties and channels are identified per company; the plan's own example needs them once in the holding.**
- **Claim:** "one row per outside person or organisation per company … the store that also orders a site is one party" (PLAN:133–136).
- **Verdict:** REFUTED.
- **Finding:** The partner store is a party of Outlet Euro, a brand company. The site is sold by "the company that sells — the holding itself today" (PLAN:174–176). Under "per company" that is two party rows. This is the same two-row outcome WEIGHED.md:55–59 gives as its reason for rejecting the alternative shape. The same holds for every platform, programme and bank (Amazon, Meta, Revolut are parties of every company) and for a partner who holds accounts for Outlet Euro and Magicbox (KAGIT:30).
- **Channels have the same fault.** "What a company owns — clients, channels, projects — is unique inside that company" (PLAN:125–126). One real account that serves several brands becomes several rows: the Trade Office's one IBAN (ORTAK:22), one AdSense payout entity (B83:292–293), one Associates account, one Meta developer app (B28:201). Revenue uniqueness is "inside the company" (PLAN:480–481), so one payout can be booked once per brand.
- **The act side is unsaid.** A job of company A publishing on company B's channel is the most common earning leg: the holding's channels and the farm's accounts sell the Trade Office's goods (B83:294–296, B88:96, B89:47). An outward request "hangs on its job, part and company" (PLAN:366–367); [1c] gives the money side (attribution) and not the act.
- **Impact:** Piece 17 fixes the keys. Changing them later re-keys `parties`, `contacts`, `clients`, `channels` and every later column that points at them. The sentence "what the holding earns from and owes to each partner … is read, not reconstructed" (PLAN:511–512) is false across companies.
- **Evidence:** BUILD:249 ("a party unique inside its company"), BUILD:251 ("a holder of another company refused").
- **Correction:** A party and a real account are each one row in the holding. The company-scoped facts are relationship rows: `clients` stays (company, party) and keeps the boundary; a channel has one holder and a use row per company it serves. Revenue uniqueness is on the real account, not inside a company. One sentence states whether a job may name another company's channel and which rule allows it. Tests for piece 17: one store as partner of one company and client of another is one party; one payment account used by two brands is one channel; the same payout cannot book twice.

**A2 · A job without a client is admitted; what "no client" means at the boundary is not said.**
- **Claim:** "A job's client is optional" (PLAN:227); "a job without a client is accepted" (BUILD:277).
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION as a need; the boundary side is missing.
- **Finding:** Every door checks that what a seat reaches "lies inside that job's company and client" (PLAN:199–201). An office's records carry "company and client … by the composite key" and are checked on "company **and client**, for reads too" (PLAN:600–602). Memory entries carry "company and client" (PLAN:470–471). Pieces 22 and 23 were not adapted (BUILD:293–305); their tests still speak only of "another client's desk" and "another client's memory".
- **Scenario:** The Outlet Euro film job (no client) asks for client X's desk or card. If the check is written "job has no client, or it matches", the job reads every client. If written as plain equality, it reads nothing, not even the company's own entries.
- **Impact:** The one boundary every door rests on changes its domain in the pieces built next, with no stated meaning and no test.
- **Correction:** State it in §2 C: a client-less job reaches only client-less rows of its company and what a grant shares; a client's job reaches client-less rows only by grant. Add to pieces 20, 22, 23 and M item 4: a client-less job asking for a client's desk, memory and office rows is refused; a client's job asking for the company's own is refused without a grant.

---

### Class B — fixed now

**B1 · The line between a client and an audience is drawn on the wrong fact.**
- **Claim:** "whoever has work made for them — a job — is a client; whoever buys what was made once for many is a customer" (PLAN:144–146).
- **Verdict:** REFUTED as worded; the outcome the plan wants is right.
- **Evidence:** The plan's own table calls clients people for whom no job is made: the tenant (PLAN:181), the sponsor (PLAN:1605), the buyer of a featured listing (PLAN:1603). The deal chain hangs on a client (PLAN:840–845), so anyone with a deal must be one.
- **Correction:** A client is a party with whom the company has, or seeks, a deal or commitment in its own name. An audience is people known only through an office's order, subscription or list.

Hard cases, and the side each falls on:

| Case (source) | By the line as written | By the table / the right side | Right? |
|---|---|---|---|
| H1 tenant (REV:134–139) | no job → customer | client | Client is right; the line fails |
| Sponsor of a film (REV:188) | made for many → customer | client with a deal | Client is right; the line fails |
| Featured listing bought self-serve (REV:149) | customer | client | Either works; the plan must pick one |
| Magicbox chain market: offer, sample, contract (KAGIT:185) | buys goods → customer | not in the table | Must be a client (contract, receivable) |
| 4.99 member (REV:255) | job made → client | client | Right; see B7 for scale |
| Outlet Euro buyer with a refund (KAGIT:45) | customer | audience | Right, if the refund needs no payee party (B9) |
| A client's leads on the H7 desk (REV:249) | audience in the client's boundary | same | Right |
| H1 caller (REV:140) | audience | same | Right; the recording's boundary changes with the tenant, which is the office's duty to hold |
| Made-to-measure file buyer (REV:175) | work made for one → client, job, his release each | not in the table | Undecided; see B6 |
| Scraped firm (B84:284: "each a prospect in B64's client record") | — | "audience, a prospect when approached" | Right, and it differs from B84:284; name it |

**B2 · The client's state is used as a gate before any door can change it, and two rules activate a client.**
- **Finding:** "No door changes a state here (stage 2)" (BUILD:248). Yet `job_open` "refuses a job for a client still in the prospect state" (BUILD:316) and "a deal signed with a prospect makes that client active" (PLAN:845). At stage 1 a signed deal row can stand on a prospect, and the reception rule (BUILD:98–100) would open that deal's job into a refusal. The membership row says "a prospect until the plan is paid" (PLAN:1601), a second activation rule.
- **Reception rule wording.** It reads "a registered client" and "on that company's channel". After [1c] a prospect is a registered client row, and a client's own inbox is "a channel of the selling company" (PLAN:179).
- **Correction:** The birth door refuses on the fact, not the state: a client job without a signed deal or active commitment is refused unless his rule allows. The state is derived or set in the same door as the deal. The reception rule reads "an active client" and "a channel the company holds".

**B3 · His ruling on work before a deal exists and is not named.**
- **Claim:** "whether work is made for a prospect before a deal stays his rule, shipped closed" (PLAN:1505–1506); reason given: "client-finding at 'not now'" (PLAN:228–229).
- **Verdict:** REFUTED in part.
- **Evidence:** İ6 already allows "a writing sample, a 37 $ sample site and at most five improved photos" (REV:323). "Not now" is about when Y9 is built, not what is allowed.
- **Correction:** Name İ6 as the rule's first content, seeded for his look with the rules at stage 2. Shipping closed until then is a safe default; say that it is a default.

**B4 · The standing rule does not lift the gate; it lacks the bounds money needs.**
- **Claim:** One mechanism, his door only, none in force (PLAN:407–416).
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION. No [1c] sentence lets an act run without a rule of his; decision 9 (PLAN:1409–1410) is kept.
- **Missing:**
  1. **Mandatory bounds.** The rule "names" bounds; nothing refuses a money rule without a per-act cap and a ceiling. N.6 says it for the card ("a route with no enforceable maximum cannot go on a card", PLAN:786).
  2. **A bound per subject.** One sale is paid to the store once; refunds on an order never exceed its receipt. A second request with a different amount does not "join the first" (PLAN:371–372).
  3. **When the condition is read.** It must be read at dispatch, as the card's authorisation is (PLAN:783).
  4. **Requests in flight.** "What was already executed stands" (PLAN:414) is silent on requests queued, parked or holding a reservation. They must return to gated; the reservation stays until reconciled.
  5. **Which classes can never be covered.** "What the locked rules hold" is listed nowhere in the plan. "The subjects he marks" (core §2) is not in the never-list. If money out is a locked rule, the standing rule contradicts "locked rules … cannot be shadowed" (PLAN:370–371). The plan must enumerate.
  6. **Precedence** between a narrower gate of his and a wider standing rule.
  7. **The rule's version on each request**, so that what he approved is what ran.
  8. **Scope.** The four scope items read as optional; a money rule scoped only by company would be a general spend rule.
- **Two conditions as drafted cannot work:**
  - "A refund of a payment that was received for that order" never holds on a partner-held store, where the partner received it (ORTAK:22).
  - "A sale already collected" must mean settled at the bank and past the 14-day return (KAGIT:44). Otherwise the store is paid for goods that come back, and "what was executed stands".
- **Citation:** KAGIT:195 does not propose the refund "for his one approval"; it says the refund "by your word … does not come to you", with a cap only if he wants one. Quote it as it stands. His yes to §10 g ("a refund stays money out, his, until he decides in that talk") governs.

**B5 · Two gate sentences are not what the sources or the core say.**
- **(i) The customer-desk path.** [1c] lists "a customer-desk path that sends alone" among acts "that stop at him" (PLAN:407–408, 425). The table says "only under his standing rule and the client's standing word" (PLAN:1600).
  - **Verdict:** REFUTED.
  - **Evidence:** The core: "routine outward communication do[es] not" stop at him. B83:212–213: "per client, on the client's word; a promise of money out never sends alone". The unmarked §13 row left this to "named changes to §2 H" at the desk's rank (PLAN:1575).
  - **Impact:** A gate is added at him, against anti-baby-sitting, while §10 t says the gate is untouched.
  - **Correction:** The client's standing word governs; his gate holds only where the reply promises money or a contract.
- **(ii) Each post.** The table says "each post the client's approval and his release until he lifts it" (PLAN:1596; N.9 at PLAN:831–833). B28:70 says "A client's post goes to the client's approval, not to his." His wish says every client delivery waits for his eye until the kind of work has settled (wishes:163).
  - **Verdict:** The plan's choice STANDS by the authority order, but it was made silently.
  - **Correction:** Name the conflict in "What [1c] found" and report it to him in one line.

**B6 · "Released once, on the product's version" is sound for identical copies and undefined for output made per buyer.**
- **Claim:** "The delivery of that released version to each buyer is not a new delivery to a client" (PLAN:662–664).
- **Verdict:** STANDS for the released bytes. The sender delivers "the bytes of the released hash" (PLAN:248).
- **Finding:** The way through is by classification, not by this sentence. N.9 gates "delivery to a client"; a buyer filed as audience is not one. The table files as own products things that generate per buyer:
  - the self-serve tier, a daily brief for one customer (PLAN:1599; REV:286);
  - the made-to-measure file (REV:175);
  - personalised books (REV:178);
  - the listing-set tool (B43:451);
  - the AI Twin (REV:173).
- **Contradictions around it:** N.9 [1c] says a recurring delivery to one party "is a delivery each time" (PLAN:832). The outside front "shows only what an outward act published to it" (PLAN:671–672), so a hosted tool's per-user output has no door at all.
- **Correction:** Whatever is generated for one buyer is a delivery: its hash is not the released one, so the outward door gates it until his standing rule lifts it for that product. An outside front that generates is a named change, not covered by "two doors".
- **Misfiled:** The sold research report (REV:24–28) is a 48-hour report for one firm's decision. It is a client and a job, not "an own product … subscribers an audience" (PLAN:1598).

**B7 · "Line" carries two things, and "only his word opens one" cannot hold for both.**
- **Finding:** A line is the earning method awaiting his look ("proposed lines; there is no second register", PLAN:264–266). It is also the per-client instance ("a client's monthly package … a line", PLAN:262–263; "the monthly job a line's run", PLAN:1601). "Only his word opens one" then puts every member's and every retainer's line at him. That contradicts the core: "steps inside work he started are not asked again."
- **Correction:** The method is one row he opens. A client's instance is born by the deal or commitment under it, with a key to it.

**B8 · What the company agrees to pay a party has no home.**
- **Finding:** Price terms cover "a deal's line, a commitment and a catalogue row" (PLAN:523), the selling side only. The payable is "derived from the sales and the agreed cost" (PLAN:520–521), and the standing rule's condition reads "the agreed price" (PLAN:420–421). No row holds the store's price, the partner's share (KAGIT:196), a creator's commission (B88:96), an expert's rate or a licensor's share. KAGIT:214 leaves open whether the holding buys or takes a commission; the money rows differ in each case.
- **Correction:** A party-side agreement row at stage 3 (party, what for, terms in the same four forms, dates, document), which payables and the rule's condition read.

**B9 · Expenses nobody executes, and settlement, have no writer.**
- **Finding:** Expense rows are written by "the executed outward act" (PLAN:487–489) or when a membership is paid. Platform fees, a partner's commission netted from its payment, withholding, chargeback fees and usage billed in arrears (ad spend, telephony minutes) are deducted by others. A reader may call three doors (PLAN:740–741); [1c] adds settlement and statements without naming a door.
- **Double-booking risks:**
  - One account with an order feed and a statement books twice, because the two uniqueness keys differ (PLAN:480 against PLAN:514).
  - A fee taken once inside "net" and again as an expense.
  - A partner's bank payment booked as revenue instead of settlement.
- **Correction:**
  - Each channel declares the one feed that books its revenue.
  - Statement lines write their own fee and withholding rows.
  - Settlement has its door.
  - A bank receipt from a party with an open receivable is a settlement.
  - Name unallocated and partial settlements.

**B10 · Six facts the money rows need before stage 3's contracts.**
1. **Tax kinds.** Withholding on income is not sales tax; one "tax" column (PLAN:480, 516) makes "net" mean two things and B05's "tax per country summed from the rows" wrong.
2. **The market country of a sale.** One publishing account sells in 18 marketplaces and one store in a hundred countries; the channel's country does not give it.
3. **Exchange difference.** A settlement arrives in a currency other than the rows it settles ("each stays in its own currency", PLAN:521–522; CNY to Alipay, KAGIT:167).
4. **The statement key.** "Account, period, item" collides for one title in two marketplaces or two royalty rates; a collision is silently "a replay".
5. **Allocation.** An undetailed statement (one AdSense line for several channels) breaks "ledger per site is a reading" unless split by a measured share, marked estimated.
6. **One revenue row, one channel.** One tenant's bundled rent for several sites (B83:122) needs split lines for the per-site reading.

Also: an expense row carries no catalogue key, so "small advertisements as expense rows on the title" (PLAN:1604) cannot be read by title.

**B11 · The provision is promised in the table and absent from the money section.**
- **Evidence:** "An expected-returns provision per sale" under "On this foundation" (PLAN:1608). §2 J has no sentence for it. The unmarked row says "a provision … | nothing planned | the Trade Office's own plan … unchanged" (PLAN:1578).
- **Correction:** Remove it from the table (the office's plan owns it), or write it in §2 J as a row kind that never enters realised net.

**B12 · The channel row: one table is usable; four of its facts are wrong or early.**
- **Verdict:** One registry of accounts STANDS AFTER ATTEMPTED REFUTATION. A store, a mailbox, a number and a calendar share what matters at this level: holder, role, payer, country, no credential.
- **What it joins that must stay apart:**
  1. **Seller of record.** On a partner's store the partner sells; with a merchant of record it sells; on Amazon the holding is a publisher. Without this fact B05 cannot tell which revenue needs the holding's own invoice.
  2. **"Where its money lands first — with the company, or with the holder, who then owes it"** (PLAN:152–153). There is a third case: with the holder, and it is the holder's own (a client's payment link or store). Two values would book a client's money as a receivable.
  3. **A payment account's holder is a legal company**, not a brand. The holder domain "the company itself, or a party" has no place for another legal company of the holding.
  4. **"A brand without its legal company refused"** (BUILD:252), while the plan says "not said in any row: which legal company sells Outlet Euro" (PLAN:1623). The first trade brand cannot be entered truthfully. Sources show the seller differing by account (KAGIT:43, :239).
- **Correction:** The legal company is nullable and dated on the brand. The contracting entity is a fact of the channel. "Where money lands" waits for stage 3 with settlement, three-valued.
- **Kind vocabulary lacks:** publishing account, affiliate account, ad-revenue account, merchant of record.

**B13 · Two homes for consent, and a suppression that must be holding-wide.**
- **Finding:** A contact's consent is a `right` (PLAN:165). A subscriber's opt-in is "in the office's records" (PLAN:1583). The opt-out "that stops every later send" is the outward door's (PLAN:1574; B84:482–483).
- **Correction:** Say that the classifier reads one consent-and-suppression source and that an opt-out binds every office and company.

---

### a. The shape

- **Parties, with the client as a relationship and a prospect as its first state:** sound in principle. It gives the prospect the client's boundary and removes the copy at signing. It carries A1, B1, B2.
- **Against the boundary and the keys:** A2.
- **Against desk and memory:** A party that is no client has no key in memory. Later addition is a nullable column, so it is not needed in piece 17.
- **Against the reception rule and the deal:** B2.
- **The one channel table:** B12.

**Missing from piece 17 because a later change touches keys or rows:**
- holding-wide identity of a party and of a real account, with per-company use (A1);
- the holder's domain including a legal company of the holding (B12).

**In piece 17 that should wait:**
- The brand's mandatory legal company.
- "Where its money lands first."
- "What each is to the company as dated facts on the one row." Stage 2 writes "a party's relationships and their doors" (PLAN:1233–1234). Build the party thin now and the relationships as their own table then, rather than restructure rows.
- The prospect state used as a gate (B2).

### b. The gate

- Lifted or weakened without his rule: no (B4, STANDS).
- A class that must never be covered: coverable in theory, because the locked set is unnamed and "subjects he marks" is absent (B4.5).
- Missing bounds: B4.1–B4.8.
- "Released once": B6.
- Widened without his word: B5 (i).

### c. The money — the seven walks

| # | Walk | Missing, double or ambiguous |
|---|---|---|
| 1 | Book on a marketplace: statement with withholding, then payout | Withholding in the sales-tax column; no market country; statement key collides across marketplaces; "gross" undefined (list price or royalty), so the platform's share has no row or two; exchange difference at payout has no row (B10, B9). Home otherwise right: title as catalogue row, platform as paying party, payout as settlement. |
| 2 | Outlet Euro on a partner's store; partner pays later; refund between | Revenue, receivable and reversal work. Missing: whether the holding is principal or agent (KAGIT:214) decides gross or commission; the store's price and partner's share have no row (B8); netted deductions have no writer (B9); an unallocated lump has no home; the bank receipt may book as revenue; the refund rule's condition never holds on this account (B4); a refund after settlement leaves an overpaid store with no clawback. Two different "partners", the store holding goods and the account holder, are written as one. |
| 3 | Agency client pays its own ad bill; share of spend plus fee per appointment | Spend as a measurement and not an expense: right. Missing: restated spend after invoicing (a superseding row, PLAN:742–743) has no credit path; "shown" appointments and the month-end reconciliation (REV:241, İ4 at REV:326) have no confirmed-count state before the invoice; the invoice "names the rows it counted" in an office's table not yet designed. |
| 4 | Lead site, one tenant then another | Right in shape: site and number as channels, rent as a commitment naming the site, earnings by channel. Missing: bundled rent across sites (B10.6); free leads to a prospect before a tenant (REV:138) is work before a deal (B3); the sale leaves no state on the channel and its revenue has no kind apart from recurring income; per-call mails to the tenant are either "a delivery each time" or routine, and the plan gives no criterion (C3). |
| 5 | Film on own channel sells another firm's product by affiliate link | Programme as party, commission by statement, film as attribution: right. Ambiguous: the revenue row has one channel, either the affiliate account or the channel the sale came through; the plan uses both readings (PLAN:479–480 against PLAN:516–517). Missing: the approved product (İ3) is no catalogue row, so "the catalogue row that was sold" is empty and the link's approval has no named record. |
| 6 | Membership with one job a month | Member as client, commitment, job as a line's run, delivery gated until his lift: right. Missing or ambiguous: activation by payment against by deal (B2); a line per member needing his word (B7); two feeds on one provider account (B9); price rows carry no currency, country or segment although the source fixes "4.99 in each country's own currency" (REV:255). |
| 7 | Studio film for the Trade Office's own product | Clean: Outlet Euro's job, no client, cost on it, no revenue, no double count. Depends on A2. "A charge from one to the other is two rows, on his decision (B05)" (PLAN:533–534): B05 holds no such sentence, so UNVERIFIED; a sister company is neither client nor party, so such rows have no counterparty key. |

### d. The table of §13

| Row | Home right? | What the source asks that the row does not carry |
|---|---|---|
| Watches, second brain, retainer | yes | The tender offer is sent in the client's name and "always human-approved" (REV:70); the client's approval is not named |
| Content factory, studio packages | yes | The conflict of B5 (ii) |
| Advertising management | yes | Restated spend (walk 3) |
| Research report, signal, market page | **no** for the report (B6) | The market page is also the first thing sent to a prospect (B83:73) |
| Installs and set-ups | partly | "The client's keys … behind the executor" contradicts "customer secrets are never copied into DXB systems" (REV:108) and "data stays in place" (REV:96); an instance installed in the client's own box (B84:312) is neither a channel nor an outside front; self-serve tier, B6 |
| Customer desk | partly | B5 (i); month-end reconciliation; fee per minute (REV:247) |
| Membership | yes, with B2, B7 | Currency per country; the door "free audit → one job now" (REV:255) is work before a deal |
| Lead sites | yes | Free-lead stage; marked paid links (REV:141) |
| Directories | partly | Lead sales (REV:149); sale of the directory (REV:153) |
| Store and book line | partly | Licensing a title where print does not reach (REV:177): the plan's `rights` are only those "a party gave", never those the company grants; coaching call, event, community, AI Twin, measured file (REV:168–175); the per-order print cost of personalised books (REV:178) |
| Own channels | yes | Walk 5 |
| Web office | yes | Assets "bought in the client's name", licence in the job's record (B84:104, 113): a right held by the client and a reimbursable expense |
| Dubbing | yes | — |
| Trade Office | partly | Magicbox wholesale (KAGIT:30, 185); deposits (KAGIT:197); creators on commission (B8); B11; the row ends "unchanged" while it settles six homes |
| Good Friday | partly | "Never more than one item in ten at once" (REV:314) is not computable from price rows; prices per platform and country live in listings (KAGIT:178) |
| Later list | — | No row exists "until he names one" (B83:35); see f |
| B04, B17, B05 | yes | B05 inherits B9, B10 |
| B89 | contradicts PLAN:1579 | See g |

**Legs with no home in the table:**
- wholesale to chains;
- outbound licensing;
- lead sales;
- sale of a directory;
- marked paid links;
- deposits;
- party-side commissions;
- per-buyer generated products;
- the real-device test lab "a service of its own" (B89:49);
- pre-sale and waiting list of an own brand (REV:291);
- installs inside the client's premises.

### e. What it took away

Beyond the prospect sentence, which §10 s names:
1. **İ6**, not named (B3).
2. **The desk path** placed at his gate, against the core and against §10 t (B5 i).
3. **Wishes:163 chosen over B28:70**, unnamed (B5 ii).
4. **K10's "pending"** for the five 26 July opportunities (B83:55, REV:322) folded into "proposed lines" without a word.
5. **The Trade Office.** "Fable 5.2 plans, designs and architects the office with him" (B88:7), and the unmarked plan says "nothing is claimed of it before" (PLAN:633–634). [1c] fixes six of its homes. That is defensible under his 2026-12-09 order; it must be listed in §10 s as decided for that office, not presented as "unchanged".

**Not changed, checked:** decision 9; decision 10; the identity step; one human signs in; İ3 one by one; his yes to §10 g.

### f. Over-design, and promises the foundation cannot keep

**Designs what should wait or belongs to an office:**
- "From which a campaign's rules are computed" (PLAN:162–163) is Good Friday's craft.
- "A recorded real use" as a right (PLAN:165) is B83's test ledger, not a right a party gave.
- "Tokens by a recorded price list" (PLAN:538) is the price policy B83:138 says is not written here.
- The line's four states and "no second register" (PLAN:264–266) is the revenue cycle's, stage 4.
- The table's "later list" and B04 rows, whose rows do not exist.
- "The promotion of an audience row to a party" at stage 2 (PLAN:1234): audience tables arrive with the offices.

**Promises it cannot keep:**
- "Read, not reconstructed" (A1, B8).
- "The invoice line names the rows it counted", in tables not yet designed.
- "What winning a client cost is the expenses and attempts carried by its row while it was a prospect" (PLAN:534–535): while `job_open` refuses prospect jobs there are no such rows, and an outreach line's runs carry no single client.
- "Nothing is copied at the signing" holds only from promotion onward.
- "It shows only what an outward act published to it", for a project room with comments, a members' chat, a hosted tool.
- "Tried on the cases §13 names for each" (PLAN:1242): §13 names no cases.
- "One mechanism, named once" (see g).
- The table's heading claims every method and each leg (see d).

### g. Consistency — both sentences quoted

1. [1c] "one row per … per company … the store that also orders a site is one party" (PLAN:133–136) against unmarked "the clients they serve … belong to the company that sells — the holding itself today" (PLAN:174–176). → A1.
2. [1c] "The standing rule — one mechanism, named once … an outreach campaign approved once" (PLAN:407, 418) against unmarked "the card's shape is general — one gated request that later requests join … whether an outreach campaign rides it is decided at those rows' ranks" (PLAN:787–788). Two mechanisms for one yes over many acts.
3. [1c] "a customer-desk path that sends alone" (PLAN:425) against unmarked "sending alone per path and client … named changes to §2 H" at the desk's rank (PLAN:1575). → B5.
4. [1c] "an expected-returns provision per sale" (PLAN:1608) against unmarked "nothing planned … unchanged" (PLAN:1578). → B11.
5. [1c] "an account it posts from is a channel" (PLAN:1612) against unmarked "no place is reserved for it here" (PLAN:1579).
6. [1c] "never covers what the locked rules hold" (PLAN:415) against unmarked "locked rules are evaluated first and cannot be shadowed" (PLAN:370–371), with no list of them. → B4.
7. [1c] the statement, settlement and fee rows of §2 J against unmarked "a login that can call one door: `inbound_receive`, the revenue door, or `measurement_record`" (PLAN:740–741) and "the executed outward act writes its expense row" (PLAN:487–489). → B9.
8. [1c] "a deal signed with a prospect makes that client active" (PLAN:845) against BUILD "No door changes a state here" (BUILD:248) and the table's "a prospect until the plan is paid" (PLAN:1601). → B2.
9. [1c] "a recurring delivery to one client … is a delivery each time" (PLAN:832) against the table's "the self-serve tier as an own product" (PLAN:1599). → B6.
10. [1c] "A job's client is optional" (PLAN:227) against unmarked "company **and client**, for reads too" (PLAN:602). → A2.
11. [1c] "The board's rows ask in six places" (PLAN:407): the same bullet lists eight, WEIGHED.md:38 seven.
12. §5's part 29 puts "the rights a party gave" in the library at writer class M (PLAN:1151). A right stops a delivery; it is gate material and should sit with part 10 or 13's writer.

The new §12 row matches BUILD:230–231 in count (five items); its content is UNVERIFIED.

### Class C — older than this adaptation, named only

- **C1** "A company of its own the day he founds one, by one row" (PLAN:176) cannot be one row while clients and jobs carry the company in their keys.
- **C2** Ad spend and marketplace fees written by "the executed outward act" (PLAN:487): the act knows a budget, not the bill.
- **C3** N.9 has no criterion that separates a delivery from routine communication to a client.
- **C4** N.10's chain puts a job between the deal and every invoice; a retainer's monthly invoice has none.

---

## PART 3

### What the brief needs that the adapted plan does not meet

1. "Without a later change to its first tables": not met for parties and channels (A1) or the boundary (A2).
2. "Every earning method … has its home": not met for the legs listed under d.
3. "Each home right": not met for the research report, the self-serve tier, installs in the client's premises, the device farm row.
4. The gate untouched: met for lifting; not met for the desk path (B5); under-bounded for money (B4).
5. Nothing of his changed unnamed: not met for İ6, K10's pending, the wishes-against-B28 choice, the Trade Office's homes.
6. Thin, nothing before its rank: not met in six places (f).
7. The plan exists once: twelve contradictions (g).
8. Money without a missing or double row: not met in walks 1, 2, 3, 5, 6.

### The three things I would change first

1. **Before piece 17's SPEC: make identity holding-wide and the boundary explicit.**
   - One row per real party and per real account in the holding; the company in the relationship and in the use.
   - The meaning of "no client" written into §2 C, with refusals tested in pieces 20, 22, 23.
   - The legal company, "where money lands" and the relationship facts taken out of piece 17.
2. **Harden the standing rule and correct its list.**
   - Mandatory caps for money; a bound per subject; the condition read at dispatch against settled money; withdrawal returns everything undispatched to gated.
   - Locked classes enumerated, with "the subjects he marks" among them; the rule's version on each request.
   - Take the customer-desk path out of his gate; put İ6 and the wishes-against-B28 conflict in front of him in one line each.
3. **Close the money section's open ends in text now, before stage 3 inherits them.**
   - The party-side agreement; a writer for expenses deducted by others and a door for settlement; one revenue feed per account.
   - Tax kinds, market country and exchange difference; the client line redrawn on the deal.
   - Output generated per buyer declared a delivery.
