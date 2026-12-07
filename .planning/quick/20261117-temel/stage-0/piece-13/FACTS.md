# B85 stage 0, piece 13 — the measured facts before its contract

Measured 2026-12-07 by a reading hand (Opus 5.5, high), at the working tree; HEAD was `0ae8bd21` when read (it was
`8121fce2` at the start — another session committed meanwhile); `git status --short foundation/` was empty.
Paths: `T/` = `.planning/quick/20261117-temel/`, `S0/` = `T/stage-0/`, `F/` = `foundation/`. Nothing of an earlier
build, no secret file and no `logins.json` was opened. Nothing was run but reads, `git`, and `pnpm -s foundation:typecheck`.

## 1. Every duty piece 13 inherits

Authority: BUILD.md says the Done notes' "For piece 13" sentences are instructions and "what binds for each is PLAN.md
§12" (`S0/BUILD.md:13-15`). Where a note and §12 disagree, it is named below.

1. **The command itself.** PLAN: "`pnpm foundation:bench`: the typecheck, a new instance, the chain, the four texts
   checked on the real chain, the real upgrade from its anchor with rows, the whole battery, every lock →
   `BENCH_GREEN`" (`T/PLAN.md:964-966`); BUILD's wording is "the proofs of piece 6, the whole new battery, every lock"
   (`S0/BUILD.md:712-713`) — PLAN's list is the longer one. Proof: `BENCH_GREEN`. Also §7: "a new instance, the chain
   from nothing, the texts equal, the upgrade from the anchor with its rows kept, the whole battery, every lock"
   (`T/PLAN.md:1100-1101`). Code today: no `foundation:bench` script (root `package.json:14-21`).
2. **The auditor's read role.** "A read connection for the stage's audit: a bench-only role that reads `os` whole and
   writes nothing, proved so" (`S0/BUILD.md:713-714`); PLAN: "A read-only connection for the stage's audit"
   (`T/PLAN.md:966`). Proof named: "proved so" — no case is written anywhere yet. Code today: §7 below.
3. **The bench's own connections freed of the driver's environment variables.** §12: "Left by 3 | the bench's own
   connections take the driver's environment variables | piece 13 | a case with a planted variable"
   (`T/PLAN.md:1244`). **Conflict, named:** piece 3's Done note says "For piece 14" (`S0/BUILD.md:195-196`) and its
   SPEC "owed to the stage's audit (piece 14)" (`S0/piece-3/SPEC.md:327-328`); §12 binds → piece 13. Code: §5 below.
