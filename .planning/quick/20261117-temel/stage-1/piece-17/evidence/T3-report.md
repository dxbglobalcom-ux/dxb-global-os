# T3 — piece 17's tests corrected after the two blind audits (test hand, 2026-12-09)

All nine items are done. Every changed file is under `foundation/tests/shape/` or `foundation/tests/auditor/`. All six shape and auditor test files pass, and typecheck exits 0. Each new red-capable case was seen red on a copy of `db/` (see "Red trials"). Nothing was committed or staged, no lock was made, and no instance is left standing.

Measured first, on a fresh instance (PostgreSQL 17.6), with a temporary measurement file that I have since deleted (`foundation/tests/shape/zz-measure.test.ts`):
- **NOT NULL refusals.** They come back as `23502` with no constraint name, only the column.
- **FK names.** All seven foreign keys of item 6 exist under exactly the names given: `relationships_company_id_fkey`, `relationships_party_id_fkey`, `contacts_party_id_fkey`, `channels_holder_company_id_fkey`, `channels_holder_party_id_fkey`, `channel_uses_channel_id_fkey`, `channel_uses_company_id_fkey`.
- **Creation transactions.** For each of the twelve tables, the pg_class, pg_type and pg_depend rows all carry the xmin of their file's ledger row: 0010's eight tables share one transaction, 0011's four the next.
- **Login roles with SELECT on `os.companies`.** postgres, supabase_admin, supabase_etl_admin and supabase_read_only_user, plus `os_owner`, which cannot log in.

## 1. T1.5, the keys later tables will use (#3, #7)

**File:** `foundation/tests/shape/cases/what-later-tables-will-point-at.ts`

All three probe tables are now whole. Each has a key of its own onto the parent of each column, beside the two-column key. The client table is exported as `aClientTable(table)`, with constraints `<name>_company_fkey` and `<name>_fkey`.

Cases:
- "T1.5 why the client's table carries a key onto os.companies (id) of its own — MATCH SIMPLE skips the two-column key when the client is empty: on a table of the case's own with the key onto os.clients (company_id, id) alone, a company that no row holds, with an empty client, is accepted and read back; the table does not stand after"
- "T1.5 a company and a client under one key onto os.clients (company_id, id), and the company under its own key onto os.companies (id), on a table of the case's own: it takes a client of that company, and an empty client — the company's own — with a company that stands; it refuses an empty client with a company no row holds (23503 t1_5_by_client_company_fkey: the two-column key alone would skip it, MATCH SIMPLE — the case before this one), and the client paired with another company and a partner relationship's key as a client (23503 t1_5_by_client_fkey); the table does not stand after"
- "T1.5 a company and a use under one key onto os.channel_uses (company_id, id), and the company under its own key onto os.companies (id), on a table of the case's own: it takes the use with its own company, and refuses the use paired with another company and a use no row holds (23503 t1_5_by_use_fkey); the table does not stand after"
- "T1.5 an authority and a client under one key onto os.contact_authorities (id, relationship_id), and the client under its own key onto os.clients (id), on a table of the case's own: the authority the store's contact holds for its partner relationship with the brand is refused paired with the store's client relationship with the legal company (23503 t1_5_by_authority_fkey) and paired with its own partner relationship, which is no client (23503 t1_5_by_authority_client_fkey); the authority held for that client relationship itself is taken; the table does not stand after"

## 2. Two companies with two clients each (#8)

**New file:** `foundation/tests/shape/cases/two-companies-with-two-clients-each.ts`, registered in `the-contacts-and-the-accounts-on-a-fresh-instance.test.ts`.

Case:
- "T1.5 two companies with two clients each, made by the case for itself: two brands, four parties, four client relationships each with its clients row — accepted, every constraint asked, each of the four read back; on a table of the case's own under the key onto os.clients (company_id, id), each client is taken with its own company and refused with the other — all four cross pairs (23503 t1_5_of_two_fkey); one of the four parties made a client of the other brand too is two clients rows under two keys, one per company — its new key taken with the other brand and refused with the first, its first key still refused with the other brand; the table does not stand after"

