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
| **13d** | The command itself: typecheck → a new instance → the chain from nothing → the four texts on the real chain → the fresh inventory kept and refused on a line marked `in` → the real upgrade from the candidate's own `from.txt` with `rows.sql` given and seen given, the rows kept → the four texts again → the whole battery → every lock → the instance removed on every path → `BENCH_GREEN` | 1, 5, 6, 9, 10, 11 | a new package or file under `foundation/bench/`; nothing locked | none |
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
