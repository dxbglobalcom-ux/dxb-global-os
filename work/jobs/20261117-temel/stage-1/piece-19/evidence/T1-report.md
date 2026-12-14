I have everything for the report. The forest of checks is done: both test files are green on the final bytes (23/23 on a fresh instance, 2/2 without the bench), typecheck exits 0, no instance stands, and nothing outside `foundation/tests/fixed/` changed.

# Report: piece 19, T1 (`foundation/tests/fixed/`)

## §0 Decisions the contract did not make, what looked wrong, stale sentences

**Decisions I made:**
1. **`fixed/` stays on `0014`'s side of decision 1's cut.** No case reads, spells or counts anything of `0015`:
   - no `applied=`, `functions=` or `reference=` value is spelled;
   - T1.7 reads only the eight tables' triggers, not `alerts_fixed`;
   - T1.4's rule check holds with or without `0015`'s actor key.
2. **The directory has its own road, `fixtures/the-guards-road.ts`.** The house's road (`shape/fixtures/the-owners-acts.ts`, locked under piece 17) says a refusal as `<SQLSTATE> <constraint>`. A guard names no constraint, so its refusal would read `23001 -`. My road says the server's message wherever no constraint is named, which is decision 22's "code and the guard's name in the message".
3. **T1.1 and T1.2 share one case per table** ("beside each"). Every fixed column is its own act line.
4. **The three columns with no change of one column alone** (authority `party_id`, use `serves`, principal `kind`) are held under the replication role set aside, as the item says. For `serves` and `kind` I also change them with their pair on the owner's ordinary road.
5. **T1.4, the client relationship's key moved aside.** The plain move is refused before the guard: `relationships_client_id_check` binds `client_id` to `id`, and `relationships_one_open` refuses a second open client row. So the moved row is also turned partner with its client emptied; then the guard answers `23001 id of os.relationships`. The other five rows use the plain move.
6. **T1.4 extras:**
   - decision 7's rule for every later piece, checked over every foreign key onto any table carrying an `os.fn_fixed` trigger, none named: each must be RESTRICT, and the six are among them;
   - one line showing that a write which does not read the move is refused by the primary key (`23505 tools_pkey`);
   - the limit case on all eight tables: removed and written again in one statement, then removed.
7. **T1.6 extras:** a trigger on DELETE (`39P01`), since §3 names "operation". Also an instrument: the same table with the guard hung rightly refuses its slug (`23001`).
8. **T1.7 reads every non-internal trigger on the eight tables.** So a later piece that adds or re-says a trigger on one of them moves this lock, by design. Under the replication role: the owner is refused the setting (`42501`), and an agent naming rows nobody holds is taken (proof no key is checked). Then each of the eight tables refuses an `id` change.
9. **T1.5 mirrors the four standing cases' exact forms.** The job-table case uses the job table built with `aJobsTable`/`aJob` from `workers/cases/what-a-job-will-point-at.ts`. It also covers a check, a unique key and a foreign key across all eight tables.
10. **Keys follow the pattern `NNNNnnnn-0019-…`.** In T1.3 the row born closed has its own contact and its own site. The first run showed `23505 contact_authorities_one_open` and `23505 channel_uses_one_open` answering before the guard when it shared one with an open row. That was my set-up, not the database.

**What looked wrong:** nothing in the seven files. Every expectation I wrote by hand matched the server, apart from the two set-up errors in point 10, which agree with decision 5.

**Facts I measured that a later piece needs:**
- `create or replace trigger` brings a guard back `enabled O`, not A. A file that says a trigger again must also say `enable always` again.
- A `fn_fixed` trigger whose name sorts before `RI_` answers before the foreign keys. Renamed `"A_relationships_fixed"`, it gave `23001 kind` where `23503 relationships_kind_fkey` and `23503 clients_relationship_fkey` should answer. Decision 5 depends on the names being lowercase.
- Under NO ACTION the walk-round is real: a maker removed and written again in one statement was accepted.
- A trigger switched with plain `enable` does not fire under the replication role set aside: `os.models`' `id` change was accepted.

