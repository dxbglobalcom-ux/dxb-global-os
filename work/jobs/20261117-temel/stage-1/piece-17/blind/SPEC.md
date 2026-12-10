# B85 — stage 1, piece 17: the shape — who the holding is, whom it deals with, and the accounts

The contract of the piece, by the lead (2026-12-09). From PLAN.md §2 B and §2 C as
adapted on 2026-12-09 (**[1c]**), §2 A's conventions, `stage-1/BUILD.md` §6 (piece 17, with its adapted paragraph),
`stage-1/adapt-1c/WEIGHED.md`, and `foundation/contracts/the-chain.md` whole. The lead writes the chain
files in this contract; the tests are written by hands that did not write them. Audited blind — two auditors on the contract before the tests, a third on what was built (§6; BUILD §3, choice 11): every later key hangs
on these tables.

## 1. What the piece leaves standing

Twelve tables in `os` — nine of the shape and three vocabularies — no door, no grant, one seeded row:

- **The holding's own units** — `companies`: the holding as the one root, and beneath it legal companies and brands;
  `company_legal_homes`: which legal company contracts, invoices and is paid for a brand or for the holding, from
  which day.
- **Whom it deals with** — `parties`: one row in the holding per outside person or organisation; `relationships`:
  what a company has with a party, dated, by kind (`relationship_kinds`, a vocabulary); `clients`: the client
  relationship, one per company and party, the row every client column of every later table points at, with the
  company in the key; `contacts`: a party's people; `contact_authorities`: which contact may speak for its party in
  which one relationship.
- **The accounts** — `channels`: one real account on a platform (`platforms`, `channel_kinds`: vocabularies), one
  row in the holding, with its holder; `channel_uses`: which company uses it, for which of its clients or for its own
  work, as what, from when to when.

After it the real chain is eleven schema files, four doors and three vocabularies. Nothing reads these tables yet:
the doors that do are pieces 20 to 28, and every door that changes them is stage 2's.

## 2. What is decided here [the lead], with the reason

