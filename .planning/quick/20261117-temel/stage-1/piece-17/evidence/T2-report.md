# T2 report — piece 17: the locked tests brought up to 0010, 0011 and the first three vocabularies

All 121 test files of `foundation/tests` pass on their last run, one file at a time, with the five chain files in the tree (3,338 cases). No chain, contract, bench, lock or product file was changed, and no new file was created. Nothing was staged or committed and no lock was made. No instance stands.

## §0 Decisions the contract left open, and what looked wrong

**Decisions the contract did not make:**
1. **The real ledger case in `snapshot/without-the-bench.test.ts`.** It compared the text's ledger lines in position order. That only equals the text's byte order up to nine files; with ten and eleven, `ledger 10` and `ledger 11` sort before `ledger 2`. The case now compares with `sortedByBytes(expectedLedger(names))`, as its fixture case beside it already did. It is still an exact equality of every line, and its title now says so. This was the only red the run found in the first file I ran (1 of 46 cases).
2. **`REAL_REFERENCE_FILES`** is `["channel_kinds.json", "platforms.json", "relationship_kinds.json"]`, the order `readPasses` gives (by code unit). I added a held-to-disk case in the style of the `REAL_SCHEMA_FILES` one: "real: the vocabulary files of db/reference, by name".
3. **The auditor's `RELATIONS`.** The twelve tables go in the snapshot's byte order of `relation` lines, as the list already was. The UPDATE/CREATE INDEX column is `id` where a table has one, `slug` for the three vocabularies, and `company_id` for `company_legal_homes`.
4. **The auditor's planted rows**, all under the module's `a0d0a0d0-…` keys:
   - a brand `aud-planted`;
   - its legal home from 2000-01-01, naming no legal company;
   - an organisation party;
   - the brand's client relationship and its `os.clients` row under one key, in the owner's one transaction;
   - a contact `aud@planted.invalid` and its authority in that relationship;
   - a mailbox channel (`mail`, `aud@planted.invalid`, `mailbox`) held by the brand;
   - the brand's `client` use of it, as `manager`.

   They are taken out in one transaction in reverse key order: use, channel, authority, contact, `clients`, relationship, home, party, company. The seeded holding row is never written or removed. I tried this on the settling instance before writing it: 9 rows planted, 0 left, `os.companies` back to its seeded row alone.
5. **Three hand-listed roots stay as they are.** Each stands for "the chain as it stood at file N", when no vocabulary existed, so each keeps its empty `reference/`:
   - the principals' anchor root (7 files): count unchanged, only its comment's reason corrected;
   - the bench's first-eight root: unchanged;
   - the identity ninth-file root (9 files, failing door): unchanged; its comment and title now say "first nine".

   The real chain's runs after the last two now count 0010 and 0011.
6. **A file outside the worklist moved.** `principals/cases/the-rows-after-a-clean-build.ts` held the clean rows text at exactly 10 lines and counts `[3, 5, 1]`. It now holds 11 lines and `[1, 3, 5, 1]`, with `os.companies` first.
7. **`principals/cases/the-comparison-goes-red.ts`**, read whole, does not move. It asserts only on its own three plants against `real.clean.rows.txt`, and the seeded row stands in both the text and the database.
8. **How the files were run.** The cost gate refuses a background command to a subagent (`dxb-cost-gate`: "run_in_background … belongs to the lead"). Every file therefore ran as its own foreground command, bounded at 195 s. None needed more: the longest was `bench/planted-on-the-make.test.ts` at 134.9 s.

**The database:** nothing looked wrong. The hand-written real text was `SNAPSHOT_EQUAL` at the first check. The separation text is unchanged (238), the outside text is unchanged (26 lines, checked by `outside/on-a-fresh-instance.test.ts`), and the rows match the files.

