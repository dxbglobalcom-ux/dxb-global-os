# B85 — stage 1, piece 15: principals

The contract of the piece, by the lead (session 44f48551, 2026-12-08), from PLAN.md §2 A and §2 C, `stage-1/BUILD.md`
§6 (15), §7 and §11, `foundation/contracts/the-chain.md` whole, and the measured facts of `FACTS.md` beside this
file (a reading helper's sheet, each fact with its `path:line`; the lead read ASTRA.md's A2 and B2 at their lines).
The system is built from zero: nothing of an earlier build is opened, read or drawn on.

## 1. What the piece leaves standing

- **`os.principals`** — one row for everyone and everything that can act: kind (human, service, agent, external),
  what the row stands for, and one row flagged as the CEO's.
- **Five rows, seeded under fixed keys** — the real chain's first seeded rows since `os.liveness`: the CEO (a human
  whose sign-in is empty until an install binds it), the three resident services and the read login.
- **`os.fn_actor()`** — the principal of the calling session, or nobody (NULL).
- **The rows proof, made exact** (the-chain.md §9, row 1; ASTRA A2): two committed texts written by hand — the real
  chain's rows after a clean build, and after the real upgrade — and the exact difference of the upgrade; locked
  cases that compare a database's rows with them and are red, each apart, for a missing seeded row, an extra row
  and a changed earlier value. The comparison rests on no record the bench command keeps of its own run.
- **Every text and count the new file moves**, written by hand (the-chain.md §8): FACTS.md §1A names 34 files
  under six locks.

## 2. What is decided here [the lead], with the reason

1. **`fn_actor()` knows a database login and nothing else, in this piece.** A resident service is its session's
   login (`session_user`). Every other session is nobody. How his sign-in reaches a door — which login the
   platform's API and its broadcast service come in with, what they set, and what may be believed of it — is not
   measured, and a contract is not signed on a guess: piece 16 measures it over HTTP and teaches this door, in its
   function file (the signature does not change). The table carries the column for it now (`sign_in`), so piece 16
   changes no table. *What follows:* at this piece's end no token, claim or setting is read anywhere, so "no code
   path sets a claim to become someone" holds whole, and its cases stay green through piece 16 for every login
   that is not the platform's own.
2. **A row says what it stands for, or is refused.** A service stands for its login; a human for a sign-in. An
   agent and someone outside stand for rows of tables that pieces 17, 18 and 28 bring; until the file that brings
   them rewrites `principals_stands_for_check`, the database refuses such a row. That rewrite is the first change
   to a stage-1 table that holds rows, and owes the second half of ASTRA A2 (BUILD.md §11).
3. **Fixed keys, no clock.** The seeded rows carry literal keys and the table has no time column: the rows' texts
   are then the same on every build, and a hand can write them from this contract. A key is a name, not a secret.
4. **The CEO's row is seeded by the chain; binding his sign-in is the install's** (piece 16, on the bench).
5. **No row security on the table.** No login is granted anything on it; it is reached through doors. (The
   chain's rule on forced row security binds a file that writes rows into a forced table; `0008` forces none.
   `foundation/tests/auditor/cases/before-the-call.ts` holds that count at zero.)
6. **Who may call the door:** `os_engine`, `os_executor`, `os_intake` — the logins that hold USAGE on `os`.
   `os_reader` holds nothing on `os` and is refused at the schema; its row waits for its first read door (35).
7. **The exact rows proof is locked cases, not a new command and not a new bench step.** The bench command's
   proof 3 keeps what it proves — earlier rows are kept. The exactness is this piece's locked cases, which the
   battery runs inside every whole bench run and `verify` runs at every revision. The upgrade's start is a root
   holding the seven schema files the anchor holds — the chain refuses a changed applied file, so they are the
   anchor's bytes — then `foundation/tests/upgrade/real/rows.sql` given, then the repository's `db`.