4. **A lock made anew on purpose.** §12: "Left by 2 | a lock cannot be made anew on purpose | piece 13 | a lock remade
   with its recorded reason" (`T/PLAN.md:1245`). Source: "Open, owed before the stage closes (piece 13): an impure lock
   commit that is already pushed can be healed only by a change of the lock's bytes — the tool needs a way to make a
   lock anew on purpose (the audit's F5 named the same trap for a removed test)" (`S0/piece-2/SPEC.md:448-450`).
   Code: §6 below.
5. **The real upgrade, the inventory and the outside text.** §12: "Left by 6b, 6c | the bench command runs the real
   upgrade from its anchor with rows; keeps the fresh instance's inventory and checks the outside text after the
   build and after the upgrade | piece 13 | `BENCH_GREEN` shows both, clean and upgraded" (`T/PLAN.md:1246`). Detail
   from 6b (`S0/BUILD.md:341-345`; `S0/piece-6b/SPEC.md:321-326`, Sol's B8): run on the candidate commit; `from.txt`
   read from it and checked to be its ancestor; `rows.sql` given when it stands "and seen given"; every step stops the
   run; a moved `from.txt` accepted only with the upgrade from the old `from` shown red or the reason recorded; no
   move after the first non-disposable database. The proof's steps: `S0/piece-6b/SPEC.md:234-237`. From 6c: keep the
   fresh inventory before `chain up --root <from>`; `outside --before … --check real.outside.txt` after the upgrade
   (`S0/piece-6c/SPEC.md:308-310`; `S0/BUILD.md:375-379`). The proof needs repository history, so it is "the bench
   command's and never a locked test" (`S0/piece-6b/SPEC.md:245-246`). Interim: `S0/piece-8/evidence/real-upgrade.sh`.
6. **Refuse an `in` line; the verdict is the snapshot's.** §12: "Left by 6c, 8 | the bench command refuses a fresh
   inventory that holds a line marked `in`; its verdict on a database is the snapshot's, never the chain's alone |
   piece 13 | two cases" (`T/PLAN.md:1261`; sources `S0/BUILD.md:376-377`, `:529-531`; `S0/piece-8/SPEC.md:300-301`).
   Piece 8 also: "it gives `real/rows.sql` and sees the rows given, as that script does" (`S0/BUILD.md:531`).
7. **Cleanup after a failure.** §12: "Left by 6a | the bench modules' cleanup after a failure | piece 13 | a failed run
   leaves no instance" (`T/PLAN.md:1247`). Source: "the bench command … owns the instance's life — the bench modules'
   cleanup after a failure is hardened there (Sol's B5)" (`S0/BUILD.md:305-306`); "B5 — the bench modules' cleanup is
   the pattern of pieces 3–5's locked fixtures; hardening it is piece 13's" (`S0/piece-6/SPEC.md:405-406`). §4 below.
8. **The intermittent connection timeout.** §12: "Left by the cut, stage 3 | the intermittent connection timeout of a
   full run | piece 13 | its cause found, or named with what was tried" (`T/PLAN.md:1248`); §8 item 2
   (`T/PLAN.md:1112`). §3 below.
9. **Separation and the way the commands are called.** "the bench command runs `separation --check` on the real text
   beside the snapshot's check, and calls the chain's commands as the tests do (`node …/cli.ts`) — `pnpm` adds a line
   of its own to stdout on a refusal" (`S0/BUILD.md:421-423`; same rule `S0/piece-3/SPEC.md:341-342`). Not a §12 row;
   covered by "the four texts" (`T/PLAN.md:965`).
10. **Snapshot check after the build.** "the bench command runs `chain up` and then `snapshot --check` on the real
    text" (`S0/BUILD.md:304-305`).
11. **A minimum git, weighed.** "For piece 13: weigh whether the bench command names a minimum git"
    (`S0/BUILD.md:655-656`); "Measured on git 2.53 only … A minimum git is not named and not checked — for piece 13's
    bench command to weigh" (`S0/piece-11/SPEC.md:222-224`); the hand-over adds it to piece 13 (`S0/DEVIR-2026-12-07-x.md:72`).
    Not a §12 row. Machine today: git 2.53.0, node v22.23.3, pnpm 11.10.0 (`git --version` etc.; root
    `package.json:4` pins `pnpm@11.10.0`). Version-sensitive calls: `F/additions/src/changes.ts:37,43,87`.
12. **Piece 13's own lock.** The inventory says `{ "piece": "piece-13", "lock": true }` (`F/locks/inventory.json:15`),
    so `verify --all` says `OFFENCE lock-owed piece-13` and `LOCKS_RED … owed=1` until it has one
    (`S0/piece-12/evidence/verify-all.log:1,1542`; `S0/BUILD.md:701`). "Every lock" in `BENCH_GREEN` cannot be green
    before piece 13 is locked.
13. **Noted, not owed:** "the snapshot's own readers still spread a list into a call (a vocabulary of 100,000 rows
    would overflow), noted for whoever meets one" (`S0/BUILD.md:345-346`).
14. **Consumers of the command (context):** piece 14 needs `BENCH_GREEN` at the final revision and again on the fixed
    revision (`S0/BUILD.md:719-722`); the cut's history replacement requires "the bench command is green" in an
    independent clone (`T/PLAN.md:975-981`).

## 2. What exists today that the command would call

- **Typecheck:** `foundation:typecheck` = `tsc -p foundation/tsconfig.json` (`package.json:16`); it includes every
  package's `src` and `tests/**/*.ts` (`F/tsconfig.json:15`). Run now: exit 0 in 3.9 s.
- **The instance:** `foundation:instance` = `node foundation/bench/src/cli.ts` (`package.json:18`), calls
  `up|down|fresh|status|logins` (`F/bench/src/cli.ts:15`). Answers: `INSTANCE_UP sysid=… db=127.0.0.1:54522 seconds=…`
  exit 0 (`cli.ts:54-56`); `down` → `INSTANCE_DOWN` or `INSTANCE_ABSENT` 0 (`:51-52`); `fresh` = down then up
  (`:50-56`); `status` → `INSTANCE_STANDING sysid=…` 0, `INSTANCE_ABSENT` 0, `INSTANCE_FOREIGN …` 5 (`:28-33`); `logins`
  → `LOGINS_SET logins=4 sysid=…` 0 (`:46-48`); usage 1 (`:64`). Refusals (`F/bench/src/decisions.ts:16-24`):
  `LOCK_REFUSED` 2, `INSTANCE_STANDS` 3, `TARGET_REFUSED reason=…` 4, `REMOVAL_REFUSED …` 4, `LOGINS_REFUSED …` 6,
  anything else 1. Stopped: 130 / 143 (`cli.ts:13,79`). Host-lock wait from `DXB_FOUNDATION_LOCK_WAIT` (`cli.ts:18-26`).
  Times: make bound 180 s (`F/bench/src/make.ts:28`); `fresh` 31.7 s in a lock run (`S0/piece-11/evidence/verify-all.log:516`),
  51.2 s and 51.9 s in the by-hand upgrades (`S0/piece-8/evidence/real-upgrade-with-rows.out:3`,
  `S0/piece-10/evidence/real-upgrade-2.out:3`); `down` 1.5 s (`verify-all.log:546`).
- **The chain's commands** (`F/chain/src/cli.ts:1-6`): `up [--root] [--wait]`, `snapshot [--check]`, `rows [--kept]`,
  `inventory`, `outside --before [--check]`, `separation [--check]`; all target the bench's own address
  (`cli.ts:61`; `snapshot/command.ts:62`, `rows/command.ts:45`, `outside/command.ts:16`, `separation/command.ts:46`).
  `CHAIN_GREEN` 0, `CHAIN_RED` 1, `CHAIN_REFUSED` 2 (`F/chain/src/answer.ts:14-33`); `SNAPSHOT_EQUAL` 0,
  `SNAPSHOT_REFUSED` 2 (`snapshot/command.ts:59-68`).
- **"The proofs of piece 6":** (a) lock 6's tests — dirs `outside`, `snapshot`, `upgrade`, 11 files, 462 cases
  (`F/locks/piece-6.json`, counted); 328.55 s of vitest in the last full run (`S0/piece-12/evidence/verify-all.log:838`).
  (b) the real chain's proof, by hand: `S0/piece-8/evidence/real-upgrade.sh` (fresh, inventory kept, `chain up --root
  <from>`, `rows.sql` by `docker exec … psql -U supabase_admin`, rows seen given, `chain up`, snapshot/rows/outside/
  separation checks, `down` on EXIT). Last kept run: `S0/piece-10/evidence/real-upgrade-2.out` (2026-11-29, from
  `2cbc814f`, `REAL_UPGRADE_GREEN`). `from.txt` now says `a32292c9…` (`F/tests/upgrade/real/from.txt`), moved
  2026-11-30 by `89a510a9`; NOT ESTABLISHED — a real-upgrade run from `a32292c9` in this folder's evidence (none found).
  The script does not check the fresh inventory for `in` lines and runs `outside --check` only after the upgrade, not
  after a clean build.
- **The whole new battery:** `foundation:test` = `vitest run --config foundation/tests/vitest.config.ts`
  (`package.json:17`); include `**/*.test.ts`, `fileParallelism: false` (`F/tests/vitest.config.ts`). 67 test files on
  disk in 13 directories (additions 17, lock 11, bench 9, upgrade 5, chain 4, separation 4, passes 3, snapshot 3,
  outside 3, broadcast 3, roles 2, clock 2, liveness 1); the 11 locks hold the same 67 files and 1,698 cases (sum of
  the lock files' counts). It inherits the caller's whole environment (run by `pnpm` from the shell), unlike `verify`,
  whose run gets `PATH` and `HOME` only (`S0/piece-2/SPEC.md:155-158`). NOT ESTABLISHED — the time of one whole
  `foundation:test` run: no log of a 67-file run is kept in `S0/*/evidence/`.
- **Every lock:** `foundation:verify --all [--rev]` (`package.json:21`; `F/lock/src/cli.ts:40-45`). Lines: `OFFENCE …`,
  per piece `JUDGE extracted lock=…` then `LOCK_GREEN|LOCK_RED …`, last `LOCKS_GREEN pieces=n` exit 0 or `LOCKS_RED
  pieces=n red=n owed=n` exit 1, no inventory `LOCK_REFUSED` exit 2 (`S0/piece-2/SPEC.md:185-190`). Each piece: a
  clean copy, a frozen offline install, its own vitest run (`S0/piece-2/SPEC.md:150-158`). Times: the vitest durations of
  `S0/piece-12/evidence/verify-all.log` sum to 1,048 s (lines 43…1512; lock 6 328.6 s, lock 7 137.9 s, lock 9 107.0 s);
  wall about 14:58:06 → 15:15:53 (first "Start at", `:42`; file mtime). `S0/piece-11/evidence/verify-all-final.log`
  14:11:10 → 14:31:38 (~20.5 min); the red run `S0/piece-11/evidence/verify-all.log` 12:58:22 → 13:16:18 (~18 min).
  A `foundation:*` script added or changed is `scripts-changed` in every lock (`S0/piece-2/SPEC.md:137-138`) — the
  new `foundation:bench` script turns all 11 locks red until they are made again (`S0/DEVIR-2026-12-07-x.md:84`).

## 3. The intermittent connection timeout

- **The one record in this scope:** `S0/piece-11/evidence/verify-all.log` — `verify --all` at tree `0d6034d8…`
  (commit `c4cd2b91`). Lock 8, `liveness/on-a-fresh-instance.test.ts`, case T1.8, failed after 10016 ms with
  `→ timeout expired` (`:538-539`); `Error: timeout expired ❯ Timeout._onTimeout
  ../../node_modules/.pnpm/pg@8.22.0/node_modules/pg/lib/client.js:165:28` (`:551-552`); `LOCK_RED piece=piece-8 …
  offences=3` (`:565`); `LOCKS_RED pieces=11 red=1 owed=1` (`:694`). Lock 8 alone right after, on tree `78cb15c2…`:
  green, 37.1 s (`S0/piece-11/evidence/verify-8-again.log:28-39`).
- **What was concluded:** "said, not proven, to be the intermittent timeout PLAN §12 gives to piece 13"
  (`S0/DEVIR-2026-12-07-x.md:67`; `S0/piece-11/SPEC.md:256`); Sol: that the timeout came from piece 11 is UNVERIFIED
  (`S0/piece-11/SOL.md:202`). Nothing else was tried in the records read.
- **What the error is, from the code:** pg 8.22's connect timer destroys the socket with `timeout expired` when the
  connection is not established within `connectionTimeoutMillis` (`node_modules/.pnpm/pg@8.22.0/node_modules/pg/lib/
  client.js:162-166`) — a connect, not a query. The stack is in the test's own process (the path is relative to
  `candidate/foundation/tests`), not in a chain or bench subprocess. The case's budget was 270 s
  (`F/tests/liveness/cases/the-chain-again.ts:44`, `4 * COMMAND_MS + LOOK_MS`, `F/tests/roles/fixtures/the-run.ts:27-28`),
  so vitest did not stop it. *Inference from 10016 ms:* the failing connect began within ~16 ms of the case's start,
  i.e. its first connection — `beatBy("os_engine")` → `asLogin` over TCP with a 10 s bound
  (`the-chain-again.ts:45`; `F/tests/liveness/fixtures/the-callers.ts:19-26`; `F/tests/roles/fixtures/tcp-logins.ts:9,32,40-47`).
- **NOT ESTABLISHED:** "the cut, stage 3" is named as the leaver (`T/PLAN.md:1248`); its plan is
  `.planning/quick/20261130-kesim/PLAN.md` (`T/PLAN.md:975`), outside this hand's reading scope — any record there is
  unread. The two `Connection terminated unexpectedly` records (`S0/piece-6/evidence/q6b-try-first-run-crashed.out:39`,
  `S0/piece-7/evidence/m7a.out:17`) belong to the server crash of `alter role all … set` (`S0/BUILD.md:301-302`), not
  to this timeout.
- **Where connections are opened, with their bounds** (every one a single `pg.Client`, no pool, no retry):
  product — `F/bench/src/make.ts:109` (10 s), `F/bench/src/logins.ts:153,190` (10 s), `F/chain/src/session.ts:64`
  (10 s; one client per session, opened and ended per `work`, `:56-76`); `F/clock/src/index.ts:33` opens pg-boss, whose
  `Db` sets `connectionTimeoutMillis ??= 10000` (`pg-boss@12.25.1/dist/db.js:13`) and a `pg.Pool` of the driver's
  default `max: 10` (`db.js:23`; `pg@8.22.0/lib/defaults.js:42`; `pg-pool/index.js:89`). Tests — 10 s each:
  `F/tests/roles/fixtures/tcp-logins.ts:9`, `F/tests/bench/fixtures/real-bench.ts:156`,
  `F/tests/chain/fixtures/throwaway-database.ts:35`, `F/tests/snapshot/cases/clean.ts:41`,
  `F/tests/upgrade/upgraded.test.ts:61`, `F/tests/roles/cases/a-refused-verifier.ts:58`; none (0 = unbounded,
  `client.js:114,162`) at `F/tests/chain/fixtures/a-run-in-its-own-process.ts:16`. `connect_timeout` falls back to
  `PGCONNECT_TIMEOUT` only when `connectionTimeoutMillis` is undefined (`connection-parameters.js:126-127`).
  The bench's database port is the server itself: the pooler is off (`F/bench/supabase/config.toml:58-59`).
- **Candidate causes the code makes possible — each a candidate, none measured:** (a) a 10 s bound with no retry on
  every TCP connect, so one slow handshake fails a case; (b) many short-lived connections per module (every
  `asLogin`/`sessionsOn` call opens and closes one) — connection churn against the stack's `max_connections`, which
  is NOT ESTABLISHED on this bench (no instance was made; the old bench's 100 is `S0/BENCH-FACTS.md:26`), though a
  full server answers 53300, not a timeout; (c) the stack's own services sharing the server and the host (Docker port
  publishing on the loopback network, `F/bench/src/make.ts:69-80`) under the load of a run that makes and destroys an
  instance per module; (d) other work on the machine at the same time — the hand-over names other sessions in the same
  tree (`S0/DEVIR-2026-12-07-x.md:21`); what ran at 13:12 is NOT ESTABLISHED; (e) the event loop of the test process
  held past the timer by synchronous work — candidate only; no synchronous call was found on T1.8's path in what was read.

## 4. The bench modules' cleanup after a failure

- **`F/bench/src` today.** A make writes a pending record before `supabase start` (`make.ts:137-139`); the start runs
  with a 180 s bound and holds the host lock's descriptor so a killed parent leaves the lock with the child
  (`make.ts:140-142`; `run.ts:10-15,62-66`). Any failure of steps 4-7 removes what this run made, by the pending
  record, then rethrows the first failure; a failed removal is printed and never thrown (`make.ts:171-178,190-195`).
  SIGINT/SIGTERM kill the child's whole process group and stop new work (`cli.ts:44`; `run.ts:33-37,69-77`). A pending
  record left by a killed make reads as `INSTANCE_FOREIGN` (`instance.ts:49-52`); `up` then refuses
  (`INSTANCE_STANDS`, `make.ts:185-187`) while `down`/`fresh` remove by the pending record (`instance.ts:116-123`).
  A removal keeps the record while anything still carries the label (`instance.ts:142-146`).
- **The test modules today:** 16 test files make an instance with `command("fresh")` (snapshot 2, separation 3,
  upgrade 2, outside 2, clock 2, broadcast 2, liveness 1, roles 1, bench 1; the command lives in
  `F/tests/bench/fixtures/real-bench.ts:45-55`). Their cleanup is
  `afterAll(… command("down", DESTROY_MS).catch(() => undefined))` — the result is not checked
  (`F/tests/snapshot/on-a-fresh-instance.test.ts:27-31`; `F/tests/liveness/on-a-fresh-instance.test.ts:41-44`).
  `chain/on-the-bench.test.ts:45-58` and `passes/on-the-bench.test.ts:50` hold a lock and call `makeInstance`/
  `destroyInstance` in-process, destroying only what they made.
- **What the leaving piece said is missing** (Sol's B5, `S0/piece-6/SOL.md:56`, Turkish, summarised): `afterAll` does
  not verify `down`'s result; no single ownership lock for the module between `fresh` and `down` — the host lock is
  released at each command's end; `logins.json` in the shared state directory may be created or rewritten by a case;
  the superuser helper checks the container's name and project label (`F/tests/snapshot/fixtures/superuser.ts:23-31`)
  but not the cluster identity on the session that changes the catalogue. Asked for: module-owned bench and secret
  state, identity-bound cleanup, a failed cleanup as a test failure. The interim script removes the instance on every
  path by a `trap … EXIT` (`S0/piece-8/evidence/real-upgrade.sh:13-14`) and execs into the container by its fixed name
  (`:35`).

## 5. The driver's environment variables

- **Library:** `pg` 8.22.0 (catalogue `pnpm-workspace.yaml:11`; `pnpm-lock.yaml:1265,2557`; `pg-connection-string`
  2.14.0, `pg-pool` 3.14.0, `pgpass` 1.0.5 at `pnpm-lock.yaml:1246,1253,1274`). Used by `F/bench` and `F/chain`
  (their `package.json`), by the tests, and by pg-boss 12.25.1.
- **What it reads** (`node_modules/.pnpm/pg@8.22.0/node_modules/pg/lib/`): every key through `val()` falls back to
  `PG<KEY>` when the config's value is not truthy (`connection-parameters.js:8-22`): `PGUSER`, `PGDATABASE`, `PGPORT`,
  `PGHOST`, `PGPASSWORD`, `PGBINARY`, `PGOPTIONS`, `PGCLIENT_ENCODING`, `PGREPLICATION` (`:63-115`); `PGSSLNEGOTIATION`
  (`:104`), `PGAPPNAME` (`:119`); `PGSSLMODE` when `ssl` is undefined (`:26-38,85`); `PGCONNECT_TIMEOUT` (`:127`);
  `USER` as the default user (`defaults.js:5`); `NODE_PG_FORCE_NATIVE` (`index.js:41`); with no password, `pgpass`
  reads `PGPASSFILE`/`~/.pgpass` and `PGPASSWORD` (`client.js:294`; `pgpass/lib/helper.js:57-58,67`).
- **The chain's sessions are closed to them:** `SAID_HERE_NOT_BY_THE_ENVIRONMENT` sets `application_name`, `options`,
  `ssl: false`, `sslnegotiation`, `client_encoding`, `replication` (`F/chain/src/session.ts:19-26`), and an address
  that leaves user, host, port or database unsaid is refused (`:34-44,63`). Left open there, said:
  `PGPASSWORD`/`~/.pgpass` for an address without a password, `NODE_PG_FORCE_NATIVE` (`S0/piece-3/SPEC.md:384-385`).
- **The bench's own are not:** `F/bench/src/make.ts:109`, `logins.ts:153` and `logins.ts:190` pass only
  `connectionString` and `connectionTimeoutMillis`; the address says user, host, port, database and password
  (`F/bench/src/bench.ts:16-18`; `logins.ts:51-58`), so `PGOPTIONS`, `PGAPPNAME`, `PGSSLMODE`, `PGSSLNEGOTIATION`,
  `PGCLIENT_ENCODING`, `PGREPLICATION`, `PGBINARY`, `NODE_PG_FORCE_NATIVE` still reach them. The bench's children get
  `PATH` and `HOME` only (`F/bench/src/run.ts:49-60`); its own process does not. The test fixtures start commands with
  `PATH` (and planted variables) only (`F/tests/bench/fixtures/real-bench.ts:32-37`; `F/tests/chain/fixtures/command.ts:25`);
  their in-process clients (`tcp-logins.ts:32`) are as open as the bench's. Piece 3 measured `PGSSLMODE=require`,
  `PGSSLNEGOTIATION=direct`, `PGREPLICATION=database` each ending a connection before its correction
  (`S0/piece-3/SPEC.md:369-370`).

## 6. Making a lock anew on purpose

- **Made:** `lock <piece> [<dir>…]` from the index; HEAD's lock is the baseline and an index whose lock differs from
  HEAD's is refused (`F/lock/src/lock.ts:29-34`); copy, frozen install, collecting pass (`:40-44`); written to the
  working tree, nothing staged (`:47-49`); prints the difference and `LOCK_WRITTEN …` (`:51-53`). The text is
  deterministic — keys and lists sorted, no date, no reason field (`F/lock/src/lockfile.ts:38-52`; shape `format`,
  `piece`, `dirs`, `config`, `protected`, `scripts`, `cases`, `F/locks/piece-8.json` read for its keys only).
- **Verified:** the lock commit is "the newest commit in the base's history that changed `foundation/locks/<piece>.json`"
  (`S0/piece-2/SPEC.md:53-54`; `F/lock/src/git.ts:63-64`, `verify.ts:85-86`); the judge is the tool of that commit
  (`verify.ts:69-73,100-104`); `lock-commit-impure` for any commit from the lock commit to the base that changes
  `foundation/locks/` with another path no lock protects, or a merge (`F/lock/src/structure.ts:24-31`;
  `S0/piece-2/SPEC.md:143-148,291-292`; F5's parent rule `:376-377`).
- **What refuses a remake:** the same input gives the same bytes, so a lock made again on an unchanged tree leaves
  `git status` empty (`S0/piece-2/SPEC.md:295`) and no commit can move the lock commit past an impure one
  (`:446-450`). Today a lock is "made again" only when its inputs changed — e.g. locks 1-10 at `7369750b` for piece 11's
  frame (`S0/DEVIR-2026-12-07-x.md:25`; `S0/piece-11/SPEC.md:197-200`). The lock tool's own files are protected in
  every lock (`S0/piece-2/SPEC.md:92-93`) — a change to `F/lock/` turns every lock red until all are made again.

## 7. The audit's read role

- **Roles and logins today:** the chain makes `os_owner` (no login) and `os_engine`, `os_executor`, `os_intake`,
  `os_reader` (logins) — all `super f … bypassrls f` (`F/tests/snapshot/expected/real.snapshot.txt:639-643`); the
  bench names the four logins (`F/bench/src/the-logins-file.ts:9`) and sets their SCRAM verifiers, never a role of its
  own (`F/bench/src/logins.ts:127-141,186-207`). The bench makes no role; its installer is `postgres` over the fixed
  local address (`F/bench/src/bench.ts:16-18`). `os_reader` today holds nothing in `os` — refused at the schema
  (`S0/piece-11/evidence/verify-all.log:532-533,536`). Who reads `os.liveness` without a grant: `pg_read_all_data`,
  `postgres`, `supabase_etl_admin`, `supabase_read_only_user` (`verify-all.log:535`); the installer reads `os` through
  `pg_read_all_data` (`S0/BUILD.md:245-246`).
- **How logins reach the file** (code only; the file was not opened): `defaultLoginsPath()` =
  `~/.local/state/dxb/foundation-bench/logins.json`, state directory mode 700 (`the-logins-file.ts:16-18`;
  `F/bench/src/bench.ts:33-39`); written whole beside then renamed, `O_EXCL|O_NOFOLLOW`, mode 600, fsync
  (`the-logins-file.ts:78-95`); content `{sysid, logins}` of 43-character minted passwords, exactly the four
  (`:12-13,21-22,33-47`); read only when regular, this user's, mode 600 (`:55-69`); kept when it names the same
  cluster, else replaced (`:102-110`); `loginConnectionString(role)` builds the address (`logins.ts:51-58`). The type
  admits the four names only (`the-logins-file.ts:9-10,25`).
- **What "reads `os` whole and writes nothing" is proved against** (counts from the real snapshot; the chain's files
  listed by name only): schemas `os` (owner `os_owner`), `os_clock` (`os_owner`), `os_chain` (`postgres`)
  (`real.snapshot.txt` `schema` lines). Relations: `os` 2 — table `os.liveness`, view `os.realtime_messages`; `os_clock`
  10 — 8 tables and 2 partitioned (`job`, `queue_stats`); `os_chain` 1 — `ledger`. Functions 7 (`os` 2, `os_clock` 5),
  1 enum type `os_clock.job_state` (6 labels), 3 policies, 2 default-ACL lines. Line kinds: 656 lines in all (wc), of
  them 199 `function-body`, 158 `column`, 153 `grant`, 33 `constraint`, 26 `index`. Chain files: `db/schema/` 7,
  `db/functions/` 2 (+ `.gitkeep`), `db/reference/` 0 (+ `.gitkeep`) (`git ls-files`). The view `os.realtime_messages`
  carries `realtime.messages`; a write through `os` reaches the platform's table (`S0/BUILD.md:554-556`).
- NOT ESTABLISHED — what PLAN or BUILD says the read role is called, where it is made (chain file or bench step), and
  whether `os_chain`/`os_clock` count as "`os` whole": neither text says.

## 8. Sizes for cutting the piece — MY READING, not a measurement

Separate behaviours I count: **(A)** the command's orchestration (typecheck → fresh → chain up → texts → battery →
every lock → down, stop at first failure, `BENCH_GREEN`); **(B)** the real chain's proof inside it — fresh inventory
kept and refused on an `in` line, clean checks (snapshot, outside after build, separation), the upgrade from `from.txt`
of the candidate with `rows.sql` given and seen, rows kept, the four checks again (duties 5, 6, 9, 10); **(C)** cleanup
after failure, in the command and in the 16 test modules (duty 7); **(D)** the bench's own connections closed to `PG*`
(duty 3); **(E)** the lock made anew on purpose (duty 4); **(F)** the read role and its proof (duty 2); **(G)** the
timeout's cause, measured or named (duty 8); **(H)** minimum git, a decision (duty 11); **(I)** piece 13's lock and the
11 locks made again for the new script (duty 12).
Shared files: (A)+(B)+(C-command) — a new command file and root `package.json` (every lock remade, §2); (C-tests)
touches the 16 locked test modules → locks 1, 5-10 made again; (D) touches `F/bench/src/make.ts`, `logins.ts` (and
likely a shared session helper beside `F/chain/src/session.ts`) — product code under piece 1's and 5's locks; (E)
touches `F/lock/src/` → every lock red until remade, judged by the old tool until then; (F) touches the chain
(`db/schema/` — a new file reaches snapshot, outside, upgrade, separation, roles, liveness, broadcast texts, BUILD:569-572)
or `F/bench/src`; (G) is measurement, then (A)'s retry/bound or (C). (E) and (I) both land in lock commits and should
not share one commit with product code (`S0/piece-2/SPEC.md:143-148`). A full `verify --all` costs ~18-20 min and a
whole battery likely about as long — each green round of a part costs ~40 min of bench time.
