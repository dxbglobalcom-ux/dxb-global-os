# Piece 13 — the bench command and the auditor's reach: the cut

B85, stage 0. Written by the lead (session e2c7824d, Fable 5.2, 2026-12-07) from PLAN.md §6 (stage 0), §7, §12, BUILD.md
§6 paragraph "13", and the measured facts in `FACTS.md` beside this file (a reading hand, every line with its
source). Nothing of an earlier build is read. **[choice]** marks what PLAN.md left to the build; **[lead]** a decision
of the lead's inside the piece.

**This file is the cut, not yet the contracts.** Piece 13 is nine behaviours (FACTS §8) and no session finishes nine.
It is built as five parts, each a piece of its own in the door's sense: its contract written here as its own section
by the lead that builds it, tests first by a hand that does not write the code, locked, the code by another hand, the
lead's reading, one blind audit pass for the piece as a whole at the end (Sol; Fable beside it on 13c — it is about
who may read and write).

## 1. What piece 13 owes — nothing dropped

The fourteen duties of FACTS §1 are the list. Each lands in exactly one part below; duty 13 (the snapshot readers
spreading a list into a call) is noted there and owed by nobody; duty 14 names the command's consumers.

**The conflict FACTS §1.3 names is settled by the plan:** piece 3's Done note sends "the bench's own connections take
the driver's environment variables" to piece 14; PLAN.md §12 sends it to piece 13, and §12 binds (BUILD.md lines
13–15). It is 13b's.

## 2. The five parts, in this order **[lead]**

The order is set by what turns locks red. A change to `foundation/lock/`, to a `foundation:*` script, or to a locked
test file makes locks red until they are made again, and one green round of every lock costs about 20 minutes of
bench time (FACTS §2). So what changes the lock tool and the root scripts comes first and together, once.

| Part | What | Duties (FACTS §1) | Touches | Locks made again |
|---|---|---|---|---|
| **13a** | A lock made anew on purpose, with its recorded reason — and, in the same frame, the root script `foundation:bench` as a stub that answers `BENCH_NOT_BUILT` and exits 1 | 4; the frame of 1 | `foundation/lock/src/`, the lock file's shape, root `package.json` | all eleven, once |
| **13b** | The bench's own connections closed to the driver's environment; the test modules' cleanup after a failure; the intermittent connection timeout measured | 3, 7, 8 | `foundation/bench/src/`, the test fixtures that make an instance | 1 and 5–10 |
| **13c** | The auditor's read login: a bench-only role that reads the chain's schemas whole and writes nothing, proved so | 2 | `foundation/bench/src/` only — never the chain | the bench's |
| **13d** | The command itself: typecheck → a new instance → the chain from nothing → the four texts on the real chain → the fresh inventory kept and refused on a line marked `in` → the real upgrade from the candidate's own `from.txt` with `rows.sql` given and seen given, the rows kept → the four texts again → the whole battery → every lock → the instance removed on every path → `BENCH_GREEN` | 1, 5, 6, 9, 10, 11 | a new package, `foundation/bench-command/` (§8.1); the root script's path | all eleven, once — the script's text moves (§8.1) |
| **13e** | Piece 13's own lock, then `BENCH_GREEN` at that revision | 12 | `foundation/locks/piece-13.json` | its own |

A part is closed when its own tests are green under its lock, `verify --all` is red only on what later parts owe, and
its Done note stands in BUILD.md. Piece 13's single audit pass comes after 13d, before 13e's last run.

## 3. The lead's decisions, made before any contract **[lead]**

1. **The read role is made by the bench, not by the chain** (duty 2; FACTS §7 says neither text settles it). BUILD.md
   calls it "a bench-only role". The chain is what the company's first install runs; a role that exists for the
   stage's auditor must not be in it. It is made by a call of the bench's own (beside `logins`), **after** the texts
   are checked, so that `BENCH_GREEN`'s texts never hold it — and the command's last look shows it is the only thing
   outside the chain's text. **[choice]** its name; that it logs in over the bench's local address only.
2. **"Reads `os` whole" means the three schemas the chain makes** — `os`, `os_clock`, `os_chain` — every relation, by
   grants named one by one or by the platform's own read role, whichever the proof shows writes nothing. "Writes
   nothing" is proved, not argued: a case per kind of write the snapshot's line kinds know (a row, a definition, a
   grant, a function's call that writes, `os.realtime_messages` — a write through that view reaches the platform's
   table, BUILD.md 554–556), each refused by the server, and every relation read.
3. **The timeout is measured before anything is changed for it** (duty 8). FACTS §3 has one record — a connect that
   did not finish within the driver's 10 seconds, on the case's first connection — and five candidate causes, none
   measured. 13b's first work is the measurement: the time of every connect in the test fixtures and the bench
   written down over repeated runs of the lock that failed, alone and beside a second load, with the server's own
   view of connections at the same moments. No retry and no longer bound is added on a guess; a remedy is taken only
   when its own measurement shows it removes the failure, and otherwise the Done note says "named with what was
   tried" — which is what §12 accepts. The cut's own plan (`.planning/quick/20261130-kesim/PLAN.md`, the "stage 3"
   §12 names as the leaver) is read by 13b's lead for any earlier record: the reading hand was not sent there.
4. **No minimum git is named** (duty 11, "weigh"). Only git 2.53 was ever measured; a lower bound nobody ran is a
   guess. The command prints the versions of git, node and pnpm it ran on in its first lines, so that a red run on
   another machine shows the difference at once; a minimum is named when a second version has been run.
5. **The command calls the chain's and the bench's commands as the tests do** — `node …/cli.ts`, never through
   `pnpm` (duty 9) — with the same closed environment `verify` gives its runs (`PATH`, `HOME`), so that
   `BENCH_GREEN` does not depend on the shell it was started from (FACTS §2: the battery run by `pnpm` inherits the
   caller's whole environment).
6. **The command owns the instance's life** (duty 7): it removes what it made on every path — a failure, a stop,
   its own error — checks that the removal worked, and says so in its last lines; a removal that failed is a red
   run. The sixteen test modules' unchecked `down` (FACTS §4) becomes a checked one in 13b; what Sol's B5 asked
   beyond that — module-owned secret state, identity-bound cleanup — is weighed in 13b's contract against what a
   test module can hold, and what is not taken is named there with its reason.
7. **Who writes:** the tests of each part by one Opus 5.5 hand at max, the code by another at max (his rule of
   2026-12-07: code generally by Opus at max; a part is not light because it "only" reads or "only" orchestrates);
   the lead reads every line and runs the locks. 13c's code is read with the care of piece 12: it decides who may
   read what.

## 4. Known before the build

- `verify --all` stays `owed=1` until 13e; that is expected and is not a red.
- 13a changes the tool that judges every lock: until all eleven are made again, each lock is judged by the tool of
  its own lock commit (FACTS §6). The frame commit, the lock commits and the code never share a commit
  (`piece-2/SPEC.md` 143–148).
- The real upgrade has no kept run from the current anchor (`a32292c9`, moved 2026-11-30): 13d's first green run is
  also that proof's first.
- One bench runner at a time on this machine; a full round is the background command itself, from a script that
  sets its own `oom_score_adj`.

## 5. Part 13a — the contract: a lock made anew on purpose

Written by the lead (session 6c5512de, Fable 5.2, 2026-12-07) from PLAN.md §12 ("Left by 2 | a lock cannot be made
anew on purpose | piece 13 | a lock remade with its recorded reason"), `piece-2/SPEC.md` (§3–§5, lines 143–148,
291–295, 446–450), FACTS §6, and the tool's source read whole where it decides (`cli.ts`, `lock.ts`, `lockfile.ts`,
`structure.ts`, `verify.ts`, `making.ts` 65–104, `index.ts`). Everything of `piece-2/SPEC.md` that this section does
not name stands unchanged.

### 5.1 The defect it closes

A lock's text is a function of the index: the same input gives the same bytes. A commit that changed
`foundation/locks/` together with a path no lock protects is `lock-commit-impure` for every piece whose lock commit is
that commit or an older one, and making the lock again writes the same bytes — so no later commit can move the lock
commit past it. Once such a commit is pushed, the piece is red for ever. The tool gets one way to change a lock's
bytes on purpose, and the purpose is written into the lock.

### 5.2 The record — `remade`

The lock file gains one optional field, last in the text, after `cases`:

```json
"remade": ["<reason>", "<reason>"]
```

- The reasons stand in the order they were given, oldest first. **This list is never sorted** — it is the one list
  of the lock file whose order is its meaning.
- A lock that was never made anew has **no** `remade` key: an empty list is not a lock file (one spelling per state).
  So a lock made by the tool of this part, for a piece never made anew, has the bytes the tool before it wrote.
- `format` stays `1`. **[lead]** The tool of an older lock commit reads the lock files of later commits when it
  judges purity (`structure.ts` 13–17) and takes a text of another format for no lock at all; it ignores a key it does
  not know. A new format would turn older judges blind; a new optional key does not.
- **A reason** is a text of 1 to 200 characters (counted as code points) that holds no control character — Unicode's:
  C0, DEL and C1 — and no line or paragraph separator (U+2028, U+2029), so no line break of any kind, and neither
  begins nor ends with white space (the no-break space is white space). A reason given twice stands twice. Anything
  else is refused where it is given, and is not a lock file where it is read — by `verify` of its own piece, by `lock`
  reading HEAD's (such a HEAD holds no lock of the piece), and when another piece's purity is judged (it protects nothing).