8. **The service-writes-no-table case is general.** Beside the table's own refusals, one case reads every ordinary
   table of `os` from the catalogue, none by name, and holds that no login has a privilege on it or on a column of
   it. The engine's eighteen rights in `os_clock` keep their own positive cases (lock 10, re-run here).

## 3. Measured, and not

Measured (FACTS.md): what moves (§1); that no committed text or command holds exact rows today, and that
`rows --kept` cannot see a missing new row (§2); how a test comes in as a login, the installer, the owner and the
platform's API login (§3); the house form of a schema file and a door (§4); where a login's table refusals are
tried today — for `os.liveness` by name only (§5).
Not measured, and not rested on: anything about a sign-in (piece 16). Whether the separation's sweep reaches a new
table by itself — the test hand reads `attempts-sweep.ts` and `attempts-catalogue.ts` and says. How the snapshot
spells a `uuid` column, a `boolean` column and a partial unique index: settled at the catalogue by the test hand;
if the snapshot has no line form for the index's predicate, the hand stops and says so — the reading is then
added to this contract first (the-chain.md §8 item 3).

## 4. The files [the lead]

Their bytes are `evidence/0008-principals.contract.sql` (→ `db/schema/0008-principals.sql`, SHA-256
`b425cc8e3143c635e0639706bb17b2bcfed5bb8f0716ab6ad275da5233d26c00`) and `evidence/fn_actor.contract.sql`
(→ `db/functions/fn_actor.sql`). They stay out of the tree until the tests are locked; `evidence/bench-run.sh
<red|green> <command…>` puts them in for `green` and takes them out again, one hand at a time on the bench.

The table, in words: `id uuid` primary key; `kind text not null`, one of `human`, `service`, `agent`, `external`;
`login text` unique, never empty; `sign_in uuid` unique; `is_ceo boolean not null default false`. A `service` has
a login and no sign-in; a `human` has no login (its sign-in may be empty); an `agent` or `external` row is
refused; only a `human` may be the CEO; at most one row is the CEO's (a partial unique index,
`principals_one_ceo`). Owner `os_owner`; no grant; no row security; a comment; not a vocabulary.

The rows:

| id | kind | login | sign_in | is_ceo |
|---|---|---|---|---|
| `00000000-0000-4000-8000-000000000001` | human | — | — | true |
| `00000000-0000-4000-8000-000000000011` | service | `os_engine` | — | false |
| `00000000-0000-4000-8000-000000000012` | service | `os_executor` | — | false |
| `00000000-0000-4000-8000-000000000013` | service | `os_intake` | — | false |
| `00000000-0000-4000-8000-000000000014` | service | `os_reader` | — | false |

The door: `os.fn_actor() returns uuid`, `language sql`, `stable`, SECURITY DEFINER, `search_path = pg_catalog,
pg_temp`; it answers the `id` of the row whose `login` is `session_user`, else NULL; EXECUTE to the three logins
above, none to PUBLIC; it takes no argument and reads no setting.

After the piece the real chain answers `CHAIN_GREEN applied=8 standing=8 functions=3 reference=0` on a new
instance; the snapshot gains the table's, the index's, the constraints', the comment's, the door's and the
ledger's lines; the separation text does not move — the door's grantees are all chain roles, so the text's own
rule gives it no grant line and no `definer` line (settled by the test hand at the rule; an earlier form of this
sentence expected one); the outside text does not move.

## 5. The tests, written before the files are committed

Two hands, neither wrote §4. Every run on the bench goes through `evidence/bench-run.sh`. Every case carries an
assertion. A new hand-written code file stays under 20,000 bytes and no new test file's name holds `secret`,
`token`, `password` or `key` — the commit hook's rule for code; the locked expected texts T2 moves are larger and
keep their own form. A committed text is written by hand from this contract, never copied from what the code prints; a
difference is settled at the catalogue and said in the hand's report.

### T1 — the new directory `foundation/tests/principals/` (lock `piece-15`)

On a fresh instance with the real chain and the logins set; the acts are the logins' own sessions over TCP, the
reading and the set-up are the owner's.

