# Piece 8 — the liveness table and the first door (B85, stage 0)

The contract of BUILD.md §6 "8", signed by the lead on 2026-11-28 after the measurements of §3. What is marked
**[lead]** is the lead's choice inside the approved plan; nothing here is the CEO's decision.

## 1. What the piece leaves standing

- `os.liveness` — the first table of `os`: a row for each thing whose life is shown, with the three rows of the
  resident processes that have a login (`engine`, `executor`, `intake`).
- `os.liveness_beat()` — the first door of the chain: a process marks its own row observed, and no other; a
  service login executes its door and can neither read nor write the table.
- Three logins hold USAGE on `os` and EXECUTE on the door; `os_reader` holds neither.
- The real chain is four schema files and one function file; every expected text and every count that follows the
  real chain says so; the real upgrade is owed from a revision that holds the table, and carries rows (§7).

**Moved to stage 1, with the engine that beats** (BUILD.md): the probe's door, the reader and its states, the
interval. Nothing here reads the table for a surface, and no state ("stopped", "working") is computed.

## 2. The carry list (PLAN.md §2 K) — read once

The old part is `public.system_health_snapshots` (`db/migrations/20260713080000_e84b_alerts.sql:75`) and the
heartbeat check of `fn_alerts_evaluate` (the same file `:531`, last form `20260714030000_e10_hook_engine.sql:419`).

| Old contract | Here |
|---|---|
| One row per probe run, the whole system in jsonb columns | **Dropped** — N.1: a row per thing, columns with CHECKed vocabularies |
| `service_role` INSERTs the table, `authenticated` SELECTs it | **Rewritten** — no role is granted the table; a write is a door's. The read is stage 1's, with the reader |
| "Empty table = the probe never started → no alert" | **Kept** as: the observation is empty until the thing is observed; never observed is not "failed" |
| Newest snapshot older than `alerts.heartbeat_max_seconds` (300) raises a high alert | **Moved to stage 1** — the reader's "stopped", on the reader's clock; the interval is unmeasured (N.1) |
| No writer ever existed ("Probe job = Phase 7") | **Dropped as a defect** — here the door is proven by the logins that will call it |

## 3. Measured facts (2026-11-28, the foundation's bench, PostgreSQL 17.6) — not to be re-litigated

From a helper's run (Opus 5.5, high) on trial objects and the lead's two runs on the files of §4
(`evidence/lead-measure-2-as-data.out`, `.snapshot.txt`, `.rows.txt`; the first design in
`evidence/lead-measure-1-as-a-vocabulary.*`).

1. **Who the door sees.** Inside a SECURITY DEFINER function of `os_owner` called by a session logged in as
   `os_engine`: `session_user` is `os_engine`, `current_user` is `os_owner`. As a service login `set role` to
   another login or to the owner, `set session authorization`, and `set_config` of either are refused with
   `42501`; `session_user` stayed the login's in every call that went through.
2. **What a login needs.** USAGE on `os` and EXECUTE on the door; either alone is refused (`42501 permission
   denied for schema os` · `… for function liveness_beat`). USAGE adds the lookup of names in `os` and nothing
   else: create, select, lock, comment and alter stay refused.
3. **The caller's temporary schema.** The bench's PUBLIC holds TEMPORARY: every login can make temporary tables,
   functions and operators. With `search_path = ''` on the function, a relation named without its schema is
   still found in the caller's `pg_temp` first; a function or an operator is not. The door is safe because it
   writes `os.liveness` in full.
4. **The files of §4 on a fresh instance:** `CHAIN_GREEN applied=4 standing=4 functions=1 reference=0`; each of
   the three logins' beat changed its own row alone; `os_reader` is refused at the schema; the five table
   statements are refused to every login (`42501`, the table for the three, the schema for the reader);
   `os.liveness_beat('engine')` is `42883`; a temporary `liveness` with `search_path = pg_temp` was not written;
   a login whose row the owner removed is refused with `P0002 liveness_beat: the login os_intake has no row in
   os.liveness` and nothing is written; a second `chain up` (`applied=0 … functions=1`) left every row as it
   stood, `xmin` included, and `rows --kept` said `ROWS_KEPT rows=3 sequences=0`.
