All checks are done. This session's own rules forbid writing report files, so I did not save `T2-report.md`; as the lead allowed, this message is the report, whole.

# T2 report — piece 18: the locked tests brought up to `0012` and `0013`

All 126 test files of `foundation/tests` pass on their last run, one file per command, with the two chain files in the tree: 3,560 cases. That count includes `workers/`, which I ran and did not edit. I wrote nothing outside `foundation/tests/`, created no file there and renamed none. I staged, committed and locked nothing, and no instance stands.

## §0 Decisions, findings, stale text

**Decisions the contract did not make**

1. **E — piece 17's case (`shape/cases/nobody-but-the-owner.ts`).**
   - It gets its upper file, written in the workers' form: `THE_TABLES(after, upTo)`, read as `BOUNDED = ('0009', '0011']`.
   - With the bound alone, the case's probe would have altered `agents`, a later table, while its title says "an older table … is still read older". It would have passed while saying something untrue.
     - So the probe's older table is now chosen by the same instrument bounded at 0009 (`OLDER`, which reads `liveness`, `principals`). No table is named.
     - New assertions: the older tables are among the others, and the older set is unchanged after the alteration.
   - Added, as in the workers' case, a rolled-back later-file probe: a ledger row `0012-t1-9-a-later-file.sql` and a table made in its transaction.
     - Read with the bound, the reading gives exactly the twelve.
     - Read without it, it contains the twelve and the probe. This uses `arrayContaining` on purpose, so a later piece's real tables move nothing.
   - The reading's `before` field is renamed `others`, because it now holds later tables too; the title and comments are brought up.
   - I tried the bounded, older and unbounded readings and the probe on my instance before writing them. I found no better form than an upper bound.
2. **A principals fixture used on an earlier chain.** `withTheMadeUpSignInBound` (`principals/fixtures/the-claims.ts`) is also called by `identity/the-ninth-file-on-a-fresh-instance.test.ts` while only the first nine files stand, where `os.principals` has no `agent_id`. Once `THE_FIVE` gained the key, that file went red, 1 of 9.
   - The fix: the fixture now takes the five rows the standing chain holds (`theFive`, default `THE_FIVE`).
   - A new hand-written `THE_FIVE_BEFORE_0012` in `the-principals.ts` holds them as they were before `0012`; identity passes it on its nine-file call only.
   - The expected CEO row is `theFive`'s CEO row with the made-up sign-in: the same values as the old literal. Both calls stay exact; nothing is loosened.
3. **`putThePrincipalBack`** now also sets `agent_id = excluded.agent_id` on conflict, so "as it stood in every column" stays true.
4. **The two agent rows of `principals/cases/the-tables-rules.ts`.** Their statements and expected refusals are unchanged.
   - In the green run the server refused both at `principals_stands_for_check`, word for word as the case spells it.
   - The labels now say "an agent row naming no agent, with/without a login". The title and header now say that `0012` admits an agent's row that names an agent, and that this is `workers/`' case.
5. **The auditor's plant.**
   - Keys `a0d0a0d0-…-000000000021` to `…028`.
   - Planted in the order the keys force: department, door tool `aud_planted`, walled seat role, its grant (walled, door), active agent, job type, book v1 at `aud/planted.md` with hash `a`×64, the book's need of the tool, maker, and a model in `testing` with no tier.
   - Taken out in reverse key order inside the owner's same transaction, before the partition's drop.
   - `RELATIONS`' column is `id`, or the key's first column where there is none (`seat_role_id`, `book_id`).
   - Tried on my settling instance first: ten rows planted, ten removed.
6. The `ledger 16` of 9005 in `upgrade/cases/the-texts.ts` stays a hand-written literal; I did not turn it into a computed position.
7. **Procedural slip:** I ran three no-bench upgrade files (`without-the-bench`, `chain-at`, `chain-at-bent`, about 8 s together) in one command, once. All three were green; every other run was one file per command.
8. **Not mine:** `foundation/locks/inventory.json` changed at 15:10:19 while I was running tests. It adds `{ "piece": "piece-18", "lock": true }`. I never wrote under `foundation/locks/` and left it as it is.