1. **At first:** exactly the five rows of §4, value for value; exactly one row is the CEO's.
2. **The table's rules, as the owner,** each alone and leaving nothing: a kind outside the four; a service without
   a login; a service with a sign-in; a human with a login; an `agent` row and an `external` row, with and without
   a login; an empty login; a second row of one login; a second row of one sign-in; a second CEO; a service
   flagged CEO. A second human who is not the CEO is taken (and removed).
3. **The door answers the caller:** as each of `os_engine`, `os_executor`, `os_intake`, `select os.fn_actor()` is
   that login's key of §4 — three different answers. `os_reader` is refused at the schema (`42501`). As the owner
   in the installer's session the answer is NULL. `os.fn_actor('x')` is `42883`. PUBLIC, `anon`, `authenticated`,
   `service_role` and the installer hold no EXECUTE — by an attempt where the bench lets a session become that
   role, by `has_function_privilege` where it does not, and said which.
4. **Nothing a session says makes it someone else** (BUILD.md §11). The owner first binds a made-up sign-in to
   the CEO's row. Then, as a service login: with `request.jwt.claims` set — for the session and for a transaction —
   to a JSON object whose `sub` is that sign-in and whose `role` is `authenticated`, and likewise
   `request.jwt.claim.sub`, the door still answers the login's own key; `set role` to another login and to
   `os_owner`, and `set session authorization`, are each `42501` and the answer after each is unchanged; a
   temporary table `principals` of the caller's, holding the CEO's key under the caller's login, with
   `search_path = pg_temp`, changes nothing. As the owner in the installer's session, with the same settings, the
   answer is NULL. As the platform's API login become `authenticated`, with the same settings, a call is refused
   at the schema (`42501`) — the way separation's own cases come in (FACTS.md §3).
5. **No login reads or writes the table:** for each of the four logins SELECT, INSERT, UPDATE, DELETE and TRUNCATE
   on `os.principals` are `42501` and the rows are as they stood; by the catalogue no login holds a privilege on
   the table or on a column of it.
6. **No login holds anything on any table of `os`** — every ordinary table of `os` read from the catalogue, none
   by name, the count of tables said in the assertion's message; red when a planted grant of SELECT on one column
   to one login stands (planted and taken back by the owner inside the case).
7. **The rows after a clean build are the committed text:** `rows` equals, byte for byte,
   `foundation/tests/principals/expected/real.clean.rows.txt` — three rows of `os.liveness`, five of
   `os.principals`, the clock's version row; the form is `rows-format 1` (FACTS.md §2).
8. **The rows after the real upgrade are the committed text, and the difference is exact.** On a second instance:
   `chain up` of a root that holds the first seven real schema files and the two function files that are not this
   piece's → `applied=7 standing=7 functions=2`; the logins; `foundation/tests/upgrade/real/rows.sql` given by the
   platform's superuser, as the bench command gives it (the installer holds no UPDATE on `os.liveness` — the test
   hand's correction of this line); `rows` taken (*before*); `chain up` of the repository's `db` →
   `CHAIN_GREEN applied=1 standing=8 functions=3 reference=0`; `rows --kept` on *before* says
   `ROWS_KEPT rows=4 sequences=0`; `rows` (*after*) equals `expected/real.upgraded.rows.txt` byte for byte; and
   the lines of *after* that *before* does not hold are exactly the lines of
   `expected/real.upgrade.difference.txt` — the five `row os.principals …` lines — while *before* holds no line
   that *after* lacks.