1. **Two chain files under one test commit**: `0010-who-is-dealt-with.sql` and `0011-accounts.sql`. One round of
   the hand-written texts and of the whole checks instead of two (BUILD §6, piece 15's cost note); two files because
   the accounts hang on the first half and a refused second file leaves the first standing whole (`the-chain.md` §1).
   One chain change in flight (BUILD §3, choice 2) is kept: the two files are one change.
2. **The root is a third kind, `holding`, and carries no legal fact.** No record says that the holding is an
   incorporated company, where, or in which currency it reports (searched 2026-12-09: the wishes, his directives'
   text files, the board's rows, the ledger, the revenue list, the plan — not found; the media agency is "not a legal
   entity", B43:23; "the selling company is not the Lithuanian one", ledger). So the root row says only what is
   known — that it is the holding — and its legal person, when he names one, is a `legal` row beneath it that the
   root's own dated home points at, exactly as for a brand. A group is not a legal person; its parent company is one
   of its companies. PLAN.md §2 B says "the holding as root; beneath it … a legal company or a brand, flagged
   which": the flag of the units beneath is unchanged. The seeded root is `dxb-global`, named `DxB Global` as his
   mission sentence names it; the name the first screen shows (B32: "DxB Global Tech Holding") is the surface's and
   a door changes a name.
3. **A company's kind never changes.** A brand that becomes a company of its own is a new `legal` row and a new
   dated home of the brand ("a company of its own the day he founds one, by one row", §2 B); the composite keys that
   carry `kind` refuse the change while a home names the row.
4. **The legal home is effective-dated, not an interval.** One row per company and starting day; the fact in force
   on a day is the latest row not after it; a row that names no legal company says "none from this day". Two homes
   at once cannot be written, with a plain key — the chain allows no range type and no extension in `os`
   (`the-chain.md` §3), so an interval's non-overlap could not be the database's. A brand with no row has no home
   (§2 B: it may be absent). Dates, not instants: it is a legal fact of a day.
5. **A party's identity is its key; a name decides nothing.** Two people of one name are two rows; nothing is
   unique but the key. *What proves that two records are the same outsider* — a registration or tax number with its
   country, a platform's own id of a seller — is an identifier row, unique in the holding, and is **not built
   here**: it arrives as an added table with the door that opens a party (stage 2), which is the first thing that
   must look one up; no key of these tables changes for it. Until that door stands, parties are made by tests and
   by nobody else. (The plan's audit asked what the stable identity is: this is the answer, and where it lands.)
6. **`clients` is a subtype of `relationships` under the same key.** A client relationship is a row of
   `relationships` of kind `client` and a row of `clients` with the same id, company and party, held together by a
   four-column key. *Why not two unrelated tables:* a contact's authority, and later a right or a payee's capacity,
   would point at one of two tables. *Why not `relationships` alone:* every client column of every later table must
   be refused a supplier's row by the database, not by a door. The client relationship never ends (its state —
   prospect, active, former — is read from deals and commitments, §2 B), so "one open row per company, party and
   kind" is, for a client, "one ever". **A limit, said:** nothing in the database forces a `client` relationship to
   have its `clients` row; the door that opens a client (stage 2) writes both in one transaction, and a locked case
   of that door counts the orphans.
7. **Intervals are instants, half-open, and only "one open at a time" is the database's.** A relationship, an
   authority and a channel's use are in force from `starts_at` until `ends_at`, exclusive; a withdrawal takes effect
   at once and not at midnight. The database refuses a second *open* row of the same identity and an end that is
   not after its start; that two *closed* rows of one identity do not overlap is the ending door's to hold (stage 2)
   — said as a limit, for the reason of decision 4.
8. **A contact's authority names one relationship, and the database holds that contact and relationship are the
   same party's** (two two-column keys). An authority for a store's partner relationship is therefore no authority
   for that party's client relationship with another company. What an authority allows — approve a version, order,
   only receive — and its narrowing to one deal (N.5: "for that deal and that version") come with the deal's chain
   and the acceptance door; here an authority is held or not.
9. **A person's data can be blanked from the first day.** `parties.name` and a contact's name, e-mail and phone are
   the columns an erasure blanks, and `erased_at` says so; the row, its key and what hangs on it stay (§2 A's
   tombstone). The door is stage 2's; the columns are shaped now so that no populated table is changed for it.
   A contact's e-mail is stored in small letters and is not unique — one person may be the contact of two parties,
   and the reception of piece 28 opens nothing unless exactly one authorised contact matches.
10. **A channel is known by its platform and the platform's own stable name for it** (`platform_ref`): the address
    of a mailbox, the domain of a site, a platform's own account id — never a display name that can change
    (`label`). An address and a domain are held in small letters by a check that names the two platforms this file's
    vocabulary brings. The holder is one of two columns, exactly one set: a company of the holding, or a party.
11. **A channel's use says "own work" in a column, not by an empty client.** `serves` is `client` or `own`, and the
    database holds that a client is named exactly when it says `client`. §2 C: an absent client matches nothing and
    is never "any client" — a door of pieces 22 to 28 tests `serves`, and no door reads a null as a wildcard. One
    open use per channel, company and client-or-own (`nulls not distinct`). The use's client is of the use's
    company, by the composite key. What the company is on the account — `owner`, `manager`, `staff`, `reader` — is
    a closed list in the file (§2 B's own four words). Nothing ties `owner` to the holder: the holder is whose
    account it is in law, the role is what the platform lets the company do.
12. **Three vocabularies, the first of the real chain.** `relationship_kinds` and `channel_kinds` carry the plan's
    own enumerations whole (§2 B: nine and ten), because they are the design's closed lists; `platforms` carries
    only what stage 1 speaks to — `mail`, `web` — because the world's platforms arrive each with the reader or the
    executor that can reach it. A vocabulary row is added by its JSON file, with the snapshot's text, and needs no
    schema file. The kind `provider` is §2 B's "a platform or provider that pays or is paid"; `publishing` is its
    "publishing or affiliate account"; `analytics` its "search or analytics property"; `number` its "messaging or
    tracking number"; `payment` its "payment or payout account".
13. **No `created_at`, no row policy, no index beyond the keys.** The history of a change is the event log's (piece
    19) and its doors'; one human signs in and no login is granted a table (§2 A, §2 B's last paragraph); an index
    goes under a query when one is measured (§2 A) — piece 28's reception brings its own.
14. **`projects` is not in this piece** (BUILD §1, "Not in stage 1"); the catalogue, the rights, who pays
    and who collects on an account are stage 3's (§2 B).

## 3. Measured, and not

**Measured 2026-12-09 on a fresh bench instance, the five files in a chain root outside the repository**
(`evidence/TRIAL.md`, with every statement and the server's own answer; `evidence/trial-cases-result.json`):

- `CHAIN_GREEN applied=11 standing=11 functions=4 reference=3`, and a second run `applied=0 standing=11 functions=4
  reference=3`; `reference=` counts files, not rows. Each schema file in 0.6 s; an instance up in 31 s.
- 104 of 105 constraint cases answered as this contract says, each refusal at its own constraint. The one other:
  a brand that holds a dated home and no currency, turned `legal`, is refused by `companies_legal_check` before the
  home's key is asked; with a currency and a jurisdiction it is refused by `company_legal_homes_company_fkey`
  (decision 3 holds either way).
- `os_owner` alone holds a privilege on each of the twelve tables; `has_table_privilege` and
  `has_any_column_privilege` are false for the four chain logins and the platform's four roles. Read from the
  catalogue — no session of a login was opened (T1.9 opens them).
- The separation text is unchanged (`SEPARATION_EQUAL lines=238`). The snapshot gains 292 lines and loses none: 57
  `column`, 69 `constraint`, 96 `grant`, 23 `index`, 21 `reference`, 12 `relation`, 12 `comment`, 2 `ledger`.
- A kind taken out of a vocabulary's file leaves the table at the next run; one that a row still names fails the
  reference pass whole (`CHAIN_RED reference-failed applied=0`) and the table keeps its rows.

**The reading of the forms the committed texts have no line for yet** (`the-chain.md` §8 item 3), as the catalogue
printed them — the expected texts are still written by hand from the two files, and settled at the catalogue:

- a `date` column: `column os.company_legal_homes 3 starts_on type date not-null t identity - generated - collation - default -`
- a composite UNIQUE: `constraint os.companies companies_id_kind_key type u … def UNIQUE (id, kind)` — and its index line
- a composite foreign key: `… type f … def FOREIGN KEY (company_id, client_id) REFERENCES os.clients(company_id, id)`
  (NO ACTION and MATCH SIMPLE print nothing); four columns the same way
- a partial unique index over nulls: `… def CREATE UNIQUE INDEX channel_uses_one_open ON os.channel_uses USING btree
  (channel_id, company_id, client_id) NULLS NOT DISTINCT WHERE (ends_at IS NULL)`
- a vocabulary's row in the real chain: `reference os.platforms {"slug": "mail"}`

**Read at the generators' code and the locked cases** (`evidence/TEXTS-AND-MOVES.md`, each claim with its line;
`evidence/counts.txt`, every count a case spells): the outside text and the separation text gain no line from
tables of `os` that only their owner holds; the rows' texts gain one line for the seeded root and none for an empty
table; no step of the bench command spells a count; the runner applies every pending schema file, then the
functions, then the vocabularies — a schema file cannot seed a row that names a vocabulary's row, and none here does.
Two things that reading found and this contract decides:

- **A fixture chain carries the real chain's vocabularies.** The fixture chains open with the real schema files and
  the real doors their objects rest on, but not with `db/reference`: built on top of the real chain the real
  vocabularies would hold their rows, built from nothing they would be empty, and one committed fixture text cannot
  equal both. From this piece a fixture root also reads the real reference files from `db/reference`, as it reads
  the real schema files (`REAL_REFERENCE_FILES`); its runs answer `reference=4` where they answered `reference=1`,
  and `reference=3` where a case leaves the fixture's own file out. `the-chain.md` §8 item 2 gains the sentence and
  `reference=` among the counts.
- **The fixture chains own names in `os`**: `kinds`, `parts`, `parts_view`, `notes`, `ticket_seq`, the type `mood`,
  `next_ticket`, `parts_touch`. None is used here. **Piece 20's `parts` meets `os.parts` of the fixture chains**:
  its contract renames the fixture's table first (BUILD §11 gains the row).

UNVERIFIED after the piece: how any door reads these tables — none exists; two closed intervals of one identity
that overlap (decision 7); everything about the company's instance.

## 4. The files [the lead]

Their bytes are in `evidence/`: `0010-who-is-dealt-with.contract.sql` → `db/schema/0010-who-is-dealt-with.sql`,
`0011-accounts.contract.sql` → `db/schema/0011-accounts.sql`, and `relationship_kinds.contract.json`,
`platforms.contract.json`, `channel_kinds.contract.json` → `db/reference/<table>.json`. While the tests are written
they stand in the working tree, uncommitted; the tests' commit does not hold them, and the lead sees the locks red at
that commit on a clean copy.

## 5. The tests, written before the code is committed

Two test hands, one after the other on the one bench; neither wrote §4. Every case carries an assertion; a
committed text is written by hand from this contract and settled at the catalogue, never copied from what the code
prints; a refusal is accepted only with its SQLSTATE at its own constraint or index; no test sweeps rows — a case
makes its own companies beneath the seeded root, its own parties and accounts, under keys of its own, and asserts
inside them; no new test file's name holds `api` (also inside a word), `key`, `secret`, `token`, `auth`, `access`,
`credential`, `creds` or `password`; a hand-written code file stays under 20,000 bytes.

### T1 — the new directory `foundation/tests/shape/` (lock `piece-17`)

On a fresh instance with the real chain and the logins. The acts are the owner's set-up acts (§2 A: tested apart
from the behaviour of a service login): the installer's session, `set local role os_owner`.

