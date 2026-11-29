# B85 — stage 0, piece 10: the clock, measured

The contract of BUILD.md §6 "10". Written by the lead (session 76178abf, Fable 5.2) on 2026-11-29 after the two
measurements of §2; nothing in it rests on a guess. The foundation's bench only (port 54522): no hand of this piece
connects to the company's engine or to the old bench.

## 1. What the piece leaves standing

1. **The clock's schema, by the chain.** `db/schema/0006-clock.sql` makes schema `os_clock`, owned by `os_owner`, and
   in it pg-boss 12.25.1's own objects at the library's schema version 36 — the library's construction text, byte for
   byte, between two marked lines. The chain's ledger holds the file's hash; the library's own last statement writes
   `36` into `os_clock.version`. That pair is "the ledgered step that records the library's version" (§3.1).
2. **The engine's rights, by the chain.** `db/schema/0007-clock-engine.sql` grants `os_engine` the seventeen rights
   of §2.4 and nothing else. With them the login starts the library with migration off, runs a scheduled routine to
   its end, and can make, alter, drop or truncate nothing, place no schedule, and reach nothing of the old clock.
3. **One place that says how the clock is opened.** `foundation/clock` (a package of the foundation's workspace):
   the options fixed once — schema `os_clock`, migration off, the schema never created by the library, the
   connection's name `os_clock` — so that no caller can open it another way (§4.3).
4. **Shown, by locked tests** (`foundation/tests/clock/`, lock `piece-10`): the file is the library's text; who owns
   what; the login's rights are exactly the list; a scheduled routine fires and finishes under them; what the login
   is refused; a schema whose version is not the library's is refused at the start; the old clock and the new one
   each take only their own work.

**Not in this piece:** any real routine or schedule (stage 2: a routine's schedule row is written by a file of the
chain); the period a routine is handed and its catch-up (PLAN.md §2 F, stage 2; B76); the engine (stage 1); the
step that upgrades the library's schema (§6.2 — built when the library is first raised).

## 2. Measured facts — not to be re-litigated

Two measurements. **The hand's** (Opus 5.5, high; `evidence/hand-measure/`, 80 files — scripts, the texts, every
run's output): the library's source read and the bench tried, two fresh instances. **The lead's**
(`evidence/measure-1/`: `run.sh`, `run.out`, `run-2.sh`, `run-2.out`, the three texts): the two files of §4 put
through the real chain.

1. **The library's text.** `getConstructionPlans('os_clock')` gives 17,163 bytes, the same bytes on every call
   (`q1-plans.out`). It wraps itself in `BEGIN`/`COMMIT` and creates the schema with `CREATE SCHEMA IF NOT EXISTS`.
   The chain refuses a transaction command inside a file (`0A000`), and `os_owner` is refused `CREATE SCHEMA` even
   when the schema stands (`42501`, it holds no CREATE on the database). The text made with `createSchema: false`
   and without its `BEGIN`/`COMMIT` — 17,102 bytes, the exported text less that one statement — applies as
   `os_owner` in the chain's form (`q2-install.out`). It holds one enum type, twelve tables (two partitioned: `job`,
   `queue_stats`), five functions, none `SECURITY DEFINER`, no extension, no grant; its last statement is
   `INSERT INTO os_clock.version(version) VALUES ('36')`.
2. **The day in the catalogue.** The text's `DO` block makes two partitions of `queue_stats` named by the day of the
   install and the day after (`queue_stats_20261129`, `…30`). Left standing, a clean build of one day and of another
   would differ. They hold statistics the library keeps only when `persistQueueStats` is on; with it on, the running
   login must create the next day's partition and is refused.
3. **Through the real chain** (`measure-1/run.out`): `CHAIN_GREEN applied=7 standing=7 functions=2 reference=0`, and
   again `applied=0 standing=7`. In `os_clock`: 8 tables, 2 partitioned tables, 19 indexes, 3 partitioned indexes,
   5 functions (0 definer), 1 partition of `job` (`job_common`), 0 partitions of `queue_stats`, version 36; not one
   object owned by another role than `os_owner`. The real snapshot is **655 lines** — the 170 of today, none
   changed, and 485 new; the real outside text (374) and the real separation text (380) are **byte-equal** to
   today's expected ones.