## 3. T1.9, nobody but the owner (#16)

**File:** `foundation/tests/shape/cases/nobody-but-the-owner.ts`

**The reading is replaced.** A table counts as "made after 0009" when the xmin of its pg_depend row on its schema equals the xmin of a ledger row of a schema file numbered after 0009. The comparison uses xid's own `=`: no ordering and no int8 cast, so wraparound never comes into it.
- The pg_depend row is written with the table. A grant or an added column leaves it as it was, while each of them rewrites the table's pg_class row. That is why the old pg_class-based reading could misclassify an altered older table and this one cannot. The first case shows it on `os.liveness`.
- A SET SCHEMA would rewrite the pg_depend row too. No chain file moves a table.

**The assertions are now exact.** The reading must equal the literal twelve. The older tables must equal every ordinary table of `os` (read by a separate catalogue query) minus the twelve.

**The new every-login case** derives its expected readers at test time from `foundation/tests/separation/expected/real.separation.txt`:
- Its `power <role> reads-all by …` lines give postgres, supabase_admin, supabase_etl_admin and supabase_read_only_user.
- To those it adds the superusers the catalogue marks (`rolsuper`) and `os_owner`.
- The roles asked are every role with `rolcanlogin`, plus `os_owner`: 15 roles on this instance.
- A reads-all role the text names but that cannot log in is not asked.

Cases:
- "T1.9 the reading, from the catalogue and the ledger with no table named — a table's pg_depend row on its schema, written in the transaction that made it and left as it was by a grant or a column added, against the transactions of the ledger rows of the schema files numbered after 0009, by xid's own equality: on this fresh instance it finds exactly the twelve tables of SPEC §1, and the tables it reads as older are exactly the other ordinary tables of os; an older table given a column and a grant in a transaction rolled back — its pg_class row rewritten by that transaction — is still read older, and the twelve still made"
- "T1.9 no DIRECT privilege on the twelve for anyone but os_owner: each is owned by os_owner, and no ACL entry on it or on a column of it names another role or PUBLIC; and nothing effective, by membership included, for the four chain logins, PUBLIC and the platform's four roles (anon, authenticated, service_role, authenticator): no privilege on a table, none on a column"
- "T1.9 of every role of the cluster that can log in, and os_owner, asked has_table_privilege(role, table, 'select') of each of the twelve — membership, pg_read_all_data and superuser counted as the server counts them: the roles that answer yes are exactly the roles the committed separation text says read everything (each `power <role> reads-all by …` line of foundation/tests/separation/expected/real.separation.txt, read when the case runs), the superusers the catalogue marks, and os_owner — each of them of all twelve, and no other role of any: a new reader of everything is red here"
- "T1.9 in a real session of each of the four logins, a read of each of the twelve tables is refused, 42501: at the table for os_engine, os_executor and os_intake, which may use os; at the schema for os_reader, which holds no USAGE on os and is refused before a table is asked — the twelve being exactly the tables the catalogue reading finds"
- "T1.9 red, apart: the owner grants SELECT on the first table of the reading to os_engine — the reading still finds the twelve; the direct reading names exactly that grant (os.<table> os_engine holds select); what the nine hold is exactly os_engine's SELECT on that table and its columns; the logins that may SELECT gain exactly os_engine on that table; and os_engine's own session reads it. The owner takes it back — the reading is as before, and os_engine is refused at the table again"

The planted-grant case stays red-capable. It now also shows the every-login reading gaining `os_engine channel_kinds`.

## 4. The helper (#17, #22)

**Files:** `foundation/tests/shape/fixtures/the-owners-acts.ts`, `foundation/tests/shape/fixtures/the-shape.ts`