1. **The companies:** the seeded root, exactly — its key, slug, name, kind, no parent, no currency, no
   jurisdiction; a second root, a root with a parent, a unit without one, a row that is its own parent, each
   refused; a legal company without a currency or without a jurisdiction refused, a brand without them accepted;
   the code forms (`EUR`, `DE`, `AE-DU` accepted; `eur`, `EURO`, `de`, `DEU` refused); the slug and the name forms;
   one slug twice; an unknown kind.
2. **The legal home:** a brand's home at a legal company accepted; a brand pointing at a brand refused by the
   database, also with the constant written by hand; a legal company as the subject refused both ways; two rows on
   one day refused; a row that names none accepted; the root's own home accepted; a brand with no row at all
   stands; the kind of a company a home names cannot be changed. **The reading:** with rows on three days — a
   home, none, another home — the fact in force on a day before the first, on each day and between them.
3. **The parties:** two people of one name are two rows; the three shapes of erased and not; an unknown kind.
4. **The relationships and the client:** one store that is a partner of one company and a client of another is
   one party with two relationships and one `clients` row; a second open client relationship for one company and
   party refused; a second open partner relationship refused, and accepted once the first has ended; a client
   relationship given an end refused, at its making and afterwards; an end not after its start; a kind the
   vocabulary does not hold. A `clients` row with no relationship, with a partner relationship's key, with another
   company or another party, with another kind written by hand, and twice — each refused; the relationship a
   `clients` row stands on can be neither removed nor turned into another kind.
