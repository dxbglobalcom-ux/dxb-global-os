I've brought the locked tests up to the chain's change: all 135 test files of `foundation/tests` pass on their last run (3,750 cases, none failed). Nothing in the database or in the seven chain files looked wrong. Every hand-written expectation that differed was either my own error or one of the four printed-form differences in §2, each settled for the database by reading the SQL.

# Report: piece 19, T2 and the turned cases

## §0 Decisions, findings, stale text

**First of all (SPEC §5 T2):** no fixture chain's own file updates, removes or truncates a row of a guarded table, or removes a row under a key now said RESTRICT. I read every one: `9003`, `9004`, `9005`, the variants `9005-not-null-no-default` and `9006-rows-decide`, `9006-further-outside`, and both `rows.sql`. They touch only `os.parts`, `os.notes`, `os.liveness` and `supabase_functions.migrations`.

**Decisions the contract did not make:**
1. **The turned cases use T1's road.** They go through `fixed/fixtures/the-guards-road.ts` (its `actedOut`, `THE_GUARD`, `ACCEPTED`, `Act`). The house's road says a guard's refusal as `23001 -`, which names no guard, so it cannot meet decision 22.
   - I changed no export of `fixed/`.
   - Locks `piece-17` and `piece-18` will now protect that file. So `fixed/` must be committed by the time those two locks are made again.
   - `workers/cases/what-stays-open.ts` runs whole on that road. Its remaining refusals name a constraint, which both roads say alike.
2. **Two exports renamed, no file renamed.** `whatStaysOpenUntilPiece19` → `heldSincePiece19`, and `whatStaysOpenOnceWritten` → `heldOnceWritten`.
   - Two **file names now lie**, because they hold refusals and nothing in them stays open: `shape/cases/what-stays-open-until-piece-19.ts` and `workers/cases/what-stays-open-once-written.ts`.
   - `workers/cases/what-stays-open.ts` still holds OPEN cases; its name is true.
3. **T1.11's stage-2 half had to change form.** "Two uses of one identity in force now" can no longer be written: once the end ahead is refused, a second open use is refused at `channel_uses_one_open` (`23505`), and the case now holds that. Stage 2's half is kept as an overlap of two rows of one identity — the first use's end written as `now()`, then a use from February — and is named as stage 2's.
4. **The auditor's plant of the kept tables is committed, and taken out by switching each keeper off and on.** The SPEC's first road ("a transaction never committed") cannot hold "every table at one row or more" here: the counts are read by a superuser's and the auditor's own sessions.
   - A committed event left standing would turn the module's later `chain up` (`cases/the-chains-proof.ts`) red. The vocabulary's file is `[]`, and a word an event names cannot leave.
   - So the plant adds the word `aud.planted`, an event acted by the plant's own principal, and its alert.
   - The owner's take-out, first and in one transaction: `alter table … disable trigger <keeper>`, a delete by key, then `enable always trigger` again. This is SPEC §7's limit ("switched off and on inside one transaction"), used on purpose and said so in the fixture's header.
   - The installer's own count of what was planted covers the three new rows. **This needs your yes** — it is the owner changing a table, not a row.
5. **The auditor's relation kinds gain `S`** (word `sequence`, column `last_value`). The reach and dependency lines say `sequence …`, as the readings do. `onARelation` now takes the owner's answers by kind from one function, `ownersAnswers`. It also spells the ten tables whose `truncate … cascade` reaches the log, refused at `os.events`.
6. **`separation/cases/text-definer.ts`:** the database's SECURITY DEFINER routines go from 10 to 14, and the four new ones are now held by name. The separation text itself does not move.
7. **`principals/upgraded.test.ts`:** the difference's own kinds check now reads each line's first two words, so the sequence's line is named exactly. The old `slice(0, indexOf(" {"))` would have cut that line wrongly.
8. **`workers/the-change-over-…test.ts`:** its case "differs in nothing but `agent_id`" now also names the one line of the log's sequence that the delivery brings. It is still an exact list.