- **Said as given.** `REMADE` and `NOTE lock-remade` say the reason exactly as it stands in the record, never
  folded or shortened. `--anew` takes the next argument as its value, whatever it spells. `serializeLock` given an
  empty list writes no key. The note stands after the `JUDGE` line; a `LOCK_REFUSED` is not a verdict and carries no
  note. Where several refusals apply, which is said is not fixed. (Settled after the tests' hand asked, 2026-12-07.)

### 5.3 `lock <piece> [<dir>…] [--anew <reason>]`

1. **Without `--anew`** the lock is made as before, and `remade` is carried from HEAD's lock unchanged. `lock` run
   again on an unchanged index still writes the same bytes and leaves `git status` empty — for a lock that holds
   `remade` too.
2. **With `--anew <reason>`** the lock is made as before — from the index, against HEAD's lock, every refusal of
   §5 `lock` standing — and its `remade` is HEAD's list with `<reason>` added at its end. The lock's bytes therefore
   differ from HEAD's even when nothing else does. Nothing is staged, nothing is committed.
3. It is made against HEAD's list, not the working tree's: the same call run twice before the commit writes the same
   bytes both times (one reason added, not two).
4. **Said:** after the difference's lines and before `LOCK_WRITTEN …`, one line `REMADE <n> <reason>`, `<n>` the
   length of the list just written. `LOCK_WRITTEN`'s own line is unchanged. Without `--anew` no `REMADE` line is said.
5. **Refused** (`LOCK_REFUSED <why>`, exit 2, the standing lock file left as it stood): `--anew` with no value; a
   reason that is not one (5.2); `--anew` given twice; `--anew` for a piece that has no lock at HEAD — there is
   nothing to make anew, a first lock is `lock <piece> <dir>…`; `--anew` beside `verify`.

### 5.4 `verify`

1. A lock whose `remade` is present and is not a non-empty list of reasons is not a lock file: `LOCK_REFUSED`, exit
   2, as for any text that is not the piece's lock.
2. For a lock that holds `remade`, the judge says, before any offence and whatever the verdict, one line
   `NOTE lock-remade <n> <the last reason>`. A note, never an offence: whoever reads a verdict sees that the lock
   was made anew on purpose, and why.
3. Nothing else of `verify` changes. The lock commit is still the newest commit that changed the piece's lock file,
   and purity is still judged from it to the base — which is exactly why a lock made anew, committed alone, heals.

### 5.5 The proof — "a lock remade with its recorded reason"

On the fixture repository, by the real command:

- **The trap, shown first.** A commit that holds the piece's lock together with a path no lock protects →
  `verify` says `lock-commit-impure <commit> <path>`, `LOCK_RED`. `lock <piece>` after it writes HEAD's bytes;
  `git status` is empty; the piece is still red.
- **The heal.** `lock <piece> --anew "<reason>"`, the lock file committed alone → `verify` says
  `NOTE lock-remade 1 <reason>` and `LOCK_GREEN`; the lock at HEAD holds `"remade": ["<reason>"]` as its last key.
- **A second time.** `--anew "<another>"` → the list holds both, the first first; the note says `2 <another>`.
- **It heals one piece, not its neighbours.** With two locked pieces whose lock commits are both at or before the
  impure commit, making one anew leaves the other red with the same offence until it is made anew too. (Several lock
  files may share one commit: a commit of lock files alone is pure.)
- **Carried.** After a lock made anew is committed, a protected test is changed and `lock <piece>` run without
  `--anew`: the new lock holds the same `remade`, and no `REMADE` line is said.
- **Every refusal of 5.3 item 5 and 5.4 item 1**, each a case; a refused call leaves the lock file's bytes as they stood.
- **The pure text.** `serializeLock` writes `remade` last and in the given order (a case whose reasons are not in
  sorted order); writes no key for a lock without it; `parseLock` answers `undefined` for an empty list, a list
  holding a text that is not a reason, and a `remade` that is not a list.
- A case never recomputes its expected text the way the code would: reasons, notes and the lock's last lines are
  written out.

### 5.6 Not taken, with the reason **[lead]**

- **"The history only grows", checked by `verify`** (the lock's `remade` begins with the list of the lock before
  it). A hand that edits a lock file can already drop a case, and nothing checks that either: the lock is the lead's
  record and its difference is read by the lead at every lock commit. One field guarded alone would say more than it holds.
- **A date or an author in the record.** The lock's text holds nothing that depends on when or by whom it was
  made; the commit carries both.

### 5.7 The frame, the order of commits, and one departure from the door's order **[lead]**

The tool's own files are protected in every lock (`piece-2/SPEC.md` §4): a lock made before the tool's code changes
is red by construction the moment it does. "Tests locked, then the code" would therefore cost every lock made twice.
The same guarantee — the code is judged by tests its writer could not touch — is kept another way:

1. **The frame** — one commit: the root script `foundation:bench` = `node foundation/bench/src/command/cli.ts`
   (the path is final: a script's text stands in every lock, so it is chosen once) with a stub that says
   `BENCH_NOT_BUILT` and exits 1; `LockFile` gains `remade?: string[]`. From here every lock is red until step 4.
2. **The tests** — by one Opus 5.5 hand at max, in `foundation/tests/lock/`, committed alone by the lead after they
   are seen red for the right reason (`--anew is not known`; no `remade` written).
3. **The code** — by another Opus 5.5 hand at max, in `foundation/lock/src/` only. The lead reads every line, sees
   `git diff <tests' commit> -- foundation/tests/` empty, and commits it alone.
4. **Every lock made again, once** — `lock piece-1` … `lock piece-11` from the index, without `--anew` (their inputs
   changed; nothing is being healed), one commit of the eleven lock files and nothing else.
5. `foundation:typecheck`, then `verify --all --rev HEAD` as the background command itself: eleven green, `owed=1`.

## 6. Part 13b — the contract: the timeout measured, the bench's own connections, a checked cleanup

Written by the lead (session 6c5512de, Fable 5.2, 2026-12-07) from PLAN.md §12 (rows "Left by 3", "Left by 6a",
"Left by the cut, stage 3"), FACTS §3–§5, the code read where it decides (`foundation/chain/src/session.ts` 10–70,
`foundation/bench/src/make.ts` 106–118, `logins.ts` 146–194, `foundation/tests/bench/fixtures/real-bench.ts` 25–60,
the sixteen modules' `afterAll`), and the cut's own records of the timeout (`.planning/quick/20261130-kesim/PLAN.md`
line 60; `stage-3/verify-head.err`, `stage-3/verify-final-2.err`).

### 6.1 The timeout — measured, not found; nothing is changed for it

- **What the records hold** (four strikes): 2026-11-30, three in full runs, "never when the piece ran alone" — two
  logs kept: lock 7, `separation/the-text-on-a-fresh-instance`, a case in the middle of the module after eleven
  green cases on the same standing instance (10018 ms); lock 7, `separation/the-third-file-on-a-fresh-instance`,
  step T2.5. 2026-12-07 13:12, lock 8, T1.8 (10016 ms). Every one is the driver's connect bound in the test's own
  process (`pg/lib/client.js:165`), on an instance that had answered seconds before.
- **What was tried** (2026-12-07 17:26–18:40, `piece-13/evidence/13b-timeout/`: `measure.sh`, `probe.mjs`,
  `A1–A3.log`, `B1–B20.log`, `probe.log`): every lock three times alone, then lock 8 twenty times beside a second
  load (the typecheck in a loop; load average 4–6), with an outside witness connecting to the bench's port every
  500 ms and timing the server's first byte. **No strike in 23 runs.** While an instance stood, the witness was
  answered 6,547 times: median 2 ms, the slowest 22 ms; its own timer never lagged more than 10 ms. 410 resets and
  3 closes without an answer fall where an instance is being made or removed (the port is published before the
  server answers) — none lasted: the next try 500 ms later was answered or refused.
- **What that says, and no more:** on a machine doing nothing else, the port does not stall and a second CPU load
  does not make it stall. Candidates (a) and (b) of FACTS §3 alone do not produce it (the same tests, the same
  churn, 23 times). What ran beside the four strikes is not known — other sessions worked in the tree on both days
  (candidate d), which this measurement could not reproduce on purpose.
- **Decision [lead]:** no retry, no longer bound, no change to any connect. §12's row is answered "named with what
  was tried" — and the witness is kept as a tool: **13d's bench command runs it beside every full run and keeps its
  log with the run's**, so the next strike is a measurement at the second it happens (the port's side or the test's
  side), at no cost. The row in PLAN §12 stays open under that wording until a strike is caught.

### 6.2 The bench's own connections are closed to the driver's environment (duty 3)

Today `make.ts:109`, `logins.ts:153` and `logins.ts:190` hand the driver a connection string and a bound, so
`PGOPTIONS`, `PGAPPNAME`, `PGSSLMODE`, `PGSSLNEGOTIATION`, `PGCLIENT_ENCODING`, `PGREPLICATION` and `PGBINARY` of
the caller's shell reach them; piece 3 measured `PGSSLMODE=require`, `PGSSLNEGOTIATION=direct` and
`PGREPLICATION=database` each ending a connection — of the chain's logins; on the bench's own, `postgres` holds
REPLICATION, so that variable ends nothing: it turns the make's connection into a walsender that still answers, which
the proof sees by the new instance's walsender count (measured by the tests' hand: 0 plain, 190 planted). The chain's sessions were closed in piece 3
(`SAID_HERE_NOT_BY_THE_ENVIRONMENT`, `leftUnsaidBy`).

1. **One rule, in one place.** The bench package holds the one function that makes a driver configuration closed to
   the environment — from an address, a bound and the name the server is to see — and exports it. It answers every
   variable the driver would read for a session with a value said here, and refuses (a `RangeError` that does not
   say the address: it carries a password) an address that itself leaves its user, host, port or database unsaid.
   The bench's three connections and the chain's sessions are made through it; the chain no longer holds a copy of
   the rule. The chain's sessions keep their name (`dxb-foundation-chain`); the bench's say `dxb-foundation-bench`.
2. **Behaviour that must not move:** every line, exit code and refusal of the bench's and the chain's commands as
   their locked tests hold them; the 10-second bound; the chain's refusal of an address that leaves a part unsaid
   (its message as its tests pin it).
3. **Left open, said** (as piece 3 left them, `piece-3/SPEC.md` 384–385): `PGBINARY` — it reaches only a copy in
   the driver's parameters that its client never reads (the result format comes from the configuration object, which
   says none), so it changes nothing of a session; the proof is the client's own format; `NODE_PG_FORCE_NATIVE`; `PGPASSWORD` and
   `~/.pgpass` for an address without a password — the bench's addresses always say one. The tests' own in-process
   clients are not closed: `verify` gives a run `PATH` and `HOME` alone, and 13d's command gives the battery the same.