4. **The least rights** (`q4b-01…19.out`, each grant added on the refusal it cleared; `q4b-loo.out`, each grant
   taken away alone brings a `42501` back). With the installer placing the queue and the schedule row and the login
   only running — the shape this piece takes — seventeen:

   | On | The login holds |
   |---|---|
   | schema `os_clock` | USAGE |
   | `version` | SELECT, UPDATE — *corrected after the audit (§9.3): SELECT, and UPDATE of `cron_on`, `flow_on` only* |
   | `queue` | SELECT, INSERT, UPDATE |
   | `create_queue(text, jsonb)` | EXECUTE |
   | `schedule` | SELECT |
   | `job_common` | SELECT, INSERT, UPDATE, DELETE |
   | `job` (the partitioned parent) | SELECT, INSERT, UPDATE |
   | `job_dependency` | SELECT, DELETE |

   INSERT on `queue` and EXECUTE on `create_queue` are there because the library's cron loop creates its own queue
   `__pgboss__send-it` at every start (`timekeeper.js:54-66`), also when the row stands. The other shape — the login
   placing its own schedules — needs INSERT and UPDATE on `schedule` too (nineteen); not taken: a routine's
   schedule is a ledgered act.
5. **The run under those rights.** *The hand's instance (`q4b-19-real.out`):* default cron loop (30 s), the
   installer's schedule row `* * * * *` fired four times, every job `completed`, 0 errors. *On the chain-built
   schema, the dated partitions dropped (`measure-1/run-2.out`):* `start()`, the installer's schedule row fired
   and its job was taken and `completed`, a sent job `completed`, one made to fail `failed`, a supervision pass,
   `stop()` — `errors seen: 0`; five connections of the login at that moment.
6. **What the login is refused, holding only the list** (`q4b-probes.out`, 32 refusals): CREATE TABLE, CREATE
   FUNCTION, a partition, a partitioned queue (`permission denied for schema os_clock`); ALTER, DROP, CREATE INDEX,
   COMMENT (`must be owner of …`); TRUNCATE; DELETE on `queue`, `version`, `schedule`; INSERT and UPDATE on
   `schedule`; any read of `warning`, `bam`, `subscription`, `queue_stats`; `delete_queue`, `job_table_run`;
   `SET ROLE os_owner`; every read, write, call and create in `pgboss`; CREATE SCHEMA.
7. **Migration off.** `start()` only checks (`contractor.js:47-56`): installed version 35, or 37, or no version
   row → `pg-boss database requires migrations`; no schema → `pg-boss is not installed`. With migration ON as
   `os_engine`: version 35 → `42501 must be owner of table bam`; version 37 or no row → it **starts silently**
   (`q1-versions.out`). Hence §4.3: no caller is given the choice.
8. **Two clocks on one database** (`q5-two-clocks.out`). Every fresh bench already holds the old clock in `pgboss`
   (version 36, owned by `postgres`; `make.ts:142-151`). The same queue name in both, a `* * * * *` schedule with
   its own mark in each, a job sent into each: each worker received only its own two; each `job` table holds only
   its own rows. The LISTEN channels and the advisory-lock keys are derived from the schema's name and differ. One
   label was shared — the default `application_name`, `pgboss` — which §4.3 ends.
9. **Nobody else** (`q6-public-after-install.out`): PUBLIC, `anon`, `authenticated`, `service_role` hold no USAGE on
   the schema, no right on a table, no EXECUTE on a function, no USAGE on the type — `os_owner`'s own default
   privileges (`0002-os.sql`) already take PUBLIC's away.

**Unmeasured, and where it goes:** the library's pool under load (momentary counts: 3–5 connections; its default
ceiling is 10) — stage 1 sets it with the engine; the paths that had no row to act on (a heartbeat's failure, a job
old enough to be deleted) ran as statements under the list, without a row.

## 3. The decisions **[lead]**

1. **No new kind of step.** The chain knows schema files; a new kind changes the ledger's own first row and makes
   every standing ledger unknown (`ledger.ts:24, 54-56, 132`). The library's version is recorded by what stands
   already: the ledger row of `0006-clock.sql` holds the hash of a file that IS the library's text, and the text
   writes `os_clock.version`. A test holds the file equal to what the installed library gives — a library raised in
   the workspace without its step turns that test red before anything runs.
2. **Two files.** The library's text, untouched, in one (18,271 bytes — under the commit hook's 20,000); ours — the
   login's rights — in the other. A later change of rights never touches the file that must equal the library.
3. **The dated partitions are dropped by the same file,** after the library's text, so that the text itself stays
   whole. `queue_stats` stands empty of partitions; the statistics are never switched on (§4.3).
4. **The login places no schedule.** PLAN.md §2 F: "pg-boss runs system routines only" — a routine exists because a
   file of the chain wrote its queue and its schedule row, ledgered; the running login reads `schedule`.
