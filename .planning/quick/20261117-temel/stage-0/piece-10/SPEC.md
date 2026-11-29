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
   | `version` | SELECT, UPDATE |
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