4. **The proof — "a case with a planted variable":**
   - on a real instance, by the real command, each of `PGSSLMODE=require`, `PGSSLNEGOTIATION=direct`,
     `PGREPLICATION=database` planted alone, and then all of the driver's session variables planted together
     (`PGOPTIONS` set to a value the server would refuse, `PGAPPNAME`, `PGCLIENT_ENCODING`, `PGBINARY` among them):
     `up` (or `fresh`) still answers `INSTANCE_UP`, and `logins` still answers `LOGINS_SET logins=4` — every one of
     the three connections is on the path of one of the two;
   - pure, through the package's export: with every one of those variables planted in the case's own process, a
     driver client built from the function's configuration holds none of the planted values (read from the
     client's own connection parameters, each expected value written out) — and the variables are put back;
   - the refusal of an address that leaves a part unsaid, a case per part; its message holds no part of the address.

### 6.3 A failed run leaves no instance — the test modules' cleanup is checked (duty 7)

Sixteen test files make an instance with `fresh` and end with
`afterAll(… command("down", DESTROY_MS).catch(() => undefined))`: a removal that failed is not seen.

1. **One helper** in `foundation/tests/bench/fixtures/` removes the instance and proves it gone: `down` must answer
   `INSTANCE_DOWN` or `INSTANCE_ABSENT` with exit 0, and `status` after it must answer `INSTANCE_ABSENT`; anything
   else — a refusal, a time-out, a foreign instance, a record left — is thrown, saying what the command said.
   **A cleanup that failed is a failure of the module**, so the lock's judge sees it red.
2. **Every module that makes an instance ends by that helper** in its `afterAll` — the sixteen of FACTS §4, counted
   again by whoever changes them (`command("fresh"` in a test file), none left on the unchecked form. The modules
   that hold the host lock and make and destroy in-process (`chain/on-the-bench`, `passes/on-the-bench`) are read:
   changed only if their removal's result is not checked. The modules' own last step ("down → INSTANCE_DOWN") stays.
3. **The proof:** (a) an instance standing and a step before the end thrown → after the helper, `status` says
   `INSTANCE_ABSENT`; (b) the removal refused (the host lock held by another, as `bench/instance.test.ts` already
   arranges) → the helper throws, naming `LOCK_REFUSED`; (c) no instance at all → the helper passes
   (`INSTANCE_ABSENT`); (d) no test file under `foundation/tests/` holds the unchecked form — a case that reads the
   files and names any that does.
4. **Not taken from the audit's B5, with the reason [lead]:** *a module-owned bench and secret state* — the bench
   is one fixed instance per machine (fixed ports, one state directory) by PLAN's design; owning it per module is
   another bench. *One ownership lock from `fresh` to `down`* — the host lock is a command's; the rule "one runner
   at a time" is the machine's, and 13d's command is the one runner. *The cluster's identity checked on the
   superuser helper's own session* — it would guard against an instance replaced under a running module, which the
   same rule excludes; the helper's check of the container's name and label stays. Each is named here so that the
   stage's audit (piece 14) may weigh it again.

### 6.4 The order of commits [lead]

The frame is empty (nothing new needs a stub: the export of 6.2.1 is new code, and its cases are red by a failed
import). **The tests** — one Opus 5.5 hand at max: the cases of 6.2.4 and 6.3.3, the helper, the sixteen modules;
committed alone after they are seen red for the right reason (6.3's own cases may be green: the helper is test-side
code and is its own proof). **The code** — another Opus 5.5 hand at max, `foundation/bench/src/` and
`foundation/chain/src/` only; the lead reads every line and sees the tests untouched. **Every lock made again once**
(those whose inputs did not change write the same bytes), one commit of lock files alone; then the typecheck and
`verify --all --rev HEAD`: eleven green, `owed=1`.

## 7. Part 13c — the contract: the auditor's read login

Written by the lead (session 6c5512de, Fable 5.2, 2026-12-07) from BUILD.md §6 "13" ("a read connection for the
stage's audit: a bench-only role that reads `os` whole and writes nothing, proved so"), PLAN.md §6, this file's §3
decisions 1 and 2, and FACTS §7. The role decides who may read and write: it is read with piece 12's care.

### 7.1 What it is

A login of the **bench's**, never of the chain's: no file under the chain's `db/` names it, the chain's commands
never make it, and it stands in none of the four expected texts. It is made on a standing instance by a call of
the bench's own, after the chain is up; 13d's command makes it after the texts are checked and shows, by its last
look, that this login is the only thing the texts then find outside the chain's.

- **Its name [choice]:** `dxb_bench_auditor` — not `os_…`: the chain's names are the chain's.
- **The call:** `node foundation/bench/src/cli.ts auditor` (`pnpm foundation:instance auditor`), under the host
  lock like `logins`. Answers `AUDITOR_SET role=dxb_bench_auditor sysid=<the instance's>`, exit 0. Refused as
  `logins` is refused, with its own word: `AUDITOR_REFUSED <reason>`, exit 6 — no instance standing
  (`no-instance`); the three schemas not all there (`no-chain`: there is nothing to read whole before the chain is
  up). `LOCK_REFUSED` and the target's refusals as every call.
- **Run again** it leaves one role, the same grants and a login that still comes in: it is the way the login is
  brought up to a chain that has grown.

### 7.2 What it may do — by grants named one by one **[lead]**

Not by membership in the platform's `pg_read_all_data`: that reads the whole database (the platform's own
schemas with it), and the auditor of the foundation is owed the foundation. Its reach is exactly:

1. `LOGIN`; not a superuser; none of `CREATEDB`, `CREATEROLE`, `REPLICATION`; a member of no role, and no role a
   member of it.
2. `USAGE` on the schemas `os`, `os_clock`, `os_chain`, and `SELECT` on every relation that stands in them when the
   call runs — tables, partitioned tables and their partitions, views, sequences if any.
3. **Every row, whatever a row policy says.** Three policies stand in the chain. Whether a login without
   `BYPASSRLS` reads every row of those tables is **measured first** by the tests' hand, on a real instance with a
   row planted that the policies hide from a plain login: the cases pin that the auditor reads it. The code may
   reach that by the attribute `BYPASSRLS` and by nothing wider; if the bench's installer cannot give the
   attribute, that is reported to the lead before any other way is built.
4. Nothing else: no `EXECUTE` on any function of the three schemas, no privilege on anything outside them beyond
   what `PUBLIC` holds on the platform, no default privilege, no ownership.

A relation the chain adds later is not read until the call is run again — said, and shown by a case.

### 7.3 Where its password lives

In a file of its own beside the logins' file in the bench's state directory (mode 700), by the same rules as
`the-logins-file.ts`: minted here (43 characters), written whole beside and renamed, `O_EXCL|O_NOFOLLOW`, mode 600,
fsynced; `{ sysid, role, password }`; read only when regular, this user's and mode 600; kept while it names the
same cluster, replaced when it names another; the server is sent a SCRAM verifier, never the password in a
statement. The package exports the one function that answers the auditor's address (as `loginConnectionString`
does for the four); the call's connections are made through `closedToTheEnvironment`. **No command prints the
password or an address that holds it, in a line, an error or a log** — a case plants a search for the file's
password in everything the call wrote.

### 7.4 The proof — "reads `os` whole and writes nothing, proved so"

On a fresh instance, the real chain up, by the real command, the auditor logged in over TCP with its own address
(through the one rule). Expected lists are written out in the tests from the chain's committed expected text
(`foundation/tests/snapshot/expected/real.snapshot.txt`: `os` — table `liveness`, view `realtime_messages`;
`os_clock` — 8 tables and 2 partitioned; `os_chain` — `ledger`; 7 functions; 1 enum), and one case holds that the
written-out list equals what the server's catalogue says stands in the three schemas, so a relation added to the
chain turns this proof red until it is named here.

1. **The call:** `AUDITOR_SET …`, exit 0; again → the same, the file's bytes unchanged, one role; each refusal of 7.1.
2. **Who it is:** the role's attributes and memberships of 7.2 items 1 and 4, each written out, read from the
   catalogue by the installer.
3. **It reads everything:** every relation of the list — its row count equals the count a superuser session sees,
   after a row is planted in each table that takes one (the row a policy hides among them); every function's
   definition, the enum's labels, every policy's text, every grant on the three schemas' objects.
