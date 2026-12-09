# Blind audit — piece 17 contract (the holding's shape)

**Verdict: the contract builds the plan's shape, and every sentence of §2 B that stage 1 owes has a home. It should not go to the test hands yet.** One key is missing (A1), and a set of small SQL changes (B1–B7) would each move the hand-written texts a second time if made after the tests.

Nothing was run and nothing was written. I had no database, so every claim about server behaviour is reasoned from the SQL, PostgreSQL 17 semantics and TRIAL.md. I did not read the locked tests. Short names below: `0010`, `0011` and `SPEC` are the files in the `blind/` folder.

---

## PART 1 — conditions and risks, written before the contract was opened

**What these first tables must hold:**

1. **Companies.** A uuid key that never changes; exactly one root; legal company or brand flagged. Currency and jurisdiction must be empty-able wherever no record gives them (fact 4).
2. **The legal home.** Dated, optional, pointing at a legal company only, at most one in force on a day, readable for a past day, never derived from the tree.
3. **Parties.** The holding's, with no company in the key; a name is not unique; a person's columns can be blanked.
4. **Relationships.** Company, party, kind and dates, several side by side, with a key that an authority can point at with the party in it.
5. **Clients.** One per company and party, with a key that carries the company, so `(company_id, client_id)` on every later table is refused on a mismatch. No state column. The client id must survive prospect → active → former → active again, or memory and the desk split.
6. **Contacts.** A party's people; an authority names one relationship and the database holds that both are the same party's.
7. **Channels.** One row in the holding, unique by platform and the platform's own name; kind; country; a holder that is exactly one of company or party; no credential and no money column.
8. **Uses.** Dated; company, client-or-own said explicitly, role. The client must be of the use's company. A key that later rows (inbound record, source row, line, revenue, measurement) can reference with the company in it.
9. **The chain's rules.** Forward-only, `set local role os_owner`, no range type or extension, marked vocabularies with NO ACTION references, no grant.

**Where a first shape usually goes wrong:**

- A client id without the company in a referenced key.
- A composite foreign key with a nullable column: MATCH SIMPLE silently checks nothing.
- "Own work" said by NULL, plus uniqueness over NULLs.
- Dated rows without range types: only "one open" can be held, so `infinity`, future ends and transaction-time skew matter.
- A natural key that is personal data (a mailbox address, a phone number) meeting erasure.
- Account identity by handle instead of a stable id; case and whitespace folding that depends on the instance's locale.
- One account with several storefronts.
- A CHECK that hard-codes vocabulary rows owned by a JSON file.
- A subtype table and its orphan.
- A singleton root that blocks tests from making companies.
- Invented legal facts for the root.
- Tests that only re-read what they inserted.

---

## PART 2 — the audit

### First question: does it do what was asked?

Yes at the sentence level. Each sentence of PLAN §2 B that stage 1 owes, and of BUILD piece 17, has its column, key or constraint:

| Plan sentence | Where it stands | Right? |
|---|---|---|
| Holding as root; legal or brand flagged; currency, jurisdiction | `0010:14-32` | Yes. The third kind `holding` is a sound answer to fact 4. |
| Brand's home: dated, optional, a legal company only | `0010:37-48` | Yes. |
| Party: one row in the holding | `0010:51-59` | Yes. |
| Relationship: company, kind, dates, side by side | `0010:68-80` | Yes, but see B1. |
| Client: one per company and party, company in the key, no state | `0010:83-92` | Yes, transitively (see section c). |
| Contact authorised per relationship, same party | `0010:114-126` | Yes. |
| Channel: platform and stable name, kind, country, holder | `0011:26-41` | Yes, but see B2–B5. |
| Use: company, client or own said as such, role, dated | `0011:44-59` | Shape yes; **key missing (A1)**. |
| No money columns, no credential, no door, no grant | both files | Yes. |

### Findings