**Stale contract text (yours to edit; I touched no contract):**
- **`the-chain.md` §3 "Reference":** "`db/reference/` holds only a `.gitkeep` today, on purpose: no vocabulary exists yet" is now untrue.
- **`the-chain.md` §7 item 3:** "today `0008` … and `0009` (`applied=2`)" is now 0008–0011, `applied=4`. The delivery now seeds five rows of `os.principals` and one of `os.companies`.
- **`the-chain.md` §8 item 2:** the counts list lacks `reference=`, and "the fixture chains open with the real schema files" no longer says they also carry the real reference files. SPEC §3 already says the sentence is owed.
- **`TEXTS-AND-MOVES.md` Q3:** the piece-15 line "principals/expected/*.txt: no change with empty tables" is superseded by its seeded-row paragraph. The three texts did move.

## §1 Files changed, by lock

Nothing changed in `db/`, `foundation/chain`, `foundation/bench*`, `foundation/lock*`, `foundation/locks/`, `foundation/contracts/` or `foundation/tests/shape/`. Every edited code file is under 20,000 bytes; the largest is `auditor/fixtures/the-lists.ts` at 17,355. No import leaves `foundation/tests/`.

**piece-6 — snapshot, upgrade, outside (25 files)**

*The expected texts:*
- `snapshot/expected/real.snapshot.txt`: +297 lines written by hand, 721 → 1018:
  - 12 relation, 55 column, 12 comment;
  - 73 constraint (34 c, 17 f, 12 p, 10 u);
  - 26 index, 96 grant, 21 reference;
  - `ledger 10`/`ledger 11` with the brief's hashes.
- `snapshot/expected/fixture.snapshot.txt`: the same 295 structure and vocabulary lines, `ledger 10`/`11` for 0010/0011, and 9003 → `ledger 12`, 9004 → `ledger 13`; 813 → 1110.
- `upgrade/expected/b.snapshot.txt`: the same, and 9005 → `ledger 14`; 829 → 1126.
- `upgrade/expected/a.rows.txt`, `b.rows.txt`: +1 seeded line, `row os.companies {…}`.

*The fixture builder and its held-to-disk cases:*
- `snapshot/fixtures/the-chains.ts`:
  - `REAL_SCHEMA_FILES` is now eleven files;
  - new `REAL_REFERENCE_FILES`;
  - `fixtureRoot()` puts the real three, read from `db/reference`, beside the fixture's `kinds.json`;
  - the header says why.
- `snapshot/without-the-bench.test.ts`:
  - the new held-to-disk case;
  - the real ledger case in byte order (§0.1);
  - the fixture ledger title;
  - the assembled root's reference list is now 4 names, and the real three's bytes are checked against `db/reference`.

*The real chain's counts:*
- `snapshot/cases/clean.ts`: `CHAIN_GREEN applied=11 standing=11 functions=4 reference=3`, and its title.
- `outside/cases/the-build.ts` B.2 and `outside/cases/the-third-file-on-shapes.ts` C1 (after the first two files): `applied=9 standing=11 functions=4 reference=3`, and their titles.