**Stale sentences:**
- `the-chain.md` lines 3–4: "True of the tree at the commits of stage 1's piece 18 …". The chain is now fifteen files.
- `the-chain.md` line 170: "`db/reference/` holds three vocabularies since piece 17". There are four, with `event_types`.
- `the-chain.md` lines 120–122: the first-form rule mentions only `os.fn_is_ceo()`'s closed form. It does not say a guard's first form is its whole form (decision 9), nor the trigger and RESTRICT rules. SPEC §8 lists both as owed.
- `the-chain.md` line 302: "`applied=6`". It is now 8.
- `the-chain.md` line 337: "`REAL_FUNCTION_FILES`: today `fn_actor.sql`, `fn_is_ceo.sql`". `fn_fixed.sql` and `fn_keep.sql` join it.
- SPEC line 280: "as decision 17 says: `os:company:<uuid>` and `os:holding`". Decision 17 now says `os:shared`.
- The brief's note about `.planning/quick/` paths: the SPEC holds no such path today (grep finds none).

## §1 Files (all under `/home/dxb/DxB Global OS/foundation/tests/fixed/`)

| File | Bytes | What it holds |
|---|---|---|
| `what-stands-fixed-on-a-fresh-instance.test.ts` | 4,493 | fresh instance, real chain, logins; the 20 bench cases; down |
| `without-the-bench.test.ts` | 5,196 | T1.8, and T1.10's source half |
| `fixtures/the-root.ts` | 790 | the chain root (`db/`) and `CHAIN_UP` |
| `fixtures/the-guards-road.ts` | 8,604 | the act road with guard messages, the guard's words, the replication-role session, keys, change helpers |
| `fixtures/one-row-of-each.ts` | 4,177 | one row nothing names on each of the eight tables |
| `fixtures/reading-the-catalogue.ts` | 1,006 | code-unit sort; catalogue lines read with schema-qualified names |
| `cases/each-fixed-column-of-the-shape.ts` | 11,845 | T1.1+T1.2: relationships, contact_authorities, channel_uses |
| `cases/each-fixed-column-of-who-works.ts` | 11,728 | T1.1+T1.2: principals, tools, books, model_makers, models |
| `cases/an-end.ts` | 9,367 | T1.3 on the three tables with an end |
| `cases/a-removal.ts` | 18,800 | T1.4: the limit case, the six keys row by row, the six keys in the catalogue plus the rule |
| `cases/the-constraint-speaks-first.ts` | 12,367 | T1.5 |
| `cases/the-guard-hung-wrongly.ts` | 4,577 | T1.6 |
| `cases/always.ts` | 6,176 | T1.7: the triggers read whole; the replication role set aside |
| `cases/a-row-that-stood-before-its-guard.ts` | 4,372 | T1.9 |
| `cases/nobody-but-the-owner.ts` | 4,830 | T1.10 on the bench |

**Items and the cases that carry them:**
- **T1.1 and T1.2:** 8 cases, one per table.
- **T1.3:** 3 cases.
- **T1.4:** 3 cases.
- **T1.5:** 1 case.
- **T1.6:** 1 case.
- **T1.7:** 2 cases.
- **T1.8:** 1 case, without the bench.
- **T1.9:** 1 case.
- **T1.10:** 2 cases, one on the bench and one without.

## §2 How each item was seen red, then green again

I edited files only inside `fixed/`, ran once, and got 10 failed and 13 passed. Exactly the targeted cases went red, each for its own reason:

| Item | Edit | What went red |
|---|---|---|
| T1.1 (tools) | `tools_fixed` re-made without `slug` | the slug line was `accepted` |
| T1.2 (principals) | `principals_fixed` re-made also holding `sign_in` | the sign-in line gave `23001 … sign_in …` |
| T1.3 (relationships) | `ends_at` held as a plain column | a row born ahead was accepted; the end lines gave the wrong words |
| T1.4 | `models_maker_id_fkey` re-made as NO ACTION | removed and written again was `accepted` |
| T1.5 | guard trigger renamed `"A_relationships_fixed"` | `23001 kind` came before both foreign keys |
| T1.6 | the missing-column trigger hung rightly | `23001` came where `42703` was expected |
| T1.7 (triggers) | `tools_fixed` switched to plain `enable` | the catalogue read `enabled O` |
| T1.7 (replication role) | `models_fixed` switched to plain `enable` | the `id` change on `os.models` was accepted |
| T1.9 | trigger switched back with plain `enable` | `expected 'O' to be 'A'` |
| T1.10 | grant to `os_engine` before the main reading | the ACL showed `os_engine` |