**The database or the contract:** nothing in the database looked wrong. The contract's slips:
- SPEC §5 T2 says "four functions' lines (each body whole, in each text)". The fixture texts carry only the two guards; `fn_event` and `fn_look` are dropped by the fixture chains.
- The never-committed plant cannot serve the auditor's counts (point 4).
- "UPDATE … where false no longer allowed on the kept tables" is not true of `os.alerts`. UPDATE stays allowed there, by decision 15.
- T4's `55006` fact did not arise. Seen-first writes no row before its TRUNCATEs, and the plant commits before anything is truncated.

**Stale sentences:**
- **`the-chain.md`:**
  - lines 3–4: "true of the tree at piece 18"; `0014` and `0015` are missing.
  - §3, lines 120–122: the first-form rule names only `fn_is_ceo`. Missing: a guard's first form is its whole form, the trigger rule, and "a key onto a guarded table is ON DELETE RESTRICT".
  - §3, line 170: "three vocabularies since piece 17" — there are four. "A word a kept row names cannot leave" is also missing there.
  - §7 item 3, line 302: "`0013` (`applied=6`)" — the delivery is now `0008`–`0015`, `applied=8`, and the rows gain the sequence's position.
  - §8 item 2, line 337: `REAL_FUNCTION_FILES` "today fn_actor.sql, fn_is_ceo.sql" — `fn_fixed.sql` and `fn_keep.sql` join it. A trigger on a guard joins the policy as an object a door's drop rests on, and `dropTheRealChainsDoors` now drops four.
  - §8 item 2: the auditor's planted row of a kept table needs its keeper switched off to be taken out, and a sequence is a relation kind of the auditor's lists.
- **SPEC:**
  - line 280: "`os:holding`" should be `os:shared`.
  - §5 T2: the two points above (four functions in each text; the never-committed plant).

## §1 Worklist, files changed, locks

**The worklist (my first act, before any edit):**
- Real-chain counts of 13/4/3 in 16 files. Fixture-chain counts of 15/16/17/18 with 5/4 in the snapshot, upgrade and outside directories.
- Clock `applied=8`; identity `applied=4`; bench `applied=5`; workers `DELIVERED` and `EQUAL_TODAY lines=1242`; principals' upgrade `applied=6`.
- The lists `REAL_SCHEMA_FILES`, `REAL_REFERENCE_FILES`, `REAL_FUNCTION_FILES`; `dropTheRealChainsDoors`; the house form's four doors.
- The auditor's 36 relations, 9 functions and 39 dependencies, with its writes and plant.
- The definer count of 10; the outside case's set of changed routines; the fixture's function and reference name lists.
- The rows' texts, and every `ROWS_KEPT … sequences=` an instance with `0015` answers.
- The three snapshot texts, the ledger positions of 9003–9006, and every title saying thirteen, four or three.
- Missed by my sweep, caught by the runs: `snapshot/cases/the-audit-reading.ts` (its list of `pg_temp` lines) and the workers change-over's line list.
- Left as they are, because each stands for an earlier chain or a model:
  - the principals' anchor (`applied=7 standing=7 functions=2 reference=0`);
  - the bench's first eight; the identity's first nine; the separation and outside early roots; clock's stop at file six;
  - the workers' file-11 root (`AT_FILE_ELEVEN`, `KEPT … sequences=0`);
  - the bench-command model counts; `chain/answer` and `passes/answer`.

**Files changed, by lock (56 files, all under `foundation/tests/`):**