**A1 — `channel_uses` gives later tables no key with the company in it.**
- **Claim:** every later key hangs on these tables without change (SPEC line 6-7); "the database keeps them consistent" (PLAN §1, decision 2).
- **Verdict:** REFUTED for every row bound to a use.
- **Finding:** `0011:44-59` has only the primary key `(id)`. `clients` got `clients_company_id_key` (`0010:88`); the use got nothing like it. Piece 28's inbound record and source row are bound to a use and carry a company (BUILD piece 28, adapted paragraph). No foreign key can refuse a record of company A filed on company B's use. Piece 28 would have to add a constraint to a table an earlier stage-1 file made, which is exactly what BUILD §11 (AS A2) prices.
- **Evidence:** TRIAL's index list shows `channel_uses_pkey` and `channel_uses_one_open`, nothing else.
- **Correction:** add `constraint channel_uses_company_id_key unique (company_id, id)`. Say in SPEC §2.11 that a use's channel, company, `serves` and client never change after insert (only `ends_at` is set, once), so a row that stores the use's key keeps "the client of the use in force at its time".
- **Class A.**

**B1 — `infinity` defeats "one open at a time".**
- **Claim:** the database refuses a second open row of the same identity (SPEC §2.7).
- **Verdict:** REFUTED.
- **Finding:** `ends_at = 'infinity'` is not null, passes `ends_at > starts_at`, and escapes all three partial indexes (`0010:80`, `0010:126`, `0011:59`). Two uses or two authorities of one identity, both in force for ever, are writable. `starts_on = 'infinity'` is accepted by `company_legal_homes` too.
- **Evidence:** PostgreSQL semantics; not run. To settle: insert two `channel_uses` rows of one channel, company and `own` with `ends_at 'infinity'`; expect both accepted. The real chain already guards this form with `isfinite(observed_at)` in `db/schema/0004-liveness.sql:24`.
- **Correction:** `isfinite()` checks on the six `starts_at`/`ends_at` columns and on `starts_on`.
- **Class B.**

**B2 — `btrim` trims spaces only.**
- **Claim:** "an empty or padded name refused" (SPEC T1.7); "one mailbox cannot stand twice under two spellings" (`0011:24`).
- **Verdict:** REFUTED.
- **Finding:** one-argument `btrim` removes U+0020 only. `E'info@example.com\n'` or a tab-padded ref passes `channels_ref_check` (`0011:36`) and is a second key beside the clean one. The same holds for the four name and label checks (`0010:27`, `:57`, `:103`; `0011:40`). A `mail` ref is also not checked for address shape, while `contacts.email` is.
- **Correction:** for `platform_ref`, `!~ '[[:space:]]'`; for names and labels, `!~ '^[[:space:]]|[[:space:]]$'`. Reword the comment at `0011:24` to "under two cases".
- **Class B.**

**B3 — `= lower(x)` depends on the instance's collation.**
- **Claim:** addresses and domains are held in small letters (SPEC §2.9, §2.10).
- **Verdict:** UNVERIFIED on the bench; REFUTED as a portable rule.
- **Finding:** `0010:104` and `0011:37` use `lower()` under the database's default collation. Under `C` only ASCII folds; under a Turkish locale `lower('I')` is `ı`. The same row is accepted on one instance and refused on another, and the company's instance is not built yet.
- **Evidence:** run `select datcollate, datctype, datlocprovider, datlocale from pg_database where datname = current_database();`
- **Correction:** `email !~ '[A-Z]'` and `platform_ref !~ '[A-Z]'` — code-point ranges, no locale.
- **Class B.**