5. **The key every client column will use:** a table the case makes for itself, temporary and inside its
   transaction, with a company and a client under one two-column key onto `os.clients`, takes a client of that
   company and refuses a client paired with another company.
6. **The contacts and their authority:** the e-mail and the phone forms; the erased shapes; one e-mail under two
   parties accepted; an authority for a relationship of the contact's own party accepted; a contact of another
   party refused, whichever party the row claims; with a contact authorised for the store's partner relationship,
   the question "is this contact authorised for that party's client relationship with the other company" answers
   no; a second open authority refused, and accepted once the first has ended.
7. **The channels:** one account twice refused, a second account on the same platform accepted; a mailbox's
   address in capital letters refused; an empty or padded name refused; no holder and two holders refused, a
   party as the holder accepted; a platform and a kind outside their vocabularies refused; the country's form.
8. **The uses:** one payment account held by a party and used by two brands is one row of `channels` and two of
   `channel_uses`; a use for a client of another company refused; `client` with no client and `own` with one
   refused; an unknown role and an unknown `serves`; a second open use of the company's own refused — the case
   that holds `nulls not distinct` — and accepted once the first has ended; two clients of one company each with a
   use of the same account, and a second open use for one of them refused; an end not after its start.
9. **Nobody but the owner:** from the catalogue, read without naming a table — every ordinary table of `os` this
   chain made after `0009` is held by `os_owner` alone; and in a real session of each of the four logins, a read
   of each of the twelve refused at the table. Red, apart, for a privilege planted on one of them and taken back.