- **piece-6** (outside, snapshot, upgrade) — 23 files:
  - `snapshot/expected/real.snapshot.txt` 1242 → 1443 lines: 8 out (6 keys, 2 comments), 209 in (101 body lines, 31 grants, 20 constraints, 14 columns, 11 triggers, 9 comments, 6 settings, 4 relations, 4 indexes, 4 functions, 2 ledger, 2 arguments, 1 sequence).
  - `snapshot/expected/fixture.snapshot.txt` 1334 → 1476: the guards' lines only; 9003/9004 move to ledger 16/17.
  - `upgrade/expected/b.snapshot.txt` 1350 → 1492: the same; 9005 moves to ledger 18.
  - `upgrade/expected/a.rows.txt` and `b.rows.txt`: + `sequence-position os.events_id_seq 1 called f ascending t`.
  - `snapshot/fixtures/the-chains.ts`: 15 schema files, 4 reference files, 4 function files; new `THE_WRITER_DOOR(_IDENTIFIED)`, `THE_LOOK_DOOR(_IDENTIFIED)`, `THE_GUARDS`.
  - `snapshot/fixtures/changes.ts`: drops four doors.
  - `snapshot/cases/clean.ts`: 15/15/8/4.
  - `snapshot/cases/the-fixture.ts`, `routines-policies-grants.ts`, `the-vocabulary-extension-outside.ts`: 17/7/5.
  - `snapshot/cases/the-audit-reading.ts`: four `pg_temp` lines.
  - `snapshot/a-file-left-out.test.ts`: C.1 16/16/7/5 with 9004 at ledger 17; C.3 17/7/4; C.4 17/7/5.
  - `snapshot/without-the-bench.test.ts`: ledger titles; 7 function files and 5 reference files.
  - `upgrade/upgraded.test.ts`: A 17/17/7/5, B 18, C 19; `expectKept(…, 15, 3)` in four places.
  - `upgrade/clean.test.ts`: the clean rows gain the sequence; B 18, C 19.
  - `upgrade/cases/the-texts.ts`: ledger 18, kinds lists, roots' file lists.
  - `upgrade/cases/after-c5.ts`: C.6's text gains the sequence; `ROWS_KEPT rows=23 sequences=3`.
  - `upgrade/fixtures/the-roots.ts`: `C_LEDGER_LINE` at ledger 19.
  - `outside/cases/the-build.ts`: B.2 13/15/8/4; B.3, B.4, B.5 at 17, 18, 19 standing.
  - `outside/cases/the-third-file-on-shapes.ts`: C1 13/15/8/4 and the four new routines in the changed set.
  - `outside/cases/pinned-limits.ts`: `standing=20`.
  - `outside/cases/the-texts.ts`: the further root's eighteen files.
- **piece-7** (separation):
  - `cases/text-clean.ts`: 15/15/8/4.
  - `cases/text-definer.ts`: 14 definer routines, four held by name.
- **piece-8** (liveness):
  - `on-a-fresh-instance.test.ts`: the count.
  - `cases/the-chain-again.ts`: 15/8/4 in five places; `ROWS_KEPT rows=10 sequences=1`.
  - `cases/every-door-in-the-house-form.ts`: eight functions in both lists.
- **piece-10** (clock): `on-a-platform-closed-to-public.test.ts`: `applied=10 standing=15 functions=8 reference=4`.
- **piece-13** (auditor, bench-command):
  - `fixtures/the-lists.ts`: 40 relations (3 tables and 1 sequence added), 13 functions, reach lines say `sequence`.
  - `fixtures/the-writes.ts`: the owner's answers by kind, the kept tables, the cascades, the sequence, the four functions' own answers, two drops refused `2BP01`.
  - `fixtures/the-rows.ts`: the plant and take-out of point 4.
  - `fixtures/the-growth.ts`: comment.
  - `without-the-bench.test.ts`, `cases/before-the-call.ts`, `cases/it-reads.ts`, `cases/who-it-is.ts`: titles.
- **piece-15** (principals):
  - `expected/real.clean.rows.txt`, `real.upgraded.rows.txt`, `real.upgrade.difference.txt`: + the sequence line.
  - `upgraded.test.ts`: `applied=8 standing=15 functions=8 reference=4`; the difference's kinds.
  - `on-a-fresh-instance.test.ts`: the count.
  - `cases/the-chain-again.ts`: run again 15/8/4; `ROWS_KEPT … sequences=1`.
  - `cases/the-rows-after-a-clean-build.ts`: 12 lines, the sequence line held exactly.