4. **It writes nothing — one case per kind of write, each refused by the server with its SQLSTATE written out:**
   on every relation of the list `INSERT`, `UPDATE`, `DELETE`, `TRUNCATE` (the view `os.realtime_messages` among
   them — a write through it would reach the platform's table); in each of the three schemas `CREATE` of a table,
   a view, a function, a type; `ALTER` and `DROP` of each relation and function; `GRANT` and `REVOKE` on each;
   `EXECUTE` of each of the 7 functions; `COMMENT`, `CREATE POLICY`, `ALTER DEFAULT PRIVILEGES` for the owner;
   `SET ROLE` to each of the chain's five roles; `CREATE ROLE`, `CREATE SCHEMA`, `CREATE DATABASE`.
5. **Outside the three schemas it holds what `PUBLIC` holds and no more:** the sweep piece 7 uses for the chain's
   logins (`separation`'s C.2 — every relation, sequence and function outside) run for the auditor with the same
   expectations; what `PUBLIC` lets any login do on this platform that is a write of a kind (a temporary table, its
   own password, a setting of its own) is **measured, written out as a list in the test, and named in the Done
   note** — the contract does not pretend it away; nothing on that list touches the three schemas.
6. **A chain that grew:** a table made in `os` by the owner after the call is not read (42501); after the call
   again it is.
7. **The secret:** the file's mode, owner and shape; nothing the call printed holds the password; a file that
   names another cluster is replaced on the next call and the old password no longer comes in.
8. The chain's own proof does not move: after the auditor is made, the chain's logins behave as piece 5's tests
   hold them — one case that the four still come in and `os_reader` still holds nothing in `os`.

### 7.5 The order, and what is not touched **[lead]**

The tests live in a **new** directory, `foundation/tests/auditor/`, with fixtures of their own that may import the
standing fixtures and change none of them: no standing lock's input moves, so no lock is made again in this part —
the directory is locked in 13e as piece 13's own. **The frame** is the tests' need alone: nothing (the call is
refused today as a usage error, the export is read by name as in 13b). **The tests** by one Opus 5.5 hand at max,
committed alone, red for the right reason. **The code** by another, in `foundation/bench/src/` only; the lead reads
every line. Then the typecheck and `verify --all --rev HEAD` (eleven green, `owed=1`), and the new directory's
files run one by one.

### 7.6 What the tests' hand measured, and how this contract reads after it **[lead, 2026-12-07]**

The measurements are the tests' own (`foundation/tests/auditor/`, their comments and lists); where a sentence above
disagrees with them, this section holds.

1. **7.2 item 1, "no role a member of it"** cannot be had on this platform: a role the installer makes gives the
   installer one membership row in it — ADMIN, neither INHERIT nor SET, granted by the platform's superuser — and the
   installer cannot revoke it (42501). Piece 5 pins the same row on the chain's five. The contract is: that row and
   nothing beside it; no role takes the auditor's privileges by SET or by INHERIT.
2. **7.2 item 3.** No relation of the three schemas carries row security today; the chain's three policies stand on
   the platform's `realtime.messages`. The installer can give `BYPASSRLS`, and the auditor holds it: the foundation's
   company tables will carry policies, and "reads whole" must not depend on the day's policies. Proved on a table the
   owner adds in `os` with a policy that hides its row from a plain login. **Nobody reads through
   `os.realtime_messages`, the superuser included** (the view's owner holds INSERT alone on the platform's table):
   the auditor is shown to pass its own half — it is refused where the superuser is refused, not at the view.
3. **7.2 item 2.** The grants come from each object's owner (`os_owner` for `os` and `os_clock`, by `set role`;
   the installer for `os_chain`), none with a grant option.
4. **7.4 item 4.** A `GRANT` or `REVOKE` by the auditor on what it holds without the grant option ends in the
   server's warning (01007, 01006) and grants nothing: pinned as the warning and the ACL unchanged. `TRUNCATE` of
   the view fails for everyone (42809).
5. **7.4 item 5's sentence "nothing on that list touches the three schemas" is false, and is withdrawn.** On this
   platform ANY login — a bare one with no grant, so the chain's four as well — can: set its own default privileges
   in `os`, `os_clock` and `os_chain`; `create extension … schema os|os_clock|os_chain` for the platform's list of
   "privileged extensions"; `alter extension pgcrypto set schema os`; `drop extension pgcrypto`. The platform's
   extension gate lets every login do this, not the auditor's grants: the hand-made auditor answered every
   statement exactly as a login with no grant at all. The auditor's proof is therefore: **it can do what a bare
   login can do and nothing beyond it** — the list written out in the tests. **The reach itself is a finding
   against the foundation's separation, older than this part and not closed by it** — PLAN §12 already holds its
   row (left by piece 5, landing in stage 5: closed in the platform's configuration, or pinned by a case); 13c's
   measurement is added to that row, and the stage's audit weighs it; "writes nothing" is said of the auditor only together with this sentence until that row is closed.
6. **7.3, added:** the call's log lines hold neither the password nor its verifier (piece 5's rule for the four);
   the tests look for the password, the code keeps both out.
7. **A second call repairs:** it puts the role's attributes, its grants and its password's verifier back to this
   contract and takes away nothing it did not give — a widened auditor is not this part's to detect; 13d's last
   look is.
8. **For 13d (decision 1 of §3 is narrowed):** granting on `os_chain` turns the installer's own `default` grant
   lines into `stored` ones in the snapshot's text, so the last look finds more than lines that name the auditor.
   13d's contract writes the expected difference out whole, measured, and the texts are checked before the call.
9. No role-level `default_transaction_read_only`: it is no wall (a session sets it off) and it would make the
   auditor answer unlike the bare login the proof compares it with.
10. **The timeout struck three more times** during this hand's runs (21:25, 21:31, 21:35; a connect's 10 s bound,
    each on a run not repeated in the next try) — on an evening when other sessions worked on the machine, and
    without the witness running. §6.1 stands: 13d runs the witness beside every full run.

## 8. Part 13d — the contract: the command