**B4 — three vocabulary rows are hard-coded in schema files.**
- **Claim:** "A vocabulary row is added by its JSON file … and needs no schema file" (SPEC §2.12).
- **Verdict:** REFUTED as a general rule.
- **Finding:** `client` is structural (`0010:78`, `:91`); `mail` and `web` are named at `0011:37`. If the JSON drops one while no row uses it, the reference pass succeeds silently: clients can no longer be written, or the case rule goes dead. A future platform whose names fold case needs a schema file to widen the check.
- **Correction:** a T1.10 case that pins `client`, `mail` and `web` present by name, and one sentence in §2.12 saying a case-folding platform arrives with a schema file. The data-driven alternative (a fold flag on `platforms`, carried into `channels` by composite key) is heavier; I would not take it now.
- **Class B.**

**B5 — erasure cannot blank `platform_ref`.**
- **Claim:** columns are "shaped now so that no populated table is changed" for erasure (SPEC §2.9).
- **Verdict:** REFUTED by the contract's own limit (SPEC line 258-259).
- **Finding:** a person's mailbox address or phone number is `platform_ref`: NOT NULL and half of the account's key (`0011:29`, `:35`). PLAN §2 A requires a person's data to sit in blankable columns.
- **Correction:** decide now, either way costs nothing today. Either make `platform_ref` nullable with `erased_at` and the same paired check as `parties`, or state that the erasure door overwrites it with a fixed tombstone form.
- **Class B.**

**B6 — the client's approval record (piece 26) has no key to prove its authority is for that client.**
- **Claim:** an authority names one relationship (SPEC §2.8).
- **Verdict:** STANDS, but the key later needed is absent.
- **Finding:** since `clients.id` is the relationship's id, an approval row could hold `(authority_id, client_id)` against `contact_authorities (id, relationship_id)`. No such unique exists (`0010:114-126`).
- **Correction:** add `unique (id, relationship_id)`.
- **Class B.**

**B7 — the client orphan can be closed in four lines of DDL.**
- **Claim:** nothing in the database can force a `client` relationship to have its `clients` row (SPEC §2.6).
- **Verdict:** REFUTED.
- **Finding:** a nullable `relationships.client_id` with `check (client_id = id)`, `check ((kind = 'client') = (client_id is not null))` and a foreign key to `clients (id)` that is `deferrable initially deferred` refuses the orphan at commit. No function, no extension. The orphan is cheap today: every later foreign key onto `clients` refuses it, so it is an inert row.
- **Correction:** the lead's call. I would take it.
- **Class B, optional.**

**B8 — two decisions say more than the SQL holds.**
- **Finding:** "A company's kind never changes" (SPEC §2.3): a brand or legal company that no home names can be flipped freely (`0010:44-45` guard only referenced rows). "The root carries no legal fact" (SPEC §2.2): the root accepts a currency and a jurisdiction (`0010:28-30`).
- **Verdict:** REFUTED as database guarantees; fine as door rules.
- **Correction:** list both in SPEC §7. Leave the root's currency open on purpose: a reporting currency may land there.
- **Class B (words).**

**B9 — the reading rules of a use are unsaid.**
- **Finding:** three things a door of pieces 22–28 will otherwise decide alone:
  1. The lead-site example needs an `own` use beside the tenant's use, or the company cannot reach its own vacant site. Two uses are then in force for one company on one channel, and "the client of the use in force" is ambiguous. The same holds for two clients of one company on one number, which T1.8 accepts.
  2. "In force" is `starts_at <= t and (ends_at is null or t < ends_at)`. A row with a future end is not "open" to the index but is in force.
  3. `now()` is transaction-start time. A door that begun before the row it ends is refused by `ends_at > starts_at`; two doors can leave an overlap.
- **Verdict:** STANDS as shape; the rows let a door decide once the rule is written.
- **Correction:** three sentences in SPEC §2.7 and §2.11.
- **Class B (words).**