*The fixture chain's counts:*
- `snapshot/cases/the-fixture.ts`: `applied=2 standing=13 functions=5 reference=4`.
- `snapshot/cases/routines-policies-grants.ts`, `snapshot/cases/the-vocabulary-extension-outside.ts`: `applied=0 standing=13 functions=5 reference=4`.
- `snapshot/a-file-left-out.test.ts`:
  - C.1 `applied=12 standing=12 functions=5 reference=4`, with 9004's line at `ledger 13`;
  - C.3 `applied=0 standing=13 functions=5 reference=3`, and its title (only the fixture's own file is left out);
  - C.4 `applied=0 standing=13 functions=5 reference=4`.
- `upgrade/cases/the-texts.ts`:
  - `B_ONLY` and the computed ledger line: `ledger 14`;
  - the rows kinds lists gain `row os.companies`;
  - the roots' reference list is now 4 names;
  - titles.
- `upgrade/clean.test.ts`: `CLEAN_B_ROWS` gains the seeded row; `applied=14 standing=14 functions=5 reference=4`; C `applied=1 standing=15 functions=5 reference=4`; titles.
- `upgrade/upgraded.test.ts`: A `applied=13 standing=13 …=4`; B `applied=1 standing=14 …=4`; C `applied=1 standing=15 …=4`; `expectKept` 14 → 15 rows (4 places).
- `upgrade/cases/after-c5.ts`: `C6_TEXT` gains the seeded row; `ROWS_KEPT rows=23 sequences=2`; comment.
- `upgrade/fixtures/the-roots.ts`: `C_LEDGER_LINE` → `ledger 15`.
- `outside/cases/the-build.ts`: fixture `applied=2 standing=13 …=4`, B `applied=1 standing=14 …=4`, further root `applied=1 standing=15 …=4`.
- `outside/cases/pinned-limits.ts`: `applied=1 standing=16 functions=5 reference=4`.
- `outside/cases/the-texts.ts`: the further root's file list gains 0010 and 0011; "fourteen schema files".

**piece-7 — separation (1 file)**
- `separation/cases/text-clean.ts`: `applied=11 standing=11 functions=4 reference=3`, and its title.

**piece-8 — liveness (2 files)**
- `liveness/on-a-fresh-instance.test.ts`: `applied=11 standing=11 functions=4 reference=3`, its title and comment.
- `liveness/cases/the-chain-again.ts`: `applied=0 standing=11 functions=4 reference=3` (the constant and three titles); `ROWS_KEPT rows=10` (`expectKept` 9 → 10), its title naming the seeded row; comments.

**piece-10 — clock (1 file)**
- `clock/on-a-platform-closed-to-public.test.ts`: T1.9 e. `applied=6 standing=11 functions=4 reference=3`, and its title.

**piece-13 — auditor (6 files; bench-command unchanged and green)**
- `auditor/fixtures/the-lists.ts`: `RELATIONS` gains the twelve (§0.3); the header says twenty-six relations; the shared dependencies are twenty-nine.
- `auditor/fixtures/the-rows.ts`: nine planted rows, their take-out, `plantedStillStanding` counting them, and the header (§0.4).
- `auditor/without-the-bench.test.ts`, `auditor/cases/before-the-call.ts`, `auditor/cases/who-it-is.ts` (×2): "fourteen relations" → "twenty-six".
- `auditor/fixtures/the-growth.ts`: comment ("nor do piece 17's twelve" carry row security).

**piece-15 — principals (8 files)**
- `principals/expected/real.clean.rows.txt`, `real.upgraded.rows.txt`, `real.upgrade.difference.txt`: +1 line each, the seeded holding row. The difference is still counted from the anchor's chain.
- `principals/upgraded.test.ts`: `THE_UPGRADE = applied=4 standing=11 functions=4 reference=3`; the exact difference is `["row os.companies", 5 × "row os.principals"]`; titles and comments.
- `principals/cases/the-chain-again.ts`: `applied=0 standing=11 functions=4 reference=3`; `expectKept` 9 → 10; title and comments.
- `principals/cases/the-rows-after-a-clean-build.ts`: 11 lines, `[1, 3, 5, 1]`, and its title (§0.6).
- `principals/fixtures/the-runs.ts`: comment only (the anchor held no vocabulary).
- `principals/on-a-fresh-instance.test.ts`: `applied=11 standing=11 functions=4 reference=3`, and its title.

**piece-16 — identity (1 file)**
- `identity/the-ninth-file-on-a-fresh-instance.test.ts`: the real chain after the failing nine is `applied=2 standing=11 functions=4 reference=3`; the failing root's comment and title say "first nine".

**piece-1 — bench (1 file)**
- `bench/the-ceo-step-proves-what-it-binds.test.ts`: `applied=3 standing=11 functions=4 reference=3` and `applied=0 standing=11 functions=4 reference=3`, with their titles.

**Locks owed by you:** pieces 1, 6, 7, 8, 10, 13, 15 and 16 must be made again. No test file was renamed, so no lock's protected paths move.

## §2 Differences settled at the catalogue

There were none. Every hand-written text equalled the catalogue at its first check, so no line was taken from the database. The log is `/tmp/claude-1000/s/460565692458/scratchpad/t2/settled.md`.

All checks ran on one instance I brought up and took down myself:

| Text | Road | Result |
|---|---|---|
| `real.snapshot.txt` | clean build: `chain up` → `CHAIN_GREEN applied=11 standing=11 functions=4 reference=3`; again → `applied=0 standing=11 functions=4 reference=3` | `SNAPSHOT_EQUAL lines=1018` |
| `real.separation.txt` | same instance | `SEPARATION_EQUAL lines=238` |
| clean rows text | `rows`, compared with the hand-written text | equal |
| `fixture.snapshot.txt` | the two real doors dropped by the owner, then the fixture chain on top from a root I assembled by hand → `CHAIN_GREEN applied=2 standing=13 functions=5 reference=4` | `SNAPSHOT_EQUAL lines=1110` |
| `b.snapshot.txt` | revision B on top → `CHAIN_GREEN applied=1 standing=14 functions=5 reference=4` | `SNAPSHOT_EQUAL lines=1126` |

The remaining texts were held byte for byte by their own cases in the green runs:
- `a.rows.txt`, `b.rows.txt`, `CLEAN_B_ROWS` and `C6_TEXT`;
- the three principals texts;
- the fixture text from nothing (road C, `snapshot/a-file-left-out.test.ts`);
- the outside text (26 lines).

The first-time forms read as SPEC §3 recorded them:
- a `date` column;
- composite UNIQUE constraints with their index lines;
- 2- and 4-column foreign keys;
- the deferred key `relationships_client_fkey … deferrable t deferred t … DEFERRABLE INITIALLY DEFERRED`;
- `… NULLS NOT DISTINCT WHERE (ends_at IS NULL)`;
- searched-CASE checks deparsed as `CHECK (\nCASE\n    WHEN … THEN …\n    ELSE …\nEND)`;
- `(platform <> ALL (ARRAY['mail'::text, 'web'::text]))`;
- `(num_nonnulls(holder_company_id, holder_party_id) = 1)`;
- vocabulary rows `reference os.<t> {"slug": "…"}`.

## §3 The fixture decision, as implemented

**Carry the real reference files.** Every root built by `fixtureRoot()` now also holds the three real reference files, read from `db/reference` at run time (`REAL_REFERENCE_FILES`). That covers:
- the snapshot's roots, `fixtureRoot(leftOut)` included;
- the upgrade's `rootA`, `rootB`, `rootC`, `rootEdited` and `rootRefusedWhenPopulated`;
- the outside's `rootFurther`, through `rootB`.

Their runs answer `reference=4`, or `reference=3` where C.3 leaves the fixture's own `kinds.json` out. The fixture texts carry the 21 real vocabulary lines, and both roads (from nothing, and on top of the real chain) reach the same text.

**Carry no reference files.** These keep an empty `reference/`, or have no pass directories at all:
- the principals' anchor root (the anchor's seven files, before any vocabulary);
- the bench's first-eight root (the chain at piece 15);
- the identity root of the first nine files with a failing door (the chain at piece 16);
- the separation and outside roots of the first two or three schema files (schema only).