Written by the lead (session ffc9c648, Fable 5.2, 2026-12-07 night) from PLAN.md §6 (stage 0, "13"), §7 ("Per
stage") and §12 (rows "Left by 6b, 6c" and "Left by 6c, 8"), this file's §2 row 13d, §3 decisions 4–6, §6.1, §7.6
items 7–8, FACTS §1 duties 1, 5, 6, 9, 10, 11 and §2, `piece-6b/SPEC.md` §7 and its B8, `piece-6c/SPEC.md` lines
308–310, `piece-8/SPEC.md` lines 296–301, the interim script `piece-8/evidence/real-upgrade.sh`, and the code read
where it decides (the bench's and the chain's `cli.ts`, `run.ts`, `outside/command.ts`, `snapshot/command.ts`,
`revision.ts` 1–40, the lock tool's `runner.ts` and `run.ts`). One part, not two: the upgrade is the same engine's
second leg, and a command that ran without it could not say its last word truthfully.

**Measured before this contract** (`piece-13/evidence/13d-measure.sh`, `.out`, `13d-measure/`;
`13d-real-upgrade-by-hand.out`), at `31225737`:
- A fresh instance's inventory holds 37,713 lines and **none marked `in`**.
- The clean real chain answers `SNAPSHOT_EQUAL lines=656`, `OUTSIDE_EQUAL lines=24`, `SEPARATION_EQUAL lines=234`;
  its rows text holds four rows (three of `os.liveness`, one of `os_clock.version`).
- **After `auditor`** the same three checks are red by exactly this: the snapshot's text loses 58 lines and gains
  74; the separation's loses 10 and gains 29; the outside text gains 2 and loses none; the rows text is the same
  bytes. Every lost line is a `grant` line that ends in ` default`, and the same line ending in ` stored` is
  gained — on every object whose ACL the platform had not stored before the auditor's grant (`os.liveness`,
  `os.realtime_messages`, `os_chain.ledger`, `os_clock.bam`, `queue_stats`, `subscription`, `warning`, the schema
  `os_chain`): wider than §7.6 item 8 said. The other gained lines all name the auditor: 16 in each text —
  `grant relation <each of the 13> to dxb_bench_auditor SELECT option f by <the relation's owner> stored`,
  `grant schema <each of the 3> to dxb_bench_auditor USAGE option f by <the schema's owner> stored` — and in the
  separation's text three more, in the outside's two (written out in 8.5). A second `auditor` call leaves the
  snapshot's bytes unchanged.
- **The real upgrade from today's anchor is green by hand** (`a32292c9…`, 11 files; `rows.sql` given; delivery
  `CHAIN_GREEN applied=0 standing=7 functions=2`; `SNAPSHOT_EQUAL`, `ROWS_KEPT rows=4`, `OUTSIDE_EQUAL`,
  `SEPARATION_EQUAL`) — the first kept run from this anchor (§4's third point is answered).

### 8.1 Where it lives — a departure from §5.7.1, with its reason **[lead]**

The command starts the bench's commands and the chain's, and it needs two things of the chain's in its own process
(`chainAt`, and the reading of an inventory's marks). The chain package already depends on the bench package; a
command inside `foundation/bench/` that imports the chain closes a circle between the two. The command is the top
of the foundation's packages, not a part of the lowest one. So:

- **A package of its own:** `foundation/bench-command/` — `@dxb-foundation/bench-command`, depending on
  `@dxb-foundation/bench` and `@dxb-foundation/chain`; the lock tool and the test runner it starts as programs.
- **The root script moves once:** `foundation:bench` = `node foundation/bench-command/src/cli.ts`.
  `foundation/bench/src/command/cli.ts` is removed. §5.7.1 called the old path final to save a round of locks; the
  round is paid here, once — every lock is made again after the code (8.8), none with `--anew`: an input changed.
- The bench package gains nothing of the command's; what the command needs of the bench or the chain that their
  `index.ts` does not yet export is exported there by the code's hand, named in its report.

### 8.2 The call, the answers, the exit codes

`node foundation/bench-command/src/cli.ts` — the whole. `… --only proof` — the real chain's proof alone (steps 02
to 25 of 8.4). Any other words: `usage: cli.ts [--only proof]`, exit 2. **No other flag and no environment
variable changes a step, a path, a bound or a verdict.**

Every line the command says is on stdout, one per event; children's output goes to files (8.3).

- First: `BENCH_ON git=<version> node=<version> pnpm=<version|absent>` (decision 4 of §3: no minimum is named);
  `BENCH_REV rev=<HEAD's full id> tree=<clean|differs>`; `BENCH_RUN dir=<the run's directory>`.
- Per step, when it ends: `BENCH_STEP <nn> <name> <ok|red> seconds=<s.s> said=<what judged it, on one line>`.
- Last, on every path that started a step, in this order: `BENCH_WITNESS answered=<n> slowest_ms=<n>
  timeouts=<n> lag_max_ms=<n>`; `BENCH_INSTANCE removed=<INSTANCE_DOWN|INSTANCE_ABSENT> status=INSTANCE_ABSENT`,
  or `BENCH_INSTANCE removal-failed said=<…>`; then the verdict — **the last line of stdout on every path**:

| Verdict | Exit | When |
|---|---|---|
| `BENCH_GREEN rev=<id> steps=<n> seconds=<n>` | 0 | the whole ran, every step `ok`, the removal proved |
| `BENCH_PROOF_GREEN rev=<id> tree=<clean\|differs> steps=<n> seconds=<n>` | 0 | `--only proof`, the same |
| `BENCH_RED step=<name> said=<…>` | 1 | the first step that failed; `step=removal` when all were `ok` and the removal was not proved |
| `BENCH_REFUSED <reason>` | 2 | before any step: `no-repository` (HEAD cannot be read), `tree-differs`, `instance-stands` |
| `BENCH_STOPPED signal=<SIGINT\|SIGTERM> step=<name>` | 130 / 143 | told to stop |

- **`BENCH_GREEN` is said by the whole alone.** No path of `--only` says it.
- **The whole judges a revision:** it refuses (`tree-differs`) when `git status --porcelain --untracked-files=all
  -- foundation db package.json pnpm-lock.yaml pnpm-workspace.yaml` prints anything — the battery runs the working
  tree and the locks judge HEAD, and a green of two different things is a green of nothing. `--only proof` runs on
  a tree that differs and says so in its lines (`tree=differs`): it is how a piece's author tries a chain file
  before the commit.
- **It never removes an instance it did not make:** `status` is asked first; anything but `INSTANCE_ABSENT` is
  `BENCH_REFUSED instance-stands`, and nothing is started or removed. Instances are made with `up`, never `fresh`.

### 8.3 What it runs with, and what it keeps

- **Every program is started with an argument array, no shell, never through `pnpm`** (duty 9), from the
  repository root, in a process group of its own, with `PATH` and `HOME` (this user's, from the password database)
  and nothing else of the caller's — the battery too (§6.2.3). git alone is given, beside them, the variables the
  chain's own git is given (`revision.ts`), and `--no-replace-objects`. A program still running at its bound is
  stopped with its whole group and its step is red.
- **Bounds [choice, each at least three times the longest time the step was seen to take]:** the typecheck 300 s;
  `up` 240 s; `down`, `status` 120 s; `chain up`, each text, `auditor` 120 s; git and the rows' giving 60 s; the
  battery 5,400 s and the locks 5,400 s, until the command itself has timed one whole run of each.
- **The run's directory:** `<the bench's state directory>/runs/<UTC yyyymmdd-hhmmss>-<the first 12 of rev>/`,
  mode 700, made by the command and never removed by it. It holds each started program's stdout and stderr under
  its step's number and name; the texts the proof keeps (8.4, by the names given there); `witness.log`; and
  `lines.txt`, the command's own lines. **Nothing in it is a secret:** no command it starts prints a password or
  a verifier (pieces 5 and 13c pin that), and the command reads neither `logins.json` nor `auditor.json`.
- **The witness** (§6.1): from before the first instance is made until after the last removal, in the command's
  own process — so that it cannot outlive it — every 500 ms: a TCP connect to the bench's database port, a startup
  message for a login that does not exist, the time to the server's first byte, bounded at 10 s; one line per try
  in the form of `evidence/13b-timeout/probe.mjs` (time, state, `tcp=`, `first=`, `load=`, `lag=`). It reads no
  secret and logs in to nothing. **It judges nothing:** its summary is a line of the run, never a verdict.
- **`down` is not changed and `logins.json` / `auditor.json` are not removed [lead]:** each names a cluster by its
  identity; once that cluster is gone the file's passwords open nothing, and the next call replaces the file
  (pieces 5, 13c). A second path that deletes files in the state directory would be more risk than the stale file.

### 8.4 The steps, in order — the first that fails ends the run

`<T>` is `foundation/tests` of the judged repository; `<run>` the run's directory. "→" is what must be said: a
last stdout line that begins so **and** exit 0; anything else is red.

| nn | name | what is started | → |
|---|---|---|---|
| 01 | `typecheck` | the root's `node_modules/.bin/tsc -p foundation/tsconfig.json` | exit 0 |
| 02 | `clean-up` | bench `up` | `INSTANCE_UP ` |
| 03 | `clean-inventory` | chain `inventory`; kept as `<run>/clean.fresh.inventory.txt` | exit 0, an inventory, **no line marked `in`** (8.6) |
| 04 | `clean-chain` | chain `up` | `CHAIN_GREEN ` |
| 05 | `clean-snapshot` | chain `snapshot --check <T>/snapshot/expected/real.snapshot.txt` | `SNAPSHOT_EQUAL ` |
| 06 | `clean-outside` | chain `outside --before <03's file> --check <T>/outside/expected/real.outside.txt` | `OUTSIDE_EQUAL ` |
| 07 | `clean-separation` | chain `separation --check <T>/separation/expected/real.separation.txt` | `SEPARATION_EQUAL ` |
| 08 | `clean-rows` | chain `rows`; kept as `<run>/clean.rows.txt` | exit 0 |
| 09 | `auditor` | bench `auditor` | `AUDITOR_SET role=dxb_bench_auditor ` |
| 10 | `look-snapshot` | chain `snapshot`; kept as `<run>/look.snapshot.txt` | exit 0 |
| 11 | `look-outside` | chain `outside --before <03's file>`; kept as `<run>/look.outside.txt` | exit 0 |
| 12 | `look-separation` | chain `separation`; kept as `<run>/look.separation.txt` | exit 0, **and the three texts explained** (8.5) |
| 13 | `look-rows` | chain `rows --kept <08's file>` | `ROWS_KEPT ` |
| 14 | `clean-down` | bench `down`, then `status` | `INSTANCE_DOWN`, then `INSTANCE_ABSENT` |
| 15 | `upgrade-from` | `<T>/upgrade/real/from.txt` read: a full commit id and a newline; `git merge-base --is-ancestor <from> HEAD`; `chainAt(<repository>, <from>, <run>/from)` | each holds; said `from=<id> files=<n>` |
| 16 | `upgrade-up` | bench `up` | `INSTANCE_UP ` |
| 17 | `upgrade-inventory` | chain `inventory`; kept as `<run>/upgrade.fresh.inventory.txt` | as 03 |
| 18 | `upgrade-chain-at-from` | chain `up --root <run>/from` | `CHAIN_GREEN ` |
| 19 | `upgrade-rows-given` | chain `rows`, kept as `<run>/at-from.rows.txt`; when `<T>/upgrade/real/rows.sql` stands, its bytes given to `psql` in the bench's database container as the platform's superuser, `ON_ERROR_STOP` on; chain `rows` again, kept as `<run>/before.rows.txt` | every program exit 0; with a rows file, **the rows seen given**: the second text differs from the first; without one, said `rows=none` |
| 20 | `upgrade-chain` | chain `up` | `CHAIN_GREEN ` |
| 21 | `upgrade-snapshot` | as 05 | `SNAPSHOT_EQUAL ` |
| 22 | `upgrade-rows-kept` | chain `rows --kept <run>/before.rows.txt` | `ROWS_KEPT ` |
| 23 | `upgrade-outside` | chain `outside --before <17's file> --check …/real.outside.txt` | `OUTSIDE_EQUAL ` |
| 24 | `upgrade-separation` | as 07 | `SEPARATION_EQUAL ` |
| 25 | `upgrade-down` | as 14 | as 14 |
| 26 | `battery` | `foundation/tests/node_modules/.bin/vitest run --config foundation/tests/vitest.config.ts` | exit 0 |
| 27 | `locks` | `node foundation/lock/src/cli.ts verify --all --rev HEAD` | `LOCKS_GREEN ` |

- **The verdict on a database is the snapshot's** (PLAN §12, "Left by 6c, 8"): `CHAIN_GREEN` ends no proof — each
  `chain up` on the delivery root is followed by its snapshot check before its instance is removed, and a
  snapshot that is red makes the command red whatever the chain said.
- **The rows are "seen given" by their effect, not by their words [lead]:** the interim script looked for three
  words of today's file; a later piece replaces that file, and the command must not know its content.
- **The database container is found, never named twice:** by the project's label and the bench's own names (as
  `foundation/tests/snapshot/fixtures/superuser.ts` does it), seen to be the bench's before anything is started in it.
- **`from.txt` moved** is the lead's rule (6b's B8: accepted only with the upgrade from the old `from` shown red
  or the reason recorded; never after the first database that is not disposable). The command shows `from=` in
  its step line so that a move stands in every run's record; it judges none.
- **The removal** (decision 6 of §3): after the last step, after the first red step, after a program that could
  not be started, and when told to stop — bench `down` must answer `INSTANCE_DOWN` or `INSTANCE_ABSENT` with exit
  0 and `status` after it `INSTANCE_ABSENT`. After the battery and the locks it is asked again: whatever they left
  standing is this run's. A removal is never cut short: told to stop a second time while it runs, the command
  finishes it. A removal not proved is `removal-failed` in the instance's line, and a red run.
- **Told to stop** (SIGINT, SIGTERM): the running program's group is stopped, no step starts after it, the
  removal runs, the lines of 8.2 are said, exit 130 or 143. Killed outright it can do nothing: the next run
  refuses (`instance-stands`) and `pnpm foundation:instance down` heals it — said, not hidden.
- No test of this part, and no step of the command, starts the command's own whole from inside the battery: the
  battery holds this part's tests (8.7), and they run the proof alone.

### 8.5 The last look — what the texts may say once the auditor stands

Pure, exported, judged on the three texts of steps 10–12 against the three committed texts (which steps 05–07
have just shown equal to the database before the call). `E` and `A` are the lines of a committed text and of its
look. **The look is explained when all of this holds, and red by each line that breaks it — never cut short:**

1. Every line of `E` that `A` lacks is a `grant` line ending in ` default`, and `A` holds the same line ending in
   ` stored` — and the object it names carries one of the auditor's lines of item 2.
2. In the snapshot's and the separation's text the auditor's lines are **exactly**: for every `relation` line of
   the committed snapshot, `grant relation <its name> to dxb_bench_auditor SELECT option f by <its owner>
   stored`; for every `schema` line, `grant schema <its name> to dxb_bench_auditor USAGE option f by <its owner>
   stored`. None missing — this is the reading that the auditor holds SELECT on every relation of the three
   schemas (13c's note for 13d) — and none beside them.
3. The separation's text holds, beside those, exactly: `member dxb_bench_auditor has postgres admin t inherit f
   set f by supabase_admin`; `power dxb_bench_auditor passes-row-security by attribute`; `role dxb_bench_auditor
   super f inherit t createrole f createdb f login t replication f bypassrls t connlimit -1 validuntil -`.
4. The outside text loses nothing and gains exactly: `added row pg_auth_members role membership membership of
   role postgres in role dxb_bench_auditor`; `added row pg_authid role dxb_bench_auditor`.
5. Every other line of `A` stands in `E`, and **no line of any look names the auditor outside items 2–4** — as
   a grantee of anything else, as a grantor, as an owner, as a member of a role or a role with a member, in a
   default ACL. A widened auditor is found here (§7.6 item 7).
6. A name or an owner the committed text does not let the look read with certainty (a space in it) makes the look
   red; it is never guessed. A name is carried as the text spells it, never unescaped and spelled again.

The role's name comes from the bench package, not from a second spelling in the command. The chain's four
committed texts never hold the auditor, and nothing here writes one.

### 8.6 An inventory's marks

Whether a text is an inventory, and how many of its lines are marked `in`, is the chain package's reading — the
form's spelling lives in `foundation/chain/src/outside/text.ts` alone. The package exports one pure function for
it (its name the code's hand's; the tests read it by the name this contract gives: **`inLinesOf(text): number`**,
throwing on a text that is no inventory). A fresh inventory with one line marked `in` — a `row`, an `owner` or an
`acl` — is red at its step, said `in-lines=<n>`; a text that is no inventory is red, said `no-inventory`.

### 8.7 The package's contract, and the proof

`@dxb-foundation/bench-command` exports, whole:

```ts
export type Called = { file: string; args: readonly string[]; timeoutMs: number; input?: string | Buffer; env?: Readonly<Record<string, string>> };
export type Ran = { code: number; stdout: string; stderr: string };   // a program that did not run, or did not end by itself within its bound, is thrown
export type WitnessSummary = { answered: number; slowestMs: number; timeouts: number; lagMaxMs: number };
export type Witness = { stop(): Promise<WitnessSummary> };
export type World = {
  programs: string;                       // the repository whose commands are started — the command's own
  repository: string;                     // the repository whose HEAD, history and committed texts are judged — the same directory in the command
  runs: string;                           // under it the run's directory is made
  start(called: Called): Promise<Ran>;
  witness(logFile: string): Witness;
  say(line: string): void;
};
export type Ended = { line: string; exit: number };
export function theBenchCommand(world: World, only?: "proof"): Promise<Ended>;   // says every line through world.say, the verdict last; `line` is the verdict
export function toldToStop(signal: "SIGINT" | "SIGTERM"): void;                  // what the CLI's signal handlers call
export function theRealWorld(): World;                                           // what cli.ts gives
export function startClosed(programs: string): World["start"];                   // 8.3's starter
export function theWitness(logFile: string, at?: { host: string; port: number; everyMs?: number; boundMs?: number }): Witness;
export function theLook(committed: Texts, looked: Texts, auditor: string): string[];   // the lines that break 8.5; none when explained
export type Texts = { snapshot: string; outside: string; separation: string };
export function wordsOf(argv: readonly string[]): { only?: "proof" } | undefined;        // undefined: the usage line
```

`cli.ts` is `wordsOf`, `theBenchCommand(theRealWorld(), …)`, the two signal handlers, the last line and the exit
code, and nothing else. **The seam is `World`, never a flag or a variable of the command.**

**How a program is named to `start` [lead]:** a `.ts` command as `file` = the running node's own executable and
its first argument the command file's absolute path under `programs`; `tsc` and `vitest` by their absolute paths
under `programs`; `git`, `docker` and `pnpm` by name, found on `PATH`. The working directory of every program is
`programs` (it is the starter's, not the caller's). Of `programs`: the commands, the typecheck, the battery, the
locks. Of `repository`: HEAD and its history, the tree's state, `from.txt`, `rows.sql`, and the committed texts —
each given to a command as an absolute path. The delivery `chain up` takes no `--root`: the chain it applies is
the one beside the command's own file. In the command the two directories are one.

**What the words after `said=` are, where this contract fixes them:** `in-lines=<n>`; `no-inventory`;
`rows-not-seen-given`; `rows=none`; `from=<id> files=<n>`; `from-malformed`, `from-not-an-ancestor`,
`from-unknown`; for a judged program, its own last stdout line, or `exit=<n>` when it printed none, or
`did-not-end` at its bound.

The tests live in a **new** directory, `foundation/tests/bench-command/` (piece 13's own, locked in 13e), with
fixtures of their own that may import the standing fixtures and change none of them.

**A. Without the bench** — a made `World`: a `start` that answers each program from a script the case writes and
records what was started (git alone really run, on a throwaway repository the case makes, as
`upgrade/fixtures/a-repository.ts` does); a witness that records its start and stop; a temporary `runs`.
1. The whole, green: the programs started — every one, in order, with its exact arguments, written out; the
   lines of 8.2 in their order; `BENCH_GREEN rev=<the repository's HEAD>`, exit 0; the kept texts in the run's
   directory under 8.4's names.
2. `--only proof`: steps 02–25 alone, `BENCH_PROOF_GREEN`; no script of any case brings `BENCH_GREEN` out of it.
3. **Every step in turn made red, three ways** — the right exit with a wrong last line, the right last line with
   a wrong exit, a program that did not end: `BENCH_RED step=<that step>`, exit 1, no step started after it, the
   removal started after it, the witness stopped.
4. PLAN §12's first case: an inventory with one line marked `in`, of each of its three kinds, on each leg → red
   at that step, `in-lines=1`; a text that is no inventory → red.
5. PLAN §12's second case: `chain up` green and its snapshot red → `BENCH_RED step=clean-snapshot` (and
   `upgrade-snapshot`); on a green run every delivery `chain up` is followed by its snapshot check before a `down`.
6. The upgrade's rules: `from.txt` not a full id and a newline; not an ancestor; a revision git does not know →
   red at `upgrade-from`, each said; `chain up --root` given the directory `chainAt` wrote, a file's bytes those
   of the `from` commit; with a rows file: given with `ON_ERROR_STOP`, a giving that changes nothing → red
   (`rows-not-seen-given`), a refused giving → red; without one: `rows=none` and steps 20–24 still run.
7. The removal: not proved after an all-green run → `BENCH_RED step=removal`; started after a red step, after a
   program that could not be started, after a stop; asked again after the battery and the locks.
8. The refusals: an instance standing, or a foreign one → `BENCH_REFUSED instance-stands`, exit 2, **`down` never
   started**; a tracked file changed, and an untracked file under `foundation/`, each → `tree-differs` for the
   whole, `tree=differs` and a run for `--only proof`; no repository → `no-repository`.
9. The stop: told to stop while a step's program runs → that program stopped, no later step, the removal whole
   (a second signal during it cuts nothing), `BENCH_STOPPED signal=… step=…`, exit 130 and 143.
10. The verdict is the last line said on every path of cases 1–9.
11. `theLook`: **the measured pair is explained** — the three committed texts and the three looks of
    2026-12-07, copied into the tests' fixtures from `piece-13/evidence/13d-measure/` (`clean.*` and `audited.*`,
    the copies never the live texts, so that a chain that grows does not move this case); and each of these,
    planted alone, is red by its own line: the auditor given another privilege on a relation; SELECT with the
    grant option; a relation without its line; a schema without its line; a flip on an object that carries no
    line of the auditor's; a line gone that is not a flip; ` stored` become ` default`; a line added that names
    another role; the auditor as a grantor; as a member of `os_owner`; `os_owner` as a member of it; its `role`
    line with `super t`, and with `createrole t`; a default-ACL line that names it; a third outside line; an
    outside line gone; a relation whose name holds a space.