**B10 — the `external` principal's promise is unanswered.**
- **Finding:** `db/schema/0008-principals.sql:4-5` says an outsider's principal is refused "until the file that brings those tables rewrites the rule". `0010` brings parties and contacts and is silent.
- **Correction:** one line in SPEC: which piece rewrites it (first needed where a contact is a job's giver or an approver — pieces 24 and 26), and that it needs only `contacts (id)`.
- **Class B.**

**B11 — "own" is said two ways inside stage 1.**
- **Finding:** a use says it in `serves`; a job (piece 20) and a memory entry (piece 23) say it by an empty client.
- **Verdict:** `serves` STANDS — PLAN says "said as such", the check at `0011:55` is sound, and SQL's NULL already matches nothing.
- **Correction:** name the convention once so pieces 20 and 23 do not each choose.
- **Class B (words).**

**C — older than this piece, named only:**
- **C1.** PLAN §2 B line 125-126 still says "what a company owns — clients, channels, projects — is unique inside that company"; the [1c] text at line 157 makes a channel "one row in the holding". The contract follows [1c].
- **C2.** PLAN line 123 and BUILD piece 17's first sentence still say "who pays"; the [1c] text and the adapted paragraph say "not here".
- **C3.** Clients of the root stay the root's when he founds a studio company (WEIGHED's F-C1).
- **C4.** A composite key under MATCH SIMPLE cannot hold "an absent client matches nothing" for rows hanging from a job. That is piece 20's to solve.
- **C5.** Until he names a legal company, no sale of "the holding itself today" can name a seller at stage 3.

### a. The keys

| Later table | Key it references | Mismatch refused by the database? |
|---|---|---|
| Job, memory entry, deal, commitment | `clients (company_id, id)` | Yes. NULL client is accepted, as intended; company must be NOT NULL on the referencing side. |
| Desk entry | The job's own key | Piece 20's (C4). |
| Line | Client: yes. Channel: `channels (id)` only | Not for the channel — time-dependent, a door's. |
| Revenue row | Company, client, payer and payee `parties (id)`, seller `companies (id, kind)` | Yes for each; that a payer has a relationship with the company is a door's. |
| Source row, measurement, inbound record | The use | **No — A1.** |
| Outward act's account | `channels (id)` | Scope by use, a door's. |
| Client's approval | Authority and client | **No — B6.** |

No key of the twelve tables has to *change* for anything the plan promises. Two have to be *added* (A1, B6). One consequence of the keys should be written down now: because `party_id` is copied into four tables' keys, a later merge of two duplicate parties can never be a re-point, only a pointer on the losing row.

### b. The plan's own examples as rows

| Example | Rows | Result |
|---|---|---|
| Clothing company, sales places | `companies` (legal or brand — the plan does not say); one channel plus one `own` use per place | Writable for its own site only. Marketplace, TikTok and Instagram are refused by `channels_platform_fkey`: by decision 12, `platforms` holds two rows. |
| Phone-accessory brand | `companies (kind brand)`; `channels ('web', domain, 'site', holder_company)`; use `own/owner` | Fully writable today. |
| Outlet Euro, one account per country and platform | `companies (brand)`, no home row; one channel per account with `country`; use `own` | Shape yes. "Each with its own e-mail" can be written two ways: a separate mailbox channel with no link to the store account, or nowhere. A single seller account with several country storefronts can also be written two ways (SPEC line 260 leaves it to the writer). |
| Web studio as the holding | Party, relationship and client with `company_id` = root; mailbox held by root, use `own` | Writable. |
| Agency client's Instagram and ad account | Two channels with `holder_party_id` = the client's party; two uses `serves client`, `role manager` | Shape yes; platforms missing. A manager account above the ad account has no link column — addable later, no key touched. |
| Lead site, tracking number, tenant change | Site and number held by the company; use for tenant A ended, use for tenant B started | Writable two ways — with or without an `own` use beside it (B9). |
| Book on a publishing account | Channel of kind `publishing`; the marketplace as a party with a `provider` relationship; the brand's home row | Shape yes. |
| Partner's store selling Outlet Euro's goods | Party, `partner` relationship, channel with `holder_party_id`, use `own` by Outlet Euro | Shape yes. |
| Film for Outlet Euro's own product | Only the company row; the job has no client | Yes. |