- **piece-16** (identity): `the-ninth-file-on-a-fresh-instance.test.ts`: `applied=6 standing=15 functions=8 reference=4`.
- **piece-1** (bench): `the-ceo-step-proves-what-it-binds.test.ts`: `applied=7 standing=15 functions=8 reference=4`; `applied=0 standing=15` (two places).
- **piece-17** (shape):
  - `cases/what-stays-open-until-piece-19.ts`: four turned cases.
  - `the-contacts-and-the-accounts-on-a-fresh-instance.test.ts`: import and comment.
  - `cases/the-vocabularies.ts`: run again 15/8/4.
  - `the-owner-alone-and-the-vocabularies-on-a-fresh-instance.test.ts`: the count.
- **piece-18** (workers):
  - `cases/what-stays-open-once-written.ts`: three turned cases.
  - `cases/what-stays-open.ts`: two turned cases and its header.
  - `the-owner-alone-and-what-stays-open-on-a-fresh-instance.test.ts`: import, 15/15/8/4, comment.
  - `fixtures/the-rows-that-stand.ts`: `DELIVERED` 4/15/8/4; `EQUAL_TODAY lines=1443`.
  - `the-change-over-rows-that-stand-on-a-fresh-instance.test.ts`: the sequence line; title.
  - `the-rows-that-stand-without-the-bench.test.ts`: today's ledger holds 12–15.

**Locks to make again (11):** `piece-1`, `piece-6`, `piece-7`, `piece-8`, `piece-9` (it protects `the-chains.ts` and `changes.ts` by import), `piece-10`, `piece-13`, `piece-15`, `piece-16`, `piece-17`, `piece-18`. `piece-19` is new and yours.