**T1.8:** I copied `db/` to `/tmp`, changed `return null;` to `return new;` in its `fn_fixed.sql`, and pointed `the-root.ts` at the copy. The T1.8 equality failed and T1.10's source half stayed green.

**Restored:** all 15 files are byte-equal to the green record (sha256 diff empty). I removed the temporary copies.

## §3 Results (final run)

- `fixed/what-stands-fixed-on-a-fresh-instance.test.ts`: Test Files 1 passed (1), Tests **23 passed (23)**, 31.79 s.
- `fixed/without-the-bench.test.ts`: Test Files 1 passed (1), Tests **2 passed (2)**, 139 ms.

Earlier runs:
- Bench file, first run: 21 passed and 2 failed (my set-up error in T1.3), 32.25 s. Second run: 23/23, 32.41 s.
- Red-trial run: 10 failed and 13 passed, 32.09 s.

## §4 Still red or not written

Nothing is red, and nothing of T1 is left unwritten. Nothing outside `fixed/` needs to change.

`fixed/` imports exports from:
- `shape/fixtures` (`the-owners-acts.ts`, `the-shape.ts`)
- `workers/fixtures/the-workers.ts` and `workers/cases/what-a-job-will-point-at.ts`
- the `roles`, `separation`, `chain`, `bench` and `liveness` fixtures

If T2's turned cases change one of those exports, this lock moves with it.

**Smell check on my own lines:**
- Fixed: `byCodeUnit` was copied in three files; four names were unclear; two read-backs scanned a table instead of reading by key.
- Kept, with reason: `said` and `theSameRow` repeat the shape of the house's `tried`, because the house's file is locked and does not give the message. `THE_SIX` and `THE_SIX_ONTO` spell the six keys once per reading.

## §5 Final checks

```
git status --porcelain -- db foundation
?? db/functions/fn_event.sql
?? db/functions/fn_fixed.sql
?? db/functions/fn_keep.sql
?? db/functions/fn_look.sql
?? db/reference/event_types.json
?? db/schema/0014-what-stands-fixed.sql
?? db/schema/0015-what-the-system-tells.sql
?? foundation/tests/fixed/
foundation:instance status → INSTANCE_ABSENT
foundation:typecheck → exit 0
```

The seven chain files still carry the brief's SHA-256 values.

## §6 What I read

**Read whole:**
- the brief, `the-chain.md`, `SPEC.md`, the seven chain files, `TRIAL-2.md`, and the TRAPS section of `R2-report.md` (lines 380–413)
- `codebase-design.md`
- `db/schema` files `0008` and `0010`–`0013`, and the three vocabulary files
- `vitest.config.ts`, `foundation/tests/package.json`, `foundation/tsconfig.json`
- workers: `who-works…`, `the-owner-alone…`, `the-change-over…` and `without-the-bench` test files; `the-workers.ts`, `the-root.ts`, `rows-a-case-commits.ts`; the cases `what-stays-open-once-written`, `what-stays-open`, `nobody-but-the-owner`, `what-a-job-will-point-at`, `the-agents-principal`
- shape: `the-owners-acts.ts`, `the-shape.ts`, `the-root.ts`; the cases `what-stays-open-until-piece-19` and `neither-without-the-other`
- `roles/fixtures/the-run.ts` and `catalogue.ts`; `bench/fixtures/ordered-steps.ts`; `chain/fixtures/throwaway-database.ts` and `looking.ts`

**Read in part:** `separation/fixtures/attempts-forms.ts` (lines 100–165) and `liveness/fixtures/the-callers.ts` (lines 1–40).

**Searched only:** the exports of `real-bench.ts`, `command.ts`, `bench-command.ts` and `the-table.ts`; the tests tree for the replication role, trigger readings and `proacl`.

**Not opened:** `fable-audit.md`, `blind/`, `ASTRA.raw`, `TRIAL.md`, `R1-report.md`, and the git history.

result: Piece 19's T1 test directory `foundation/tests/fixed/` is written: 15 files, 22 cases over all ten items. All pass (23/23 on a fresh instance, 2/2 without the bench), each item was seen red and green again, and no instance is left standing.