**The database:** nothing looked wrong. Every hand-written text equalled the catalogue at its first check.

**Findings for you (not mine to edit):**
- `workers/cases/nobody-but-the-owner.ts:159`: `expect(later.unbounded).toEqual(byCodeUnit([...THE_TEN, "t1_12_later"]))`.
  - The unbounded reading takes every table made by any file after `0011`. The next piece's first real table therefore turns this red and moves lock `piece-18`, against its own comment ("so that the next piece's tables do not move this lock").
  - I read this; I could not run it against a later file.
  - The fix: `expect.arrayContaining([...THE_TEN, "t1_12_later"])`, as piece 17's case now has.
- `the-chain.md` §8 item 2, "With a relation …: the auditor's lists", is incomplete:
  - a new ordinary table also needs a planted row in `auditor/fixtures/the-rows.ts`, because `it-reads.ts` holds every table at ≥1 row after the plant;
  - a column added to a table that holds rows moves every exact row shape a case spells (`THE_FIVE` and its users), and a fixture used on an earlier root must be told which chain stands.
- SPEC §3, "no form is new": no new line kind appears. But `books_path_check` is the first committed line holding a stored backslash, written `\\` by the text's own escape. It round-trips: `SNAPSHOT_EQUAL`.
- SPEC §5 T2 names only `the-tables-rules.ts` as holding a row shape. Five more principals files held one (§1, `piece-15`).

**Stale sentences (yours to edit)**
- **`the-chain.md` lines 3–4**, "True of the tree at the commits of stage 1's piece 17 … `0010` and `0011`": `0012` and `0013` are missing.
- **`the-chain.md` §3**, "`0008` the four principals": it seeds five (SPEC §3 already says so).
- **`the-chain.md` §7 item 3**, "today `0008` … `0011` (`applied=4`)": now `0008`–`0013` (`applied=6`). `0012` and `0013` seed nothing; `0012` adds a column to `os.principals`.
- **`the-chain.md` §8 item 2**: the fixture-owned names lack `os.code`, `os.bytes` and `os.count_parts` (as SPEC §3 says); plus the incompleteness above.
- **`the-chain.md` §9 row 1**, "Still open: the first file that changes a table already holding rows": that file is now `0012`.
- **SPEC §3's last paragraph** counts the eleven-file spellings ("`standing=11` in fifteen …"). That was true when measured; now only one history comment keeps `standing=11` (`snapshot/fixtures/the-chains.ts`).

## §1 The worklist, then the files changed

**The worklist (my first act, before any edit).** Every count, text, list and shape this change moves, swept from `foundation/tests` minus `workers/`.
- The sweep matched the SPEC reading hand's counts exactly: `standing=11` in 15 files, `functions=4` in 14, `reference=3` in 15, `applied=4` in 1, "twenty-six relations" in 4.
- Two of those stay as they are: a history comment in `snapshot/fixtures/the-chains.ts`, and the fixture's C.3 `reference=3` in `a-file-left-out.test.ts`.
- What moved is listed by lock below. The sweep's raw lists are in `/tmp/claude-1000/s/262415664973/scratchpad/t2/counts.txt` and `words.txt`.

**`piece-6` (outside, snapshot, upgrade) — 26 files**
- `snapshot/expected/real.snapshot.txt`: −1 line, the earlier `principals_stands_for_check`.
  - +225 lines by hand: 10 relation, 41 column, 10 comment, 58 constraint (24 c, 10 f, 10 p, 14 u), 24 index, 80 grant, and `ledger 12`/`13` with the brief's hashes.
  - 1018 → 1242 lines.