### c. The client as a subtype

I found no counterexample. The four-column key is sound: all four columns are NOT NULL, so MATCH SIMPLE has no hole. "One per company and party" holds through `relationships_one_open` plus `relationships_client_check`; the `infinity` bypass (B1) is caught for clients by the latter.

A cheaper shape exists: one table, with a generated column `client_id = case when kind = 'client' then id end` and `unique (company_id, client_id)`. I would not take it. `clients` will gain columns of its own (the account's owner that Reception sorts to), and the plan names the table. Keep the subtype and close the orphan (B7).

### d. The root and the legal home

STANDS after the four walks:
- **He names the holding's legal company in a year:** one `legal` row and one home row, backdatable. No populated table changes.
- **A brand is incorporated:** the same two rows.
- **A brand moves on a day:** one home row.
- **The sale of the day before:** reads the earlier row, and pins its seller anyway.

Two limits to add to SPEC §7: the kind flip (B8), and that "a day" has no time zone — the stage-3 door must say whose day.

### e. Time

The shape need not change. Decision 7's reason is right: non-overlap would need an extension.

| Writable wrong state | Can a door still decide from the rows? |
|---|---|
| Two closed rows of one identity that overlap | Yes — the scope is the same; only `role` can be ambiguous. |
| An authority outliving its relationship | Yes, read with both (already said). It cannot happen for a client, whose relationship never ends. |
| A use open on a former client | Yes, read from deals. |
| Skew between `now()` in two transactions | Yes, if events store the use's key instead of re-deriving it by time (A1's sentence). |
| `infinity` | **No — B1.** |

### f. People

- **Identity by key alone until stage 2:** STANDS. The identifier table adds no key.
- **Erasure:** enough for parties and contacts; not for a channel's `platform_ref` (B5). A person who is a party and also an account's holder keeps the holder key, which is right.
- **"Held or not":** enough for stage 1's reception rule and its one acceptance. Narrowing by deal is an added column later.
- **A trap for piece 28:** two contacts of one party with the same e-mail make "exactly one authorised contact matches" false, and reception silently opens nothing. Piece 28's contract should carry a `unique (party_id, email)`.

### g. The accounts

- `nulls not distinct`, the holder check and the client foreign key are sound; TRIAL confirms each.
- The hard cases:
  - One number for two clients of one company: accepted, ambiguous (B9).
  - A manager account above an ad account: no link column; addable.
  - A seller account with several storefronts: two ways.
  - A site with several domains: several channels, so a per-site reading splits.
  - A domain with several sites: only by putting the path in the ref.
  - A platform id unknown when planned: a later UPDATE of `platform_ref`; nothing references it.
  - A former client with an open use: stays open; a door's.
  - A holder that is nobody's client: accepted, rightly.
- The holder is not dated. That is acceptable only if stage 3's money facts name the collecting party and never "the holder"; worth one sentence.

### h. The vocabularies

- Both kind lists match the plan's words exactly (nine and ten). Nothing is present that nobody named.
- Named in the plan elsewhere and absent: a licensor (§2 J), and a provider or tool account that carries a balance (N.5). Each is a JSON row later.
- Carrying the lists whole is right, for a stronger reason than the SPEC gives: once fixture chains carry real vocabularies, every later row moves three hand-written texts.
- `platforms` as two rows is right for stage 1. One sentence is owed: `mail` means every mailbox whoever hosts it. Otherwise a later `gmail` row lets one mailbox stand twice.
- Roles: the plan's "owner, manager or staff seat, reader" may be three or four. The contract reads four (SPEC line 91). UNVERIFIED reading; the lead should confirm.

### i. The SQL, line by line