12. `inLinesOf`: none, one of each kind, several; `out` lines not counted; no inventory → throws.
13. `startClosed`, really started: a child sees `PATH` and `HOME` alone, with variables planted in the case's own
    process (a `PG…` one among them) and put back; `env` adds what it names and nothing else; the working
    directory; `input` reaches the child; a program over its bound is stopped with what it started and the call
    throws; a program that is not there throws.
14. `theWitness`, against servers the case makes on a free local port: one that answers → `ANSWERED` lines and
    the summary's count; one that accepts and says nothing → a timeout at the bound the case gives; a closed port
    → an `ERROR_` line and no throw; `stop` ends it and the case's process is held open by nothing of it.
15. `wordsOf`: none; `--only proof`; `--only`; `--only battery`; a word after; another flag.

**B. On a real instance** — one module, ended by 13b's helper; `theBenchCommand(world, "proof")` in the case's
own process with the real `start` and the real witness, `programs` the candidate, `repository` a throwaway one
the case makes: the candidate's own chain (`db/`) and its committed texts copied in and committed, a second
commit on top, `from.txt` naming the first — so the upgrade's leg is real and thin (the two chains equal), as the
real one is today; the candidate's `rows.sql` beside it.
1. Green: `BENCH_PROOF_GREEN`, exit 0; the three looks stand in the run's directory and `theLook` explains them
   against the live committed texts; `witness.log` holds answered tries; `status` after it `INSTANCE_ABSENT`.
2. **A failed run leaves no instance:** one line of the repository's committed snapshot changed →
   `BENCH_RED step=clean-snapshot`, exit 1, `status` `INSTANCE_ABSENT`.
3. Told to stop while the instance is being made (a child process that runs the proof, as
   `bench/fixtures/a-module-run-by-itself.ts` starts one; SIGTERM once `clean-up` has started) → exit 143,
   `BENCH_STOPPED`, `INSTANCE_ABSENT`, no container left that carries the project's label.
4. An instance standing before the call → `BENCH_REFUSED instance-stands`, and the same instance still stands.

**Never a locked test, the command's own run** (6b §7: a lock's clean copy has no history): the real proof from
the real `from.txt`, and the whole. The lead runs `pnpm foundation:bench --only proof` and then the whole at the
code's commit; their run directories are 13d's evidence. Until 13e the whole is expected to end
`BENCH_RED step=locks said=LOCKS_RED pieces=11 red=0 owed=1`: piece 13's own lock is 13e's.

### 8.8 The order **[lead]**

1. **The frame** — the lead's, one commit: the package's `package.json`; `src/cli.ts` saying `BENCH_NOT_BUILT`,
   exit 1; the root script's new text; the old stub removed; `foundation/tsconfig.json` and
   `foundation/tests/package.json` knowing the package; the workspace's lock file. From here every lock is red
   (`scripts-changed`) until step 4.