9. **The comparison can go red, three ways, apart** (ASTRA A2). One function of the test's own compares an
   expected rows text with a database's and answers the lines only expected and the lines only in the database.
   On the clean instance, as the owner, each planted and undone in turn: one seeded row removed → that one line
   only expected, nothing else; one more principal → that one line only in the database; an earlier value changed
   (the engine's row of `os.liveness` marked observed) → that row's old line only expected and its new line only
   in the database. After the three the comparison is equal again.
10. **A second run keeps the rows:** `chain up` again → `CHAIN_GREEN applied=0 standing=8 functions=3
    reference=0`; the five rows are as they stood, key for key; `rows --kept` says `ROWS_KEPT`. A run after the
    owner removed a seeded row does not put it back (seeded once — the chain's rule), and the comparison of 7 is
    red for it; the owner puts the row back.

### T2 — what the new file moves in the locked directories (locks 6, 7, 8, 9, 10, 13)

Every file of FACTS.md §1A, by hand, to the chain of eight schema files and three function files: the three
snapshot texts (the new table, its columns, constraints, index, comment, owner's grants; the door, its comment and
grants; the ledger's line 8 with the hash of §4, and the fixture lines that shift); the two rows texts of
`upgrade/expected/` and the hand-written rows inside `upgrade/clean.test.ts` and `upgrade/cases/after-c5.ts`;
`REAL_SCHEMA_FILES`; every spelled `applied=`, `standing=`, `functions=` and `ROWS_KEPT rows=` that is the real
chain's; the door added to the fixture chains' drop list and to the list of the real chain's doors
(`every-door-in-the-house-form.ts`); the definer count of `separation/cases/text-definer.ts`; `real.separation.txt`
where the door's grants or the table cross its rule; the auditor's lists (fourteen relations and what the index
adds; eight functions) and the case names that spell them. FACTS.md §1B (piece 13's made world) does not move.
FACTS.md §1C is read, and each line of it answered: moved, or not reached and why.
Then every directory of `foundation/tests` is run with the files present, not only the ones expected to move
(the-chain.md §8 item 4), and the report names each directory with its counts.

## 6. The lock and the order of commits [the lead]

1. The tests' commit: T1 with the lock `piece-15` made (`pnpm foundation:lock piece-15 foundation/tests/principals`)
   and its row in `foundation/locks/inventory.json` (left out at first — the audit's finding; added in a commit of
   its own), T2 with each of the six locks made again — and nothing else. Seen red without the files for the right reason,
   green with them, by the lead.
2. The files' commit: `db/schema/0008-principals.sql`, `db/functions/fn_actor.sql`, byte for byte the contract's.
3. `pnpm foundation:verify --all --rev HEAD` → `LOCKS_GREEN pieces=13`; `pnpm foundation:typecheck`; the battery
   (`pnpm foundation:test`, `pnpm tools:test`).
4. One blind audit pass: the GPT auditor, and Fable 5.2 beside it (authority — BUILD.md §3, choice 11).
5. The whole bench command is not owed by this piece (BUILD.md §3, choice 12); `pnpm foundation:bench --only proof`
   is run before the files' commit, and the anchor is not moved.

## 7. Known limits, said before the build

- Whoever holds the platform's own API login can, on every installation of this platform, speak with any token's
  claims. This door reads none; what piece 16 lets it read is bounded there, and where that login's password
  lives is stage 5's (PLAN.md §12).
- The keys of the five rows are the same on every instance the chain builds. They name; they open nothing.
- The upgrade's exact proof starts from the seven files as the tree holds them. That they are the anchor's bytes
  is the chain's own refusal of a changed file and the bench command's proof 3, not this case's.
- A human who is not the CEO can be a row; nothing lets one sign in (PLAN.md §2 A: one human signs in).
- The table holds at most one CEO, not exactly one: the owner can remove the row and the chain stays green — the
  snapshot does not see rows, and off the bench rows are never believed. Whether a guard is owed is piece 16's
  contract, which binds his sign-in to that row.

## 8. Done when

The tests' commit and the files' commit stand; `LOCKS_GREEN pieces=13`; the typecheck and the battery green;
`BENCH_PROOF_GREEN`; the audit's A and B findings fixed and each verified on its own case; the Done note in
BUILD.md with what the piece cost — the hands, the minutes, the quota — because the cut is corrected by it.