Each stands for "the chain as it stood at file N", when `db/reference` held no vocabulary.

## §4 Every test file (last run of each; one file per command)

| File | Result | Cases | Seconds |
|---|---|---|---|
| additions/caller-environment.test.ts | green | 17 passed (17) | 1.8s |
| additions/command-exits.test.ts | green | 18 passed (18) | 1.8s |
| additions/command-order-and-no-git.test.ts | green | 11 passed (11) | 1.2s |
| additions/command-reads-only-commits.test.ts | green | 7 passed (7) | 1.3s |
| additions/commit-graph-not-obeyed.test.ts | green | 3 passed (3) | 0.8s |
| additions/git-failures.test.ts | green | 13 passed (13) | 1.3s |
| additions/history-not-whole.test.ts | green | 7 passed (7) | 1.0s |
| additions/index-not-read.test.ts | green | 12 passed (12) | 1.1s |
| additions/negated-side.test.ts | green | 4 passed (4) | 0.8s |
| additions/office-words.test.ts | green | 37 passed (37) | 0.6s |
| additions/place-of-a-path.test.ts | green | 74 passed (74) | 0.6s |
| additions/reader-gone.test.ts | green | 3 passed (3) | 0.8s |
| additions/report-kinds-and-places.test.ts | green | 7 passed (7) | 0.9s |
| additions/report-octopus-and-gitlink.test.ts | green | 2 passed (2) | 0.8s |
| additions/report-range.test.ts | green | 17 passed (17) | 1.0s |
| additions/report-text.test.ts | green | 6 passed (6) | 0.8s |
| additions/the-throwaway-repository.test.ts | green | 4 passed (4) | 0.7s |
| auditor/on-a-fresh-instance.test.ts | green | 492 passed (492) | 48.1s |
| auditor/without-the-bench.test.ts | green | 26 passed (26) | 0.7s |
| bench/a-change-keeps-the-host-lock.test.ts | green | 6 passed (6) | 26.2s |
| bench/closed-to-the-environment.test.ts | green | 55 passed (55) | 0.8s |
| bench-command/a-failed-proof-on-a-real-instance.test.ts | green | 3 passed (3) | 70.1s |
| bench-command/a-stopped-proof-on-a-real-instance.test.ts | green | 3 passed (3) | 4.2s |
| bench-command/every-step-red.test.ts | green | 115 passed (115) | 12.1s |
| bench-command/only-proof.test.ts | green | 103 passed (103) | 10.7s |
| bench-command/only-what-it-made.test.ts | green | 19 passed (19) | 2.6s |
| bench-command/the-guard-before-the-rows.test.ts | green | 18 passed (18) | 3.6s |
| bench-command/the-guard-on-a-real-instance.test.ts | green | 2 passed (2) | 76.8s |
| bench-command/the-inventories.test.ts | green | 52 passed (52) | 4.3s |
| bench-command/the-last-resort.test.ts | green | 6 passed (6) | 1.3s |
| bench-command/the-look.test.ts | green | 49 passed (49) | 0.9s |
| bench-command/the-proof-on-a-real-instance.test.ts | green | 2 passed (2) | 80.7s |
| bench-command/the-records.test.ts | green | 10 passed (10) | 2.1s |
| bench-command/the-refusals.test.ts | green | 27 passed (27) | 2.3s |
| bench-command/the-removal.test.ts | green | 53 passed (53) | 7.1s |
| bench-command/the-revision.test.ts | green | 12 passed (12) | 2.7s |
| bench-command/the-starter.test.ts | green | 15 passed (15) | 4.9s |
| bench-command/the-stop-between.test.ts | green | 11 passed (11) | 6.6s |
| bench-command/the-stop.test.ts | green | 7 passed (7) | 3.6s |
| bench-command/the-upgrade.test.ts | green | 35 passed (35) | 4.4s |
| bench-command/the-whole.test.ts | green | 9 passed (9) | 2.1s |
| bench-command/the-witness.test.ts | green | 8 passed (8) | 7.0s |
| bench-command/the-words.test.ts | green | 19 passed (19) | 1.3s |
| bench/every-package-is-typechecked.test.ts | green | 7 passed (7) | 0.9s |
| bench/guard-connection.test.ts | green | 20 passed (20) | 0.8s |
| bench/guard-decision.test.ts | green | 8 passed (8) | 0.7s |
| bench/host-lock.test.ts | green | 12 passed (12) | 3.6s |
| bench/instance.test.ts | green | 18 passed (18) | 39.0s |
| bench/instance-unfinished.test.ts | green | 6 passed (6) | 15.9s |
| bench/no-unchecked-removal.test.ts | green | 24 passed (24) | 1.4s |
| bench/planted-on-the-logins.test.ts | green | 9 passed (9) | 36.5s |
| bench/planted-on-the-make.test.ts | green | 4 passed (4) | 134.9s |
| bench/pure-decisions.test.ts | green | 39 passed (39) | 0.7s |
| bench/removal-authority.test.ts | green | 25 passed (25) | 0.7s |
| bench/state-directory.test.ts | green | 6 passed (6) | 1.0s |
| bench/status-of.test.ts | green | 15 passed (15) | 0.7s |
| bench/the-ceo-step-and-the-sign-in-service.test.ts | green | 8 passed (8) | 51.8s |
| bench/the-ceo-step-at-once-and-under-debug.test.ts | green | 6 passed (6) | 49.9s |
| bench/the-ceo-step-proves-what-it-binds.test.ts | green | 8 passed (8) | 50.4s |
| bench/the-ceo-step.test.ts | green | 18 passed (18) | 75.2s |
| bench/the-removal-proved.test.ts | green | 6 passed (6) | 37.5s |
| bench/what-a-make-meets.test.ts | green | 5 passed (5) | 27.4s |
| bench/where-a-connect-stopped.test.ts | green | 11 passed (11) | 8.8s |
| broadcast/delivery-on-a-fresh-instance.test.ts | green | 23 passed (23) | 83.4s |
| broadcast/delivery-watch-without-the-bench.test.ts | green | 14 passed (14) | 10.0s |
| broadcast/the-door-on-a-fresh-instance.test.ts | green | 41 passed (41) | 35.9s |
| chain/answer.test.ts | green | 13 passed (13) | 0.8s |
| chain/compare.test.ts | green | 16 passed (16) | 0.8s |
| chain/on-the-bench.test.ts | green | 76 passed (76) | 67.1s |
| chain/read-chain.test.ts | green | 33 passed (33) | 0.8s |
| clock/on-a-fresh-instance.test.ts | green | 23 passed (23) | 41.6s |
| clock/on-a-platform-closed-to-public.test.ts | green | 9 passed (9) | 41.3s |
| identity/the-ninth-file-on-a-fresh-instance.test.ts | green | 9 passed (9) | 35.0s |
| identity/the-topic-on-a-fresh-instance.test.ts | green | 9 passed (9) | 65.7s |
| identity/the-way-in-on-a-fresh-instance.test.ts | green | 40 passed (40) | 40.3s |
| identity/without-the-bench.test.ts | green | 9 passed (9) | 0.7s |
| liveness/on-a-fresh-instance.test.ts | green | 32 passed (32) | 37.8s |
| lock/judge-run.test.ts | green | 20 passed (20) | 0.6s |
| lock/judge-structure.test.ts | green | 28 passed (28) | 0.6s |
| lock/lock-anew-refusals.test.ts | green | 36 passed (36) | 9.1s |
| lock/lock-anew.test.ts | green | 21 passed (21) | 28.1s |
| lock/lock-baseline.test.ts | green | 8 passed (8) | 4.7s |
| lock/lock-closure.test.ts | green | 10 passed (10) | 13.6s |
| lock/lock-command.test.ts | green | 27 passed (27) | 12.6s |
| lock/pure-texts.test.ts | green | 25 passed (25) | 0.6s |
| lock/verify-all.test.ts | green | 5 passed (5) | 10.6s |
| lock/verify-all-whole.test.ts | green | 7 passed (7) | 17.8s |
| lock/verify-anew-reading.test.ts | green | 38 passed (38) | 19.2s |
| lock/verify-anew.test.ts | green | 16 passed (16) | 27.9s |
| lock/verify-copy.test.ts | green | 6 passed (6) | 12.0s |
| lock/verify-judge.test.ts | green | 6 passed (6) | 6.4s |
| lock/verify-one-candidate.test.ts | green | 14 passed (14) | 12.4s |
| lock/verify-run.test.ts | green | 14 passed (14) | 20.0s |
| lock/verify-structure.test.ts | green | 19 passed (19) | 15.4s |
| outside/on-a-fresh-instance.test.ts | green | 28 passed (28) | 106.8s |
| outside/the-third-file-on-a-fresh-instance.test.ts | green | 8 passed (8) | 35.5s |
| outside/without-the-bench.test.ts | green | 146 passed (146) | 6.9s |
| passes/answer.test.ts | green | 10 passed (10) | 0.8s |
| passes/function-files-hold-their-function.test.ts | green | 24 passed (24) | 0.6s |
| passes/on-the-bench.test.ts | green | 125 passed (125) | 66.4s |
| passes/read-passes.test.ts | green | 92 passed (92) | 0.8s |
| principals/on-a-fresh-instance.test.ts | green | 24 passed (24) | 39.5s |
| principals/upgraded.test.ts | green | 5 passed (5) | 35.3s |
| roles/on-a-fresh-instance.test.ts | green | 35 passed (35) | 50.0s |
| roles/without-the-bench.test.ts | green | 20 passed (20) | 0.8s |
| separation/the-attempts-on-a-fresh-instance.test.ts | green | 33 passed (33) | 38.4s |
| separation/the-text-on-a-fresh-instance.test.ts | green | 45 passed (45) | 65.1s |
| separation/the-third-file-on-a-fresh-instance.test.ts | green | 7 passed (7) | 35.6s |
| separation/without-the-bench.test.ts | green | 94 passed (94) | 2.8s |
| shape/the-contacts-and-the-accounts-on-a-fresh-instance.test.ts | green | 22 passed (22) | 34.4s |
| shape/the-holding-and-whom-it-deals-with-on-a-fresh-instance.test.ts | green | 20 passed (20) | 35.4s |
| shape/the-owner-alone-and-the-vocabularies-on-a-fresh-instance.test.ts | green | 12 passed (12) | 36.1s |
| shape/without-the-bench.test.ts | green | 5 passed (5) | 0.6s |
| snapshot/a-file-left-out.test.ts | green | 6 passed (6) | 35.5s |
| snapshot/on-a-fresh-instance.test.ts | green | 68 passed (68) | 59.4s |
| snapshot/without-the-bench.test.ts | green | 46 passed (46) | 3.6s |
| upgrade/chain-at-bent.test.ts | green | 18 passed (18) | 1.2s |
| upgrade/chain-at.test.ts | green | 24 passed (24) | 1.0s |
| upgrade/clean.test.ts | green | 5 passed (5) | 35.4s |
| upgrade/upgraded.test.ts | green | 13 passed (13) | 41.5s |
| upgrade/without-the-bench.test.ts | green | 102 passed (102) | 6.2s |

