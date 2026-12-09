# Piece 17, T1: the locked tests of `foundation/tests/shape/`

All eleven T1 items are written as cases. All four test files pass against the repository's own `db/` with the five uncommitted chain files present. All six required red trials (plus one extra) turn red exactly the expected case, and every other case of the directory stays green. Nothing outside `foundation/tests/shape/` was written, and no instance stands.

## 1. Files created (19 files, 127,159 bytes; largest 10,835)

| bytes | file (under `foundation/tests/shape/`) |
|---|---|
| 3,641 | `the-holding-and-whom-it-deals-with-on-a-fresh-instance.test.ts` (T1.1–T1.4) |
| 3,636 | `the-contacts-and-the-accounts-on-a-fresh-instance.test.ts` (T1.5–T1.8, T1.11) |
| 4,081 | `the-owner-alone-and-the-vocabularies-on-a-fresh-instance.test.ts` (count, T1.9, T1.10) |
| 4,705 | `without-the-bench.test.ts` |
| 7,948 | `cases/the-companies.ts` |
| 9,196 | `cases/the-legal-home.ts` |
| 3,889 | `cases/the-parties.ts` |
| 7,001 | `cases/the-relationships.ts` |
| 9,374 | `cases/neither-without-the-other.ts` |
| 6,104 | `cases/what-later-tables-will-point-at.ts` |
| 9,471 | `cases/the-contacts-and-who-may-speak.ts` |
| 6,532 | `cases/the-channels.ts` |
| 10,185 | `cases/the-uses.ts` |
| 9,269 | `cases/nobody-but-the-owner.ts` |
| 10,835 | `cases/the-vocabularies.ts` |
| 4,912 | `cases/what-stays-open.ts` |
| 853 | `fixtures/the-root.ts`: the one place the chain root is named (`THE_ROOT = REAL_ROOT`, `CHAIN_UP = ["up"]`) |
| 7,919 | `fixtures/the-owners-acts.ts`: the owner's acts, read-backs and the committing transaction |
| 7,608 | `fixtures/the-shape.ts`: row builders, per-case keys, the store set-up and removal by key |

Checks on these files:
- No file name holds a forbidden word.
- All imports stay inside `foundation/tests/`. Product code is reached only through `@dxb-foundation/bench`; the other imports are `pg` and `vitest`.
- `pnpm foundation:typecheck` exit 0.
- `gitleaks dir foundation/tests/shape --config .gitleaks.toml --redact`: "no leaks found".

The house's form is followed:
- one fresh instance per bench file: `fresh`, then the real chain plus `logins` as ordered steps, then `down`, with `afterAll` proving the instance gone;
- cases run as `aCase(name, timeout, body)` and only once the set-up stood;
- the installer's session with `set local role os_owner`;
- the shared fixtures are imported from their own paths (`chain/`, `roles/`, `separation/`, `liveness/`, `principals/`, `bench/`).

### How a case acts and judges

- **Acts.** Each act runs in its own savepoint. An accepted act stays for the acts after it; a refused act is undone and answered `<SQLSTATE> <constraint or index>`, taken from pg's `DatabaseError.constraint`. Each case compares the whole list of answers (`what: answer`) to literals, so a refusal at another constraint fails the case just as an acceptance does.
- **Read-backs.** Every accepted insert is read back whole by the table's key at once, and every column is compared. Anything else answers `accepted, but read back …`.
- **Keys.** Each case writes under its own keys, `keysOf(item, nth)` (for example `00040005-0017-4000-8000-…`), and every slug and account name is derived from them. No case counts or sweeps a table of the holding.

## 2. T1 item → test file → cases

File A = `the-holding-and-whom-it-deals-with-on-a-fresh-instance.test.ts`, B = `the-contacts-and-the-accounts-on-a-fresh-instance.test.ts`, C = `the-owner-alone-and-the-vocabularies-on-a-fresh-instance.test.ts`, W = `without-the-bench.test.ts`.