**The nine turned cases** (each now holds `23001` with `os.fn_fixed`'s own words naming the column and table):

| # | Old name opened | New name opens | What it now holds |
|---|---|---|---|
| shape 1 | "T1.11 OPEN until piece 19's one mechanism (a use's client never changes …)" | "T1.11 held since piece 19 (a use's client never changes …)" | `client_id of os.channel_uses` refused; the record still reads the first client |
| shape 2 | "… OPEN … (an authority's contact …)" | "… held since piece 19 (an authority's contact …)" | `contact_id of os.contact_authorities` refused |
| shape 3 | "… OPEN … (an end is written once … never ahead) and stage 2's ending door" | "… held since piece 19 (… never ahead), and what stays stage 2's ending door's" | end a year ahead refused (`never ahead`); second open use `23505 channel_uses_one_open`; the overlap kept as stage 2's |
| shape 4 | "… OPEN … (an end is set once)" | "… held since piece 19 (an end is set once)" | the use's end moved and cleared, and the authority's end cleared: each `written once` |
| workers 1 | "T1.14 OPEN until piece 19's one mechanism, which holds a book's row whole …" | "T1.14 held since piece 19, which holds a book's row whole …" | `version` and `job_type_id of os.books` refused; the pin and the highest version as written |
| workers 2 | "… OPEN … a model … maker" | "… held since piece 19 … a model …" | `maker_id` and `maker_ref of os.models` refused |
| workers 3 | "… OPEN … a tool's slug …" | "… held since piece 19 … a tool's slug …" | `slug of os.tools` refused; the grant and the need stand |
| workers 4 | "T1.14 OPEN until piece 19's one mechanism … path and hash" | "T1.14 held since piece 19 … path and hash" | `path` and `hash of os.books` refused |
| workers 5 | "T1.14 OPEN until piece 19's one mechanism (a principal's kind and agent …)" | "T1.14 held since piece 19 (a principal's kind and agent …)" | `agent_id`, then `kind of os.principals` refused |

## §2 Differences settled at the catalogue

I took the readings on one settling instance and then took it down.
- The real chain: `CHAIN_GREEN applied=15 standing=15 functions=8 reference=4` → `SNAPSHOT_EQUAL lines=1443`.
- The fixture's root A, after the owner dropped four doors: `applied=2 standing=17 functions=7 reference=5` → `SNAPSHOT_EQUAL lines=1476`, equal at its first check.
- Root B: `applied=1 standing=18 functions=7 reference=5` → `SNAPSHOT_EQUAL lines=1492`.
- `SEPARATION_EQUAL lines=238`.
- The clean rows' text equals the committed one.

Every difference, and which side was right:
1. **`events_payload_check`**, all three texts. I wrote the `CASE` on one line; the database prints it over four (escaped `\nCASE\n    WHEN …\n    ELSE false\nEND`). **The database is right:** `pg_get_constraintdef` deparses with the indent flag. The meaning is identical, and the contract says nothing of layout.
2. **Auditor, the owner's INSERT and DELETE on `os.events_id_seq`.** I wrote `42809 cannot change sequence`; the server says `42501 permission denied for sequence events_id_seq`. **The database is right:** a sequence's privileges are USAGE, SELECT and UPDATE only, so its owner holds no INSERT or DELETE to be asked first. UPDATE, which the owner does hold, does reach `42809`.
3. **`the-audit-reading.ts`.** The case held two `pg_temp` lines; there are four. **The database is right:** the fixture now carries both guards in the house form. This was my worklist's miss.
4. **The workers change-over.** The delivery's rows' text gains the unused sequence's line. **The database is right:** `0015` makes it.

The outside text came out unchanged, as expected: `OUTSIDE_EQUAL lines=26` in `outside/on-a-fresh-instance`.

## §3 Every test file, last run

| File | Passed | Failed | Time |
|---|---|---|---|
| additions/caller-environment.test.ts | 17 | 0 | 1.34s |
| additions/command-exits.test.ts | 18 | 0 | 1.36s |
| additions/command-order-and-no-git.test.ts | 11 | 0 | 761ms |
| additions/command-reads-only-commits.test.ts | 7 | 0 | 803ms |
| additions/commit-graph-not-obeyed.test.ts | 3 | 0 | 325ms |
| additions/git-failures.test.ts | 13 | 0 | 834ms |
| additions/history-not-whole.test.ts | 7 | 0 | 600ms |
| additions/index-not-read.test.ts | 12 | 0 | 653ms |
| additions/negated-side.test.ts | 4 | 0 | 322ms |
| additions/office-words.test.ts | 37 | 0 | 159ms |
| additions/place-of-a-path.test.ts | 74 | 0 | 161ms |
| additions/reader-gone.test.ts | 3 | 0 | 337ms |
| additions/report-kinds-and-places.test.ts | 7 | 0 | 414ms |
| additions/report-octopus-and-gitlink.test.ts | 2 | 0 | 306ms |
| additions/report-range.test.ts | 17 | 0 | 557ms |
| additions/report-text.test.ts | 6 | 0 | 360ms |
| additions/the-throwaway-repository.test.ts | 4 | 0 | 233ms |
| auditor/on-a-fresh-instance.test.ts | 698 | 0 | 47.20s |
| auditor/without-the-bench.test.ts | 26 | 0 | 271ms |
| bench/a-change-keeps-the-host-lock.test.ts | 6 | 0 | 25.77s |
| bench/closed-to-the-environment.test.ts | 55 | 0 | 376ms |
| bench/every-package-is-typechecked.test.ts | 7 | 0 | 436ms |
| bench/guard-connection.test.ts | 20 | 0 | 216ms |
| bench/guard-decision.test.ts | 8 | 0 | 212ms |
| bench/host-lock.test.ts | 12 | 0 | 3.15s |
| bench/instance.test.ts | 18 | 0 | 35.74s |
| bench/instance-unfinished.test.ts | 6 | 0 | 15.53s |
| bench/no-unchecked-removal.test.ts | 24 | 0 | 976ms |
| bench/planted-on-the-logins.test.ts | 9 | 0 | 33.09s |
| bench/planted-on-the-make.test.ts | 4 | 0 | 123.06s |
| bench/pure-decisions.test.ts | 39 | 0 | 238ms |
| bench/removal-authority.test.ts | 25 | 0 | 217ms |
| bench/state-directory.test.ts | 6 | 0 | 534ms |
| bench/status-of.test.ts | 15 | 0 | 215ms |
| bench/the-ceo-step-and-the-sign-in-service.test.ts | 8 | 0 | 47.49s |
| bench/the-ceo-step-at-once-and-under-debug.test.ts | 6 | 0 | 44.63s |
| bench/the-ceo-step-proves-what-it-binds.test.ts | 8 | 0 | 46.17s |
| bench/the-ceo-step.test.ts | 18 | 0 | 70.44s |
| bench/the-removal-proved.test.ts | 6 | 0 | 33.38s |
| bench/what-a-make-meets.test.ts | 5 | 0 | 27.05s |
| bench/where-a-connect-stopped.test.ts | 11 | 0 | 8.39s |
| bench-command/a-failed-proof-on-a-real-instance.test.ts | 3 | 0 | 63.30s |
| bench-command/a-stopped-proof-on-a-real-instance.test.ts | 3 | 0 | 4.07s |
| bench-command/every-step-red.test.ts | 115 | 0 | 11.83s |
| bench-command/only-proof.test.ts | 103 | 0 | 10.18s |
| bench-command/only-what-it-made.test.ts | 19 | 0 | 2.16s |
| bench-command/the-guard-before-the-rows.test.ts | 18 | 0 | 3.24s |
| bench-command/the-guard-on-a-real-instance.test.ts | 2 | 0 | 71.35s |
| bench-command/the-inventories.test.ts | 52 | 0 | 3.99s |
| bench-command/the-last-resort.test.ts | 6 | 0 | 794ms |
| bench-command/the-look.test.ts | 49 | 0 | 451ms |
| bench-command/the-proof-on-a-real-instance.test.ts | 2 | 0 | 72.95s |
| bench-command/the-records.test.ts | 10 | 0 | 1.75s |
| bench-command/the-refusals.test.ts | 27 | 0 | 1.82s |
| bench-command/the-removal.test.ts | 53 | 0 | 6.78s |
| bench-command/the-revision.test.ts | 12 | 0 | 2.28s |
| bench-command/the-starter.test.ts | 15 | 0 | 4.45s |
| bench-command/the-stop-between.test.ts | 11 | 0 | 6.14s |
| bench-command/the-stop.test.ts | 7 | 0 | 3.25s |
| bench-command/the-upgrade.test.ts | 35 | 0 | 3.96s |
| bench-command/the-whole.test.ts | 9 | 0 | 1.67s |
| bench-command/the-witness.test.ts | 8 | 0 | 6.57s |
| bench-command/the-words.test.ts | 19 | 0 | 815ms |
| broadcast/delivery-on-a-fresh-instance.test.ts | 23 | 0 | 80.55s |
| broadcast/delivery-watch-without-the-bench.test.ts | 14 | 0 | 9.52s |
| broadcast/the-door-on-a-fresh-instance.test.ts | 41 | 0 | 31.83s |
| chain/answer.test.ts | 13 | 0 | 332ms |
| chain/compare.test.ts | 16 | 0 | 336ms |
| chain/on-the-bench.test.ts | 76 | 0 | 63.58s |
| chain/read-chain.test.ts | 33 | 0 | 345ms |
| clock/on-a-fresh-instance.test.ts | 23 | 0 | 38.37s |
| clock/on-a-platform-closed-to-public.test.ts | 9 | 0 | 37.88s |
| fixed/what-stands-fixed-on-a-fresh-instance.test.ts | 23 | 0 | 31.50s |
| fixed/without-the-bench.test.ts | 2 | 0 | 136ms |
| identity/the-ninth-file-on-a-fresh-instance.test.ts | 9 | 0 | 32.13s |
| identity/the-topic-on-a-fresh-instance.test.ts | 9 | 0 | 61.34s |
| identity/the-way-in-on-a-fresh-instance.test.ts | 40 | 0 | 37.25s |
| identity/without-the-bench.test.ts | 9 | 0 | 241ms |
| liveness/on-a-fresh-instance.test.ts | 32 | 0 | 33.74s |
| lock/judge-run.test.ts | 20 | 0 | 166ms |
| lock/judge-structure.test.ts | 28 | 0 | 169ms |
| lock/lock-anew-refusals.test.ts | 36 | 0 | 8.87s |
| lock/lock-anew.test.ts | 21 | 0 | 28.00s |
| lock/lock-baseline.test.ts | 8 | 0 | 4.21s |
| lock/lock-closure.test.ts | 10 | 0 | 13.30s |
| lock/lock-command.test.ts | 27 | 0 | 12.01s |
| lock/pure-texts.test.ts | 25 | 0 | 164ms |
| lock/verify-all.test.ts | 5 | 0 | 10.34s |
| lock/verify-all-whole.test.ts | 7 | 0 | 17.68s |
| lock/verify-anew-reading.test.ts | 38 | 0 | 18.92s |
| lock/verify-anew.test.ts | 16 | 0 | 27.80s |
| lock/verify-copy.test.ts | 6 | 0 | 11.62s |
| lock/verify-judge.test.ts | 6 | 0 | 6.11s |
| lock/verify-one-candidate.test.ts | 14 | 0 | 12.18s |
| lock/verify-run.test.ts | 14 | 0 | 19.75s |
| lock/verify-structure.test.ts | 19 | 0 | 15.06s |
| outside/on-a-fresh-instance.test.ts | 28 | 0 | 106.20s |
| outside/the-third-file-on-a-fresh-instance.test.ts | 8 | 0 | 32.10s |
| outside/without-the-bench.test.ts | 146 | 0 | 6.48s |
| passes/answer.test.ts | 10 | 0 | 331ms |
| passes/function-files-hold-their-function.test.ts | 24 | 0 | 148ms |
| passes/on-the-bench.test.ts | 125 | 0 | 62.54s |
| passes/read-passes.test.ts | 92 | 0 | 371ms |
| principals/on-a-fresh-instance.test.ts | 24 | 0 | 34.77s |
| principals/upgraded.test.ts | 5 | 0 | 31.66s |
| roles/on-a-fresh-instance.test.ts | 35 | 0 | 47.38s |
| roles/without-the-bench.test.ts | 20 | 0 | 360ms |
| separation/the-attempts-on-a-fresh-instance.test.ts | 33 | 0 | 34.82s |
| separation/the-text-on-a-fresh-instance.test.ts | 45 | 0 | 62.08s |
| separation/the-third-file-on-a-fresh-instance.test.ts | 7 | 0 | 31.39s |
| separation/without-the-bench.test.ts | 94 | 0 | 2.36s |
| shape/the-contacts-and-the-accounts-on-a-fresh-instance.test.ts | 37 | 0 | 31.72s |
| shape/the-holding-and-whom-it-deals-with-on-a-fresh-instance.test.ts | 21 | 0 | 32.06s |
| shape/the-owner-alone-and-the-vocabularies-on-a-fresh-instance.test.ts | 16 | 0 | 33.70s |
| shape/without-the-bench.test.ts | 5 | 0 | 134ms |
| snapshot/a-file-left-out.test.ts | 6 | 0 | 32.19s |
| snapshot/on-a-fresh-instance.test.ts | 68 | 0 | 55.84s |
| snapshot/without-the-bench.test.ts | 46 | 0 | 3.12s |
| tells/what-is-kept-on-a-fresh-instance.test.ts | 21 | 0 | 31.70s |
| tells/what-the-system-tells-on-a-fresh-instance.test.ts | 22 | 0 | 43.12s |
| tells/without-the-bench.test.ts | 4 | 0 | 148ms |
| upgrade/chain-at-bent.test.ts | 18 | 0 | 703ms |
| upgrade/chain-at.test.ts | 24 | 0 | 580ms |
| upgrade/clean.test.ts | 5 | 0 | 31.88s |
| upgrade/upgraded.test.ts | 13 | 0 | 36.96s |
| upgrade/without-the-bench.test.ts | 102 | 0 | 5.80s |
| workers/a-check-that-judges-no-standing-row-on-a-fresh-instance.test.ts | 7 | 0 | 34.49s |
| workers/a-rule-a-standing-row-breaks-on-a-fresh-instance.test.ts | 14 | 0 | 36.16s |
| workers/the-agents-principal-on-a-fresh-instance.test.ts | 9 | 0 | 34.93s |
| workers/the-change-over-rows-that-stand-on-a-fresh-instance.test.ts | 11 | 0 | 34.80s |
| workers/the-menu-and-the-register-on-a-fresh-instance.test.ts | 16 | 0 | 31.97s |
| workers/the-owner-alone-and-what-stays-open-on-a-fresh-instance.test.ts | 23 | 0 | 32.04s |
| workers/the-rows-that-stand-without-the-bench.test.ts | 4 | 0 | 291ms |
| workers/who-works-on-a-fresh-instance.test.ts | 25 | 0 | 31.95s |
| workers/without-the-bench.test.ts | 5 | 0 | 138ms |

Earlier reds, each fixed and rerun:
- `auditor/on-a-fresh-instance`: 697/698 (§2.2).
- `snapshot/on-a-fresh-instance`: 53/68 — one cause, the later ordered steps failed at once (§2.3).
- `workers/the-change-over…`: 10/11 (§2.4).

Each file ran in its own command, bounded at 195 s. No two bench-using files ran together; some bench-free files ran side by side as separate commands.

## §4 Still red, or not written

Nothing is red and nothing is unwritten.

Smell check on my own lines:
- **Fixed:** a one-use local name in `the-writes.ts`.
- **Named, with reason:**
  - `THE_REAL_CHAINS_DOORS` in the house-form case now holds the two guards too. `the-chain.md` §3's door rule binds every function of `os`, and renaming the export would move the lock's meaning.
  - The sequence's line is spelled again in several locked directories, and the cascade list again beside T4's. Each lock's expectation is written by hand in its own directory, and T4's list is not exported.

## §5 Final checks

```
git -C "/home/dxb/DxB Global OS" status --porcelain -- db foundation
 M  (the 56 files of §1, all under foundation/tests/)
?? db/functions/fn_event.sql
?? db/functions/fn_fixed.sql
?? db/functions/fn_keep.sql
?? db/functions/fn_look.sql
?? db/reference/event_types.json
?? db/schema/0014-what-stands-fixed.sql
?? db/schema/0015-what-the-system-tells.sql
?? foundation/tests/fixed/
?? foundation/tests/tells/
pnpm -s … foundation:instance status  →  INSTANCE_ABSENT
pnpm -s … foundation:typecheck        →  exit 0
```

The seven chain files still carry the brief's SHA-256 values. Nothing under `fixed/` or `tells/` changed, and I committed, staged and locked nothing.

## §6 What I read

**Read whole:**
- the brief; `the-chain.md`; `SPEC.md`; the seven chain files;
- `R2-report.md`, `TRIAL-2.md`, `T1-report.md`, `T4-report.md`; piece 18's `T2-report.md` lines 1–160;
- `codebase-design.md`;
- `fixed/fixtures/the-guards-road.ts`; the three turned-case files; `shape/fixtures/the-owners-acts.ts`;
- `snapshot/fixtures/the-chains.ts` and `changes.ts`; `auditor/fixtures/the-lists.ts`, `the-writes.ts`, `the-rows.ts`; `auditor/cases/it-reads.ts`;
- `upgrade/upgraded.test.ts`, `upgrade/clean.test.ts`; `principals/upgraded.test.ts`; the shape test file.

**Read in part:** the other edited files, each around its counts. This includes the auditor's `before-the-call.ts`, `the-catalogue.ts` and `separation/fixtures/attempts-cells.ts`, the house-form case, `after-c5.ts` and the workers' fixtures.

**Searched only:** the whole of `foundation/tests` for counts, number words and lists; the locks' `dirs` and `protected` keys; `foundation/bench/src/auditor.ts`, for its sequence grant.

Of `fixed/` and `tells/` I read the guards' road and searched their imports; their other files I only ran. **Not opened:** `fable-audit.md`, `blind/`, `ASTRA.raw`, and the git history.

result: Piece 19's T2 is done — the nine "OPEN until piece 19" cases now hold the guard's refusal, and 56 test files across 11 locks are brought up to chain files 0014 and 0015; all 135 test files pass (3,750 cases, none failed) and the 11 locks must be made again.