2. **The tests** — one Opus 5.5 hand at max, `foundation/tests/bench-command/` alone; committed alone, red for
   the right reason (the package exports none of 8.7's names; `inLinesOf` is not exported).
3. **The code** — another Opus 5.5 hand at max: `foundation/bench-command/src/`, the exports it needs in
   `foundation/bench/src/index.ts` and `foundation/chain/src/` (8.6); the lead reads every line and sees
   `git diff <tests' commit> -- foundation/tests/` empty; committed alone.
4. **Every lock made again once**, one commit of lock files alone; then the proof alone, then the whole, as one
   background chain with the lead's reading between them.

### 8.9 What the tests' hand measured and fixed, and how this contract reads after it **[lead, 2026-12-08]**

The tests are `foundation/tests/bench-command/` at `8e5a3ef9` (423 cases); where a sentence above leaves a thing
open, the tests' reading and this section hold.

1. **How a program is stopped — measured, and 8.3 is corrected.** A stop that kills the running `up` outright
   leaves an instance: the bench's `up` starts its make in a group of its own, the make outlives the kill and
   keeps the host lock, and the removal's `down` is refused (`LOCK_REFUSED`; `status` then says
   `INSTANCE_FOREIGN`). So, at a bound and when told to stop alike: **the program's group is sent SIGTERM and the
   command waits for it to end** — the bench's own commands then stop in order and remove what they made — and
   SIGKILL follows only when the group has not ended after a grace of 200 s (longer than the make's own bound).
   The removal starts only after the stopped program has ended.
2. **The starter's refusals:** it rejects with an `Error` whose message is exactly `did-not-end` (stopped at its
   bound) or begins `did-not-run` (it could not be started).
3. **A started program's files** in the run's directory: `<nn>-<name>.<k>.stdout` and `.stderr`, `<k>` its place
   among every program its step started (git and docker counted), from 1; the removal's `removal.<k>.*`.
4. **`seconds=`:** in a step's line digits, a dot and one digit; in the verdict a whole number.
5. **The witness's summary:** `answered` the `ANSWERED` tries; `slowestMs` the largest `first=` among them, 0
   when none; `timeouts` the `TIMEOUT_*` tries; `lagMaxMs` the largest `lag=`.
6. **Readings taken:** the removal is one `down` and then `status` after the last step of the mode, on every
   path (after step 27 in the whole: "asked again" is that one asking); the witness starts before the first
   step's first program; the first program of a step that fails ends the step; a step judged by its exit alone
   (01, 08, 10, 11, 26) is not red by a last line — what it kept is judged where it is used (12, 13);
   `BENCH_REV` is said whenever HEAD can be read, also before a refusal.
7. **Added by the lead, no case holds them — for piece 13's one audit:** told to stop between two steps, the
   verdict names the step that would have started; told to stop during the removal of a run whose steps were all
   `ok`, the removal finishes and the verdict is `BENCH_STOPPED … step=removal` — a run told to stop is never
   green; `pnpm --version` ending non-zero is `pnpm=absent`; the run's directory is made exclusively, and a name
   that already stands gets `-2`, `-3`, …; at step 19 each `rows` answer must be a rows text (its first line) or
   the step is red (`no-rows-text`) — the tests' hand found that garbage with exit 0 would read as "seen given".
8. **Not tested, said:** that the command reads neither `logins.json` nor `auditor.json` (not observable from
   outside; the lead reads the code for it); the witness's default bound of 10 s.

## 9. What the piece's one audit changed — the contract of the fixes **[lead, 2026-12-08]**

Written by the lead (session d0863605, Fable 5.2) from the two blind passes of 2026-12-08 over 13a–13d — `SOL.md`
(GPT-6.2 Sol, xhigh: A 7 · B 14 · C 1) and `fable-audit.md` (Fable 5.2, high: A 1 · B 12 · C 3), beside this file.
Where a sentence of §5–§8 disagrees with this section, this section holds. One pass: nothing here is audited again;
the lead verifies each finding's own case. `S` = Sol's number, `F` = Fable's.

**Measured for this section** (2026-12-08, a throwaway instance, `evidence/13-fix-measure.out`): bench `up` while an
instance stands answers `INSTANCE_STANDS`, exit 3; an inventory taken after the chain is up is accepted by
`outside --before` (945 lines marked `in`); `outside --before <that inventory>` right after `auditor` is the form's
first line and exactly the two lines of §8.5 item 4, and the same bytes after a second `auditor`.

### 9.1 The command (13d) — taken

1. **One revision (S A01, F A1).** Step 27 is `verify --all --rev <the opening's full id>`, never the word `HEAD`.
   After the removal, when every step was `ok`: `git rev-parse HEAD` and the opening's status question are asked
   again (through `start`, git's bound). HEAD moved → `BENCH_RED step=revision said=head-moved`, in both modes; in
   the whole, a tree that now differs → `BENCH_RED step=revision said=tree-differs`. **Left, said:** a change made
   and undone inside the run is not seen; the installed `node_modules` are trusted by the battery (the locks judge
   clean copies with an install of their own).
2. **Not this run's (S A02).** A bench `up` that answers `INSTANCE_STANDS` is red at its step, and the run then owns
   no instance: no `down` is started, the instance's line is `BENCH_INSTANCE not-this-runs said=INSTANCE_STANDS`.
   An instance replaced under a running command by a second runner stays excluded by the machine's rule (§6.3.4).
3. **A program that leaves something running (S A03).** After a program ends by itself its group is asked (signal
   0): members left → the group is stopped as §8.9 item 1 stops one, and the step is red, `said=left-running`. A
   group that still stands 10 s after SIGKILL: the starter rejects with `did-not-die`, the step is red by that
   word. **Not taken:** a grandchild in a group of its own cannot be followed without a control group — the one
   known case, the bench's make, ends in order on SIGTERM (§8.9 item 1) and is waited for by 6 below; `stop.ts`
   serving several runs in one process — the command is one run per process.
4. **The anchor inside the bounds (S A04).** `chainAt` is not called in the command's process: the package gains a
   program of its own, `src/chain-at.ts` (`<repository> <from> <out directory>`; says `CHAIN_AT files=<n>`, exit 0),
   started through `start` at git's bound and kept among step 15's programs. `git rev-parse --verify
   <from>^{commit}` must answer `<from>` itself — anything else is `from-not-a-commit`. The stop is asked before
   every program a step starts (the opening, 15 and 19 among them). `BENCH_REV` is said whenever `rev-parse`
   answered, also when a stop arrived right after it.
5. **The last resort (S A05, F B5).** From the moment a run directory stands, one boundary holds the run: a throw
   nobody expected does not skip the removal (when the run may own an instance), the lines of §8.2 are said as far
   as they are known, and the verdict is `BENCH_RED step=<the step that ran, or command> said=threw <the error's
   first line, one line, at most 200 characters>`, exit 1. `cli.ts` turns a rejection of `theBenchCommand` into
   that same last line and exit 1. §8.2's table gains `BENCH_REFUSED no-run-directory` (it was said and not
   listed). **Precedence, stated:** a run already red stays red — `BENCH_RED` names its first red step, exit 1 —
   when it is told to stop afterwards.