5. **The three texts.** The outside text (353 lines) and the separation text (373) are byte-equal to the
   committed ones: a table of `os` is inside, and a door granted to chain roles alone crosses nothing — no
   `definer` line. The snapshot goes from 60 lines to 109: the table's columns, constraints, indexes, relation
   and comment lines; the function's lines, its body, setting, comment and grants; the three logins' USAGE on
   `os`; the owner's two schema grants turn from `default` to `stored` (a grant makes the schema's ACL
   explicit); the ledger's line 4.
6. **A vocabulary's rows are printed whole by the snapshot** (piece 6a §4.3). The first design marked the table
   a vocabulary with a file in `db/reference/`: the real snapshot then carried
   `reference os.liveness {… "observed_at": "2026-11-28T22:06:48.192752+00:00"}` — a text that changes with
   every beat (`evidence/lead-measure-1-as-a-vocabulary.snapshot.txt`).
7. **The fixture chains** open with the real schema files by name (`REAL_SCHEMA_FILES`) and carry their own
   `functions/` and `reference/`: they get the table and its rows, not the door. No fixture makes an object named
   `liveness` or `liveness_beat` in `os`. A function of `os` that no file of `functions/` holds is an `orphan`
   and turns the run red (piece 4 §6).
8. **No pooler stands on the bench** (`[db.pooler] enabled = false`): what `session_user` is through one is not
   measured (§8).

## 4. The files **[lead]**

Written by the lead before the tests, because the real snapshot carries the schema file's hash and the door's
body. While the tests are written they stand in `evidence/` and outside `db/`; they are committed after the lock
commit, byte for byte.

- `db/schema/0004-liveness.sql` — sha256 `d84fbbe74e90b2cdf719f14afb75038802afcd0f9b00d761726fb2fdb6f8f3c8`
  (`evidence/0004-liveness.as-measured.sql`).
- `db/functions/liveness_beat.sql` — sha256 `f32bc2d213dfa63de03be703ab5b1b64222a108d74fa514a173371872a61ea77`
  (`evidence/liveness_beat.as-measured.sql`).

**The table.** `id` text, the key — the stable identity. `kind` — one of `process`, `lane`, `channel_link`,
`connector`, `tool_server`, `model_door` (N.1's list, a CHECKed vocabulary as PLAN.md §2 A keeps them). `login` —
the login whose session may beat the row; unique; a `process` has one and no other kind has any, so "the voice
daemon's row arrives with its login" is a rule of the table. `observed_at` and `observed` (`answers`, `failed`,
`unknown`) are empty together until the thing is observed — never observed and "could not tell" are different
rows. `failure` stands exactly when `observed` is `failed`. `readiness` (`free`, `full`) is empty where the thing
has no capacity. No role is granted anything on it; row security is not enabled, because no role but the owner
reaches it (the read arrives with the reader, stage 1, and decides then).