Beyond B1–B5:
- Every nullable CHECK passes on NULL as intended.
- Regex anchors and ranges are sound.
- No rule of the-chain.md §3 is broken.
- No name collides with the fixture chains' names.
- Comments that overstate: `0010:81`, "one dated row per kind" (many closed rows, one open); `0011:24` (B2).
- **TRIAL.md line 89 says "type `f` (18)" and lists 17.** The SQL has 17 foreign keys, and the total of 69 constraints is right. The hand that writes the expected text must not copy the 18.

### j. The tests

- **Cannot go red by any change of the files:**
  - T1.6's "answers no" — a count of rows the case never inserted.
  - T1.2's "reading" — it tests the tester's own query.
  - T1.3's two-names case is only a guard against a future unique on the name.
- **Constraints with no case:**
  - the `web` branch of `channels_ref_case_check`, and its other branch (a third platform keeps its case; no third platform exists);
  - `channels_label_check`, `parties_name_check`, `contacts_name_check`;
  - `contact_authorities_ends_check`;
  - the three vocabulary slug checks;
  - a NULL client accepted in T1.5;
  - a legal company named as a home turned into a brand.
- **Limits without a case:** piece 16 held its known holes as cases named OPEN. The same is owed here for the orphan, an overlap of closed rows, the kind flip, a longer parent loop and an authority outliving its relationship. SPEC line 154 calls the overlap "UNVERIFIED"; it is certain from the SQL.
- **T2:** `principals/cases/the-comparison-goes-red.ts` is unread under the seeded row (TEXTS-AND-MOVES line 247). The two file-list assertions (`snapshot/without-the-bench.test.ts:255`, `upgrade/cases/the-texts.ts:112`) are not `reference=` counts and are easy to miss.
- **Fixture chains carrying real vocabularies:** the right decision — the only one under which the fixture text equals an instance. Its cost should be said in the-chain.md.
- **Test isolation:** parties and channels are the holding's, so "asserts inside its company" does not scope them. Cases must assert on their own keys.

### k. Thin, both ways

- **Could wait:**
  - `companies.parent_id`, with its two checks and the loop limit. With one root and a home "never read off the tree", it means nothing yet and invites reading ownership from it. Adding it later is one nullable column.
  - `channels.label` — not in the plan, read by nobody.
  - `contacts.phone` — stage 1 reads mail only.
- **Missing:** A1, B6, and the `isfinite` checks of B1.
- **Rightly here though unread at stage 1:** the legal home (BUILD orders it; it fixes `companies (id, kind)`), and the erased shapes.

### l. Consistency

- B4, B5 and B8 each quote the contract against itself.
- C1 and C2 quote the plan against itself.
- B10 quotes `0008` against `0010`.
- The third kind `holding` and the holding's own home are decisions of this contract that PLAN §2 B does not yet carry. SPEC §8 lists §12 rows only. The plan exists once; it should gain both.
- BUILD §3 choice 5 says a use "serves that company"; the column `serves` means client or own. One of the two words should move before piece 28 reads both.

---

## PART 3

**What the brief needs that the contract does not meet:**

1. A key on the use with the company in it (A1).
2. The database's one time guarantee actually held (B1).
3. Text rules that are the same in every market and on every instance (B2, B3).
4. Erasure without touching a key, decided (B5).
5. The reading rules of a use, and one convention for "own" (B9, B11).
6. The limits held as OPEN cases and the uncovered constraints given cases (section j).
7. The plan updated with what this contract decided (section l).

**The three things I would change first:**

1. **Add the two keys** — `channel_uses (company_id, id)` and `contact_authorities (id, relationship_id)` — with the sentence that a use's identity never changes.
2. **Fix the checks in one pass:** `isfinite` on the seven date and time columns, whitespace by class instead of `btrim`, capitals by `!~ '[A-Z]'` instead of `lower()`. Then run the trial again on a fresh instance.
3. **Write the words the later doors will read:** the in-force predicate; own beside client uses; `client`, `mail` and `web` pinned by a case; the erasure of `platform_ref`; the `external` principal's piece.
