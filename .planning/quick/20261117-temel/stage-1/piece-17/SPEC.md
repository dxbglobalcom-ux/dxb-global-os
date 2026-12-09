# B85 — stage 1, piece 17: the shape — who the holding is, whom it deals with, and the accounts

The contract of the piece, by the lead (Fable 5.2, session fdbb3c53, 2026-12-09). From PLAN.md §2 B and §2 C as
adapted on 2026-12-09 (**[1c]**), §2 A's conventions, `stage-1/BUILD.md` §6 (piece 17, with its adapted paragraph),
`stage-1/adapt-1c/WEIGHED.md`, and `foundation/contracts/the-chain.md` whole. Class F-h: the lead writes the chain
files in this contract; the tests are written by hands that did not write them. Audited blind — Fable 5.2 on the
contract before the tests (§9), the GPT auditors on what was built (§6; BUILD §3, choice 11): every later key hangs
on these tables.

## 1. What the piece leaves standing

Twelve tables in `os` — nine of the shape and three vocabularies — no door, no grant, one seeded row:

- **The holding's own units** — `companies`: the holding itself, one row, and its legal companies and brands;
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
2. **The holding is a third kind, `holding`, one row, and no legal fact is written for it.** No record says that
   the holding is an incorporated company, where, or in which currency it reports (searched 2026-12-09: the wishes,
   his directives' text files, the board's rows, the ledger, the revenue list, the plan — not found; the media agency
   is "not a legal entity", B43:23; "the selling company is not the Lithuanian one", ledger). So its row says only
   what is known — that it is the holding — and its legal person, when he names one, is a `legal` row that the
   holding's own dated home points at, exactly as for a brand. A group is not a legal person; its parent company is
   one of its companies. PLAN.md §2 B says "the holding as root; beneath it … a legal company or a brand, flagged
   which": the flag of the units is unchanged, and PLAN.md gains the third kind with this piece's records (§8). The
   seeded row is `dxb-global`, named `DxB Global` as his mission sentence names it; the name the first screen shows
   (B32: "DxB Global Tech Holding") is the surface's and a door changes a name. Its currency and jurisdiction
   columns stay open on purpose: a reporting currency may land there on his word.
3. **No tree.** `companies` has no parent column: with one holding and every other unit its own, a parent says
   nothing yet, and the plan itself forbids reading who sells for whom off a tree. A grouping of units, when a
   screen or a total needs one, is an added nullable column over rows that stand.
4. **A company's kind is not meant to change.** A brand that becomes a company of its own is a new `legal` row and
   a new dated home of the brand ("a company of its own the day he founds one, by one row", §2 B). The database
   holds it only for a row a home names (the composite keys that carry `kind`); for any other row it is the rule of
   stage 2's door (§7).
5. **The legal home is effective-dated, not an interval.** One row per company and starting day; the fact in force
   on a day is the latest row not after it; a row that names no legal company says "none from this day". Two homes
   at once cannot be written, with a plain key — the chain allows no range type and no extension in `os`
   (`the-chain.md` §3), so an interval's non-overlap could not be the database's. A brand with no row has no home
   (§2 B: it may be absent). Dates, not instants: it is a legal fact of a day; whose day — the legal company's
   own — is said by the door of stage 3 that reads it.
6. **A party's identity is its key; a name decides nothing.** Two people of one name are two rows; nothing is
   unique but the key. *What proves that two records are the same outsider* — a registration or tax number with its
   country, a platform's own id of a seller — is an identifier row, unique in the holding, and is **not built
   here**: it arrives as an added table with the door that opens a party (stage 2), which is the first thing that
   must look one up; no key of these tables changes for it. Until that door stands, parties are made by tests and
   by nobody else. Two rows later found to be one outsider are joined by a pointer on the row that loses, never by
   re-pointing: the party's key is copied into four tables' keys.
7. **`clients` is a subtype of `relationships` under the same key, and neither stands without the other.** A client
   relationship is a row of `relationships` of kind `client` and a row of `clients` with the same id, company and
   party. `clients` is held to its relationship by a four-column key; the relationship is held to its `clients` row
   by a column that equals its own key exactly when the kind is `client`, under a deferred key — so both are written
   in one transaction and an orphan of either side is refused, the one at once, the other at commit. *Why not two
   unrelated tables:* a contact's authority, and later a right or a payee's capacity, would point at one of two
   tables. *Why not `relationships` alone:* every client column of every later table must be refused a supplier's
   row by the database, and what is a client's alone — the account's owner Reception sorts to, the card — gets its
   columns on the row the plan names. The client relationship never ends (its state — prospect, active, former — is
   read from deals and commitments, §2 B), so "one open row per company, party and kind" is, for a client, "one
   ever": a client that returns keeps its key, and with it its desk and memory.