- `snapshot/expected/fixture.snapshot.txt`: the same −1/+225; 9003/9004 move from `ledger 12/13` to `14/15`; 1110 → 1334.
- `upgrade/expected/b.snapshot.txt`: the same, and 9005 moves `ledger 14` → `16`; 1126 → 1350.
- `upgrade/expected/a.rows.txt`, `b.rows.txt`: five principals lines each gain `"agent_id": null` last.
- `snapshot/fixtures/the-chains.ts`: `REAL_SCHEMA_FILES` now has 13 files; header words.
- `snapshot/cases/clean.ts`: `applied=13 standing=13 functions=4 reference=3`, and its title.
- `snapshot/cases/the-fixture.ts`, `routines-policies-grants.ts`, `the-vocabulary-extension-outside.ts`: `standing=15`.
- `snapshot/a-file-left-out.test.ts`: C.1 `applied=14 standing=14`, with 9004 at `ledger 15`; C.3 and C.4 `standing=15`.
- `snapshot/without-the-bench.test.ts`: two ledger titles.
- `upgrade/upgraded.test.ts`: A `applied=15 standing=15`, B `standing=16`, C `standing=17`.
- `upgrade/clean.test.ts`: `CLEAN_B_ROWS` gains the key; B `applied=16 standing=16`; C `standing=17`; title.
- `upgrade/cases/the-texts.ts`: `B_ONLY` and the computed 9005 line at `ledger 16`; two titles.
- `upgrade/cases/after-c5.ts`: `C6_TEXT`'s five principals lines.
- `upgrade/fixtures/the-roots.ts`: `C_LEDGER_LINE` at `ledger 17` (9006's hash checked by me).
- `outside/cases/the-build.ts`: B.2 `applied=11 standing=13` with its title; fixture/B/further at 15/16/17.
- `outside/cases/the-third-file-on-shapes.ts`: C1 `applied=11 standing=13`, and its title.
- `outside/cases/pinned-limits.ts`: `standing=18`.
- `outside/cases/the-texts.ts`: the further root's list gains `0012` and `0013`; "sixteen".

**`piece-7` (separation)**
- `separation/cases/text-clean.ts`: `applied=13 standing=13 …`, and its title. `real.separation.txt` does not move.

**`piece-8` (liveness)**
- `liveness/on-a-fresh-instance.test.ts`: the 13-file count, title and comment.
- `liveness/cases/the-chain-again.ts`: `standing=13` (five places) and comments.

**`piece-10` (clock)**
- `clock/on-a-platform-closed-to-public.test.ts`: T1.9 e. `applied=8 standing=13`.

**`piece-13` (auditor; bench-command unchanged)**
- `auditor/fixtures/the-lists.ts`: `RELATIONS` gains the ten in byte order; header; "thirty-nine" dependencies.
- `auditor/fixtures/the-rows.ts`: the ten plants, their take-out and their count (§0.5).
- `auditor/without-the-bench.test.ts`, `auditor/cases/before-the-call.ts`, `auditor/cases/who-it-is.ts` (×2): "thirty-six relations".
- `auditor/fixtures/the-growth.ts`: comment names piece 18's ten.

**`piece-15` (principals) — 11 files**
- The three files of `principals/expected/`: every principals line gains `"agent_id": null` last. The difference is still counted from the anchor's chain.
- `principals/upgraded.test.ts`: `THE_UPGRADE = applied=6 standing=13 functions=4 reference=3`; comments.
- `principals/cases/the-chain-again.ts`: `standing=13`; `THE_CEOS_LINE` gains the key; comments.
- `principals/on-a-fresh-instance.test.ts`: the 13-file count, and its title.
- `principals/cases/the-tables-rules.ts`: the row shape; labels; header (§0.4).
- `principals/cases/the-comparison-goes-red.ts`: two literals. Read whole; that is all that moves.
- `principals/cases/no-service-row-shadows-him.ts`: the row shape.
- `principals/fixtures/the-principals.ts`: the `Principal` type, `THE_FIVE`, `THE_FIVE_BEFORE_0012`, the put-back.
- `principals/fixtures/the-claims.ts`: the `theFive` parameter (§0.2).
- `principals/cases/the-rows-after-a-clean-build.ts`: read whole; it does not move (`[1, 3, 5, 1]`, 11 lines).

**`piece-16` (identity)**
- `identity/the-ninth-file-on-a-fresh-instance.test.ts`: `applied=4 standing=13`, and its title; the nine-file call passes `THE_FIVE_BEFORE_0012`.

**`piece-1` (bench)**
- `bench/the-ceo-step-proves-what-it-binds.test.ts`: `applied=5 standing=13` and `applied=0 standing=13`, with their titles.

**`piece-17` (shape)**
- `shape/cases/nobody-but-the-owner.ts`: E (§0.1); 18,784 bytes.
- `shape/cases/the-vocabularies.ts`: `THE_RUN_AGAIN` at `standing=13`.
- `shape/the-owner-alone-and-the-vocabularies-on-a-fresh-instance.test.ts`: the 13-file count, title and comment.

**Locks to make again (9):** `piece-1`, `piece-6`, `piece-7`, `piece-8`, `piece-10`, `piece-13`, `piece-15`, `piece-16`, `piece-17`. `piece-18` is new and yours. Every code file under the size limit is below 20,000 bytes. My two new imports stay inside `foundation/tests` (`../fixtures/the-owners-acts.ts` and `../principals/fixtures/the-principals.ts`).

## §2 Differences settled at the catalogue

None. Every text equalled the catalogue at its first check, so no line was taken from the database.

| Text | How it was read | Result |
|---|---|---|
| `real.snapshot.txt` | clean build: `chain up` → `CHAIN_GREEN applied=13 standing=13 functions=4 reference=3`; again → `applied=0 standing=13 functions=4 reference=3` | `SNAPSHOT_EQUAL lines=1242` |
| `real.separation.txt` | same instance | `SEPARATION_EQUAL lines=238` |
| clean rows text | `rows` on the same instance | every principals line has `"agent_id": null` last, nothing else moved (jsonb orders keys by length) |
| `fixture.snapshot.txt` | owner drops the broadcast and beat doors; root A assembled by hand → `CHAIN_GREEN applied=2 standing=15 functions=5 reference=4` | `SNAPSHOT_EQUAL lines=1334` |
| `b.snapshot.txt` | root B on top → `CHAIN_GREEN applied=1 standing=16 functions=5 reference=4` | `SNAPSHOT_EQUAL lines=1350` |

**How I used the trial's difference file:** I opened `trial-2-snapshot-check.txt` only after `SNAPSHOT_EQUAL` had already been reached. I compared it by script with my hand lines: its 225 `+` lines and 1 `-` line are identical to mine. No line was taken from it.

The rest were held byte for byte by their own cases in the green runs: the outside text (`OUTSIDE_EQUAL lines=26`), the three principals texts, `a.rows`/`b.rows`, and the fixture text read from nothing (road C).

## §3 Roots that keep their earlier form

Each of these stands for "the chain at file N", or is not the real chain at all, so it stays:
- **The principals' anchor** (7 schema files, `functions=2`, `reference=0`): the chain at `a32292c9`.
- **The bench's first eight** (`applied=8 standing=8 functions=3 reference=0`).
- **The identity's first nine with a failing door** (`CHAIN_RED functions-failed applied=9`). Its principals rows are judged against `THE_FIVE_BEFORE_0012`.
- **The separation and outside roots** of the first two or three files.
- **Clock's stop at the sixth file** (`CHAIN_RED file-failed applied=5`).
- **bench-command's canned model counts** (`applied=7 …`, `lines=656`): a throwaway model, not the real chain.

The real chain's runs after the first five moved, as listed in §1.

## §4 Every test file, last run

| File | Result | Cases | Seconds |
|---|---|---|---|
| additions/caller-environment.test.ts | green | 17 passed (17) | 1.48s |
| additions/command-exits.test.ts | green | 18 passed (18) | 1.28s |
| additions/command-order-and-no-git.test.ts | green | 11 passed (11) | 0.70s |
| additions/command-reads-only-commits.test.ts | green | 7 passed (7) | 0.73s |
| additions/commit-graph-not-obeyed.test.ts | green | 3 passed (3) | 0.32s |
| additions/git-failures.test.ts | green | 13 passed (13) | 0.77s |
| additions/history-not-whole.test.ts | green | 7 passed (7) | 0.55s |
| additions/index-not-read.test.ts | green | 12 passed (12) | 0.67s |
| additions/negated-side.test.ts | green | 4 passed (4) | 0.32s |
| additions/office-words.test.ts | green | 37 passed (37) | 0.16s |
| additions/place-of-a-path.test.ts | green | 74 passed (74) | 0.16s |
| additions/reader-gone.test.ts | green | 3 passed (3) | 0.47s |
| additions/report-kinds-and-places.test.ts | green | 7 passed (7) | 0.39s |
| additions/report-octopus-and-gitlink.test.ts | green | 2 passed (2) | 0.30s |
| additions/report-range.test.ts | green | 17 passed (17) | 0.49s |
| additions/report-text.test.ts | green | 6 passed (6) | 0.37s |
| additions/the-throwaway-repository.test.ts | green | 4 passed (4) | 0.22s |
| auditor/on-a-fresh-instance.test.ts | green | 622 passed (622) | 48.34s |
| auditor/without-the-bench.test.ts | green | 26 passed (26) | 0.26s |
| bench-command/a-failed-proof-on-a-real-instance.test.ts | green | 3 passed (3) | 67.65s |
| bench-command/a-stopped-proof-on-a-real-instance.test.ts | green | 3 passed (3) | 3.86s |
| bench-command/every-step-red.test.ts | green | 115 passed (115) | 11.40s |
| bench-command/only-proof.test.ts | green | 103 passed (103) | 10.06s |
| bench-command/only-what-it-made.test.ts | green | 19 passed (19) | 2.12s |
| bench-command/the-guard-before-the-rows.test.ts | green | 18 passed (18) | 3.03s |
| bench-command/the-guard-on-a-real-instance.test.ts | green | 2 passed (2) | 76.13s |
| bench-command/the-inventories.test.ts | green | 52 passed (52) | 3.50s |
| bench-command/the-last-resort.test.ts | green | 6 passed (6) | 0.77s |
| bench-command/the-look.test.ts | green | 49 passed (49) | 0.43s |
| bench-command/the-proof-on-a-real-instance.test.ts | green | 2 passed (2) | 77.92s |
| bench-command/the-records.test.ts | green | 10 passed (10) | 1.68s |
| bench-command/the-refusals.test.ts | green | 27 passed (27) | 1.84s |
| bench-command/the-removal.test.ts | green | 53 passed (53) | 6.85s |
| bench-command/the-revision.test.ts | green | 12 passed (12) | 2.44s |
| bench-command/the-starter.test.ts | green | 15 passed (15) | 4.45s |
| bench-command/the-stop-between.test.ts | green | 11 passed (11) | 6.08s |
| bench-command/the-stop.test.ts | green | 7 passed (7) | 3.34s |
| bench-command/the-upgrade.test.ts | green | 35 passed (35) | 4.00s |
| bench-command/the-whole.test.ts | green | 9 passed (9) | 1.59s |
| bench-command/the-witness.test.ts | green | 8 passed (8) | 6.57s |
| bench-command/the-words.test.ts | green | 19 passed (19) | 0.80s |
| bench/a-change-keeps-the-host-lock.test.ts | green | 6 passed (6) | 25.94s |
| bench/closed-to-the-environment.test.ts | green | 55 passed (55) | 0.37s |
| bench/every-package-is-typechecked.test.ts | green | 7 passed (7) | 0.41s |
| bench/guard-connection.test.ts | green | 20 passed (20) | 0.22s |
| bench/guard-decision.test.ts | green | 8 passed (8) | 0.22s |
| bench/host-lock.test.ts | green | 12 passed (12) | 3.18s |
| bench/instance-unfinished.test.ts | green | 6 passed (6) | 22.16s |
| bench/instance.test.ts | green | 18 passed (18) | 48.38s |
| bench/no-unchecked-removal.test.ts | green | 24 passed (24) | 0.97s |
| bench/planted-on-the-logins.test.ts | green | 9 passed (9) | 35.65s |
| bench/planted-on-the-make.test.ts | green | 4 passed (4) | 134.69s |
| bench/pure-decisions.test.ts | green | 39 passed (39) | 0.26s |
| bench/removal-authority.test.ts | green | 25 passed (25) | 0.23s |
| bench/state-directory.test.ts | green | 6 passed (6) | 0.55s |
| bench/status-of.test.ts | green | 15 passed (15) | 0.22s |
| bench/the-ceo-step-and-the-sign-in-service.test.ts | green | 8 passed (8) | 49.39s |
| bench/the-ceo-step-at-once-and-under-debug.test.ts | green | 6 passed (6) | 51.19s |
| bench/the-ceo-step-proves-what-it-binds.test.ts | green | 8 passed (8) | 54.92s |
| bench/the-ceo-step.test.ts | green | 18 passed (18) | 78.09s |
| bench/the-removal-proved.test.ts | green | 6 passed (6) | 54.19s |
| bench/what-a-make-meets.test.ts | green | 5 passed (5) | 31.24s |
| bench/where-a-connect-stopped.test.ts | green | 11 passed (11) | 8.42s |
| broadcast/delivery-on-a-fresh-instance.test.ts | green | 23 passed (23) | 81.54s |
| broadcast/delivery-watch-without-the-bench.test.ts | green | 14 passed (14) | 9.52s |
| broadcast/the-door-on-a-fresh-instance.test.ts | green | 41 passed (41) | 34.01s |
| chain/answer.test.ts | green | 13 passed (13) | 0.33s |
| chain/compare.test.ts | green | 16 passed (16) | 0.33s |
| chain/on-the-bench.test.ts | green | 76 passed (76) | 66.46s |
| chain/read-chain.test.ts | green | 33 passed (33) | 0.33s |
| clock/on-a-fresh-instance.test.ts | green | 23 passed (23) | 39.90s |
| clock/on-a-platform-closed-to-public.test.ts | green | 9 passed (9) | 40.37s |
| identity/the-ninth-file-on-a-fresh-instance.test.ts | green | 9 passed (9) | 34.63s |
| identity/the-topic-on-a-fresh-instance.test.ts | green | 9 passed (9) | 62.29s |
| identity/the-way-in-on-a-fresh-instance.test.ts | green | 40 passed (40) | 37.78s |
| identity/without-the-bench.test.ts | green | 9 passed (9) | 0.25s |
| liveness/on-a-fresh-instance.test.ts | green | 32 passed (32) | 35.61s |
| lock/judge-run.test.ts | green | 20 passed (20) | 0.16s |
| lock/judge-structure.test.ts | green | 28 passed (28) | 0.16s |
| lock/lock-anew-refusals.test.ts | green | 36 passed (36) | 9.31s |
| lock/lock-anew.test.ts | green | 21 passed (21) | 31.44s |
| lock/lock-baseline.test.ts | green | 8 passed (8) | 4.77s |
| lock/lock-closure.test.ts | green | 10 passed (10) | 13.98s |
| lock/lock-command.test.ts | green | 27 passed (27) | 12.53s |
| lock/pure-texts.test.ts | green | 25 passed (25) | 0.17s |
| lock/verify-all-whole.test.ts | green | 7 passed (7) | 18.94s |
| lock/verify-all.test.ts | green | 5 passed (5) | 11.02s |
| lock/verify-anew-reading.test.ts | green | 38 passed (38) | 19.75s |
| lock/verify-anew.test.ts | green | 16 passed (16) | 28.75s |
| lock/verify-copy.test.ts | green | 6 passed (6) | 11.91s |
| lock/verify-judge.test.ts | green | 6 passed (6) | 6.19s |
| lock/verify-one-candidate.test.ts | green | 14 passed (14) | 12.45s |
| lock/verify-run.test.ts | green | 14 passed (14) | 19.92s |
| lock/verify-structure.test.ts | green | 19 passed (19) | 15.07s |
| outside/on-a-fresh-instance.test.ts | green | 28 passed (28) | 123.01s |
| outside/the-third-file-on-a-fresh-instance.test.ts | green | 8 passed (8) | 36.25s |
| outside/without-the-bench.test.ts | green | 146 passed (146) | 6.57s |
| passes/answer.test.ts | green | 10 passed (10) | 0.33s |
| passes/function-files-hold-their-function.test.ts | green | 24 passed (24) | 0.15s |
| passes/on-the-bench.test.ts | green | 125 passed (125) | 66.28s |
| passes/read-passes.test.ts | green | 92 passed (92) | 0.39s |
| principals/on-a-fresh-instance.test.ts | green | 24 passed (24) | 40.61s |
| principals/upgraded.test.ts | green | 5 passed (5) | 33.54s |
| roles/on-a-fresh-instance.test.ts | green | 35 passed (35) | 48.84s |
| roles/without-the-bench.test.ts | green | 20 passed (20) | 0.38s |
| separation/the-attempts-on-a-fresh-instance.test.ts | green | 33 passed (33) | 37.01s |
| separation/the-text-on-a-fresh-instance.test.ts | green | 45 passed (45) | 64.58s |
| separation/the-third-file-on-a-fresh-instance.test.ts | green | 7 passed (7) | 32.80s |
| separation/without-the-bench.test.ts | green | 94 passed (94) | 2.33s |
| shape/the-contacts-and-the-accounts-on-a-fresh-instance.test.ts | green | 37 passed (37) | 34.11s |
| shape/the-holding-and-whom-it-deals-with-on-a-fresh-instance.test.ts | green | 21 passed (21) | 32.97s |
| shape/the-owner-alone-and-the-vocabularies-on-a-fresh-instance.test.ts | green | 16 passed (16) | 35.02s |
| shape/without-the-bench.test.ts | green | 5 passed (5) | 0.14s |
| snapshot/a-file-left-out.test.ts | green | 6 passed (6) | 33.67s |
| snapshot/on-a-fresh-instance.test.ts | green | 68 passed (68) | 58.54s |
| snapshot/without-the-bench.test.ts | green | 46 passed (46) | 3.17s |
| upgrade/chain-at-bent.test.ts | green | 18 passed (18) | 0.69s |
| upgrade/chain-at.test.ts | green | 24 passed (24) | 0.59s |
| upgrade/clean.test.ts | green | 5 passed (5) | 33.20s |
| upgrade/upgraded.test.ts | green | 13 passed (13) | 38.86s |
| upgrade/without-the-bench.test.ts | green | 102 passed (102) | 5.83s |
| workers/the-agents-principal-on-a-fresh-instance.test.ts | green | 9 passed (9) | 37.45s |
| workers/the-menu-and-the-register-on-a-fresh-instance.test.ts | green | 16 passed (16) | 34.21s |
| workers/the-owner-alone-and-what-stays-open-on-a-fresh-instance.test.ts | green | 18 passed (18) | 33.42s |
| workers/who-works-on-a-fresh-instance.test.ts | green | 25 passed (25) | 34.13s |
| workers/without-the-bench.test.ts | green | 4 passed (4) | 0.14s |

126 files, 126 green, 3,560 cases; `workers/` is the lead's 72.
- The only red during the work was `identity/the-ninth-file-on-a-fresh-instance.test.ts`: 1 failed of 9, caused by my fixture edit and fixed (§0.2).
- Every file that reaches the changed fixtures was run again after the fix.
- The auditor's file went from 492 to 622 cases: the ten new relations, with 13 write attempts each.

## §5 Still red, or not run
- **Red:** nothing.
- **Not run, by the brief's own rule:** `foundation:bench`, `foundation:verify`, `foundation:lock` and the whole `foundation:test`. The nine locks in §1 are stale until you make them again.
- **Read, not run:** the `workers/` finding in §0.

## §6 The tree and the bench at the end
`git -C "/home/dxb/DxB Global OS" status --porcelain -- db foundation`:
```
 M foundation/locks/inventory.json                  ← not mine (§0.8)
 M foundation/tests/auditor/{cases/before-the-call.ts,cases/who-it-is.ts,fixtures/the-growth.ts,fixtures/the-lists.ts,fixtures/the-rows.ts,without-the-bench.test.ts}
 M foundation/tests/bench/the-ceo-step-proves-what-it-binds.test.ts
 M foundation/tests/clock/on-a-platform-closed-to-public.test.ts
 M foundation/tests/identity/the-ninth-file-on-a-fresh-instance.test.ts
 M foundation/tests/liveness/{cases/the-chain-again.ts,on-a-fresh-instance.test.ts}
 M foundation/tests/outside/cases/{pinned-limits.ts,the-build.ts,the-texts.ts,the-third-file-on-shapes.ts}
 M foundation/tests/principals/{cases/no-service-row-shadows-him.ts,cases/the-chain-again.ts,cases/the-comparison-goes-red.ts,cases/the-tables-rules.ts,expected/real.clean.rows.txt,expected/real.upgrade.difference.txt,expected/real.upgraded.rows.txt,fixtures/the-claims.ts,fixtures/the-principals.ts,on-a-fresh-instance.test.ts,upgraded.test.ts}
 M foundation/tests/separation/cases/text-clean.ts
 M foundation/tests/shape/{cases/nobody-but-the-owner.ts,cases/the-vocabularies.ts,the-owner-alone-and-the-vocabularies-on-a-fresh-instance.test.ts}
 M foundation/tests/snapshot/{a-file-left-out.test.ts,cases/clean.ts,cases/routines-policies-grants.ts,cases/the-fixture.ts,cases/the-vocabulary-extension-outside.ts,expected/fixture.snapshot.txt,expected/real.snapshot.txt,fixtures/the-chains.ts,without-the-bench.test.ts}
 M foundation/tests/upgrade/{cases/after-c5.ts,cases/the-texts.ts,clean.test.ts,expected/a.rows.txt,expected/b.rows.txt,expected/b.snapshot.txt,fixtures/the-roots.ts,upgraded.test.ts}
?? db/schema/0012-who-works.sql
?? db/schema/0013-the-menu-and-the-register.sql
?? foundation/tests/workers/
```
(Grouped with braces for length; that is 47 files of mine.)
- `pnpm -s -C "/home/dxb/DxB Global OS" foundation:instance status` → `INSTANCE_ABSENT`, exit 0. I took my settling instance down (`INSTANCE_DOWN`) before any test file ran.
- `pnpm -s -C "/home/dxb/DxB Global OS" foundation:typecheck` → exit 0, after the last edit.
- Both chain files are untouched: `56576b77…6ff064a9` and `4ee0a9ad…0a02fe8e`.
- The run logs are in `/tmp/claude-1000/s/262415664973/scratchpad/t2/logs/` (one per file, plus `summary.txt`). My hand-written lines are in `/tmp/claude-1000/s/262415664973/scratchpad/t2/hand/real-new-lines.txt`.

I checked this against the brief item by item (A–F, §0–§6), with the typecheck, every test file's last run and the final tree state.

result: Piece 18's locked tests are brought up to the 13-file chain: 47 files under 9 locks changed, all 126 test files green (3,560 cases), three snapshot texts equal to the catalogue at first check, one finding on the new workers case reported, and no instance left standing.