5. **The adaptation of "EXECUTE on its doors only"** (PLAN.md §2 A, line 75), named for PLAN.md §2 F as BUILD.md
   asks: the library speaks SQL of its own to its own tables, so no door of `os` can stand between; the engine's
   login therefore holds, beside EXECUTE on its doors of `os`, the seventeen rights of §2.4 **in `os_clock` and
   nowhere else**. Nothing of the holding's work lives in that schema — only the clock's own queue. In `os` the
   rule stands whole. A library upgrade is never the login's: it cannot (§2.6), and it is not asked (§2.7).
6. **The snapshot's 485 lines are taken, not written by hand.** Piece 6's rule — the expected text is written by
   hand from the contract, never by the code under test — guards the snapshot's code. Here that code is not under
   test (it is locked and green); the thing under test is a schema file, and the lines are a library's objects,
   199 of them function bodies. The lead's measured text (`measure-1/real.snapshot.txt`) is the source of the new
   lines; what holds them true is independent of the snapshot: T1's cases ask the catalogue directly (§5).
7. **The carry list (PLAN.md §2 K): nothing is carried.** The old clock (`packages/outbox-executor/src/scheduler.ts`:
   fourteen cron routines, eight self-chaining queues, a queue per workflow, the view `v_automation_schedules`, four
   migrations that write `pgboss` rows) is the old system's and goes with it. What the new clock runs is decided at
   stage 2. One thing is read from it and kept as a lesson, not as code: the library does not replay a missed hour
   (`scheduler.ts:63`) — the catch-up of PLAN.md §2 F must be the routine's own.

## 4. The files

### 4.1 `db/schema/0006-clock.sql` — **[lead, the fixed bytes: `evidence/measure-1/0006-clock.sql`]**
`create schema os_clock authorization os_owner; set local role os_owner;` · the line `-- >>> pg-boss construction
text` · the library's text of §2.1 (17,102 bytes) · the line `-- <<< pg-boss construction text` · a `do` block that
drops every partition of `os_clock.queue_stats`.

### 4.2 `db/schema/0007-clock-engine.sql` — **[lead, the fixed bytes: `evidence/measure-1/0007-clock-engine.sql`]**
`set local role os_owner;` and the grants of §2.4 to `os_engine`.

Both files are copied into `db/schema/` byte for byte; their hashes stand in the expected texts.

