# T2 — piece 15: what the new chain file moves in the locked directories (report, 2026-12-08)

Hand: T2 (test hand). Tree: HEAD 27f9d530 plus the working tree. Nothing committed, staged or stashed; no lock made;
`db/`, product code, `foundation/locks/`, `foundation/tests/principals/` and `.planning/` untouched by me. The two chain
files were present only inside `bench-run.sh green` runs; after the last run `db/schema` holds 0001–0007 and
`db/functions` broadcast.sql and liveness_beat.sql (checked, `git status -- db` empty).
Seen in the tree, not mine: `.planning/…/piece-15/SPEC.md` changed at 15:52 (T1's item 8: rows.sql given by the
platform's superuser, "the test hand's correction of this line").

## 1. Files changed — 37, all under foundation/tests/, +245 −107 lines

| + | − | file |
|---|---|---|
| 1 | 1 | auditor/cases/before-the-call.ts (case name: fourteen relations, eight functions) |
| 1 | 1 | auditor/cases/it-reads.ts (case name: eight definitions) |
| 2 | 2 | auditor/cases/who-it-is.ts (two case names: fourteen relations, eight functions) |
| 2 | 1 | auditor/fixtures/the-growth.ts (comment: thirteen then, the fourteenth carries no row security either) |
| 6 | 4 | auditor/fixtures/the-lists.ts (RELATIONS + os.principals; FUNCTIONS + os.fn_actor; comments 14/8/17) |
| 7 | 1 | auditor/fixtures/the-rows.ts (a principal planted and taken out with the other planted rows) |
| 6 | 1 | auditor/fixtures/the-writes.ts (ITS_OWN_ANSWER "os.fn_actor": ALLOWED, written out) |
| 2 | 2 | auditor/without-the-bench.test.ts (two case names) |
| 2 | 2 | clock/on-a-platform-closed-to-public.test.ts (T1.9 e: applied=3 standing=8 functions=3) |
| 6 | 5 | liveness/cases/every-door-in-the-house-form.ts (three doors; both verdict lists; two case names) |
| 10 | 10 | liveness/cases/the-chain-again.ts (standing=8 functions=3 ×5; ROWS_KEPT rows=9; comments) |
| 5 | 4 | liveness/on-a-fresh-instance.test.ts (eight schema files, three function files, applied=8 …) |
| 1 | 1 | outside/cases/pinned-limits.ts (standing=13) |
| 6 | 6 | outside/cases/the-build.ts (B.2 applied=6 standing=8 functions=3; B.3 standing=10; B.4 11; B.5 12; names) |
| 2 | 2 | outside/cases/the-texts.ts (further root: eleven files, 0008 in the list) |
| 7 | 6 | outside/cases/the-third-file-on-shapes.ts (applied=6 standing=8 functions=3; the actor door among those that differ) |
| 2 | 2 | separation/cases/text-clean.ts (applied=8 standing=8 functions=3) |
| 4 | 3 | separation/cases/text-definer.ts (9 definers, three doors, toContain the actor door; 84 stays) |
| 4 | 4 | snapshot/a-file-left-out.test.ts (C.1 applied=9; ledger 10 9004; C.3/C.4 standing=10) |
| 1 | 1 | snapshot/cases/clean.ts (applied=8 standing=8 functions=3) |
| 1 | 1 | snapshot/cases/routines-policies-grants.ts (standing=10) |
| 2 | 2 | snapshot/cases/the-fixture.ts (three doors; standing=10) |
| 1 | 1 | snapshot/cases/the-vocabulary-extension-outside.ts (standing=10) |
| 7 | 5 | snapshot/cases/what-the-chain-does-not-see.ts (B.5: the second door's file is now fn_actor.sql) |
| 29 | 2 | snapshot/expected/fixture.snapshot.txt (748 → 775 lines) |
| 37 | 0 | snapshot/expected/real.snapshot.txt (656 → 693 lines) |
| 3 | 3 | snapshot/fixtures/changes.ts (dropTheRealChainsDoors drops three) |
| 11 | 5 | snapshot/fixtures/the-chains.ts (REAL_SCHEMA_FILES + 0008; THE_ACTOR_DOOR = "os.fn_actor()"; "eight") |
| 3 | 3 | snapshot/without-the-bench.test.ts (A.3 fixture ledger compared in the text's byte order) |
| 8 | 2 | upgrade/cases/after-c5.ts (C6_TEXT + five rows; ROWS_KEPT rows=22 sequences=2) |
| 7 | 7 | upgrade/cases/the-texts.ts (ledger 11 9005; rows' kinds + five principals; names) |
| 11 | 6 | upgrade/clean.test.ts (CLEAN_B_ROWS + five rows; applied=11 standing=11; C standing=12) |
| 5 | 0 | upgrade/expected/a.rows.txt (12 → 17 lines) |
| 5 | 0 | upgrade/expected/b.rows.txt (13 → 18 lines) |
| 30 | 3 | upgrade/expected/b.snapshot.txt (764 → 791 lines) |
| 1 | 1 | upgrade/fixtures/the-roots.ts (C_LEDGER_LINE: ledger 12 9006) |
| 7 | 7 | upgrade/upgraded.test.ts (A applied=10 standing=10; B 11; C 12; expectKept 9 → 14 ×4) |

Every hand-written code file stays under 20,000 bytes (largest: auditor/fixtures/the-lists.ts, 16,649).
`pnpm --dir "/home/dxb/DxB Global OS" foundation:typecheck` → `tsc -p foundation/tsconfig.json`, exit 0.

## 2. Files PRESENT (green) — every directory but principals/, file by file

Each run: `bench-run.sh green pnpm -s foundation:test <one file>` (from the second auditor run on with
`--reporter=verbose`), under `timeout` ≤ 195 s. Every file finished inside 200 s — none is left for the lead
(longest: bench/planted-on-the-make 129 s, outside/on-a-fresh-instance 108 s; the four real-instance files of
bench-command 4–77 s). Outputs: `/tmp/claude-1000/s/394634804973/scratchpad/t2/runs/<dir>_<file>.<mode>.out`.

| directory | files | tests passed / of |
|---|---|---|
| additions | 17 | 242 / 242 |
| auditor | 2 | 356 / 356 |
| bench | 18 | 276 / 276 |
| bench-command | 22 | 578 / 578 |
| broadcast | 3 | 77 / 77 |
| chain | 4 | 138 / 138 |
| clock | 2 | 32 / 32 |
| liveness | 1 | 32 / 32 |
| lock | 17 | 300 / 300 |
| outside | 3 | 181 / 181 |
| passes | 4 | 251 / 251 |
| roles | 2 | 55 / 55 |
| separation | 4 | 175 / 175 |
| snapshot | 3 | 119 / 119 |
| upgrade | 5 | 162 / 162 |
| **all** | **107** | **2,974 / 2,974 — none failed, none skipped** |

Decisive green cases seen by name: snapshot B.1 (SNAPSHOT_EQUAL real), B.5 (pass stops at fn_actor.sql), B.6 (three
doors dropped, fixture equal); auditor's 19 generated writes on os.principals (13) and os.fn_actor() (6), e.g.
"EXECUTE on os.fn_actor() → 42501 permission denied for function fn_actor", and its seen-first case with the door's
own answer "allowed". The per-file table is at the end of this file.

## 3. Files ABSENT (red) — samples, the right reason

- snapshot/on-a-fresh-instance (67 failed | 1 passed — the ordered steps after B.1 say "not run"): B.1
  `Expected: "CHAIN_GREEN applied=8 standing=8 functions=3 reference=0"` / `Received: "CHAIN_GREEN applied=7 standing=7 functions=2 reference=0"`.
- liveness/on-a-fresh-instance (6 failed | 26 passed — exactly the six moved cases): the count case, same decisive
  line; T1.8, §10.2.2, §10.1 `Expected: "CHAIN_GREEN applied=0 standing=8 functions=3 reference=0"` /
  `Received: "… standing=7 functions=2 …"`; both house-form cases `- "os.fn_actor(): in the house form"` expected,
  absent from the catalogue's judgement.
- upgrade/clean (4 failed | 1 passed): `ENOENT: no such file or directory, open '/home/dxb/DxB Global OS/db/schema/0008-principals.sql'`
  — the fixture chain names the real chain's eighth file (REAL_SCHEMA_FILES) and cannot be assembled without it.
  Every fixture-chain case (upgrade, outside B.3–B.5, snapshot B.6/C) is red this way without the file.
- snapshot/without-the-bench (3 failed | 42 passed): "real: the files of db/schema, by position" →
  `expected [ '0001-roles.sql', …(6) ] to deeply equal [ '0001-roles.sql', …(7) ]` with `- "0008-principals.sql"`;
  the two fixture cases ENOENT as above.

## 4. What was written by hand, and how it met the catalogue

real.snapshot.txt, 37 lines (modelled on os.liveness / os.liveness_beat()): 5 `column os.principals` (uuid prints
`type uuid`, as os.realtime_messages.id; boolean `default false`, as os_clock.job.blocked); `comment table
os.principals` and `comment function os.fn_actor()`; 7 `constraint` (principals_ceo_check, _kind_check, _login_check,
_login_key u, _pkey p, _sign_in_key u, _stands_for_check); `function os.fn_actor() … language sql returns uuid
definer t volatility s strict f parallel u leakproof f cost 100 rows 0`; 3 `function-body` (prosrc: empty, the
select, empty); `function-setting … search_path=pg_catalog, pg_temp`; 4 `grant function os.fn_actor()` (os_engine,
os_executor, os_intake, os_owner — `by os_owner stored`); 8 `grant relation os.principals to os_owner … default`;
4 `index` (login_key, one_ceo, pkey, sign_in_key); `ledger 8 0008-principals.sql schema b425cc8e…6c00 runner 1`;
`relation os.principals kind r owner os_owner persistence p rowsecurity f force f replident d options -`.
fixture.snapshot.txt and b.snapshot.txt: the same 26 table lines and ledger 8, the fixture's ledger lines shifted
(9003 → 9, 9004 → 10, B's 9005 → 11). No door lines there: the fixture chains carry only their own function files.

Line forms — every one already existed; nothing was invented and no STOP was needed:
- the partial index: `index` lines carry `pg_get_indexdef` whole, predicate included (as job_common_i1…i9):
  `CREATE UNIQUE INDEX principals_one_ceo ON os.principals USING btree (is_ceo) WHERE is_ceo`.
- the CASE check: `pg_get_constraintdef` (non-pretty, indent flag on) prints a CASE over several lines; the snapshot
  escapes a newline inside a line as `\n` (chain/src/snapshot/text.ts `escaped`), so it is one line:
  `… def CHECK (\nCASE kind\n    WHEN 'service'::text THEN ((login IS NOT NULL) AND (sign_in IS NULL))\n    WHEN 'human'::text THEN (login IS NULL)\n    ELSE false\nEND)`.
- rows: `row os.principals <to_jsonb(row)>`, keys in jsonb's order (shorter first, then bytes): id, kind, login,
  is_ceo, sign_in; a uuid as a JSON string, true/false, null (chain/src/snapshot/reference-and-ledger.ts, rows/read.ts).

Differences between what the code printed and what I wrote: **none**. Each comparison against the server's reading
was equal at its first green run — snapshot B.1/B.2 (real), B.6 and C.4 (fixture), upgrade clean and C.4
(b.snapshot SNAPSHOT_EQUAL), CLEAN_B_ROWS, a.rows (C.1), b.rows (C.4), C6_TEXT (C.6, C.8) byte for byte,
`ROWS_KEPT rows=22 sequences=2` (C.9), outside OUTSIDE_EQUAL lines=24 and the fixture/further texts, separation
SEPARATION_EQUAL. So nothing needed settling beyond those checks.

## 5. The separation text and its sweep (asked)

- `real.separation.txt` does not move. Its rule (chain/src/separation/grants.ts `crossesTheLine`): on the covered
  side an item is a line only when its grantee is not a chain role. The door's grantees (os_engine, os_executor,
  os_intake) and owner os_owner are chain roles → no `grant` line → no `definer` line (definer lines are only for
  routines a grant line names). The table: owner os_owner, a NULL ACL (os_owner's default) → no line. `depends`:
  the table's and the door's dependencies end in os or pg_catalog (left out) → no line. Measured: the text file
  45/45 green with the files present. **SPEC §4's "(it does: three logins inside …)" does not hold — no definer line.**
  text-definer.ts: 8 → 9 definers; `named.size` 84 stays.
- The sweep (separation/fixtures/attempts-sweep.ts, C.2) enumerates relations, sequences and routines of
  `OUTSIDE = SCHEMAS.platform` only (attempts-classes.ts:38): it never reaches a table of os and needs no line.
  The other direction (cases/attempts-other-direction.ts C.7/C.8, `predictedFor(role, SCHEMAS.new)` in
  fixtures/attempts-catalogue.ts) reads every relation, sequence and function of os, os_chain and os_clock from the
  catalogue by itself: os.principals and os.fn_actor() are attempted for the eight outside identities with no line
  added, its assertions are by kind (all refused at the schema; `arrayContaining(ON_THE_NEW_SIDE)`), green 32/32.

## 6. FACTS §1C, line by line

1. Grant to a non-chain role / dependency across the line (real.separation.txt, text-definer.ts:39 84) — not
   reached: grantees are chain roles, dependencies stay in os/pg_catalog (§5 above); text green, 84 unchanged.
2. Anything outside the covered schemas (real/fixture/further.outside.txt) — not reached: 0008 and fn_actor make
   nothing outside; outside directory green (OUTSIDE_EQUAL lines=24; fixture and further equal).
3. USAGE on os to anyone outside the five (roles/cases/the-roles.ts B.4) — not reached: 0008 grants nothing; roles
   35 + 20 green.
4. A platform API role may call into os (attempts-other-direction.ts C.7) — not reached: EXECUTE only to the three
   logins; C.7 reads the new door from the catalogue and finds it refused at the schema to all eight; green.
5. Row security or a policy on os.principals (auditor before-the-call.ts count 0) — not reached: 0008 enables
   none; the count stays 0 (auditor green).
6. os.principals a vocabulary — not reached: its comment begins "who acts:", not "vocabulary"; its rows are rows-text
   rows (added to a/b.rows.txt, CLEAN_B_ROWS, C6_TEXT), the snapshot prints none.

## 7. Done otherwise than written, and what I decided (by name)

1. snapshot/without-the-bench.test.ts A.3 "fixture: the real eight…": the case compared the text's ledger lines
   (byte order) with a list in position order; with a tenth position `ledger 10` sorts before `ledger 2`, so it now
   compares `sortedByBytes(expectedLedger(…))` — the same lines, the same strength, as upgrade/cases/the-texts.ts
   already does. FACTS row 13 called this a name-only change.
2. snapshot/cases/what-the-chain-does-not-see.ts B.5 (not in FACTS): the functions pass runs files by name, so with
   fn_actor.sql present its second stop is `FAILED functions/fn_actor.sql the pass cannot revoke these grants on
   os.fn_actor: [os.fn_actor() to os_engine by os_owner, os.fn_actor() to os_executor by os_owner, os.fn_actor() to
   os_intake by os_owner]`, no longer liveness_beat.sql. Line, case name and comment rewritten; green.
3. auditor/fixtures/the-rows.ts (not in FACTS): the case says "a row planted in every table of the list"; a
   principal (key a0d0a0d0-0000-4000-8000-000000000001, a human, no login, no sign-in, not the CEO) is planted,
   taken out and counted with the others. Without it the case would still pass (the table holds five rows), but
   its words would not hold.
4. auditor/fixtures/the-writes.ts (not in FACTS): `"os.fn_actor": ALLOWED` written out — absent, the default
   parameter would have said "allowed" silently. Answer measured: the owner's half runs in the installer's session
   `set local role os_owner`, session_user postgres has no principal → NULL; seen-first case green.
5. snapshot/fixtures/the-chains.ts: a constant `THE_ACTOR_DOOR = "os.fn_actor()"` (regprocedure and
   pg_identify_object spell it alike); used by changes.ts, separation text-definer.ts, outside shapes case.
6. auditor/fixtures/the-growth.ts:3 keeps its dated measurement ("thirteen then") and adds the fourteenth.
7. SPEC §5's "what the index adds" to the auditor's lists: no auditor list carries indexes (the-catalogue.ts reads
   relations, indexes left out by its own comment) — nothing added.
8. FACTS §1B (bench-command's made world) not moved, as told; all 22 files green with the files present, the four
   real-instance files included (the proof on the candidate tree, which then holds the two files, BENCH_PROOF_GREEN).

## 8. Where FACTS.md was wrong or short

- Missed places: snapshot/cases/what-the-chain-does-not-see.ts (item 7.2); snapshot/cases/the-fixture.ts:61 and
  outside/cases/the-build.ts:122 (case names "two doors"); upgrade/cases/the-texts.ts:72-75 (rows' kinds) and :101
  ("ten and eleven schema files"); outside/cases/the-texts.ts:121 ("ten schema files"); auditor/fixtures/the-writes.ts
  and the-rows.ts (items 7.3, 7.4).
- Row 13 is not a name-only change (item 7.1).
- SPEC §4 (not FACTS) expected a separation `definer` line; there is none (§5).
- Everything else in §1A checked at its line and held.

## 9. Not done — the lead's

- Locks (pieces 6, 7, 8, 9, 10, 13) to be made again; commits; `foundation:verify`; `--only proof`.
- foundation/contracts/the-chain.md is outside my edit permission and now says less than the tree: :162–164 (the
  roles table — os_engine, os_executor, os_intake also hold EXECUTE on os.fn_actor()); :105–106 ("A row a login needs
  — today its row in os.liveness" — 0008 also writes a principal for each login, os_reader's included); :151 speaks of
  os.liveness only. :88–89 ("a32292c9, which holds all seven schema files") stays true of the anchor.

## 10. Every run (green: 107 files; red: 4 samples)

| run | test files | tests | duration |
|---|---|---|---|
| additions_caller-environment.test.ts.green | 1 passed (1) | 17 passed (17) | 1.40s |
| additions_command-exits.test.ts.green | 1 passed (1) | 18 passed (18) | 1.37s |
| additions_command-order-and-no-git.test.ts.green | 1 passed (1) | 11 passed (11) | 768ms |
| additions_command-reads-only-commits.test.ts.green | 1 passed (1) | 7 passed (7) | 763ms |
| additions_commit-graph-not-obeyed.test.ts.green | 1 passed (1) | 3 passed (3) | 323ms |
| additions_git-failures.test.ts.green | 1 passed (1) | 13 passed (13) | 853ms |
| additions_history-not-whole.test.ts.green | 1 passed (1) | 7 passed (7) | 596ms |
| additions_index-not-read.test.ts.green | 1 passed (1) | 12 passed (12) | 691ms |
| additions_negated-side.test.ts.green | 1 passed (1) | 4 passed (4) | 336ms |
| additions_office-words.test.ts.green | 1 passed (1) | 37 passed (37) | 164ms |
| additions_place-of-a-path.test.ts.green | 1 passed (1) | 74 passed (74) | 164ms |
| additions_reader-gone.test.ts.green | 1 passed (1) | 3 passed (3) | 332ms |
| additions_report-kinds-and-places.test.ts.green | 1 passed (1) | 7 passed (7) | 423ms |
| additions_report-octopus-and-gitlink.test.ts.green | 1 passed (1) | 2 passed (2) | 293ms |
| additions_report-range.test.ts.green | 1 passed (1) | 17 passed (17) | 527ms |
| additions_report-text.test.ts.green | 1 passed (1) | 6 passed (6) | 359ms |
| additions_the-throwaway-repository.test.ts.green | 1 passed (1) | 4 passed (4) | 220ms |
| auditor_on-a-fresh-instance.test.ts.green | 1 passed (1) | 330 passed (330) | 45.15s |
| auditor_without-the-bench.test.ts.green | 1 passed (1) | 26 passed (26) | 383ms |
| bench_a-change-keeps-the-host-lock.test.ts.green | 1 passed (1) | 6 passed (6) | 25.71s |
| bench_closed-to-the-environment.test.ts.green | 1 passed (1) | 55 passed (55) | 366ms |
| bench-command_a-failed-proof-on-a-real-instance.test.ts.green | 1 passed (1) | 3 passed (3) | 67.48s |
| bench-command_a-stopped-proof-on-a-real-instance.test.ts.green | 1 passed (1) | 3 passed (3) | 3.82s |
| bench-command_every-step-red.test.ts.green | 1 passed (1) | 115 passed (115) | 11.40s |
| bench-command_only-proof.test.ts.green | 1 passed (1) | 103 passed (103) | 10.28s |
| bench-command_only-what-it-made.test.ts.green | 1 passed (1) | 19 passed (19) | 2.04s |
| bench-command_the-guard-before-the-rows.test.ts.green | 1 passed (1) | 18 passed (18) | 3.06s |
| bench-command_the-guard-on-a-real-instance.test.ts.green | 1 passed (1) | 2 passed (2) | 74.02s |
| bench-command_the-inventories.test.ts.green | 1 passed (1) | 52 passed (52) | 3.91s |
| bench-command_the-last-resort.test.ts.green | 1 passed (1) | 6 passed (6) | 775ms |
| bench-command_the-look.test.ts.green | 1 passed (1) | 49 passed (49) | 424ms |
| bench-command_the-proof-on-a-real-instance.test.ts.green | 1 passed (1) | 2 passed (2) | 76.53s |
| bench-command_the-records.test.ts.green | 1 passed (1) | 10 passed (10) | 1.71s |
| bench-command_the-refusals.test.ts.green | 1 passed (1) | 27 passed (27) | 1.85s |
| bench-command_the-removal.test.ts.green | 1 passed (1) | 53 passed (53) | 6.74s |
| bench-command_the-revision.test.ts.green | 1 passed (1) | 12 passed (12) | 2.21s |
| bench-command_the-starter.test.ts.green | 1 passed (1) | 15 passed (15) | 4.46s |
| bench-command_the-stop-between.test.ts.green | 1 passed (1) | 11 passed (11) | 6.13s |
| bench-command_the-stop.test.ts.green | 1 passed (1) | 7 passed (7) | 3.19s |
| bench-command_the-upgrade.test.ts.green | 1 passed (1) | 35 passed (35) | 4.01s |
| bench-command_the-whole.test.ts.green | 1 passed (1) | 9 passed (9) | 1.63s |
| bench-command_the-witness.test.ts.green | 1 passed (1) | 8 passed (8) | 6.53s |
| bench-command_the-words.test.ts.green | 1 passed (1) | 19 passed (19) | 806ms |
| bench_every-package-is-typechecked.test.ts.green | 1 passed (1) | 7 passed (7) | 423ms |
| bench_guard-connection.test.ts.green | 1 passed (1) | 20 passed (20) | 214ms |
| bench_guard-decision.test.ts.green | 1 passed (1) | 8 passed (8) | 207ms |
| bench_host-lock.test.ts.green | 1 passed (1) | 12 passed (12) | 3.11s |
| bench_instance.test.ts.green | 1 passed (1) | 18 passed (18) | 37.72s |
| bench_instance-unfinished.test.ts.green | 1 passed (1) | 6 passed (6) | 15.52s |
| bench_no-unchecked-removal.test.ts.green | 1 passed (1) | 24 passed (24) | 911ms |
| bench_planted-on-the-logins.test.ts.green | 1 passed (1) | 9 passed (9) | 34.38s |
| bench_planted-on-the-make.test.ts.green | 1 passed (1) | 4 passed (4) | 128.60s |
| bench_pure-decisions.test.ts.green | 1 passed (1) | 39 passed (39) | 240ms |
| bench_removal-authority.test.ts.green | 1 passed (1) | 25 passed (25) | 212ms |
| bench_state-directory.test.ts.green | 1 passed (1) | 6 passed (6) | 496ms |
| bench_status-of.test.ts.green | 1 passed (1) | 15 passed (15) | 210ms |
| bench_the-removal-proved.test.ts.green | 1 passed (1) | 6 passed (6) | 35.26s |
| bench_what-a-make-meets.test.ts.green | 1 passed (1) | 5 passed (5) | 26.93s |
| bench_where-a-connect-stopped.test.ts.green | 1 passed (1) | 11 passed (11) | 8.39s |
| broadcast_delivery-on-a-fresh-instance.test.ts.green | 1 passed (1) | 22 passed (22) | 59.11s |
| broadcast_delivery-watch-without-the-bench.test.ts.green | 1 passed (1) | 14 passed (14) | 9.58s |
| broadcast_the-door-on-a-fresh-instance.test.ts.green | 1 passed (1) | 41 passed (41) | 34.23s |
| chain_answer.test.ts.green | 1 passed (1) | 13 passed (13) | 335ms |
| chain_compare.test.ts.green | 1 passed (1) | 16 passed (16) | 344ms |
| chain_on-the-bench.test.ts.green | 1 passed (1) | 76 passed (76) | 66.00s |
| chain_read-chain.test.ts.green | 1 passed (1) | 33 passed (33) | 355ms |
| clock_on-a-fresh-instance.test.ts.green | 1 passed (1) | 23 passed (23) | 39.38s |
| clock_on-a-platform-closed-to-public.test.ts.green | 1 passed (1) | 9 passed (9) | 39.33s |
| liveness_on-a-fresh-instance.test.ts.green | 1 passed (1) | 32 passed (32) | 35.40s |
| liveness_on-a-fresh-instance.test.ts.red | 1 failed (1) | 6 failed | 26 passed (32) | 35.83s |
| lock_judge-run.test.ts.green | 1 passed (1) | 20 passed (20) | 168ms |
| lock_judge-structure.test.ts.green | 1 passed (1) | 28 passed (28) | 170ms |
| lock_lock-anew-refusals.test.ts.green | 1 passed (1) | 36 passed (36) | 9.24s |
| lock_lock-anew.test.ts.green | 1 passed (1) | 21 passed (21) | 28.99s |
| lock_lock-baseline.test.ts.green | 1 passed (1) | 8 passed (8) | 4.43s |
| lock_lock-closure.test.ts.green | 1 passed (1) | 10 passed (10) | 13.72s |
| lock_lock-command.test.ts.green | 1 passed (1) | 27 passed (27) | 12.51s |
| lock_pure-texts.test.ts.green | 1 passed (1) | 25 passed (25) | 177ms |
| lock_verify-all.test.ts.green | 1 passed (1) | 5 passed (5) | 10.75s |
| lock_verify-all-whole.test.ts.green | 1 passed (1) | 7 passed (7) | 18.34s |
| lock_verify-anew-reading.test.ts.green | 1 passed (1) | 38 passed (38) | 19.48s |
| lock_verify-anew.test.ts.green | 1 passed (1) | 16 passed (16) | 28.87s |
| lock_verify-copy.test.ts.green | 1 passed (1) | 6 passed (6) | 12.18s |
| lock_verify-judge.test.ts.green | 1 passed (1) | 6 passed (6) | 6.25s |
| lock_verify-one-candidate.test.ts.green | 1 passed (1) | 14 passed (14) | 12.69s |
| lock_verify-run.test.ts.green | 1 passed (1) | 14 passed (14) | 20.46s |
| lock_verify-structure.test.ts.green | 1 passed (1) | 19 passed (19) | 15.75s |
| outside_on-a-fresh-instance.test.ts.green | 1 passed (1) | 27 passed (27) | 108.04s |
| outside_the-third-file-on-a-fresh-instance.test.ts.green | 1 passed (1) | 8 passed (8) | 34.17s |
| outside_without-the-bench.test.ts.green | 1 passed (1) | 146 passed (146) | 6.64s |
| passes_answer.test.ts.green | 1 passed (1) | 10 passed (10) | 320ms |
| passes_function-files-hold-their-function.test.ts.green | 1 passed (1) | 24 passed (24) | 153ms |
| passes_on-the-bench.test.ts.green | 1 passed (1) | 125 passed (125) | 68.04s |
| passes_read-passes.test.ts.green | 1 passed (1) | 92 passed (92) | 375ms |
| roles_on-a-fresh-instance.test.ts.green | 1 passed (1) | 35 passed (35) | 48.89s |
| roles_without-the-bench.test.ts.green | 1 passed (1) | 20 passed (20) | 376ms |
| separation_the-attempts-on-a-fresh-instance.test.ts.green | 1 passed (1) | 32 passed (32) | 36.92s |
| separation_the-text-on-a-fresh-instance.test.ts.green | 1 passed (1) | 45 passed (45) | 60.74s |
| separation_the-third-file-on-a-fresh-instance.test.ts.green | 1 passed (1) | 7 passed (7) | 33.50s |
| separation_without-the-bench.test.ts.green | 1 passed (1) | 91 passed (91) | 2.35s |
| snapshot_a-file-left-out.test.ts.green | 1 passed (1) | 6 passed (6) | 33.82s |
| snapshot_on-a-fresh-instance.test.ts.green | 1 passed (1) | 68 passed (68) | 57.64s |
| snapshot_on-a-fresh-instance.test.ts.red | 1 failed (1) | 67 failed | 1 passed (68) | 33.00s |
| snapshot_without-the-bench.test.ts.green | 1 passed (1) | 45 passed (45) | 3.14s |
| snapshot_without-the-bench.test.ts.red | 1 failed (1) | 3 failed | 42 passed (45) | 3.20s |
| upgrade_chain-at-bent.test.ts.green | 1 passed (1) | 18 passed (18) | 710ms |
| upgrade_chain-at.test.ts.green | 1 passed (1) | 24 passed (24) | 567ms |
| upgrade_clean.test.ts.green | 1 passed (1) | 5 passed (5) | 35.02s |
| upgrade_clean.test.ts.red | 1 failed (1) | 4 failed | 1 passed (5) | 32.08s |
| upgrade_upgraded.test.ts.green | 1 passed (1) | 13 passed (13) | 39.42s |
| upgrade_without-the-bench.test.ts.green | 1 passed (1) | 102 passed (102) | 6.20s |