- **`Act` gets a row count.** It is now `[what, statement, answer, touches?]`. An accepted act must touch `touches` rows when the case says how many. When it says nothing, an UPDATE or DELETE with no read-back must touch exactly 1; the server's own command tag decides which statement is an UPDATE or DELETE. Any other count answers `accepted, but touched <n> rows`, which is not ACCEPTED.
- **`committed()` now runs in UTC.** It sets `set local timezone = 'UTC'`, as `asTheOwner` does.
- **NOT NULL refusals are named by their column.** `refusalOf` now writes `23502 column <table>.<column>`, because PostgreSQL 17 gives no constraint name for these. No existing expectation used the old `-` form.
- **Removals state their counts.** `removalOf(keys, standing)` now takes how many rows of each table it must remove, so a removal also records what stood.

**Existing cases the stricter helper turned red** (run with only the helper changed). There were two, and both were cleanups that touched 0 rows:
1. **neither-without-the-other, first case** ("T1.4 neither without the other — the client relationship needs its clients row …").
   - What went wrong: removing the "relationship alone" commit by key touched 0 rows in all four tables, because nothing of that refused commit stood. The removal proved nothing, and its hard expect stopped the case before the pair half ran.
   - Fixed: the removal now states 0/0/0/0, and the pair's removal states 1/1/1/1. Both are judged with `expect.soft`, so each half reports on its own. The title now says what the removals take.
2. **the-vocabularies, the supplier case** ("T1.10 a kind a row still names fails the pass …").
   - What went wrong: the "clients rows" removal touched 0 rows, because a supplier has no clients row.
   - Fixed: the removal now states clients 0, relationships 1, parties 1, companies 1.
   - This red also showed #20 happening for real: the hard expect threw after the `finally`, so the root's restore never ran. It did no harm that time only because the failed pass had changed nothing.

No other existing UPDATE or DELETE touched anything but 1 row.

## 5. The vocabularies (#18, #19, #20, #21)

**Files:** `foundation/tests/shape/cases/the-vocabularies.ts`, `foundation/tests/shape/the-owner-alone-and-the-vocabularies-on-a-fresh-instance.test.ts` (its `aCase` now checks the latch).

- **(a) A direct case.** The owner's delete of `supplier` is refused `23503 relationships_kind_fkey` while a supplier relationship stands.
- **(b) Atomicity, and the order the pass takes.** From `foundation/chain/src/reference-pass.ts`:
  - Files are judged by name.
  - Tables are written by name, each after any table it references: channel_kinds, platforms, relationship_kinds (none references another).
  - All additions come before any removal, and removals run in the opposite order.
  - So the new channel kind is inserted before the refused removal of `supplier`. The case first runs the addition alone as a control: it is accepted and the slug is there; the root's run then takes it out.