### 4.3 `foundation/clock` — a package of the workspace **[the code's hand, after the tests]**
`package.json` (name `@dxb-foundation/clock` in the form of its neighbours; dependency `pg-boss` from the
workspace's catalogue — 12.25.1, nothing raised), `src/index.ts`:

- `CLOCK_SCHEMA = "os_clock"` · `CLOCK_SCHEMA_VERSION = 36`
- `clockOptions(connectionString: string)` → the library's constructor options, exactly: `connectionString`,
  `schema: CLOCK_SCHEMA`, `migrate: false`, `createSchema: false`, `application_name: "os_clock"`. It takes no other
  argument: no caller can turn migration on, name another schema, or switch on `persistQueueStats` or
  `persistWarnings` (both stay at the library's default, off — the login holds no right for either).
- `openClock(connectionString: string)` → `new PgBoss(clockOptions(connectionString))`, not started.

Nothing else. No routine, no schedule, no start-up code: the engine is stage 1's.

## 5. The tests — before the code, by hands that do not write it

### T1 — piece 10's lock: `foundation/tests/clock/` (new) **[a Fable 5.2 hand, high — a login's rights]**
In the form of `foundation/tests/liveness/` (a fresh instance, the real chain up, the logins set). Each expected
value is written from this contract, never read back from the thing under test.

1. **The file is the library's.** The bytes of `db/schema/0006-clock.sql` between the two marked lines equal what
   the installed library gives for `os_clock` — its public `getConstructionPlans`, less exactly three things: the
   opening `BEGIN;`, the closing `COMMIT;`, the one `CREATE SCHEMA IF NOT EXISTS os_clock` statement; the case fails
   if any of the three is not found exactly once. The library's schema version is 36, `CLOCK_SCHEMA_VERSION` is 36,
   and `os_clock.version` holds one row, 36.
2. **Whose it is, asked of the catalogue.** The schema's owner is `os_owner`; no relation, function or type of it
   has another owner; by kind: 8 tables, 2 partitioned tables, 19 indexes, 3 partitioned indexes, 5 functions, none
   `SECURITY DEFINER`; the enum `job_state` with its six labels in order; `job` has the one partition `job_common`;
   `queue_stats` has none; no relation's name carries a date.
3. **The login's rights are the list — exactly.** From the ACLs themselves (`aclexplode` over the schema, every
   relation, column, function and type of `os_clock`): the grantees other than the owner are `os_engine` alone, and
   its entries are the seventeen of §2.4, none grantable. `os_executor`, `os_intake`, `os_reader`, PUBLIC, `anon`,
   `authenticated`, `service_role`: nothing, also asked by `has_*_privilege`.
4. **A scheduled routine fires and finishes.** The installer, acting as `os_owner`, places a queue and a
   `* * * * *` schedule row carrying a mark (the library's own statement texts, as `q4b-preinstall.mjs` does);
   `openClock` on `os_engine`'s connection, `start()`, a worker on the queue: within two minutes the worker receives
   a job with the mark and the job's row is `completed`; one job sent by the login is `completed` too; one made to
   fail is `failed`; a supervision pass runs; the library raised no `error` event. The session is `os_engine`'s and
   its `application_name` is `os_clock` (`pg_stat_activity`). Afterwards the relations of `os_clock` are the ones
   of case 2 — the run made no object.
5. **What the login is refused,** each with its SQLSTATE, as `os_engine` on a plain connection: create a table, a
   function, a partition of `job` in `os_clock`; alter, drop, index, comment a table of it; TRUNCATE `job_common`;
   DELETE on `queue`, `version`, `schedule`; INSERT and UPDATE on `schedule`; SELECT on `warning`, `bam`,
   `subscription`, `queue_stats`; EXECUTE `delete_queue`, `job_table_run`; `SET ROLE os_owner`; SELECT on
   `pgboss.job`, USAGE of `pgboss`; CREATE SCHEMA. And through the library: `createQueue` with `partition: true` is
   refused.
6. **A schema that is not the library's version is refused at the start.** The owner sets `version` to 35:
   `openClock(…).start()` rejects with `pg-boss database requires migrations`; to 37: the same; the row put back to
   36: it starts. Nothing in `os_clock` was altered by the attempts (the relations of case 2).
7. **How it is opened.** `clockOptions(x)` is exactly the five keys of §4.3 with their values; `clockOptions` and
   `openClock` take one parameter.
8. **Two clocks, one database.** The old clock as the bench holds it (`pgboss`, the installer's connection, its
   cron loop off) and the new (`os_engine`, `openClock`): the same queue name in both, a job sent into each with
   its own mark, a schedule row with the new mark in `os_clock` and one with the old mark in `pgboss`; each worker
   receives its own sent job; the new worker receives the new schedule's job and never a job with the old mark; the
   old worker never one with a new mark. What the case put into `pgboss` it takes out again.

Cases 4, 6 and 8 share one instance and are written so that the directory's whole run stays under five minutes.

### T2 — the earlier locks follow the two files **[an Opus 5.5 hand, high — counts, lists, texts]**
Every pin that says five real files says seven; every list of the real files gains the two; the three expected
snapshot texts (`snapshot/expected/real.snapshot.txt`, `snapshot/expected/fixture.snapshot.txt`,
`upgrade/expected/b.snapshot.txt`) gain the 485 lines of §3.6 and their fixture files' ledger positions move by
two. The places are listed in `evidence/reading-chain.md` §2.5 (the reading hand's table). Three places change in
**meaning**, not only in number, and are rewritten to say the new truth:

- `roles/cases/the-roles.ts` B.4 — "`os_owner` may create nowhere else" becomes: outside `os`, the only schema it
  may create in is its own `os_clock`.
- `broadcast/cases/door-the-owner-outside-os.ts` — "outside `os`" becomes "outside the foundation's own schemas
  (`os`, `os_clock`)" in the four queries and their titles; what they expect stays what it is.
- `separation/fixtures/attempts-classes.ts` — `SCHEMAS.new` gains `os_clock`; what the sweep then finds is
  reported to the lead before any expected value is changed (the measured real separation text did not move).

The real outside and separation texts are not expected to change (§2.3); if a run says otherwise the hand stops
and reports.

### 5a. What the tests pinned beyond §5 — read and accepted by the lead

**T1** (15 tests in one file, 92 s): the byte form of the three things the file's text is less than the library's
(`BEGIN;` and `COMMIT;` with their lines, the schema statement without its `;`), each also counted in any spelling;
no relation of another kind and `job_state` the only type of its own; a null ACL read as the default it stands for
(else PUBLIC's EXECUTE on a function would be invisible); the same `has_*_privilege` questions answering exactly the
seventeen for `os_engine`; the server's words beside each `42501`; after each refused start the version row as the
owner set it, and a caller that hands `openClock` a second argument asking for migration refused the same; in the two
clocks' case the old clock's supervision off as well as its cron loop, neither job table holding the other's marks,
and `pgboss` compared whole before and after. Each case was seen red on a wrong state or a wrong module by its hand
(its report; the outputs were scratch files), and the directory red on a tree without the code by the lead
(`evidence/red-without-the-code.out`).

**T2 — what the two files reached that §5 had not named** (each the hand's stop, the lead's decision):

- **The rows text reads the clock's schema** (`rows` reads every table of the covered schemas): the line
  `row os_clock.version {"bam_on": null, "cron_on": null, "flow_on": null, "version": 36}` stands in
  `upgrade/expected/a.rows.txt`, `b.rows.txt`, `CLEAN_B_ROWS`, `C6_TEXT`; the kept counts move by one
  (`upgraded` 8 → 9 and 16 → 17; `liveness` T1.8 3 → 4 — there the count is the rows of the text taken before, and
  the version row was written by the first build, so it is kept, not new). Right, not a defect: the version row is
  a row of the foundation an upgrade must keep. Its cost is limit 8 below.
- **`upgrade/upgraded` C.7 and C.8** read the rows text through `os_reader`, which holds nothing in `os_clock`
  (§2.9) and was refused at the schema before row security could speak. The case's own grant now follows the text:
  beside SELECT on everything of `os` it gives, inside the case, USAGE on `os_clock` and SELECT on its tables. What
  C.7 says — row security alone refuses — is unchanged.
- **`outside/the-third-file-on-shapes`**: the routines a real build changes are the 28, the two doors and the
  clock's five functions, named.
- **`separation`**: with `os_clock` in `SCHEMAS.new` (and in `text-form.ts`'s `isOnTheNewSide`) every file is green
  and no expected value moved. How many attempts the sweep makes on `os_clock` is not printed by the test.
- **`upgrade/cases/the-texts.ts`**: a ledger position of 10 stands, by bytes, between 1 and 2 — measured by
  `upgrade/clean` (`SNAPSHOT_EQUAL` against `b.snapshot.txt`); the case's expected list is sorted the same way.

## 6. Known limits, said before the build

1. **The login can stall its own clock.** UPDATE on a table lets its holder take an `ACCESS EXCLUSIVE` lock on it;
   no grant takes that away. It reaches the clock's tables only.
2. **The library's upgrade is not built.** When the workspace raises pg-boss, T1.1 turns red; the step is a new
   file of the chain carrying the library's migration text (`getMigrationPlans`; 35→36 was 450 bytes), made then.
3. **The login may create a queue row and send a job into any queue of the clock.** It may not place a schedule.
   Which routines exist is therefore the chain's; what a running engine sends into its own clock is the engine's.
4. **Leave-one-out is evidence, not a locked test.** That each of the seventeen is needed was measured once
   (`q4b-loo.out`); the lock holds that the list is exactly the seventeen and that the routine runs under it. A
   right that became needless after a library upgrade would be found by measuring again, not by the lock.
5. **`deleteQueue()` hides a refusal** (the library swallows the error): a caller must not take its return for a
   deletion. Stage 2's routines do not delete queues.
6. **Rows are not in the snapshot.** A queue or schedule row a later file writes is held by that file's ledger
   hash, not by a line of the text.
7. **The connection pool** (default ceiling 10) is not set here; stage 1.
8. **The rows text reads the clock's tables.** On a fresh build that is one row. Once an engine runs, `version`'s
   three timestamps move every few seconds and jobs come and go: a rows proof taken across an upgrade (`rows
   --kept`) with the clock running would call those rows changed. The proof is taken with the engine stopped —
   stage 5's to arrange; nothing runs a clock at stage 0.
9. **PostgreSQL's own USAGE on row types.** PUBLIC holds the built-in USAGE on the row types of the clock's
   relations (a null ACL; `job_state`, the one type of its own, is closed). It gives no reach to a table: without
   USAGE on the schema the type cannot be named. T1.3 reads defaults only for types of their own.
10. **After a refused start the library's pool stays open and `stop()` does nothing** (read in the library, not
    measured for how long) — the engine of stage 1 must end the process, not retry in place.

## 7. The lock and the order of commits **[lead]**

1. `records` `03be4cf0`: this contract and the evidence.
2. `chore` `bd0a4672`: the package's frame — `foundation/clock/package.json`, the tests' manifest, the workspace's
   lock file — so that the lock file's hash is final before any lock is made.
3. `feat` `e8f79d1e`: `foundation/clock/src/index.ts`, alone and BEFORE its tests — a departure from "tests first",
   forced and named: the lock tool collects a test file's cases by importing it (`LOCK_REFUSED … fails to collect`),
   so a test that imports the module by name cannot be locked while the module is absent. The tests were written
   from the contract by a hand that did not write it, and the lead saw them red on a tree without it
   (`evidence/red-without-the-code.out`).
4. `test` `dd93de0d`: T1 with lock `piece-10`, T2 with locks 1–9 made again (the case counts of 1–9 unchanged) —
   after the lead's run of every affected directory with the code present (`evidence/lead-run.log`: 22 files,
   `LEAD_RUN red=0`). Red at this commit: the two schema files are not in it.
5. `feat` `23d268da`: the two schema files, the fixed bytes.
6. `pnpm foundation:verify --all --rev HEAD` and the real upgrade; then one blind audit — Sol and Fable side by
   side (a login's rights) — its findings fixed; the records.

## 8. Done when

`LOCK_GREEN` for pieces 1–10 at the code's commit; the real upgrade green with the snapshot at 655 lines; the audit
weighed and its A and B fixed; BUILD.md's paragraph carries the Done note and the adaptation of §3.5.

## 9. The blind audit (2026-11-29, one pass, two auditors side by side) — weighed by the lead

`audit/SOL.md` (GPT-6.2 Sol, high, to its end, not flagged) and `audit/fable-audit.md` (Fable 5.2, high, in its
walled box; it had no library source, no `sql_read` and no history — it says so). Both found, each by its own road,
that the login could change the version row and that a row it writes becomes SQL in a more privileged hand; Fable
alone found that the piece had not done the trial BUILD.md names for it. Where §1–§8 above say "seventeen", read this
section: the list is now eighteen ACL entries.

### 9.1 What the lead missed, said plainly
BUILD.md §6, the Done note of 7b: "For the pieces that use them (9 the broadcast, **10 the clock**, 11 the queue): on
the company PUBLIC holds no EXECUTE on the 21 advisory-lock functions nor on `pg_notify()` … what a new login needs of
these the chain grants it by name, and it is tried on this bench with PUBLIC's taken away first." The lead read the
paragraph "10" and not the note above it; the first contract did not hold the trial. Fable's A3.

### 9.2 Measured after the audit (`evidence/hand-measure-2/`, an Opus 5.5 hand at high; `evidence/measure-3/` the lead's)

1. **The lock functions, PUBLIC's EXECUTE taken away by the superuser as on the company** (`m1-*`). The library
   calls one of the 22: `pg_advisory_xact_lock(bigint)` — in the install text, at every `start()` (its own queue),
   in supervision. The chain itself calls `pg_try_advisory_lock(bigint)` as the installer and falls before its first
   file without it — older than this piece (piece 3's lock). **Only the superuser can give these**: the installer's
   GRANT is refused (`42501`), or with PUBLIC's standing does nothing (`01007 no privileges were granted`). With the
   three given by the superuser — (`postgres`, `pg_try_advisory_lock(bigint)`), (`os_owner`,
   `pg_advisory_xact_lock(bigint)`), (`os_engine`, `pg_advisory_xact_lock(bigint)`) — the chain is green and the
   clock runs, 0 errors; each taken away alone: the chain cannot start · `0006` falls (`CHAIN_RED file-failed
   applied=5`, and after the grant the chain goes on: `applied=2 standing=7`) · `start()` is refused. `pg_notify` is
   not needed: the library calls it only for a queue whose row says `notify`.
2. **`version`** (`m2-*`): the running login writes `cron_on` and `flow_on` and nothing else (`bam_on` only with
   migration on). With `update (cron_on, flow_on)`: 0 errors; either taken away: an error event, and without
   `cron_on` the schedule never fires. `update os_clock.version set version = 35` → `42501`.
3. **The CHECK on `queue`** (`m3-*`): with `check (not partition and table_name = 'job_common')` the run is green;
   a direct INSERT with another table name, `create_queue(…, '{"policy":"standard","partition":"yes"}')`,
   `set table_name`, `set partition = true` → `23514`, each accepted without it; the library's
   `createQueue({partition: true})` is now refused by the CHECK (`23514`), no longer at the schema; the owner's
   `delete_queue` of a standard queue still works. **`table_name` is not the only raw value**: a queue's `name`
   goes between single quotes into the library's SQL at eleven places; the library's own rule
   (`/^[\w.\-/]+$/`) guards it on the way in through its API, not on a row written directly — a queue named
   `p10.q'marker` written by the login made `send()` fail with a syntax error at the splice (`m3-04`).
4. **`bam` with migration off** (`m4-01`): a `pending` row the owner placed was not read and not applied in 44 s of
   the login's clock; it stayed `pending`.
5. **The corrected files through the real chain** (`measure-3/run.out`): `CHAIN_GREEN applied=7`, the snapshot 658
   lines — against the 655 three lines gone (the table-level UPDATE on `version`, the two ledger lines) and six new
   (the two constraints, the two column grants, the two ledger lines); the outside and separation texts byte-equal
   still; the clock run under the corrected rights, `errors seen: 0`.

### 9.3 Taken — the files (the lead's, corrected in place: they stand in no kept database)

- `0006-clock.sql`, after the closing mark: `queue_in_job_common check (not partition and table_name =
  'job_common')` and `queue_name_plain check (name ~ '^[A-Za-z0-9_./-]+$')` — the library's own rule for a name,
  held by the database. The foundation's clock has no partitioned queue. (Sol A1, Fable A1.)
- `0007-clock-engine.sql`: on `version`, SELECT and `update (cron_on, flow_on)` — never the version (Sol A2, Fable
  A2). The login's entries are eighteen: the seventeen less the table-level UPDATE, plus the two column grants.
- `foundation/clock/src/index.ts`: an address that carries `application_name` is refused — the driver lets the
  address win over the option (Sol B2, Fable B6); and its comment says what it is: the one place of the options,
  not a wall (Sol A3 — weighed as the record's fault, below).

### 9.4 Taken — the tests (an Opus 5.5 hand, high; each new case seen red on the uncorrected files)

T1.2 the two constraints, by the catalogue's own definition · T1.3 the eighteen, the two as column entries, and no
default ACL of any role for `os_clock` (Sol A4, Fable 5) · T1.4 the supervision pass seen by what it writes
(`monitor_on`, `maintain_on` of the queue's row; Sol A5) · T1.5 the login is refused: `set version`, `set bam_on`
(`42501`); the four writes of §9.2.3 and a name outside the rule (`23514`); the library's partitioned queue now by
the CHECK; after the login's own `grant … to anon`, `anon` holds nothing (Fable B3) · T1.7 an address with
`application_name` is refused · **T1.9, a file of its own — as on the company**: the superuser takes PUBLIC's
EXECUTE on the 22 away; `chain up` is refused at its own lock; with (`postgres`, `pg_try_advisory_lock`) it stops
at `0006`, `CHAIN_RED file-failed applied=5`; with `os_owner`'s grant it goes on to green; `os_engine`'s `start()`
is refused `42501`; with its grant the scheduled routine fires and finishes, 0 errors.

### 9.5 Taken — the records

- **§1.3, §4.3, §5 T1.7 said "no caller can open it another way". Wrong as a wall** (Sol A3: the instance's
  configuration can be changed by code that holds it; Fable: `pg-boss` can be imported by any package). The module
  is the one place of the options; what holds against a wrong caller is that the login owns nothing in `os_clock`
  (§2.6, §2.7: with migration on it alters nothing). **For stage 1:** a dependency rule — only `foundation/clock`
  imports `pg-boss` — is the engine's to keep.
- **§3.5's bound** ("in `os_clock` and nowhere else") was false while a row could become SQL in the owner's hand;
  with the two CHECKs the two values the library splices are closed. Named still: a job's data that the library's
  cron relay reads back (`__pgboss__send-it`) is spliced with the rights of whoever runs the loop — the login
  itself; and `delete_queue` trusts `table_name`, now always `job_common`.
- **§3.1 and §6.2, the version's two guards said as they are** (Sol B1): T1.1 holds the bytes between the marks
  and the schema version 36; a statement added outside the marks is held by the ledger hash in the snapshot, not by
  T1.1; a library raised to a version that gives the same text and the same schema version is seen by the
  workspace's lock file in every lock, not by T1.1.
- **§6.2, the upgrade step's preconditions** (Fable A1, B1; Sol A1): it runs the library's migration text as the
  owner — before it, every row of `queue` is read against the two CHECKs (they hold by construction; a library
  that drops them in a migration is seen by the snapshot); it applies itself whatever the migration queues in
  `bam`, because with migration off no running process does (§9.2.4); a version row already at the target makes
  the library's migration text fall — the row is the chain's and the login can no longer write it.
- **§2's citations corrected** (Sol B3, Fable B3, B4): §2.6 — `q4b-probes.out` holds 34 refusals, not 32, and
  three `ALLOWED` lines: the lock on its own table (§6.1), `grant select … to anon` (a warning, nothing granted —
  now a case), `create temp table` (PUBLIC's TEMPORARY on the bench's database; on the company PUBLIC has none;
  older than this piece); §2.5 — in `run-2.out` the scheduled job's `completed` row is the one the script counts
  under `older rows: 1`; the four `completed` rows are in `q4b-19-real.out`; §2.8 — the shared default label
  `pgboss` is read at `db.js:12`, `q5` names both labels itself; §3.6 — of the 485 lines 170 are function bodies
  (199 is the whole text's count); `measure-1/run.out`'s `engine rights: 0` is the query's blindness
  (`information_schema` shows the installer no grant between two other roles), not a fact — the rights are in the
  snapshot text and in T1.3; §5a — in T1.8 `pgboss` is compared by its queues, schedules, version, job counts by
  name and state, and relations, not row by row.
- **The red before the code** (Fable B2, Sol): `red-without-the-code.out` shows only the import failing, no case
  run. What shows the cases red each for its own reason: the first test hand's four runs on wrong states and a
  wrong module, kept after all (`evidence/seen-red/wrong-1…4.out`: a function owned by another role, a dated
  partition, a definer function, extra grants to three roles, a module without the session's name, one that
  honours a second argument, a clock opened on `pgboss`), and the corrections' run on the uncorrected files
  (`evidence/red-on-the-old-files.out`: six cases red — no CHECK of ours, the table-level UPDATE in both
  instruments, `set version` and `set bam_on` allowed, the five writes allowed, the partitioned queue refused at
  the schema and not by the CHECK). Four of the corrections' cases could not be red there, the correction not
  touching what they ask: the default ACL (its question is seen to say yes inside a rolled-back transaction), the
  supervision's marks (null before, set after), `anon` after the login's grant, the address — a test of the module.

### 9.5a The corrections' commits **[lead]**
`52ef4617` the tests with locks 6, 7, 8 and 10 (the others written again and unchanged; lock 10 holds 29 cases,
1–9 the same counts as before the piece) — after the lead's run of every affected directory with the corrected
files present (`evidence/lead-run-2.log`: 23 files, `LEAD_RUN red=0`) · `671938d2` the two schema files and the
module.

### 9.6 Open conditions — named, not closed here

1. **Stage 5, a set-up act of the company's superuser (comes back to PLAN.md §2 F and §2 A as BUILD.md asks).** The
   chain cannot give the three lock functions; the sentence "the chain grants it by name" cannot be carried out
   for `pg_catalog`. On the company the three grants of §9.2.1 are made by its superuser — the first before the
   chain starts, the two for `os_owner` and `os_engine` after the chain's first file made the roles and before
   `0006`: the chain stops there by itself and goes on after the grant (T1.9 holds this path). Whether the
   company's `postgres` already holds `pg_try_advisory_lock` is not measured (no hand of this piece connects
   there). Like the logins' passwords (PLAN.md §2 A, line 59), it is an install step outside the repository.
2. **The chain's own lock** needs `pg_try_advisory_lock(bigint)` for the installer — older than this piece (piece
   3), found here; same act.
3. **A second version row** can be written by the owner alone; the library then reads whichever row comes first.
   No login can make one; the snapshot does not read rows; T1.1 holds one row on a fresh build.
4. **The login can still harm its own clock**: write any time into `cron_on` and `flow_on`, set `notify` on a
   queue row (its sends are then refused at `pg_notify` on the company), lock its tables (§6.1). Its own clock
   only.
5. **T1.8 runs the old clock with its cron loop off**: "an old schedule does not fire in the new clock" is
   measured once with both loops on (`q5-two-clocks.out`), not locked (Fable B5).

### 9.7 Not taken, with reasons

- **A wrapper that never hands out the library's instance** (Sol A3's correction): the engine of stage 1 is the
  only caller and is ours; a wrapper would re-expose the library's whole surface method by method to no gain in
  what a login may do. The record is corrected instead (§9.5).
- **"Check at opening that exactly one version row stands"** (Sol A2, second half): only the owner can write a
  second row; a check in the module would be a second guard against our own set-up authority. Named (§9.6.3).
- **A regression that runs the library's maintenance as the owner** (Sol A1): nobody runs the clock as the owner;
  the CHECKs close the values, and T1.5 holds the CHECKs.
- No second audit round (the door's rule). The corrections' tests and the corrected files are unaudited; the
  stage's audit (piece 14) reads them.

### 9.8 The verdict **[lead]**
`pnpm foundation:verify --all --rev HEAD` at `7678980e` (the corrected code is `671938d2`, unchanged since):
`LOCK_GREEN` pieces 1–10 (10: 29 cases), `LOCKS_RED pieces=10 red=0 owed=2` — owed are 11 and 13
(`evidence/verify-all-2.log`). The real upgrade from the standing `from.txt`: `SNAPSHOT_EQUAL lines=658`,
`ROWS_KEPT rows=3`, `OUTSIDE_EQUAL lines=374`, `SEPARATION_EQUAL lines=380`, `REAL_UPGRADE_GREEN`
(`evidence/real-upgrade-2.out`). Before the corrections, at `11f3eeac`: the same ten green, the snapshot at 655
(`evidence/verify-all.log`, `evidence/real-upgrade.out`).