6. **The removal waits for the host lock (F B1)** — built only after its measurement: bench `up` killed outright
   mid-make (SIGKILL to the command's group, the make living on with the host lock), then `down` given
   `DXB_FOUNDATION_LOCK_WAIT=200` → `INSTANCE_DOWN` and `status` `INSTANCE_ABSENT`. If so: the removal's `down`
   (and no other program) is started with that variable through `Called.env`, its bound 320 s. If not: reported to
   the lead with what happened, nothing built.
7. **SIGHUP is a stop (F B2):** `BENCH_STOPPED signal=SIGHUP step=…`, exit 129.
8. **The look reads what the auditor's call itself changed outside (S A06).** Step 09 starts chain `inventory`
   first — kept as `<run>/before-auditor.inventory.txt`; it must be an inventory, its `in` lines are not judged —
   then bench `auditor`. Step 11 starts its program of today and then `outside --before
   <run>/before-auditor.inventory.txt`, kept as `<run>/look.outside-since.txt`. Step 12's look holds, beside §8.5:
   **that text is the form's first line and exactly item 4's two lines.** `theLook`'s looked texts gain
   `outsideSince`. The step numbers do not move.
9. **The look and a chain that grows (S B04, F B3).** A `relation` line of the composite kind owes no line of the
   auditor's and may carry none. On one object the grant lines flip from ` default` to ` stored` all together or
   not at all — a part flipped is red. **Kept on purpose:** a fourth schema in the snapshot is red at the look —
   the auditor's reach is three named schemas (§3 decision 2), and a fourth is a decision, not growth.
10. **A step judged by its exit alone says no line of what it kept (F B4):** steps 08, 10, 11 say
    `said=kept=<the file's name> lines=<n>`.
11. **One node, and the lock runner's guards (F B6, F B7).** The typecheck and the battery are started as the
    running node's own executable with the tool's script (`node_modules/typescript/bin/tsc`,
    `foundation/tests/node_modules/vitest/vitest.mjs`), not through a `.bin` shim that finds a `node` on `PATH`.
    The battery's arguments gain `--allowOnly=false --retry=0 --expect.requireAssertions`, as the lock's runner
    says them.
12. **Exact words (S B01).** `status`, the removal's `down` and `status`, and steps 14 and 25 are judged by a last
    line equal to the word, not beginning with it.
13. **The rows seen given (S B02).** Both answers of step 19 are read by the chain's own strict reader of a rows
    text (exported by the chain package for this), and "seen given" is a difference in what they hold, not in
    their bytes.
14. **A record that was not kept (S B03).** A program's output file, `lines.txt` or `witness.log` that could not
    be written is counted, never thrown; a run otherwise green with one lost is `BENCH_RED step=records
    said=not-kept=<n>`.
15. **Cases owed before 13e locks the directory (F B12, S B11–B13):** the five rules of §8.9 item 7; every item
    above; through the real `cli.ts` — the usage line, a stop, a throw; red and then told to stop; the run
    directory's name tried up to `-100` (said: the 100th taken name is `BENCH_REFUSED no-run-directory`). And the
    tests' own weak places: a `said=` the fixtures compute from the output they judge is written out
    (`fixtures/the-ways.ts`); the stand-in chain answers a malformed kept text as the real one does; "the
    container is looked at first" is held by the `docker inspect` call itself; the real-instance proof holds one
    expectation the product's own functions do not compute.

### 9.2 The auditor's login (13c) — taken

1. **`AUDITOR_SET` is said after a read-back (S A07).** Before it answers, the call reads the catalogue: the
   role's attributes are §7.2's — and now also put back on every call: `INHERIT`, no connection limit, no
   `VALID UNTIL` —, `USAGE` stands on the three schemas and `SELECT` on every relation of them that takes one,
   each granted to the auditor. Anything else: `AUDITOR_REFUSED not-granted`, exit 6, nothing said of which
   object in the line (the log names it). Cases: a relation in `os` owned by another role; a role left with
   `VALID UNTIL`; the real `cannot-log-in` answer (its line, exit 6, no secret).
2. **`BYPASSRLS` outside the three schemas (S B06, F B11).** One case writes out the list of relations outside
   them that carry row security and that a bare login may read — as the server says it today — and holds that the
   auditor reads there what the bare login reads, row for row. The Done note's sentence is amended to say so.
3. **Not taken (S B05):** the state directory's own identity and a file changed between two openings — the
   directory is this user's, mode 700; who can change a file there can read it. A verifier whose transaction
   fails after the file was published is repaired by the next call, and the call's last step (the login itself)
   refuses meanwhile (`cannot-log-in`).

### 9.3 The one rule (13b) — taken

1. **An address is read as the driver reads it (S B07, F B8).** `closedToTheEnvironment` refuses (the same
   `RangeError`, naming words and never values): a scheme that is not `postgres:` or `postgresql:`; a query word
   given twice; a query word the rule itself answers (the hand reads `pg` 8.22.0 and `pg-connection-string`
   2.14.0 in `node_modules` and writes the list out in the code and in the cases — `application_name`, `options`,
   `replication`, `client_encoding`, `sslnegotiation` among them), empty or not. Cases for each, and for the
   chain's own refusal of such an address through its real command, **its words pinned**. That the server sees
   `dxb-foundation-bench` and `dxb-foundation-chain` is read once from `pg_stat_activity` in a case.
2. **The reader of unchecked removals (S B10, F B9)** also knows `makeInstance` and `theBenchCommand` as makers,
   and names a call of the proving helper that is neither awaited nor returned. What it still cannot see is said
   in its own header (a wrapper, a computed name, a rejection kept in a variable): it reads spellings, and the
   proof that a failed cleanup turns a lock red is the real case beside it.

### 9.4 The lock made anew (13a) — taken

1. **`lock --anew` reads HEAD's lock as `verify` does (S B08):** a file whose `piece` is not the piece asked for
   is no lock of it — `LOCK_REFUSED`, the file left as it stood.
2. **A reason holds no format character and no lone surrogate (S B08, F's table):** Unicode's `Cf` and an
   ill-formed string are refused where a reason is given and are no lock file where one is read.
3. **Not taken (S B09):** an older judge reading a newer lock file whose `remade` is not one — every standing lock
   is made by the tool of today (and is made again after these fixes); no older judge judges a standing piece.

### 9.5 The timeout — measured where it happens, and the working rule made safe (S B14, F B10)

1. **The sentence is narrowed** (BUILD.md, PLAN §12): the witness shows the port answered *a stranger's* connection
   through the strike's seconds; whether the struck connection finished its own handshake or read a byte was not
   measured. "After the first byte" is withdrawn.
2. **The struck connection says where it stopped.** One helper in `foundation/tests/bench/fixtures/` makes every
   connection the tests open in their own process; when a connect fails it throws the driver's error with one
   line added: the milliseconds waited, the socket's local port, whether TCP was established, bytes written and
   read, the last protocol message seen, and the largest event-loop delay of the process in that time. No secret,
   no address beyond the port. **It changes no bound, retries nothing, and a connect that succeeds is untouched**
   (§3 decision 3 stands).
3. **Beside every whole run the lead runs an outside sidecar** (`evidence/timeout-sidecar.sh`: the kernel's view
   of every socket to the bench's port five times a second, and the database container's own log) — outside the
   command, touching nothing it judges.
4. **The working rule:** `BENCH_GREEN` is one whole run's word, never a red whole joined to a lock judged again;
   a whole that is red is run again once only when its single root failure is the driver's `timeout expired` at
   a connect (and the cases that say `not run` after it), both runs kept and the strike written into
   `evidence/timeout-strikes.md` with what the helper and the sidecar said; a second strike in the second run is
   a red to explain, not to run a third time; the rule ends when the cause is named.
5. **The cause, found by item 3's sidecar in the first whole run it stood beside (2026-12-08):**
   `evidence/timeout-cause/MEASURED.md`. The machine's kernel wall drops any TCP packet to ports 54321, 54322, 54421
   or 54422 that does not arrive on loopback; the answer of the bench's database to the dial of Docker's port proxy
   is such a packet whenever the kernel gave that dial one of the four as its source port. Reproduced at will, three
   of three on each. Nothing of the foundation is at fault or can avoid it. The remedy is a root edit of the wall
   (the four drops gain `ct state new`) and is his to allow; item 4 holds until then, a strike being this cause when
   the sidecar shows the proxy's leg in SYN-SENT from one of the four ports. Item 2's helper stays: it costs
   nothing and names the next unknown stop.

### 9.6 Older than this piece — for the stage's audit (piece 14), not fixed here

`INSTANCE_ABSENT` says nothing of the bench's network or of a listener left (S C01); no rule holds that every
`*.test.ts` stands under a lock — the inventory is kept by hand (F C1); `foundation/tsconfig.json` lists packages by
hand (F C2); the lock tool stops its runner by SIGKILL (F C3 — the cause under 9.1 item 6); `--rev` given twice
keeps the last; the git variables spelled a second time in `called.ts`; the real upgrade of today applies nothing
(`applied=0`) — the first change that does carries its own rows proof (PLAN §12, "Left by 6b").

### 9.7 The order **[lead]**

Two Opus 5.5 hands at max, at the same time, no file shared: **hand C** — §9.1 (`foundation/bench-command/src/`,
`foundation/tests/bench-command/`, and the one export of the rows reader in `foundation/chain/src/`); **hand L** —
§9.2–§9.4 and §9.5 item 2 (`foundation/lock/src/`, `foundation/bench/src/`, `foundation/tests/lock/`,
`foundation/tests/bench/`, `foundation/tests/auditor/`, and the fixtures of other test directories only where a
connection is opened). Each writes its cases first and sees them red, then the code. One bench runner at a time:
every command that makes an instance runs under the one `flock` the briefs name. The lead reads every line and
commits tests and code apart; then every lock is made again once (one commit of lock files alone), then 13e.

### 9.8 What the fixes' hands measured and fixed, and how §9 reads after it **[lead, 2026-12-08]**

Where a sentence of §9.1–§9.5 leaves a thing open or disagrees with this section, this section holds.

1. **§9.3 item 1 is narrowed — "empty or not" is withdrawn.** Three standing proofs give the chain's readers an
   address with an `options` word on purpose (the snapshot's hostile session settings and its `client_encoding`
   row, the rows' proof of the upgrade): refused, they turned locks 6a and 6b red (65 and 11 cases). A word with a
   value is the address's own say — the driver lays it over the rule's, and the caller's shell still says nothing;
   the leak the audit named is the **empty** word, which the driver fills from the environment. So the rule
   refuses: a scheme that is not `postgres:` / `postgresql:`; a query word given twice; and one of its twelve
   words given empty — `application_name`, `options`, `replication`, `client_encoding`, `sslnegotiation`, `ssl`,
   `sslmode`, `sslcert`, `sslkey`, `sslrootcert`, `uselibpqcompat`, `connectionTimeoutMillis`. Its words:
   "the target's address must be a postgresql: or postgres: URL", "… must give the query word W once", "… must give
   the query word W a value or leave it out", each ending ": the environment says nothing of a session". The
   chain's command takes no target, so its refusal is pinned through `applyChain` and `snapshotOf`.
2. **§9.2, measured on the platform:** `valid until null` is refused (42601) — `'infinity'` is put back, and only
   to a role that holds a date, so a role that never held one keeps none (the look's `validuntil -` holds); the
   read-back accepts none or `infinity`. A grant the server refuses (42501) no longer ends the call by itself: each
   grant stands in a savepoint and the read-back says the verdict. Before the fix the call answered `AUDITOR_SET`
   for a relation of `os` it had not been able to grant. The real `cannot-log-in` is shown by a login event
   trigger of the platform's superuser. **Outside the three schemas 17 relations carry row security today (16 of
   `auth`, and `realtime.messages`) and a bare login may read none of them** — the list is written out in the case.
3. **§9.4:** one reading, `parseLockOf(piece, text)`, serves `verify` and `lock`. A lone surrogate cannot be given
   on a command line (the platform reads its bytes as U+FFFD), so that case is proved where a reason is read.
4. **§9.5 item 2:** the helper is `connectSayingWhereItStopped` (`foundation/tests/bench/fixtures/
   where-a-connect-stopped.ts`); its line begins `CONNECT_STOPPED`. Left outside it, said: the two fixtures that
   pin the driver's message as their exact answer, and **the product's own sessions opened in a test's process**
   (the chain's, the bench's) — the helper is the tests'. The sidecar sees those from outside.
5. **§9.1, readings taken by the command's hand:** no program whose text is kept says a line of it — on a failed
   exit `exit=<n>`; the revision is asked again only when every step was ok, no stop came and the removal was
   proved, its programs kept as `revision.<k>`; `INSTANCE_STANDS` is the `up`'s whole last line, whatever its exit;
   `from-unknown` when git does not know the id (a tree's id among them), `from-not-a-commit` when it answers
   another id; chain-at says `CHAIN_AT files=<n>` or `CHAIN_AT_REFUSED <reason>`, exit 2; the verdict's order —
   the first red step, a stop, a throw outside the steps, a removal not proved, the revision, the records, green;
   a throw is said `threw <the first line of the error as text, its name with it>`; "seen given" is that one rows
   text does not keep the other, either way, by the chain's own `keptOf`; `left-running` asks the group once, when
   the program's output closes (measured: the typecheck and the battery end with their group, six runs of six);
   `did-not-die` cannot be produced by a real group of this user's and is proved with the kernel's answer faked.
   **§9.1 item 6 held when measured** (`evidence/13fix-C-lock-wait.out`): after `up` was killed outright, `down`
   given the wait waited 10.2 s and answered `INSTANCE_DOWN`.
6. The door's craft reference (`references/engineering-craft/codebase-design.md`) does not stand in the tree: both
   hands checked their lines against the same book's list from memory. Named for the door's owner.