8. **Intervals are instants, half-open, finite, and only "one open at a time" is the database's.** A relationship,
   an authority and a channel's use are in force at an instant `t` when `starts_at <= t and (ends_at is null or t <
   ends_at)`. **An end is written when it takes effect and never ahead**: a planned end is a wake of the clock
   (N.4), not a future `ends_at` — otherwise a row would be in force and not "open". The database refuses a second
   open row of the same identity, an end that is not after its start, and an infinite instant; that two *closed*
   rows of one identity do not overlap, and that a door which began before the row it ends does not write an
   earlier end, is the ending door's to hold (stage 2) — a limit, for the reason of decision 5. Where two closed
   rows overlap the scope they give is the same; only the role can read two ways.
9. **A contact's authority names one relationship, and the database holds that contact and relationship are the
   same party's** (two two-column keys). An authority for a store's partner relationship is therefore no authority
   for that party's client relationship with another company. An authority carries a second key with its
   relationship, so that the client's approval of piece 26 can name the authority and the client under one key and
   the database refuses an approval for another client. What an authority allows — approve a version, order, only
   receive — and its narrowing to one deal (N.5: "for that deal and that version") come with the deal's chain and
   the acceptance door; here an authority is held or not, which is what stage 1's reception rule and its one
   acceptance need.
10. **A person's data can be blanked from the first day.** `parties.name` and a contact's name and e-mail are the
    columns an erasure blanks, and `erased_at` says so; the row, its key and what hangs on it stay (§2 A's
    tombstone). The door is stage 2's. A contact's e-mail carries no capital of A to Z — a rule of code points, the
    same on every instance whatever its locale — is unique inside its party, and may stand under two parties: one
    person may be the contact of two, and the reception of piece 28 opens nothing unless exactly one authorised
    contact matches. A phone is not here: stage 1 reads mail, and a column is added over rows that stand.
11. **A channel is known by its platform and the platform's own stable name for it** (`platform_ref`): the address
    of a mailbox, the host of a site in its ASCII form, a platform's own account id — never a display name that can
    change. It holds no white space, and for the two platforms this file's vocabulary brings no capital of A to Z.
    The holder is one of two columns, exactly one set: a company of the holding, or a party; it is whose account it
    is and is not dated — the money facts of stage 3 name who collects, never "the holder". **What is one account
    is what the platform itself identifies as one:** where a platform gives each country's storefront its own id,
    each is a channel; where it does not, the account is one channel and a storefront is the office's own record.
    **Erasure:** an account in a person's name keeps that name in the row's key; the erasure door overwrites
    `platform_ref` with a fixed form that carries the row's own key and nothing of the person — no column is shaped
    for it now.
12. **A channel's use says "own work" in a column, and its identity never changes.** `serves` is `client` or
    `own`, and the database holds that a client is named exactly when it says `client` (§2 B: "the company's own
    work, said as such"). §2 C: an absent client matches nothing and is never "any client" — no door reads a null
    as a wildcard. **The one convention, for the pieces after this:** a row that may be the company's own says so
    by an empty client (a job, a desk entry, a memory entry, as PLAN.md §2 D writes them); the use alone also
    carries the word, because the plan asks for it there. One open use per channel, company and client-or-own
    (`nulls not distinct`). A use's channel, company, `serves` and client are never changed after it is written;
    only its end is set, once. So a record that stores the use's key keeps "the client of the use in force at its
    time" (§2 B), and the use carries a second key with its company: a source row, an inbound message, a
    measurement of pieces 28 and after name the use and their company under one key and the database refuses a
    record of one company filed on another's use. **Several uses of one channel may be in force at once** — the
    company's own beside a tenant's on a lead site, two clients of one company on one number. Nothing derives
    "the" client of a channel: a record names the use it came through, and a door given only a channel that finds
    more than one use in force for its company decides nothing. What the company is on the account — `owner`,
    `manager`, `staff`, `reader` — is a closed list in the file: §2 B's "owner, manager or staff seat, reader",
    read as four because the platforms tell a manager from a staff seat and four fold into three without touching
    a row. Nothing ties `owner` to the holder: the holder is whose account it is in law, the role is what the
    platform lets the company do.
13. **Three vocabularies, the first of the real chain.** `relationship_kinds` and `channel_kinds` carry the plan's
    own enumerations whole (§2 B: nine and ten), because they are the design's closed lists and every later row
    moves three hand-written texts; `platforms` carries only what stage 1 speaks to — `mail`, `web` — because the
    world's platforms arrive each with the reader or the executor that can reach it. `mail` is every mailbox,
    whoever hosts it: a host is never a platform of its own, or one mailbox could stand twice. A vocabulary row is
    added by its JSON file, with the snapshot's text, and needs no schema file — **but three rows are named by the
    schema itself and are not the file's to drop**: `client` (the subtype's constant), `mail` and `web` (the rule
    of capitals); a locked case holds them present, and a later platform whose names fold case arrives with a
    schema file that widens that check. The kind `provider` is §2 B's "a platform or provider that pays or is
    paid"; `publishing` is its "publishing or affiliate account"; `analytics` its "search or analytics property";
    `number` its "messaging or tracking number"; `payment` its "payment or payout account".
14. **No `created_at`, no row policy, no index beyond the keys.** The history of a change is the event log's (piece
    19) and its doors'; one human signs in and no login is granted a table (§2 A, §2 B's last paragraph); an index
    goes under a query when one is measured (§2 A) — piece 28's reception brings its own.
15. **`projects` is not in this piece** (BUILD §1, "Not in stage 1"); the catalogue, the rights, who pays and who
    collects on an account are stage 3's (§2 B).

## 3. Measured, and not

**Measured 2026-12-09 on fresh bench instances, the five files in a chain root outside the repository** — once
before the blind pass (`evidence/TRIAL.md`, the files' first form, 105 cases) and once after it, on the files as
they stand (`evidence/TRIAL-2.md`, with every statement and the server's own answer; 139 cases):

- `CHAIN_GREEN applied=11 standing=11 functions=4 reference=3`, and a second run `applied=0 standing=11 functions=4
  reference=3`; `reference=` counts files, not rows. An instance up in 32 s, the chain in under a second. The two
  files' SHA-256: `61e75b53…ec071b4d` and `f46452e4…b9f7af7c` (whole in `TRIAL-2.md`).
- 134 of 139 cases answered as this contract says, each refusal at its own constraint. The five others, none a
  fault of the files: a brand with a home and no currency, turned `legal`, is refused by `companies_legal_check`
  before the home's key is asked (with a currency, by the key); a client relationship turned `partner` is refused
  by `relationships_client_id_check` before `clients_relationship_fkey` is asked; and **PostgreSQL refuses a
  temporary table a key onto a permanent one** (`42P16`) — the three cases of T1.5 make an ordinary table of `os`
  inside a transaction that is rolled back, and answered as expected in that form.
- The client and its relationship: the relationship without its `clients` row is refused at `set constraints all
  immediate` and at commit, and nothing of the transaction stands after; the `clients` row first is refused at once.
- `os_owner` alone holds a privilege on each of the twelve tables; nothing for the four chain logins and the
  platform's four roles. Read from the catalogue — no session of a login was opened (T1.9 opens them).
- The separation text is unchanged (`SEPARATION_EQUAL lines=238`). The snapshot gains 297 lines and loses none: 55
  `column`, 73 `constraint` (34 checks, 17 foreign keys, 12 primary keys, 10 unique), 96 `grant`, 26 `index`, 21
  `reference`, 12 `relation`, 12 `comment`, 2 `ledger`. (The first trial's report says eighteen foreign keys in
  one place and lists seventeen; the files then and now make seventeen.)
- A kind taken out of a vocabulary's file leaves the table at the next run — `client` too, after which no client
  relationship can be written; one that a row still names fails the reference pass whole (`CHAIN_RED
  reference-failed applied=0`) and the table keeps its rows.
- The bench's database is `en_US.UTF-8`. The rule of capitals asks no locale (`[A-Z]`); the class of white space
  does — what it holds beyond the ASCII ones follows the instance (§7), and was not measured.

**The reading of the forms the committed texts have no line for yet** (`the-chain.md` §8 item 3), as the catalogue
printed them — the expected texts are still written by hand from the two files, and settled at the catalogue:

- a `date` column: `column os.company_legal_homes 3 starts_on type date not-null t identity - generated - collation - default -`
- a composite UNIQUE: `constraint os.companies companies_id_kind_key type u … def UNIQUE (id, kind)` — and its index line
- a composite foreign key: `… type f … def FOREIGN KEY (company_id, client_id) REFERENCES os.clients(company_id, id)`
  (NO ACTION and MATCH SIMPLE print nothing); four columns the same way
- a deferred one: `constraint os.relationships relationships_client_fkey type f deferrable t deferred t validated t
  def FOREIGN KEY (client_id) REFERENCES os.clients(id) DEFERRABLE INITIALLY DEFERRED`
- a partial unique index over nulls: `… def CREATE UNIQUE INDEX channel_uses_one_open ON os.channel_uses USING btree
  (channel_id, company_id, client_id) NULLS NOT DISTINCT WHERE (ends_at IS NULL)`
- a vocabulary's row in the real chain: `reference os.platforms {"slug": "mail"}`

**Read at the generators' code and the locked cases** (`evidence/TEXTS-AND-MOVES.md`, each claim with its line;
`evidence/counts.txt`, every count a case spells; read against the files' first form — the tables, the seeded row
and the vocabularies are the same): the outside text and the separation text gain no line from tables of `os`
that only their owner holds; the rows' texts gain one line for the seeded row and none for an empty table; no step
of the bench command spells a count; the runner applies every pending schema file, then the functions, then the
vocabularies — a schema file cannot seed a row that names a vocabulary's row, and none here does. Two things that
reading found and this contract decides:

- **A fixture chain carries the real chain's vocabularies.** The fixture chains open with the real schema files and
  the real doors their objects rest on, but not with `db/reference`: built on top of the real chain the real
  vocabularies would hold their rows, built from nothing they would be empty, and one committed fixture text cannot
  equal both. From this piece a fixture root also reads the real reference files from `db/reference`, as it reads
  the real schema files (`REAL_REFERENCE_FILES`); its runs answer `reference=4` where they answered `reference=1`,
  and `reference=3` where a case leaves the fixture's own file out. `the-chain.md` §8 item 2 gains the sentence,
  its cost — every later vocabulary row moves three hand-written texts — and `reference=` among the counts.
- **The fixture chains own names in `os`**: `kinds`, `parts`, `parts_view`, `notes`, `ticket_seq`, the type `mood`,
  `next_ticket`, `parts_touch`. None is used here. **Piece 20's `parts` meets `os.parts` of the fixture chains**:
  its contract renames the fixture's table first (BUILD §11 gains the row).

UNVERIFIED after the piece: how any door reads these tables — none exists; everything about the company's
instance. Certain from the files and held as cases named OPEN (T1.11): two closed intervals of one identity that
overlap.

## 4. The files [the lead]

Their bytes are in `evidence/`: `0010-who-is-dealt-with.contract.sql` → `db/schema/0010-who-is-dealt-with.sql`,
`0011-accounts.contract.sql` → `db/schema/0011-accounts.sql`, and `relationship_kinds.contract.json`,
`platforms.contract.json`, `channel_kinds.contract.json` → `db/reference/<table>.json`. While the tests are written
they stand in the working tree, uncommitted; the tests' commit does not hold them, and the lead sees the locks red at
that commit on a clean copy.

## 5. The tests, written before the code is committed

Two test hands, one after the other on the one bench; neither wrote §4. Every case carries an assertion; a
committed text is written by hand from this contract and settled at the catalogue, never copied from what the code
prints; a refusal is accepted only with its SQLSTATE at its own constraint or index; no test sweeps rows — parties
and channels are the holding's, so a case asserts on keys of its own and never on a count of a table; no new test
file's name holds `api` (also inside a word), `key`, `secret`, `token`, `auth`, `access`, `credential`, `creds` or
`password`; a hand-written code file stays under 20,000 bytes.

### T1 — the new directory `foundation/tests/shape/` (lock `piece-17`)

On a fresh instance with the real chain and the logins. The acts are the owner's set-up acts (§2 A: tested apart
from the behaviour of a service login): the installer's session, `set local role os_owner`. `evidence/TRIAL-2.md`
holds every statement of these cases with the server's own answer; a case is written from this list and settled
there.

1. **The companies:** the seeded row, exactly — its key, slug, name, kind, no currency, no jurisdiction; a second
   `holding` refused; a legal company without a currency or without a jurisdiction refused, a brand without them
   accepted; the code forms (`EUR`, `DE`, `AE-DU` accepted; `eur`, `EURO`, `de`, `DEU` refused); the slug forms;
   a name that is empty, or opens or ends with a space, a tab or a line end, refused, and one with a space inside
   accepted; one slug twice; an unknown kind.
2. **The legal home:** a brand's home at a legal company accepted; a brand pointing at a brand refused by the
   database, also with the constant written by hand; a legal company as the subject refused both ways; two rows on
   one day refused; a row that names none accepted; the holding's own home accepted; a brand with no row at all
   stands; an infinite day refused; a brand that a home names cannot be turned `legal`, and a legal company that a
   home names cannot be turned `brand`.
3. **The parties:** two people of one name are two rows (a guard against a later unique on the name, said as
   that); the three shapes of erased and not; a padded name; an unknown kind.
4. **The relationships and the client:** one store that is a partner of one company and a client of another is
   one party with two relationships and one `clients` row; a second open client relationship for one company and
   party refused; a second open partner relationship refused, and accepted once the first has ended; a client
   relationship given an end refused, at its making and afterwards; an end not after its start; an infinite start
   and an infinite end; a kind the vocabulary does not hold. **Neither without the other:** a client relationship
   with no `clients` row refused when the constraints are asked and at commit, nothing of it standing after; one
   with its own key missing or another's in `client_id`, and a partner relationship carrying one, refused; the pair
   written in one transaction accepted; a `clients` row with no relationship, with a partner relationship's key,
   with another company or another party, with another kind written by hand, and twice — each refused; the
   `clients` row of a standing relationship cannot be removed, and its relationship can be neither removed nor
   turned into another kind.
5. **The keys later tables will use,** each on an ordinary table the case makes for itself inside a transaction
   it rolls back (a temporary table may hold no key onto these — §3), and the case ends by showing that the table
   does not stand: a company and a client under one key onto `os.clients` takes a client of that company, takes an
   empty client, and refuses a client paired with another company; a company and a use under one key onto
   `os.channel_uses` refuses a use paired with another company; an authority and a client under one key onto
   `os.contact_authorities` refuses the authority a contact holds for a store's partner relationship when it is
   paired with that party's client relationship with another company, and takes the authority held for the client
   relationship itself.
6. **The contacts and their authority:** the e-mail's forms — a capital of A to Z, a missing or second `@`, white
   space, a line end at its end, each refused; a letter outside A to Z kept as written; the erased shapes; one
   e-mail under two parties accepted and twice under one refused, two contacts of one party with none accepted; an
   authority for a relationship of the contact's own party accepted; a contact of another party refused, whichever
   party the row claims; a second open authority refused, and accepted once the first has ended; an end not after
   its start; an infinite instant.
7. **The channels:** one account twice refused, a second account on the same platform accepted; a mailbox's
   address and a site's host with a capital refused; a name that is empty or holds a space, a tab or a line end
   anywhere refused; no holder and two holders refused, a party as the holder accepted; a platform and a kind
   outside their vocabularies refused; the country's form.
8. **The uses:** one payment account held by a party and used by two brands is one row of `channels` and two of
   `channel_uses`; a use for a client of another company refused; `client` with no client and `own` with one
   refused; an unknown role and an unknown `serves`; a second open use of the company's own refused — the case
   that holds `nulls not distinct` — and accepted once the first has ended; two clients of one company each with a
   use of the same account, and the company's own beside them, accepted, and a second open use for one of them
   refused; an end not after its start; an infinite instant, which no spelling turns into two uses in force for
   ever.
9. **Nobody but the owner:** from the catalogue, read without naming a table — every ordinary table of `os` this
   chain made after `0009` is held by `os_owner` alone; and in a real session of each of the four logins, a read
   of each of the twelve refused at the table. Red, apart, for a privilege planted on one of them and taken back.
10. **The vocabularies:** each of the three tables holds exactly the rows of its file, read from `db/reference`;
    `client`, `mail` and `web` are there by name; each slug's form; a kind taken out of a copy of the file leaves
    at the next run; one a row still names fails the pass and the table keeps its rows; with `client` taken out, a
    client relationship can no longer be written — the reason the row is held.
11. **What stays open, held as it is** (each case named OPEN, with the door that closes it): two closed uses of one
    identity that overlap are accepted; an authority stands open after its relationship has ended; a company no
    home names is turned from `brand` to `legal`; the holding's row takes a currency.

### T2 — what moves in the locked directories

`evidence/TEXTS-AND-MOVES.md` §Q3 is the worklist, file by file with its lock and the line that changes: 28
locked files under eight locks without the seeded row, the rows' texts it lists for the one seeded row
(`principals/expected/`, `upgrade/expected/`, the counts of rows kept; `principals/cases/the-comparison-goes-red.ts`
holds row literals and was not read past them — the hand reads it), and — by this contract's decision in §3 — the
fixture roots carrying the real reference files, with every fixture `reference=` that follows and the two
assertions that list a root's reference files by name (`snapshot/without-the-bench.test.ts:255`,
`upgrade/cases/the-texts.ts:112`). The real chain's lines: `applied=11 standing=11 functions=4 reference=3` on a
clean build, `applied=4 standing=11` from the anchor. The auditor's lists gain the twelve relations, and a planted
row in each of the nine tables that are no vocabulary, each passing its checks and keys — the client relationship
and its `clients` row in one transaction. `db/reference/.gitkeep` stays. That worklist was read from an earlier
form of the two files and is a reading, not a verdict: the hand runs every directory of `foundation/tests` with
the files present and reports each with its counts (`the-chain.md` §8 item 4).

## 6. The lock and the order of commits [the lead]

1. **The contract's blind pass, before a test is written** (§9) — done; what was taken is in the files and tried
   again on a fresh instance (`evidence/TRIAL-2.md`).
2. The tests' commit: T1 with the lock `piece-17` made and its row in `foundation/locks/inventory.json`, T2 with
   each moved lock made again — and nothing else. Every lock is made again after the last test change; the closing
   script stops when a commit fails. The lead sees the commit red on a clean copy for the right reason (the five
   files absent).
3. `pnpm foundation:bench --only proof` on the tree with the files.
4. The code's commit: the five files, byte for byte the contract's.
5. The piece's verdict: `pnpm foundation:verify --all --rev HEAD`, `pnpm foundation:typecheck`, `pnpm
   foundation:test`, `pnpm tools:test` — each as one background command. The bench and its command do not change,
   so the whole bench command is not owed (BUILD §3, choice 12).
6. The build's blind pass by Sol and Astra over the commits, the suite's output in hand; the fixes verified on the
   finding's own case; the records.

## 7. Known limits, said before the build

- Decision 8's closed intervals and the end written ahead; decision 6's identifiers; decision 4's kind of a
  company no home names — each named with the door that closes it, and the first and the third held as cases
  named OPEN (T1.11).
- "The holding's row carries no legal fact" is a decision, not a constraint: its currency and jurisdiction columns
  accept a value (decision 2).
- An authority is not ended by its relationship's end: what is in force is read with both. It cannot happen for a
  client, whose relationship never ends.
- A use stays open on a client that has become a former client: former is read from deals, and the door that
  reads the use reads them too.
- A site with several domains is several channels, and a per-site figure is then the office's to join; a domain
  with several sites is one channel.
- A platform's stable name is the writer's to choose rightly per platform; the file holds only the two it knows,
  and does not hold a mailbox's address to the form of an address.
- White space is the server's class of it and capitals are A to Z: a capital outside A to Z passes (a case holds
  `ä`), whether a no-break space passes follows the instance's locale and is UNVERIFIED, and the host of a site is
  written in its ASCII form, without a closing dot, by whoever writes it — the first account writer brings each
  platform's own canonical form, and until then `example.org` and `example.org.` are two rows.
- **What the database still takes after a row is written** (§11): a use's client, channel or role and an
  authority's contact changed; an end written ahead, changed or cleared; a closed row beside an open one of the
  same identity. Held as cases named OPEN; closed by piece 19's mechanism (named columns fixed, an end set once)
  before pieces 26 and 28 store a use's or an authority's key, and by stage 2's ending door for overlaps.
- "One row" of kind `holding` is one *at a time*: the seeded row can be removed or turned and another made, and a
  client's pair with nothing hanging on it can be removed and made again under a new key — the company door's and
  the client door's to refuse (stage 2); held as cases named OPEN.
- A channel's country may be absent, and absent means not said — unknown or not applicable; a door that needs it
  refuses without it. `companies.currency` and `jurisdiction`, `channels.country` and a use's `role` have no
  reader in stage 1: they are here because PLAN.md §2 B names each of them on these rows, and because the rule
  that a legal company has both must hold from the first legal row.
- **The `external` principal** (`db/schema/0008-principals.sql`: such a row is refused "until the file that brings
  those tables rewrites the rule"): this file brings `contacts` and rewrites nothing, because nobody outside acts
  through a door yet. The piece that first lets a contact be a job's giver or an approver — 24 or 26 — rewrites
  the rule, and needs of these tables only `contacts (id)`.
- Until he names the holding's legal company, no sale of "the holding itself today" can name a seller at stage 3
  (decision 2): asked of him with stage 3, not before.

## 8. Done when

The tests' commit and the code's commit stand; the verdict of §6 item 5 green; the audit's A and B findings fixed
and each verified on its own case; `the-chain.md` brought up to the eleventh file, the first vocabularies and what
a fixture chain carries; PLAN.md brought up to what this contract decided — the kind `holding` and the holding's
own home in §2 B, "channels" taken out of its sentence on what is unique inside a company, §12's rows for what the
piece leaves open — as a named adaptation; BUILD.md's choice 5 reworded ("a channel that company uses"), its §11
rows for pieces 20 (the fixture chains' `os.parts`), 24 or 26 (the `external` principal) and 28 (the use's key),
and the Done note with what the piece cost.

## 9. The contract's blind pass, and what was taken (2026-12-09)

*Why before the tests:* a correction to a key after the tests are written moves every hand-written text a second
time (piece 16 paid two whole rounds for it), and the corrected wording of `[1c]` that this piece builds had had
no second eye (`adapt-1c/WEIGHED.md` §2). One brief (`blind/AUDIT-BRIEF.txt`), two auditors side by side: Fable 5.2
at high (`fable-audit.md`) and GPT-6.2 Astra at xhigh. **Astra did not finish**: the GPT side's quota ended in its
first minutes ("try again at 10:54") — its pass over this piece is the build's, with Sol (§6 item 6), so each GPT
auditor still passes once and an important piece has Astra's eye.

Fable's verdict: the contract builds the plan's shape and every sentence stage 1 owes has its home; it was not to
go to the test hands as it stood. Taken, all of it in the files before the second trial:

- **A1 — a use gave later tables no key with the company in it.** `channel_uses (company_id, id)`, with the
  sentence that a use's identity never changes (decision 12).
- **B1 — `infinity` passed every "one open" rule.** Every instant and the home's day must be finite.
- **B2, B3 — `btrim` trims the space alone, and `lower()` follows the instance's locale.** White space by class;
  capitals by `[A-Z]`.
- **B4 — three vocabulary rows are named by the schema.** Said, and held by a case (decision 13; T1.10).
- **B5 — erasure met a key.** Decided: the door overwrites `platform_ref` (decision 11).
- **B6 — the client's approval had no key to its authority.** `contact_authorities (id, relationship_id)`.
- **B7 — the client's orphan closed** by a deferred key (decision 7): the auditor's proposal, taken.
- **B8, B9, B11 — words:** what is a decision and not a constraint (§7); the in-force rule, the end never written
  ahead, several uses in force at once (decisions 8, 12); one convention for "own" (decision 12).
- **B10 — the `external` principal's promise** (§7).
- **Thin:** `companies.parent_id`, `channels.label` and `contacts.phone` taken out; `(party_id, email)` unique now,
  so that piece 28's "exactly one contact matches" cannot fail on a doubled row.
- **The tests:** the cases that could not go red rewritten onto the new keys (T1.5) or dropped (the home's
  reading); a case for each constraint that had none; the limits held as cases named OPEN (T1.11).

Not taken: the one-table shape with a generated client key (the auditor weighed it and would not take it either —
the plan names `clients`, and what is a client's alone gets its columns there). Older than this piece and named
(C): PLAN.md's two sentences that still say "who pays" on a channel row and "channels unique inside a company"
(corrected with this piece's records, §8); a composite key under MATCH SIMPLE cannot itself hold "an absent client
matches nothing" for rows hanging from a job — piece 20's contract; clients of the holding stay the holding's when
he founds a studio company (`adapt-1c/WEIGHED.md`, F-C1).

## 10. Corrected during the build (2026-12-09, the lead)

From the two test hands' reports (`evidence/T1-report.md`, `evidence/T2-report.md`); the cases are written to the
catalogue, and these sentences of the contract are read with them:

- §5 T1.9, "refused at the table": `os_reader` holds no USAGE on `os` and is refused at the schema; the three other
  logins at the table — `42501` for all four, the form the principals' and the liveness' cases already use. The case
  finds the new tables without naming one: the runner writes a schema file's ledger row and runs its text in one
  transaction, so a table's catalogue row carries that transaction's id — every ordinary table of `os` written at
  or after the first file numbered after `0009`.
- §5 T1.4, "the `clients` row of a standing relationship cannot be removed": the removal itself is taken — the key
  is deferred — and refused when the constraints are asked or at commit; a client relationship turned into another
  kind is refused by `relationships_client_id_check` while its `client_id` stands and by
  `clients_relationship_fkey` once it is emptied. The cases hold both.
- §5 T1.2: a legal company that a home names, turned `brand`, is refused by `company_legal_homes_legal_fkey`
  (measured by the test hand; the second trial had no row for it).
- §5 T1.5: an ordinary table of `os` inside a rolled-back transaction (§3).
- §5 T2: the real ledger's case in `snapshot/without-the-bench.test.ts` compared the text's ledger lines by
  position; from the tenth file `ledger 10` sorts before `ledger 2`, and the case now compares in the text's own
  order of bytes — still every line, exactly. `principals/cases/the-rows-after-a-clean-build.ts` moved with the
  seeded row though the worklist did not name it; `the-comparison-goes-red.ts`, read whole, does not move. Three
  hand-listed roots keep an empty `reference/` on purpose — the principals' anchor, the bench's first eight, the
  identity's first nine: each is "the chain as it stood at file N", before any vocabulary.
- The hand-written real snapshot equalled the catalogue at its first check (`SNAPSHOT_EQUAL lines=1018`): no line
  was taken from the database. 121 test files, 3,338 cases, each run alone with the files present, green.
- Not made a case: that a no-break space and a capital outside A to Z pass (§7) — said, not held.

## 11. The build's blind pass, and what was taken (2026-12-09)

One blind pass over `b75b855e` and `51966c90` by GPT-6.2 Sol and GPT-6.2 Astra, each at xhigh, from one brief
(`blind/BUILD-AUDIT-BRIEF.txt`), with the contract's own audit, the contract's §9 and the build cut's note closed
to them (`SOL.md`, `ASTRA.md`; set side by side, finding by finding with each citation opened,
`AUDITS-SIDE-BY-SIDE.md`: 35 findings, 21 of them both auditors'). Both: the tables build the plan's shape, no key
of the twelve has to change for anything the plan promises, the pair of a client holds across a commit, the texts
follow from the files, the tests stand before the files and the locks were red for the right reason. Neither would
close the piece as it stood. **No schema file changed for this pass**; what was taken is in the tests and the words.

- **Both, A — a use's identity and an authority's signer can be changed after they are written** (#1), and **an end
  can be written ahead, changed or cleared, and a closed row can stand beside an open one** (#4; Sol A, Astra B).
  The contract said "never changed" and "an end is set once" as rules with no keeper. *Decided:* the keeper is the
  database, through the one mechanism piece 19 builds for "enforced for everyone, the owner included" — named
  columns fixed and an end set once on `channel_uses`, `contact_authorities` and `relationships` — before pieces 26
  and 28 store a use's or an authority's key; overlaps and backdating are stage 2's ending door's. Until then each
  is held as a case named OPEN (T1.11), so that the piece that closes one turns its case. Not built here: a trigger
  is a function of `os`, and a fifth function moves every count and text this piece just moved — two pieces before
  its own mechanism arrives.
- **Both — the probes of T1.5 proved less than they said** (#3 Sol A, #7): an empty client with a company that does
  not exist was taken, because the two-column key is skipped; the authority's probe had no key onto `clients`. The
  probes are rewritten whole — they are what pieces 20, 26 and 28 will copy — with each missing key and its case.
- **Both — the verdict was not green and its script did not stop** (#2, #6, #34): `tools:test` 965 of 967. The
  records ruler's failure was B85's row behind an earlier commit, corrected at `aa02cbc8`; the other is one pixel
  case of the motion studio's film test, older than this piece and not its files' (C, both). The second verdict's
  script stops on a red step and its outputs are with the piece (`evidence/verdict-2.log`).
- **Sol, A — two sentences of the cut gave two rules for a mail on a shared mailbox** (#5): choice 5 now says the
  use, and that more than one use in force decides nothing unless the mail's own thread or deal does.
- **The tests' own** (#8, #16 to #27, #29): two companies with two clients each; T1.9 holding the twelve exactly
  and comparing effective access with the separation text's own inventory; an accepted change that touched no
  row; the pass's failure as atomic, with a change that would have succeeded staged before it; restores inside
  `finally`; a missing parent, a missing value and a doubled key for each table; the removal of one half of a
  client's pair at a real commit; the auditor's planted rows planted inside their `try`.
- **Words** (#9 to #15, #28, #30 to #33): §7's new limits; §3's sentence on the locale; the country's absence;
  the columns no stage-1 piece reads and why they stand; PLAN.md's two summary sentences brought to `[1d]`; the
  chain's sentence on a vocabulary during an upgrade; the `external` principal's rule given to piece 26 with its
  upgrade proof; piece 26's four conditions together. What the evidence shows and what it does not: the second
  trial held no commit — the commit is the locked case's; the six constraint trials turned one case each and the
  seventh, an added column, ten; that the real snapshot was written by hand before it was checked is the test
  hand's report and cannot be shown again.

Where the two disagreed, and what the lead took: the auditor's planted rows (Sol: planted before the `try`; Astra:
stands) — Sol's, read at the line; the `external` principal (Sol: bind it; Astra: an existing hand-over) — bound to
piece 26; an account's canonical form (Sol refuted, Astra stands with a correction) — a limit, named. Not taken: a
third key on a use with its channel (Sol's remark) — a record stores the use's key and reads the rest through it,
and piece 19's mechanism keeps what it reads fixed.

**What the third test hand's round showed** (`evidence/T3-report.md`; cases 59 → 79 in the four files of
`foundation/tests/shape`): with the helper made to count the rows an accepted change touches, two earlier cases
were seen to remove nothing where they said they removed — both cleanups, both corrected to say what stood;
T1.9's reading is now by the table's own dependency row on its schema, which a grant or an added column leaves as
it was, and holds the twelve exactly; whoever can log in and reads the twelve is exactly whom the committed
separation text names as reading everything, the superusers and the owner; a client's pair with its `clients` row
deleted is refused at a real commit, and a new pair for the same company and party in that transaction is refused
by `relationships_one_open`. Seen red on copies of the chain root: the use's and the authority's probes without
their keys, and a grant planted in the copy's file (three cases). For later builders: `set constraints all
immediate` holds for the rest of its transaction — a case that writes another pair after it sets
`os.relationships_client_fkey` deferred again.