**The door.** No argument: a caller names nothing. It updates the row `where login = session_user` to observed
now (`clock_timestamp()` — the moment of the beat, not of the transaction's start), `answers`, no failure, and
leaves `readiness` alone. No row for the login → `P0002`, nothing written: a beat that wrote nothing would be
taken for life. SECURITY DEFINER, owner `os_owner`, `search_path = ''`, every relation named with its schema
(fact 3). EXECUTE is taken from PUBLIC by name (the owner's default already does) and given to `os_engine`,
`os_executor`, `os_intake`.

**The rows are data, not a vocabulary's file — an adaptation of BUILD.md's "reference rows … a replay of the
reference file" [lead].** Piece 4 built "columns outside the file's are the row's own" with this table in mind;
piece 6a prints a vocabulary's rows whole into the snapshot. The two meet here and do not agree (fact 6): a
snapshot that changes with every beat can never be compared on a living database, which is what the snapshot is
for. So the three rows are written by the schema file that makes the table, the table carries no `vocabulary`
mark and `db/reference/` stays empty. What follows from it: a row is born in the file that makes its thing — a
process's row with its login, as the voice daemon's will be; the rows text (6b) carries the rows, and an upgrade
proves them kept; N.1's later rows (a channel link, a connector) are made at runtime, which a file that removes
every row it does not hold could never have allowed. BUILD.md's case "a replay of the reference file keeps what
was observed" becomes: a second run of the chain, and an upgrade, keep what was observed.

**Where the door's file lies.** In `db/functions/` alone (PLAN.md §2 A: one file per door function). The schema
file does not make it: nothing in the file needs it, and a function made by a real schema file would be an
orphan in every fixture chain (fact 7).

**Alternatives not taken [lead].** *Two tables — a vocabulary of identities and a table of observations:* N.1
says one table, and the join would buy only a file for three rows. *Teaching the snapshot which columns a file
owns:* the snapshot reads a database, which cannot say it. *A door that takes the row's id and checks it against
the login:* an argument a caller controls, for no caller that needs it. *`now()`:* a beat inside a long
transaction would be written as old as the transaction.

## 5. The tests, written before the code is committed

Two hands, neither writes the files of §4. Every run on the bench goes through
`evidence/bench-run.sh <red|green> <command…>`: it holds the bench for one hand at a time and puts the two files
into `db/` for `green`, and takes them out again — a hand sees its cases red without the files and green with
them. Every case carries an assertion (`--expect.requireAssertions`). A hand-written file stays under 20,000
bytes (the commit hook).

### T1 — piece 8's lock: `foundation/tests/liveness/` (new)

On a fresh instance, the real chain applied and the logins set; the acts are the service logins' own sessions
over TCP, the reading and the set-up are the owner's (BUILD.md: "tests first, as the service logins"; PLAN.md
§2 A: set-up acts of the owner and the behaviour of service roles are tested apart).

1. **At first:** exactly the rows `engine`, `executor`, `intake`, each `process`, with the logins `os_engine`,
   `os_executor`, `os_intake`; every observation column empty; each login named is a role that can log in.
2. **A process beats its own row:** after the executor's beat its row is observed between two readings of the
   server's clock taken around it, `answers`, no failure, readiness empty — and the engine's and the intake's
   rows are as they stood. *The executor cannot beat for the engine.* Then each of the three: its own row alone;
   a second beat of one moves that row's time forward and no other row.
3. **A beat ends a failure:** the owner marks a process's row `failed` with a text; that process beats; the row
   says `answers` and holds no failure.
4. **The caller names nothing and borrows no one:** `os.liveness_beat('engine')` is `42883`. As a service login,
   `set role` to another login and to `os_owner`, and `set session authorization`, are each `42501`, and a beat
   after each still writes the caller's own row alone. A temporary table `liveness` of the caller's with
   `search_path = pg_temp` is not what the door writes: the real row moves, the temporary one does not.
5. **No login reads or writes the table:** for each of the four logins, SELECT, INSERT, UPDATE, DELETE and
   TRUNCATE on `os.liveness` are `42501`; the rows are as they stood. A login makes nothing in `os`
   (`create table`, `create function`: `42501`).
6. **Who may call:** `os_reader` is refused (`42501`). PUBLIC, `anon`, `authenticated`, `service_role` and the
   installer hold no EXECUTE on the door — shown by an attempt where the bench lets a session become that role,
   by `has_function_privilege` where it does not, and said which.
7. **A login with no row is refused:** the owner removes a process's row; that process's beat is `P0002` with the
   message of fact 4; no row changed; the owner puts the row back.
8. **A second run of the chain keeps what was observed:** after beats, `chain up` answers
   `CHAIN_GREEN applied=0 standing=4 functions=1 reference=0`; every row read whole is as it stood;
   `rows --kept` on the rows taken before says `ROWS_KEPT`.
9. **The table's rules, as the owner:** each of the six kinds is taken; a kind outside them, a process without a
   login, another kind with one, a second row of one login, `observed` without its time and the reverse,
   `observed` outside its three words, `failed` without a text and a text without `failed`, a readiness outside
   its two words — each refused by the constraint that says it, by name. `unknown` with a time and `failed` with
   a text are taken. Nothing of the set-up stays.

Red without the files for the right reason: the chain is three files, `os.liveness` does not stand.

### T2 — the earlier locks follow the fourth file: piece 6's (`snapshot`, `upgrade`, `outside`), piece 7's (`separation`)

1. `REAL_SCHEMA_FILES` names four; every count of the real chain's files and every answer that says
   `applied=`/`standing=` for a chain that holds them follows.
2. `snapshot/expected/real.snapshot.txt` gains what fact 5 lists, written by hand from §4 and compared with what
   the command prints: a difference is the hand's or the command's, and is reported, not copied over.
3. The fixture chains get the table, its rows and the three USAGE grants, not the door: `fixture.snapshot.txt`,
   `upgrade/expected/b.snapshot.txt` and the rows texts follow, with the ledger's positions.
4. **An upgrade keeps what was observed:** the rows given to chain A (`upgrade/fixtures/rows.sql`) mark one
   process observed `answers`, one `failed` with its text, and leave one never observed; after the upgrade to B
   the rows text holds them as given.
5. The outside texts and the real separation text do not change by a byte (fact 5); if a case of those suites
   counts the real files or what `os` holds, it follows — and nothing else in them moves.
6. `upgrade/real/from.txt` does not move in this commit (§7).

BUILD.md's 7b note ("the fixture's expected texts change by the ledger's positions alone") was true of a file
that makes nothing in `os`; this one makes a table, so item 3.

### 5a. What the tests pinned beyond §5 (read and accepted by the lead) — and where the contract was silent

**T1** (`foundation/tests/liveness`, 19 cases — 16 of them red without the files; a Fable 5.2 hand at high):

1. The set-up's `chain up` said exactly `CHAIN_GREEN applied=4 standing=4 functions=1 reference=0`.
2. A beat leaves `readiness` alone (§4), as a case of its own: the owner says `full`, the engine beats, it is `full`.
3. The executor's first beat is made inside a transaction opened before the first reading of the clock, and its
   time is later than that transaction's `now()` — §4's `clock_timestamp()`.
4. "As it stood" includes the transaction that wrote the row (`xmin`): a row rewritten to the same values is red.
5. The refusals' own words: `42501 permission denied to set role "X"` · `… to set session authorization "X"` ·
   `… for table liveness` (the three) · `… for schema os` (the reader, and both `create`s) · `23514 … violates
   check constraint "liveness_<column>_check"` · `23505 … "liveness_login_key"`.
6. T1.4's temporary table is shown to be where a bare name is looked for: the door's own statement said without
   the schema does write it.
7. T1.6: `os_reader`, `anon`, `authenticated` and `service_role` are refused **at the schema** — an attempt cannot
   show their missing EXECUTE, `has_function_privilege` does (true for the three callers, false for the other
   six names, PUBLIC first seen to answer true on `pg_catalog.clock_timestamp()`). **The installer is refused at
   the function**: it holds USAGE on `os` though the schema's ACL does not name it — where from is not measured
   (§8.7).
8. The cases are not steps of one another (unlike the roles and separation suites): each runs once the set-up
   stood, so without the files each is red by itself and says why. The price: a case that fails may leave a row
   that turns a later one red too.
9. The hand bent the door three ways on a throwaway instance and saw the cases go red: writing another's row;
   keeping a failure; `now()`, readiness emptied, no refusal, EXECUTE to PUBLIC and SELECT to a login together.
   Not bent: a door that names the table without its schema, one that reads `current_user`.
10. Not tried: `set_config('role' | 'session_authorization', …)` (measured by the helper, fact 1).

**T2** (26 files of the four directories; an Opus 5.5 hand at xhigh). `real.snapshot.txt` was written by hand and
is byte-equal to the lead's measured text. The fixture texts gain the table's 27 lines, one USAGE line
(`os_executor` — 9003 already grants the other two), the ledger's line 4 and its moved positions. The definer
routines of the database are 97, the door among them, none named by a crossing grant line.

- **E1 — a fixture chain run on top of an instance the real chain built** (snapshot B.6, outside B.3) finds the
  door an orphan, as it must: `OFFENCE orphan liveness_beat()` / `CHAIN_RED manifest offences=1 applied=2`. Those
  two steps now drop the door first, as the owner, and see it gone (`dropTheRealChainsDoor`). Accepted **[lead]**:
  the order is the suites' own economy, no path of the chain; the refusal is piece 4's rule working.
- **E2 — snapshot B.5 changed its meaning.** With `os` handed to another owner, `chain up` used to answer
  `CHAIN_GREEN` — a gap the case pinned. Now the functions pass cannot replace `os_owner`'s function and the run
  is red: `FAILED functions/liveness_beat.sql must be owner of function liveness_beat` / `CHAIN_RED
  functions-failed applied=0`. Accepted **[lead]**: louder than before; the chain still does not say whose `os`
  it found.
- Seen red only as part of a module that stops at its first red step, not one by one: B.5, the drop in B.6, the
  97, the third file's door, `C6_TEXT`, `CLEAN_B_ROWS`. Their hand-written values held at the first green run.

## 6. The lock and the order of commits **[lead]**

1. One lock commit: T1's tests with `foundation/locks/piece-8.json` (`pnpm foundation:lock piece-8
   foundation/tests/liveness`), T2's changes with piece 6's lock made again over its three directories and piece
   7's over its one — nothing else. The lock command is run alone and its line read; the lock file is staged
   after it.
2. The code commit: the two files of §4 alone, byte for byte.
3. `pnpm -s foundation:typecheck`; `pnpm foundation:verify --all --rev HEAD` — every lock.
4. The real chain's upgrade from `from.txt`, by the lead's hand: `chain up` at `from`, `chain up`, then
   `snapshot --check`, `outside --check`, `separation --check` on the three real texts.
5. One blind audit pass — GPT-6.2 Sol at xhigh, Fable 5.2 walled beside it (a door of a security boundary) —
   weighed; the corrections taken tests-first.

## 7. The real upgrade carries rows — after the audit's corrections **[lead]**

6b §7 asked this piece to write `upgrade/real/rows.sql` "in the same lock commit as its expected text". It cannot
be done as worded: the rows are given to the chain *at `from.txt`*, which holds two files and no table, and a
revision that holds the table exists only after this piece's code commit. So, as the piece's last act, one lock
commit that holds only: `from.txt` moved to the last commit that changed a file of the real chain, and
`real/rows.sql` (one process observed, one failed with its text, one never observed) — with piece 6's lock made
again. **Why the move is right:** no database that is kept holds the chain (6b §7 allows the move until one
does); from then on every later piece's upgrade proof starts from rows that must be kept; and the four files
become files a correction may no longer edit in place. Before the move the upgrade from the old `from` is shown
green once more; after it, from the new one with `ROWS_KEPT`. Both outputs go to `evidence/`.

## 8. Known limits, said before the build

1. **Through a pooler `session_user` is not measured** (fact 8). The door's sentence holds where a service login
   comes in as itself. Stage 5 measures it where the delivery is decided: a pooler that logs in as one role for
   all would make every beat that role's.
2. **The login is a name, not a reference.** No constraint ties `login` to `pg_authid`; a renamed role would
   leave its row unbeatable (the door refuses, loudly). T1.1 shows the three names are logins.
3. **The bench's PUBLIC holds TEMPORARY** and the company's does not (7b's note): the temporary-table case is
   proven where it can be made.
4. **The six kinds are N.1's words; five have no row yet.** Their rows, and who may write them, arrive with the
   things themselves. `readiness` has no writer at stage 0.
5. **Row security is off** on a table nobody but the owner reaches; the first grant to a reading role decides it.
6. The owner, and the installer acting as the owner, read and write the table: set-up authority, which serves
   nothing at runtime on the new side (piece 7).
7. **The installer holds USAGE on `os` without being named in its ACL** (T1.6, §5a.7) — not measured where from
   (a predefined role of the platform is the lead's guess). It is refused the door. For the stage's audit.

## 9. Done when

The tests are committed with the three locks alone and were seen red without the files for the right reason; the
files are committed apart with the hashes of §4; the typecheck is 0; `verify --all` says `LOCK_GREEN` for pieces
1-8; §6.4's and §7's proofs are kept in `evidence/`; the audit is weighed and its corrections taken; BUILD.md
carries the Done note and the adaptation of §4.

## 10. The blind audit (2026-11-29) — weighed by the lead

GPT-6.2 Sol at xhigh (`SOL.md`; 176k tokens) and Fable 5.2 at high in its walled box (`fable-audit.md`), the same
brief, at the same time, neither seeing the other. Both: the door does what was asked — no way was found for a
login to write a row that is not its own, to reach the table, or to call the door without being one of the
three. Sol graded two findings A; Fable found the same two facts and graded them C. Fable had no `.git`.

### 10.1 Sol's two A — weighed as the chain's own named limit, pinned here with what sees it **[lead]**

- **A1** an EXECUTE on the door that the owner (or a restore) gave to another role outlives `chain up`:
  `create or replace` keeps the ACL, and the file takes back PUBLIC's alone. **A2** USAGE on `os` taken from a
  login is not given back: the schema file is in the ledger and is not run again; the run is green and the
  login is refused at the schema.
- **Measured** (`evidence/lead-measure-3-corrected.out`): with both planted by the owner, `chain up` says
  `CHAIN_GREEN applied=0 standing=4 functions=1 reference=0`, and `snapshot --check` says
  `+ grant function os.liveness_beat() to os_reader EXECUTE …` / `- grant schema os to os_intake USAGE …` /
  `SNAPSHOT_RED expected_only=1 database_only=1`, exit 1. Neither is a login's act: only the owner, or the
  installer as the owner, can do either.
- **Why not A.** That `chain up` applies and does not judge what stands is piece 3's and piece 4's contract
  (piece 4 §10: "the manifest is names and bodies — an owner or a grant that `create or replace` keeps from
  before is not seen"), and piece 6 pinned what the chain does not see; the snapshot is the instrument that
  judges a database, and it sees both. This piece makes the limit real — it has the first function — so it is
  **taken as a locked case**: both drifts planted, the chain green, the snapshot red by those two lines, the
  login refused; put back, `SNAPSHOT_EQUAL`. **Carried:** for piece 13, the bench command's verdict on a
  database is the snapshot's, never `CHAIN_GREEN` alone; for stage 5, the delivery says so. *A better way, not
  taken here:* a functions pass that strips every grant of a function before its file runs, so that a file states
  its whole ACL — a change to piece 4's locked runner, the stage's to weigh (piece 14), not a door's.

### 10.2 Taken — tests first, then the code

1. **The table refuses what means nothing** (Sol B1, Fable B5): an empty `id`, `login` or `failure`, and an
   observation at `infinity` or `-infinity` (no reader could find it overdue). `0004-liveness.sql` corrected in
   place — it stands in no kept database and `from.txt` has not moved: sha256
   `25d7cecd04fc20ab7d6ae6755a3b4a445a065f7b8e4f4e525ed827ea3917df88`; one constraint more
   (`liveness_id_check`), three widened by an `and`; the real snapshot is 110 lines.
2. **Cases the door lacked** (Fable B2, B3, B4; Sol B2): a row that is no process stands untouched through
   every login's beat; a beat after the second `chain up`, when the door has been made again; no login holds a
   privilege on the table or on a column of it, by the catalogue; `set_config('role' |
   'session_authorization', …)` refused; an operator `=`(text, name) of the caller's in `pg_temp` changes
   nothing; a NULL kind and a second row of one id refused, two rows without a login taken. A refused statement
   is tried in a transaction that is rolled back, and what a case sets up is put back in a `finally`.
3. **Who reads the table without a grant, pinned** (Fable B1): the platform's `pg_read_all_data` members —
   `postgres`, `supabase_etl_admin`, `supabase_read_only_user` — and nobody but the owner writes (the predefined
   `pg_write_all_data` has no member but the bench's superuser). Measured in pieces 5 and 7; §4's "no role but
   the owner reaches it", §8.5's reason and §8.7's "not measured" were wrong and are corrected below.
4. **10.1's case.**

### 10.3 Taken — the records

- **§4 and §8.5, corrected:** the table is read by the owner and by the platform's three readers above (C: the
  platform's, counted in piece 7's text); row security would not stop them (they bypass it). It is off because
  no role of the new side reads the table; the first grant to a reading role decides it.
- **§8.7, corrected:** the installer's USAGE on `os` is `pg_read_all_data`'s.
- **What the adaptation of §4 gave up** (Fable B7): with the file of a vocabulary, a row removed by hand came
  back at the next run; now nothing puts it back and the snapshot holds no rows — only the process's own beat
  says it, by `P0002`. The rows are sown once by the file that makes their thing; from then on a change to them
  is a versioned change. **For stage 1's reader:** a login that holds EXECUTE on the door and has no row is
  shown, not left out.
- **`id` is a text** where PLAN.md §2 A keeps uuid keys for entities: a liveness row is not an entity but the
  place where one is watched, named by code that must find it without a lookup.
- **§5 T1.5's "a login makes nothing in `os`"** means: holds no CREATE on `os`. (A privileged extension placed
  into `os` by a login is piece 5's named limit.)
- **Readiness on a row never observed** is taken by the table and pinned so by T1.9; whether it should be is
  decided with readiness's first writer (stage 1).
- **§3, narrowed to what the evidence shows** (Sol B3, Fable B6): fact 4's five refused statements are shown for
  `os_engine` and `os_reader` in the lead's run and for all four logins by T1.5. Facts 1-3 are the helper's: its
  statements are kept (`evidence/helper-trial/`), its output is its report in the lead's session, not a file.
  The red and green runs of T1 and its three bent doors: `evidence/t1-runs/`; E1's orphan run before the drop:
  `evidence/t2-runs/snap-green-1.log`.
- **`evidence/real-upgrade.sh`** (Sol B4) stops at the first step that fails, compares the rows it gave with the
  rows it reads, and removes the instance on every path.
- **§7, said plainly:** after the move the first proof is `applied=0` — rows kept through a run of the chain,
  no more than T1.8 shows; the first upgrade that carries rows through new files is the next piece's.
- **For stage 1** (Sol): a beat counts when its transaction commits — a call that returned inside an open
  transaction is not life. **For stage 5:** on the chosen endpoint each service runs `select session_user,
  current_user` on its own connection and its committed beat is seen to move its own row alone (§8.1).

### 10.4 Not taken, with reasons

- *Verifying owners, the table and USAGE inside `chain up` before green* (Sol A2's correction): the chain's
  design is one judge, the snapshot; a second, partial one in the runner would be a second truth (10.1).
- *A rule that only a kind with capacity carries readiness* (Sol B1): N.1 names a lane as an example, not as
  the list.
- *A loopback through `dblink` as another login* (Fable, unverified): the extension does not stand on the bench
  (`select … from pg_extension where extname = 'dblink'` → 0 rows).
- *A second process of one login* falls on one row (both auditors, no finding): stage 1's, if it wants a row
  for each.

### 10.5 What the corrections' cases pinned, and what was done (read and accepted by the lead)

- **The tests** (`3577a83b`; piece 8's lock 19 → 28 cases; a Fable 5.2 hand at high for the door, an Opus 5.5
  hand at high for the three snapshot texts — `real.snapshot.txt` written by hand, byte-equal to the measured
  one). Against the committed file exactly one case was red, 10.2.1's, all five rows `allowed`; green against
  the corrected one. Pinned beyond 10.2: the `set_config` refusals say what `set role`'s say; the caller's
  `pg_temp` operator named whole answers true while a bare `=` does not find it; "the door made again" is read
  (its catalogue row has another `xmin` after `chain up`); the table's ACL names nobody; the logins that are
  members of `pg_read_all_data` are exactly the three; the planted lane is `failed`, with a text and `full`.
  T1.3 now puts the intake's row back as it stood; T1.5's five statements run in savepoints of one rolled-back
  transaction; T1.7's put-back is in a `finally` — what each proves is unchanged.
- **Seen red on bent instances by the hand** (`evidence/t1-runs/corrections-mutant-*.out`): a door that writes
  rows that are no process; one that keeps a failure; one that names `operator(pg_temp.=)`; a column grant and a
  table grant to a login; `kind` without NOT NULL; a membership given to a login. **Never seen red:** 10.1's
  case, the beat after the door is made again, the second row of one id, 10.2.3's SELECT line, T1.7's put-back on
  a failing path.
- **Found on the way:** `pg_maintain` holds MAINTAIN on the table without a grant (the platform's; carried to
  the stage's audit). A member of `pg_write_all_data` that does not inherit is not seen by `has_table_privilege`
  — the case's membership line sees it. Fact 3 holds for bare names: a door that *names* `pg_temp` reaches the
  caller's objects — no door ever may.
- **The file** corrected in place, `2cbc814f`, sha256 of 10.2.1. `verify --all` at it: `LOCK_GREEN` pieces 1-8
  (`evidence/verify-at-the-corrections-commit.log`).
- **§7, done** (`16dbca76`): the upgrade from the old `from` green once more at `2cbc814f`
  (`evidence/real-upgrade-from-the-old-from.out`); `from.txt` → `2cbc814f…` and `real/rows.sql`, with the locks
  of pieces 6 and 7, which both hold them; from the new one `ROWS_KEPT rows=3 sequences=0` and the three real
  texts equal (`evidence/real-upgrade-with-rows.out`); every lock at the move: `evidence/verify-at-the-move.log`.
- No second audit round (the door): the corrections' tests and the corrected file are unaudited; the lead read
  the two new cases nobody saw red and the diff of the file. The stage's audit (piece 14) reads them.