- **(c) Every restore of the real root runs inside a `finally`** (`thenTheRootAgain`, and `withASupplierStanding`'s inner `finally`). The restore is checked by the run's verdict and by each of the three tables read against its file.
- **(d) A latch.** A restore that fails sets `aVocabularyNotPutBack()`, and from then on the test file's `aCase` stops every later case at once ("not run: …"). This is the same pattern the ordered steps use.

Cases:
- "T1.10 each vocabulary holds exactly the rows of its file …" (unchanged)
- "T1.10 each slug's form …" (unchanged)
- "T1.10 a kind taken out of a copy of its file leaves at the next run: … the root's own run, in a finally → …, and the table is db/reference's file again, calendar back"
- "T1.10 a kind a row still names cannot be removed, asked of the server directly: a supplier relationship standing, the owner's delete from os.relationship_kinds where slug = 'supplier' is refused (23503 relationships_kind_fkey) — the SQLSTATE and the constraint under the text the chain's command says in the case after this one; supplier and the relationship read back — the owner's acts, rolled back"
- "T1.10 a kind a row still names fails the pass, and the table keeps its rows: … then, in a finally, its rows are removed by key — the three it wrote — and the root's own run puts the vocabularies back"
- "T1.10 a failed pass leaves nothing of itself — the pass (foundation/chain/src/reference-pass.ts) writes the tables by name, each after any it references: channel_kinds, platforms, relationship_kinds; it adds to them all before it removes, and removes in the opposite order — so in a copy whose channel_kinds.json gains t1-10-7-new and whose relationship_kinds.json lacks supplier, the new channel kind is inserted before the removal of supplier is refused. The addition alone, from a copy of its own, is taken (CHAIN_GREEN applied=0 standing=11 functions=4 reference=3, t1-10-7-new there) and the root's run takes it out; then, a supplier relationship standing, the copy with both changes → the refusal at reference/relationship_kinds.json, CHAIN_RED reference-failed applied=0, exit 1 — and both tables, read after it, are db/reference's files: t1-10-7-new absent, supplier there"
- "T1.10 why client is held: … the root's own run, in a finally, puts client back, …"

## 6. Constraints with no case (#23, #24, #25, #27)

**New files:**
- `cases/the-missing-parents-and-the-doubles.ts` and `cases/the-empty-columns-and-the-defaults.ts`, both registered in the contacts-and-accounts test file.
- `cases/one-half-of-a-standing-pair.ts`, registered in the holding test file.

**Changed:** `cases/the-channels.ts`.

The NOT NULL columns tried, which no earlier case tried, are all of them in the two files:
- `companies` id, slug, name, kind
- `company_legal_homes` company_id, company_kind, starts_on, legal_kind
- `parties` id, kind
- `relationship_kinds` slug
- `relationships` id, company_id, party_id, kind, starts_at
- `clients` id, company_id, party_id, kind
- `contacts` id, party_id
- `contact_authorities` id, contact_id, relationship_id, party_id, starts_at
- `platforms` slug
- `channel_kinds` slug
- `channels` id, platform, platform_ref, kind
- `channel_uses` id, channel_id, company_id, serves, role, starts_at

Cases:
- "T1.4, T1.6 to T1.8 a parent no row holds, refused at each single-column key that has no other case: a relationship of a company, and with a party, no row holds (23503 relationships_company_id_fkey, relationships_party_id_fkey); a contact of a party no row holds (23503 contacts_party_id_fkey); an account held by a company, and by a party, no row holds (23503 channels_holder_company_id_fkey, channels_holder_party_id_fkey); a use of an account, and by a company, no row holds (23503 channel_uses_channel_id_fkey, channel_uses_company_id_fkey) — none of them standing after"
- "T1.1, T1.3, T1.4, T1.6 to T1.8 one key twice: a second row under the key of a company, a party, a relationship, a contact, an authority, an account and a use — each differing from the first wherever another key or index would meet it — refused (23505 companies_pkey, parties_pkey, relationships_pkey, contacts_pkey, contact_authorities_pkey, channels_pkey, channel_uses_pkey); each first row read back alone under its key"
- "T1.1 to T1.4 and T1.6 a null refused in each NOT NULL column of 0010's tables, a default's column and a key's among them — … — each 23502 at its column; nothing of them standing after"
- "T1.7 and T1.8 a null refused in each NOT NULL column of 0011's tables, a default's column and a key's among them — … — each 23502 at its column; nothing of them standing after"
- "T1.4, T1.6 and T1.8 a row written without its start takes the default, now(): a relationship, an authority and a use, each written with no starts_at, are accepted, and each reads back open, with a finite start equal to its transaction's now() and within a minute of the server's clock"
- "T1.7 an account's name is one within its platform, not across platforms: shape-t1-7.example on mail and on web, held by one brand — two accounts, both accepted and read back, the one key being the platform and the name together"
- "T1.4 one half of a standing pair, at a real commit: a committed client pair's clients row deleted — taken at the statement — and the transaction committed: refused at commit (23503 relationships_client_fkey), the pair still standing; in one transaction its clients row deleted and a new client relationship with its clients row written for the same company and party: the new relationship refused (23505 relationships_one_open — the old one still stands, open), its clients row refused (23503 clients_relationship_fkey), the commit refused (23503 relationships_client_fkey), the pair still standing; then its rows removed by key, exactly the pair's four"

**What the server answers** (measured, then held by the last case):
- **Clients row deleted and committed.** The delete is taken (1 row); the COMMIT is refused `23503 relationships_client_fkey`; the pair still stands.
- **Clients row deleted and a new pair written for the same company and party, in one transaction.** The delete is taken (1 row). The new relationship is refused `23505 relationships_one_open`, as you expected, because the old relationship still stands open. Its clients row is refused `23503 clients_relationship_fkey`. The COMMIT is refused `23503 relationships_client_fkey`. The pair still stands.

## 7. `without-the-bench.test.ts` (#26)

**File:** `foundation/tests/shape/without-the-bench.test.ts`

Case:
- "the schema files on the disk numbered after 0009 — every entry of schema/ whose name opens with a number above 9 — are each named by the chain's rule, and 0010-who-is-dealt-with.sql and 0011-accounts.sql are among them: the two that follow 0009-his-sign-in.sql"

## 8. T1.11, what stays open (#1, #4, #9, #28)

**Files:** `foundation/tests/shape/cases/what-stays-open.ts` (stage 2's doors and the authority reading), and a new `foundation/tests/shape/cases/what-stays-open-until-piece-19.ts` (identity and ends). Both are registered in the contacts-and-accounts test file, and every case is rolled back.

Cases:
- **Authority case, corrected.** "T1.11 held as it is, by §7's reading — nothing ends an authority when its relationship ends, and nothing is to close: what is in force is read with both rows. A partner relationship ended in March; the authority its contact holds for it still reads open; asked in February, the in-force question starts_at <= t and (ends_at is null or t < ends_at) answers yes of each row and of both; asked in April, after the end, yes of the authority's own row and no of the relationship's — so no of both: the authority is in force for no one"
- "T1.11 OPEN until stage 2's ending door (§2 decision 8): a closed use and an open use of one identity that overlap — the brand's own use of its site from January to March, and an open one from February — both accepted, read back; in the middle of February both are in force"
- "T1.11 OPEN until stage 2's company door (§2 decision 2: the holding is one row, and stays itself): the holding's row turned brand and a new holding written beside it — both accepted, the new one then the only holding, read back; in a transaction of its own the holding's row deleted — accepted, nothing under its key; each rolled back, and a fresh session reads the seeded row untouched, the one holding"
- "T1.11 OPEN until stage 2's client door (§2 decision 7: a client keeps one key, ever): a client's pair with nothing hanging on it, deleted in one transaction — its clients row, then its relationship — and written again under a new key for the same company and party: each act accepted, every constraint asked and accepted; the party is then the company's client under the new key alone, read back"
- "T1.11 OPEN until piece 19's one mechanism (a use's client never changes, §2 decision 12): a use's client changed after it is written — a legal company with two clients and a site; the use for the first client, and a record on a table of the case's own that stored the use's company and key under the key onto os.channel_uses (company_id, id); the use's client_id changed to the second client: accepted, every constraint asked and accepted, the record still under its key — and the use it names now reads the second client; the table does not stand after"
- "T1.11 OPEN until piece 19's one mechanism (an authority's contact — the one who speaks — never changes): an authority's contact changed after it is written — the store's two contacts; the first one's authority for the store's client relationship; its contact_id changed to the second contact: accepted, every constraint asked and accepted, read back with the second"
- "T1.11 OPEN until piece 19's one mechanism (an end is written once, when it takes effect — never ahead, §2 decision 8) and stage 2's ending door (one identity's rows do not overlap): an end written a year ahead — the brand's own use of its site from January given an end a year after now: accepted; that use is then in force now, and a second open use of the same identity is accepted beside it — two uses of one identity in force now, read back"
- "T1.11 OPEN until piece 19's one mechanism (an end is set once): a written end changed, and cleared again — the brand's own use of its site from January to March, its end moved to April, accepted, then cleared, accepted; an authority ended in March, its end cleared, accepted — the use and the authority each read back open again"

The three existing OPEN cases are unchanged: closed–closed overlap, brand turned legal, and the holding taking a currency.

**One interpretation to check.** I gave "an end written ahead" to piece 19 ("their ends"), and the overlap it opens to stage 2's ending door. If you read "written ahead" as stage 2's instead, it is a change to one title.

## 9. The auditor's planted rows (#29)

**Files:** `foundation/tests/auditor/cases/it-reads.ts`, `foundation/tests/auditor/fixtures/the-rows.ts`

- **Planting moved inside the `try`.** In both planting cases the plant now runs inside the `try` whose `finally` takes the rows out.
- **The take-out runs both halves.** It works by key, and the installer's half now runs in a `finally` after the owner's, so it takes whatever part of a plant stands.
- **The residue count covers everything planted.** `plantedStillStanding()` now also counts `os_clock.schedule`, `os_clock.subscription` and the `os_clock.queue_stats` row, so it counts each of the 22 things the plant makes exactly once.
- **Checked right after planting.** Each case now expects the count to equal `PLANTED` (= `AS_THE_OWNER.length + AS_THE_INSTALLER.length` = 22) once planted, and 0 after.

Titles changed:
- "§7.4 item 3 it reads every row: … the planted rows taken out again in the finally of the try that plants them — the installer's own count of them, each thing planted once, all of them standing once planted and none after"
- "§7.4 item 3 the partition: … ; the planted rows taken out in the finally of the try that plants them, none standing after"

## Not made a case

- **5(b) cannot be made red by a schema change.** The pass's atomicity lives in the chain's code (one transaction), and no schema file can make the pass keep a partial write.
  - Its assertion reads the table after the failed run: `theTable("channel_kinds")` must `not.toContainEqual({ slug: "t1-10-7-new" })` and must equal db/reference's file.
  - The same case's control half, run just before it, reads the slug present after a green run of the addition alone. So the read does see the slug when it is there.
- **The client probe's companies key and MATCH SIMPLE cannot be made red through the schema.** The key sits on the probe table, not in `db/`, and removing `clients_company_id_key` would break the file. Instead the two cases show it side by side: the two-column key alone accepts the company no row holds, and the whole table refuses it.
- **No finding needed a schema-file change.**

## Result lines (final runs, one file at a time, foreground)

| Test file | Result | Before this round |
|---|---|---|
| `shape/without-the-bench.test.ts` | Tests 5 passed (5) | 5 |
| `shape/the-holding-and-whom-it-deals-with-on-a-fresh-instance.test.ts` | Tests 21 passed (21) | 20 |
| `shape/the-contacts-and-the-accounts-on-a-fresh-instance.test.ts` | Tests 37 passed (37) | 22 |
| `shape/the-owner-alone-and-the-vocabularies-on-a-fresh-instance.test.ts` | Tests 16 passed (16) | 12 |
| `auditor/without-the-bench.test.ts` | Tests 26 passed (26) | 26 |
| `auditor/on-a-fresh-instance.test.ts` | Tests 492 passed (492) | 492 |

`pnpm -s -C "/home/dxb/DxB Global OS" foundation:typecheck` exits 0, and its file list includes all 17 case files.

## Red trials

All copies are under `/tmp/claude-1000/s/460565692458/scratchpad/t3-red/`. For each trial, `fixtures/the-root.ts` was pointed at the copy for one run and then put back. Its SHA-256 was `50af308155ef311faafee3a8d44096d3c70c7e9bd252e036c247d532c18479c5` before and after every trial, and `git diff` shows nothing for it.

- **(i-a) `no-use-key/`** — 0011 without `constraint channel_uses_company_id_key unique (company_id, id),`, run on the contacts file: Tests 2 failed | 35 passed (37).
  - The T1.5 use probe failed: "the table os.t1_5_by_use, whole: 42830 -".
  - The piece-19 use's-client OPEN case failed: "set-up: the table os.t1_11_by_use: 42830 -".
- **(i-b) `no-authority-key/`** — 0010 without `constraint contact_authorities_id_relationship_key unique (id, relationship_id),`, run on the contacts file: Tests 1 failed | 36 passed (37).
  - The T1.5 authority probe failed: "the table os.t1_5_by_authority, whole: 42830 -".
- **(ii) `reader-granted/`** — 0011 plus `grant select on table os.channels to os_reader;`, run on the owner-alone file: Tests 3 failed | 13 passed (16).
  - The direct-privilege case: "held directly" gained `os.channels os_reader holds select`, and "effective for the nine" gained `os.channels os_reader select on a column` and `… select on the table`.
  - The every-login case gained `os_reader channels`.
  - The planted-grant case's exact held list gained the reader's line.
  - The real-session case stayed green, correctly: os_reader has no USAGE on `os` and is still refused at the schema.
  - The reading case stayed green, correctly: a grant moves no pg_depend row.
- **(iii)** See "Not made a case" above.

## State

`git -C "/home/dxb/DxB Global OS" status --porcelain -- db foundation`:
```
 M foundation/contracts/the-chain.md
 M foundation/tests/auditor/cases/it-reads.ts
 M foundation/tests/auditor/fixtures/the-rows.ts
 M foundation/tests/shape/cases/neither-without-the-other.ts
 M foundation/tests/shape/cases/nobody-but-the-owner.ts
 M foundation/tests/shape/cases/the-channels.ts
 M foundation/tests/shape/cases/the-vocabularies.ts
 M foundation/tests/shape/cases/what-later-tables-will-point-at.ts
 M foundation/tests/shape/cases/what-stays-open.ts
 M foundation/tests/shape/fixtures/the-owners-acts.ts
 M foundation/tests/shape/fixtures/the-shape.ts
 M foundation/tests/shape/the-contacts-and-the-accounts-on-a-fresh-instance.test.ts
 M foundation/tests/shape/the-holding-and-whom-it-deals-with-on-a-fresh-instance.test.ts
 M foundation/tests/shape/the-owner-alone-and-the-vocabularies-on-a-fresh-instance.test.ts
 M foundation/tests/shape/without-the-bench.test.ts
?? foundation/tests/shape/cases/one-half-of-a-standing-pair.ts
?? foundation/tests/shape/cases/the-empty-columns-and-the-defaults.ts
?? foundation/tests/shape/cases/the-missing-parents-and-the-doubles.ts
?? foundation/tests/shape/cases/two-companies-with-two-clients-each.ts
?? foundation/tests/shape/cases/what-stays-open-until-piece-19.ts
```

**`foundation/contracts/the-chain.md` is not mine.** It was written at 11:20:19, before my first bench run at 11:28. It is a 3-line rewording of the "vocabulary is empty while schema files run" sentence (the auditors' #31). I did not open it for writing.

`db/` is unchanged. Every hand-written file is under 20,000 bytes; the largest are `the-vocabularies.ts` (17,746) and `nobody-but-the-owner.ts` (15,870). No new file name holds a forbidden word, and no existing test file was renamed.

`pnpm -s -C "/home/dxb/DxB Global OS" foundation:instance status` → `INSTANCE_ABSENT`

## Notes for the lead

- **`set constraints all immediate` stays in force for the rest of the transaction.** Two of my new cases first went red because of it: the 2×2 case and the client's-new-key OPEN case. After asking the constraints, they now set `set constraints os.relationships_client_fkey deferred` again, as a transaction begins. Later builders writing more pairs after such a check will need the same.
- **Additions beyond the brief, each green:**
  - In the use probe: a use no row holds is refused.
  - In the authority case: the in-force answer in February, before the end.
  - In the T1.9 reading case: an older table given a grant and a column stays "older".
  - In 5(b): the control run of the addition alone.
  - In the end-cleared case: an end moved, and an authority's end cleared.
  - In the auditor: the `PLANTED` count is checked right after planting.

result: piece 17's shape and auditor tests now meet all nine audit items — 6 test files green (5, 21, 37, 16, 26, 492 cases), typecheck 0, and each new red-capable case seen red on a copy of db/ — with no schema, chain or lock file touched.