**T1.1 the companies (A, `cases/the-companies.ts`)**
- "the seeded row, exactly …": every column, and the only row of kind `holding`
- "the kinds …": `companies_one_root`, `companies_legal_check`, `companies_kind_check`
- "the code forms …": `companies_currency_check`, `companies_jurisdiction_check`
- "the slug and the name …": `companies_slug_key` (the holding's slug among them), `companies_slug_check`, `companies_name_check` with all six space/tab/line-end ends

**T1.2 the legal home (A, `cases/the-legal-home.ts`)**
- "homes that stand …": `_pkey`, a row naming none, the holding's own home, `_starts_check`, a brand with no row
- "a home names a legal company and nothing else …": `_legal_fkey`, also aimed at the holding; `_legal_kind_check`; a legal company that a home names turned brand
- "the subject of a home is a brand or the holding …": `_company_kind_check` and `_company_fkey`
- "a brand that a home names cannot be turned legal …"

**T1.3 the parties (A, `cases/the-parties.ts`)**
- "two people of one name are two rows — a guard against a later unique on the name …"
- "erased and not, the shapes …"
- "a padded or empty name … a kind outside the two …"

**T1.4 relationships and the client (A)**
- In `cases/the-relationships.ts`:
  - "one store that is a partner of one company and a client of another …"
  - "one open at a time …"
  - "a client relationship never ends …"
  - "an end and a start …": `_ends_check`, `_finite_check`, `_kind_fkey`
- In `cases/neither-without-the-other.ts`:
  - "neither without the other — the client relationship needs its clients row …": this is the deferred key's case, and the one case of the directory that commits.
    - In a rolled-back transaction: the lone relationship is refused at `set constraints all immediate`, the pair is accepted, and removing the clients row is refused at `immediate`.
    - At a real COMMIT, under keys of its own: the lone relationship gives `commit: 23503 relationships_client_fkey` and nothing of it stands. The pair is committed, read back, then removed by key in one committed transaction, and nothing stands after.
    - Its four halves are `expect.soft`, so each half shows its own verdict.
  - "neither without the other — the clients row needs its client relationship …"

**T1.5 the keys later tables will use (B, `cases/what-later-tables-will-point-at.ts`)**
- Three cases, one per key: `os.t1_5_by_client`, `os.t1_5_by_use`, `os.t1_5_by_authority`.
- Each is an ordinary table of `os`, made as the owner inside the case's rolled-back transaction, with its key named by the case (`t1_5_by_*_fkey`).
- Each case ends with `to_regclass(...) is null` on a fresh session.

**T1.6 contacts and who may speak (B, `cases/the-contacts-and-who-may-speak.ts`)**
- "the e-mail's forms …"
- "a contact's name and the erased shapes …"
- "one e-mail under two parties accepted, and twice under one refused …"
- "who may speak …": `_contact_fkey` and `_relationship_fkey`, whichever party the row claims; `_one_open`; `_ends_check`; `_finite_check`

**T1.7 channels (B, `cases/the-channels.ts`)**
- "one account is one row …"
- "the account's own name …": `channels_ref_case_check`, `channels_ref_check`
- "the vocabularies and the country …"

**T1.8 uses (B, `cases/the-uses.ts`)**
- "one payment account held by a party and used by two brands …"
- "the company's own is one use at a time — the case that holds nulls not distinct …"
- "several uses of one account in force at once …"
- "an end and a start …"
- "an infinite instant refused … no spelling of it …": tries `infinity`, `+infinity`, `INFINITY`, `' infinity '` and starts of `-infinity` and `infinity`; then, beside one open use, one more ending at infinity

**T1.9 nobody but the owner (C, `cases/nobody-but-the-owner.ts`)**
- "from the catalogue, naming no table …"
- "in a real session of each of the four logins …"
- "red, apart: the owner grants SELECT on the first table of the reading to os_engine …"

**T1.10 the vocabularies (C, `cases/the-vocabularies.ts`; W)**
- "each vocabulary holds exactly the rows of its file, read from db/reference …": `client`, `mail` and `web` by name
- "each slug's form …": `<vocabulary>_slug_check`, `<vocabulary>_pkey`
- "a kind taken out of a copy of its file leaves at the next run …" (`calendar`)
- "a kind a row still names fails the pass, and the table keeps its rows …": the exact `FAILED reference/relationship_kinds.json …` line, then `CHAIN_RED reference-failed applied=0`, exit 1; the row is removed by key
- "why client is held …": `23503 relationships_kind_fkey`, then the root's run puts it back
- In W:
  - "each vocabulary's file is a JSON array of objects whose one key is slug … sorted … none twice"
  - "the three rows the schema itself names are in their files …"

**T1.11 what stays open (B, `cases/what-stays-open.ts`)**
Each case runs in a rolled-back transaction:
- "OPEN until stage 2's ending door: two closed uses of one identity that overlap are accepted"
- "OPEN until stage 2's ending door: an authority stands open after its relationship has ended"
- "OPEN until stage 2's company door: a company no home names is turned from brand to legal"
- "OPEN until stage 2's company door, on his word: the holding's row takes a currency, and a jurisdiction" (then read back as seeded)

**Also present**
- In C: "the real chain is eleven schema files, four function files and three vocabularies' files … CHAIN_GREEN applied=11 standing=11 functions=4 reference=3".
- In W:
  - "the two schema files are named by the chain's rule … the two that follow 0009-his-sign-in.sql"
  - "each schema file … opens with `set local role os_owner;`, and names no grant and no revoke"
  - "each vocabulary's file names a table … marked vocabulary; no reference … says on delete or on update"

## 3. The green runs

Final runs on the tree as it stands, after every trial; the fixture's SHA-256 is 50af3081… as committed-intended.

| file | Test Files | Tests | Duration |
|---|---|---|---|
| A, `the-holding-and-whom-it-deals-with-on-a-fresh-instance.test.ts` | 1 passed (1) | 20 passed (20): 17 cases + 3 steps | 35.02s (instance 31.6s) |
| B, `the-contacts-and-the-accounts-on-a-fresh-instance.test.ts` | 1 passed (1) | 22 passed (22): 19 cases + 3 steps | 33.74s |
| C, `the-owner-alone-and-the-vocabularies-on-a-fresh-instance.test.ts` | 1 passed (1) | 12 passed (12): 9 cases + 3 steps | 35.22s |
| W, `without-the-bench.test.ts` | 1 passed (1) | 5 passed (5) | 132ms |

Outputs are in `/tmp/claude-1000/s/460565692458/scratchpad/final-{A,B,C,W}.out`.

## 4. The red trials

None of these edits the repository's chain files.
- **Copies.** `/tmp/claude-1000/s/460565692458/scratchpad/t1-red/<a…g>/` each copy all of `db/`; `diff -r` against `db/` shows exactly one line changed. They were built by `/tmp/claude-1000/s/460565692458/scratchpad/make-red-roots.sh`.
- **Root override.** `/tmp/claude-1000/s/460565692458/scratchpad/red-trial.sh` points the one line `THE_ROOT` of `fixtures/the-root.ts` at a copy, runs ONE test file, and puts the line back on exit. The SHA-256 was the same before and after every one of the 31 runs.
- **Scope.** All runs used the final test code. Each required trial ran over all four files.

| trial | change in the copy | file A | file B | file C | W |
|---|---|---|---|---|---|
| (a) | `channel_uses_one_open` without `nulls not distinct` | 20/20 | **1 failed** / 21 passed | 12/12 | 5/5 |
| (b) | `relationships_client_fkey` (the `alter table`) removed | **1 failed** / 19 passed | 22/22 | 12/12 | 5/5 |
| (c) | `channel_uses_company_id_key` removed | 20/20 | **1 failed** / 21 passed | 12/12 | 5/5 |
| (d) | `contacts_email_check` without `and email !~ '[A-Z]'` | 20/20 | **1 failed** / 21 passed | 12/12 | 5/5 |
| (e) | `channel_uses_finite_check` removed | 20/20 | **1 failed** / 21 passed | 12/12 | 5/5 |
| (f) | `company_legal_homes_legal_fkey` removed | **1 failed** / 19 passed | 22/22 | 12/12 | 5/5 |

The failed case in each trial, and what it said:

- **(a)** "T1.8 the company's own is one use at a time — the case that holds nulls not distinct …"
  - `a second open use of the brand's own, as staff: accepted` (expected `23505 channel_uses_one_open`)
  - then `the second, once the first has ended: 23505 channel_uses_pkey`
- **(b)** "T1.4 neither without the other — the client relationship needs its clients row …", with all four soft halves red:
  - `the constraints asked, the clients row not written: accepted`
  - after the clients row was removed, `the constraints asked: accepted`
  - `commit: accepted` (expected `commit: 23503 relationships_client_fkey`)
  - "after that commit, nothing of it stands": the company, party and relationship stood. The case then removed them by key.
- **(c)** "T1.5 a company and a use under one key onto os.channel_uses (company_id, id) …"
  - `the table os.t1_5_by_use: 42830 -` (no unique key to point at)
  - then `42P01 -` for its two inserts
- **(d)** "T1.6 the e-mail's forms …"
  - `a capital in its name: Ali@…: accepted`
  - `a capital in its domain: accepted` (both expected `23514 contacts_email_check`)
- **(e)** "T1.8 an infinite instant refused …"
  - the uses ending at `infinity`, `+infinity`, `INFINITY`, `' infinity '` and starting at `-infinity`: each `accepted`
  - the start at `infinity`: `23505 channel_uses_one_open`
- **(f)** "T1.2 a home names a legal company and nothing else …"
  - `the brand's home at the other brand: accepted`
  - `the brand's home at the holding: 23505 company_legal_homes_pkey`
  - `the legal company the home names, turned brand: accepted`, and the same with its codes taken off: `accepted`

**Extra trial (g), file B only.** `os.channels` was given one more column, `label text not null default 'unnamed'`, to show the read-back works. Result: 10 failed, 12 passed. The ten red cases are exactly the ten that write a channel: T1.5's use case, the three T1.7 cases, the five T1.8 cases, and T1.11's overlap case. Each said `accepted, but read back [{… "label":"unnamed" …}]`.

Outputs are in `/tmp/claude-1000/s/460565692458/scratchpad/red-<trial>-<file>.out`.

## 5. How T1.9 tells the new tables from the catalogue

There is no list of table names.
- **What the reading rests on.** The runner writes a schema file's ledger row first and then runs the file's text, in one transaction (`foundation/chain/src/run.ts`, `apply`). The text runs in one plpgsql `do` block with no exception clause, so there is no subtransaction. A table a file made therefore carries, as the `xmin` of its `pg_class` row, the transaction that wrote that file's ledger row. I measured this on a fresh instance: 0010's ledger row and its eight tables at xid 1220, 0011's and its four at 1221, `liveness` at 1214, `principals` at 1218.
- **The reading.** Every ordinary table of `os` (`relkind` r or p) whose `pg_class.xmin` is at or after the smallest `xmin` of the ledger rows with `kind = 'schema'` and number > 9. Xids are compared as numbers, which a fresh instance never wraps.
- **Why "at or after", not equality.** A grant rewrites the table's `pg_class` row in a later transaction, so an equality would drop the very table a planted grant must show. Measured: the red-apart case keeps the planted table in the reading.
- **What that costs.** A later file that alters an older table brings that table into the reading, which holds it to the same owner-only rule. Every table of `os` is held to that rule anyway.
- **What is checked on the tables found.** The owner is `os_owner`. The `aclexplode(coalesce(relacl, acldefault('r', relowner)))` items name nobody but `os_owner`. No column carries an ACL. `has_table_privilege` and `has_any_column_privilege` are false for the four logins, `public`, `anon`, `authenticated`, `service_role` and `authenticator`.
- **The reading is itself checked.** It must be non-empty; the tables made before it must stand outside it; and the second case requires each of the twelve tables to be among the tables it finds.

## 6. Where the contract, the SQL and TRIAL-2.md disagree, or a sentence could not be made a case as written

1. **T1.9, "a read of each of the twelve refused at the table".** This cannot hold for `os_reader`. It holds no USAGE on `os` (the-chain.md §4), so its read is refused at the schema (`42501 permission denied for schema os`, measured) before a table is asked. The case asserts 42501 for all four logins: at the table for `os_engine`, `os_executor` and `os_intake`, at the schema for `os_reader`, which is the house's own form in principals and liveness. The catalogue half shows that `os_reader` holds nothing on the tables.
2. **T1.2, "a brand that a home names cannot be turned legal".** The home's key (`company_legal_homes_company_fkey`) refuses only a brand that carries a currency and a jurisdiction. A bare brand is refused first by `companies_legal_check` (TRIAL-2 H8a "DIFFERENT"). The case holds both refusals.
3. **T1.4, "its relationship can be neither removed nor turned into another kind".** Turned `partner` with `client_id` kept, it is refused by `relationships_client_id_check` (23514), not by the key (TRIAL-2 K6b "DIFFERENT"). With `client_id` emptied, it is refused by `clients_relationship_fkey`. The case holds both.
4. **T1.4, "the clients row of a standing relationship cannot be removed".** The `delete` itself is taken, because the key is deferred. It is refused when the constraints are asked or at commit. The case says so rather than claim a refusal at the statement.
5. **Not in TRIAL-2.** "A legal company that a home names cannot be turned brand" (T1.2) has no row in TRIAL-2. I measured it before writing: 23503 `company_legal_homes_legal_fkey`.
6. **T1.8, "no spelling".** These were measured to parse as infinity: `infinity`, `+infinity`, `Infinity`, `INFINITY` and `' infinity '`, for both `timestamptz` and `date`. `infinite` and `inf` are 22007 and never values, so they are not cases.
7. **§7's limit "a capital outside A to Z passes"** (in an e-mail or a mailbox address) is not held as a case. T1 does not ask for it, and T1.11 lists four OPEN items, not this one. T1.6 holds "a letter outside A to Z kept as written" with `ärzte@…`. A no-break space passing is likewise not a case.
8. **Literal counts that later pieces will move.** These literals come from SPEC §3. Every later schema file moves them, as the-chain.md §8 item 2 says of every `applied=`/`standing=` a case spells. They stand in two places:
   - file C's count case: `CHAIN_GREEN applied=11 standing=11 functions=4 reference=3`;
   - `THE_RUN_AGAIN` in `cases/the-vocabularies.ts`: `CHAIN_GREEN applied=0 standing=11 functions=4 reference=3`.
9. **T1.10 compares each table to its file read at test time**, as the contract says. The exact slug lists are the snapshot text's to hold (T2). Here, only `client`, `mail` and `web` are held by name (on the instance and in W).
10. **Departures from the house's form, made on purpose:**
    - The deferred key's case uses `expect.soft` for its four halves, so that a removed key is seen red at `immediate` and at the real COMMIT alike. Trial (b) shows all four.
    - `fixtures/the-root.ts` exists only so a trial can name another root. The committed line is `THE_ROOT = REAL_ROOT`, and the set-up then runs `chain up` with no `--root`.

## 7. What I needed and could not get

Nothing.
- **Instances.** For measuring before writing, I made one instance by hand (`instance up`, `chain up`, `logins`), queried it from a scratch script that printed no address or credential (`/tmp/claude-1000/s/460565692458/scratchpad/measure/measure.mts`), and took it down (`INSTANCE_DOWN`). Every test run made and removed its own instance, and each test-file run started with `INSTANCE_ABSENT`.
- **Not done here.** No lock was made, nothing was staged or committed, and T2 was not touched. `verify --all` will name `shape/` as `test-unlocked` until the lead makes `piece-17`.
- **The five chain files** are byte for byte the contract's: 0010's SHA-256 is `61e75b53…ec071b4d` and 0011's is `f46452e4…b9f7af7c`, and the three JSON files compare equal to `evidence/*.contract.json`.

## 8. State at the end

```
$ git -C "/home/dxb/DxB Global OS" status --porcelain -- db foundation
?? db/reference/channel_kinds.json
?? db/reference/platforms.json
?? db/reference/relationship_kinds.json
?? db/schema/0010-who-is-dealt-with.sql
?? db/schema/0011-accounts.sql
?? foundation/tests/shape/

$ pnpm -s -C "/home/dxb/DxB Global OS" foundation:instance status
INSTANCE_ABSENT
```

Sanity check before closing: all four files were run green on the final tree (20/22/12/5); typecheck exit 0; gitleaks found no leaks; the root fixture is back to its committed-intended bytes; and only `shape/` and the five chain files differ.

result: foundation/tests/shape/ holds 50 locked-to-be cases covering T1.1–T1.11, all green on db/ (20+22+12+5 tests, ~35 s per bench file), and each of the six required constraint removals turns red exactly its one case and nothing else