121 files, all green, 3,338 cases passed, none failed or skipped.

`snapshot/without-the-bench.test.ts` was red on its first run: 1 failed, 45 passed, in 3.5 s. The failing case was the real ledger case's position order (§0.1). After that fix it is the 46/46 above. Every other file was green on its first run.

The full logs are under `/tmp/claude-1000/s/460565692458/scratchpad/t2/logs/` (one `.log` per file and `summary.txt`).

## §5 Still red, or not run

- **Red:** nothing.
- **Not run, by the brief's own rule:** `foundation:bench`, `foundation:verify`, `foundation:lock` and the whole `foundation:test`. The locks of pieces 1, 6, 7, 8, 10, 13, 15 and 16 are therefore stale until you make them again; `verify` will be red for those pieces until then, by design.

## §6 The tree and the bench at the end

`git -C "/home/dxb/DxB Global OS" status --porcelain -- db foundation`:
```
 M foundation/tests/auditor/cases/before-the-call.ts
 M foundation/tests/auditor/cases/who-it-is.ts
 M foundation/tests/auditor/fixtures/the-growth.ts
 M foundation/tests/auditor/fixtures/the-lists.ts
 M foundation/tests/auditor/fixtures/the-rows.ts
 M foundation/tests/auditor/without-the-bench.test.ts
 M foundation/tests/bench/the-ceo-step-proves-what-it-binds.test.ts
 M foundation/tests/clock/on-a-platform-closed-to-public.test.ts
 M foundation/tests/identity/the-ninth-file-on-a-fresh-instance.test.ts
 M foundation/tests/liveness/cases/the-chain-again.ts
 M foundation/tests/liveness/on-a-fresh-instance.test.ts
 M foundation/tests/outside/cases/pinned-limits.ts
 M foundation/tests/outside/cases/the-build.ts
 M foundation/tests/outside/cases/the-texts.ts
 M foundation/tests/outside/cases/the-third-file-on-shapes.ts
 M foundation/tests/principals/cases/the-chain-again.ts
 M foundation/tests/principals/cases/the-rows-after-a-clean-build.ts
 M foundation/tests/principals/expected/real.clean.rows.txt
 M foundation/tests/principals/expected/real.upgrade.difference.txt
 M foundation/tests/principals/expected/real.upgraded.rows.txt
 M foundation/tests/principals/fixtures/the-runs.ts
 M foundation/tests/principals/on-a-fresh-instance.test.ts
 M foundation/tests/principals/upgraded.test.ts
 M foundation/tests/separation/cases/text-clean.ts
 M foundation/tests/snapshot/a-file-left-out.test.ts
 M foundation/tests/snapshot/cases/clean.ts
 M foundation/tests/snapshot/cases/routines-policies-grants.ts
 M foundation/tests/snapshot/cases/the-fixture.ts
 M foundation/tests/snapshot/cases/the-vocabulary-extension-outside.ts
 M foundation/tests/snapshot/expected/fixture.snapshot.txt
 M foundation/tests/snapshot/expected/real.snapshot.txt
 M foundation/tests/snapshot/fixtures/the-chains.ts
 M foundation/tests/snapshot/without-the-bench.test.ts
 M foundation/tests/upgrade/cases/after-c5.ts
 M foundation/tests/upgrade/cases/the-texts.ts
 M foundation/tests/upgrade/clean.test.ts
 M foundation/tests/upgrade/expected/a.rows.txt
 M foundation/tests/upgrade/expected/b.rows.txt
 M foundation/tests/upgrade/expected/b.snapshot.txt
 M foundation/tests/upgrade/fixtures/the-roots.ts
 M foundation/tests/upgrade/upgraded.test.ts
?? db/reference/channel_kinds.json
?? db/reference/platforms.json
?? db/reference/relationship_kinds.json
?? db/schema/0010-who-is-dealt-with.sql
?? db/schema/0011-accounts.sql
?? foundation/tests/shape/
```

- `pnpm -s -C "/home/dxb/DxB Global OS" foundation:instance status` → `INSTANCE_ABSENT` (exit 0). The one instance I made by hand was taken down (`INSTANCE_DOWN`); every test file's own instance was gone after its run.
- `pnpm -s -C "/home/dxb/DxB Global OS" foundation:typecheck` → exit 0, run after the last edit.
- The five chain files are untouched and uncommitted. `0010` hashes to `61e75b53087b9f3fc2a84333211151fc6161bcbe47d7527997c05078ec071b4d` and `0011` to `f46452e478c92e620b4ccec3f38805218f069998e30aabebb24d9964b9f7af7c`. `db/reference/.gitkeep` stays.