10. **The vocabularies:** each of the three tables holds exactly the rows of its file, read from `db/reference`;
    a kind taken out of a copy of the file leaves at the next run; one a row still names fails the pass and the
    table keeps its rows.

### T2 — what moves in the locked directories

`evidence/TEXTS-AND-MOVES.md` §Q3 is the worklist, file by file with its lock and the line that changes: 28
locked files under eight locks without the seeded row, the rows' texts it lists for the one seeded row
(`principals/expected/`, `upgrade/expected/`, the counts of rows kept), and — by this contract's decision in §3 —
the fixture roots carrying the real reference files with every fixture `reference=` that follows. The real
chain's lines: `applied=11 standing=11 functions=4 reference=3` on a clean build, `applied=4 standing=11` from the
anchor. The auditor's lists gain the twelve relations, and a planted row in each of the nine tables that are no
vocabulary, each passing its checks and keys. `db/reference/.gitkeep` stays. That worklist is a reading, not a
verdict: the hand runs every directory of `foundation/tests` with the files present and reports each with its
counts (`the-chain.md` §8 item 4).

## 6. The lock and the order of commits [the lead]

1. **The contract's blind pass, before a test is written** — two auditors, from one brief,
   over this contract and the five files. *Why before:* a correction to a key after the tests are written moves
   every hand-written text a second time (piece 16 paid two whole rounds for it); and the corrected wording of
   `[1c]` that this piece builds has had no second eye (`adapt-1c/WEIGHED.md` §2). What is taken is corrected here
   and tried again on a fresh instance before the tests start.
2. The tests' commit: T1 with the lock `piece-17` made and its row in `foundation/locks/inventory.json`, T2 with
   each moved lock made again — and nothing else. Every lock is made again after the last test change; the closing
   script stops when a commit fails. The lead sees the commit red on a clean copy for the right reason (the five
   files absent).
3. `pnpm foundation:bench --only proof` on the tree with the files.
4. The code's commit: the five files, byte for byte the contract's.
5. The piece's verdict: `pnpm foundation:verify --all --rev HEAD`, `pnpm foundation:typecheck`, `pnpm
   foundation:test`, `pnpm tools:test` — each as one background command. The bench and its command do not change,
   so the whole bench command is not owed (BUILD §3, choice 12).
6. The build's blind pass by a third auditor over the commits, the suite's output in hand; the fixes verified on the finding's
   own case; the records. Each auditor passes once.

## 7. Known limits, said before the build

- Decision 6's orphan, decision 7's closed intervals, decision 5's identifiers: each named with the door that
  closes it.
- A tree of companies is held against a row that is its own parent, not against a longer loop: rows are only
  inserted here, a parent stands before its child, and the door that moves a company (stage 2) holds the rest.
- An authority is not ended by its relationship's end: what is in force is read with both.
- A channel held by a person keeps that person's account name in `platform_ref`, which is the row's key: what an
  erasure does to it is decided with the erasure door.
- A platform's stable name is the writer's to choose rightly per platform; the file holds only the two it knows.
- Nothing in the database says that a channel's use for a client needs that client to hold the account: a lead
  site is held by the company and used for its tenant (§2 B).

## 8. Done when

The tests' commit and the code's commit stand; the verdict of §6 item 5 green; the audit's A and B findings fixed
and each verified on its own case; `the-chain.md` brought up to the eleventh file and the first vocabularies;
PLAN.md §12's rows for what the piece leaves open; the Done note in BUILD.md with what the piece cost.
