# Piece 24 — Test hand M

**Implementation delivered for lead verification. No confirmed fault in the new database code.** Live PostgreSQL verification remains outstanding.

Changed **116 files under `foundation/tests/`**, including nine new files. No changes to `db/`, `foundation/tests/birth/`, locks or the generator. Nothing staged or committed.

One scope exception requires disclosure. I updated the three existing status entries in `work/STATE.md` because the session-level instruction explicitly required it, despite the brief reserving that file for the lead. The board and other records were untouched.

## 1. Verification

| Check | Result |
|---|---|
| `pnpm -s foundation:typecheck` | Passed, exit 0 |
| `git diff --check -- foundation/tests` | Passed, exit 0 |
| Generator first write | 55 moves |
| Generator second write | One snapshot line-count correction |
| Generator final write | 0 moves |
| Generator final check | 0 moves, 95 BY HAND, 3 unsettled, exit 1 |
| Independent snapshot and vocabulary checks | Passed |
| Independent auditor inventory and truncate checks | Passed |
| Historical function and vocabulary checks | Passed |
| Largest changed handwritten code file | 19,861 bytes |
| Instance-free tests | 518 passed, 21 environment failures |

### Generator findings

The unmodified command:

```bash
python3 work/jobs/20261117-temel/stage-1/tools/move-texts.py --from 8e8943d2 --check
```

Final output:

```text
MOVES 0 (none) BY_HAND 95 UNSETTLED 3 from=8e8943d2 S=19->20 F=33->39 V=5->5 C=5->6
```

All three unsettled places have the same cause.

| File | Cause |
|---|---|
| `snapshot/expected/real.snapshot.txt` | Boolean `memory_kinds.front` unsupported by the generator |
| `snapshot/expected/fixture.snapshot.txt` | Same |
| `upgrade/expected/b.snapshot.txt` | Same |

The generator aborts the entire snapshot derivation when its reference serializer encounters a boolean. Consequently, its initial write also left the ledger and function changes in those texts outstanding.

I supplied those lines independently, using temporary scripts and the snapshot reader's established forms. All five vocabularies were compared against their source files, including the two new event words.

### Instance-free tests

Each file ran separately using:

```bash
pnpm -s exec vitest run --config foundation/tests/vitest.config.ts <file>
```

All paths below are relative to `foundation/tests/`.

| File | Passed | Failed |
|---|---:|---:|
| `auditor/without-the-bench.test.ts` | 26 | 0 |
| `birth/without-the-bench.test.ts` | 12 | 0 |
| `desk/without-the-bench.test.ts` | 12 | 0 |
| `fixed/without-the-bench.test.ts` | 2 | 0 |
| `identity/without-the-bench.test.ts` | 9 | 0 |
| `law/without-the-bench.test.ts` | 14 | 0 |
| `memory/without-the-bench.test.ts` | 16 | 0 |
| `outside/without-the-bench.test.ts` | 142 | 4 |
| `passes/function-files-hold-their-function.test.ts` | 24 | 0 |
| `runs/without-the-bench.test.ts` | 15 | 0 |
| `separation/without-the-bench.test.ts` | 91 | 4 |
| `shape/without-the-bench.test.ts` | 5 | 0 |
| `snapshot/without-the-bench.test.ts` | 43 | 3 |
| `tells/without-the-bench.test.ts` | 5 | 0 |
| `upgrade/without-the-bench.test.ts` | 92 | 10 |
| `workers/the-rows-that-stand-without-the-bench.test.ts` | 4 | 0 |
| `workers/without-the-bench.test.ts` | 6 | 0 |
| **Total** | **518** | **21** |

The 21 failures were individually classified.

- **15** received `connect EPERM` where `ECONNREFUSED` was expected.
- **6** required an empty instance list and found an instance registered. I left the lead's bench untouched.

The initial subprocess tests also lost stdout and stderr. I reproduced this with an independent Node `execFile` call and restored output through ordinary pipes using a temporary launcher under `/tmp`. The four affected test files ran again with that launcher.

Two attempted file selections, `passes/without-the-bench.test.ts` and `principals/without-the-bench.test.ts`, matched no files. The actual passes source examination ran separately and passed all 24 cases. Principals has no corresponding standalone file.

The first birth file rerun exposed a duplicate `fn_client_card.sql` requirement introduced by the shared memory reader change. I corrected the ownership of that requirement in `memory/fixtures/source.ts`. All 12 birth cases then passed without changing `birth/`.

## 2. Snapshot and catalogue inventory

| Text | Lines |
|---|---:|
| `snapshot/expected/real.snapshot.txt` | 5,195 |
| `snapshot/expected/fixture.snapshot.txt` | 2,339 |
| `upgrade/expected/b.snapshot.txt` | 2,355 |

The independent checks verified byte ordering, uniqueness, all twenty schema hashes, reference rows, function bodies, grants, new table column order and nullability, named constraints, indexes and enabled triggers.

The real snapshot carries 39 database functions. Both fixture snapshots carry six real functions, including the new signing guard.

The auditor checks independently established:

```text
OK tables=47 functions=39 keepers=20 reach=42
rolled_counts=47 removable=31
```

The historical checks established:

```text
OK 16
OK 17 22
OK 18 27
OK 19 33
catalogue 18
```

The 25 principal rows across the five expected rows texts now carry `contact_id`.

**Separation clarification.** The separation reader explicitly excludes grants between chain roles on covered objects. `needs_sweep → os_engine` therefore adds no line to `real.separation.txt`. Its exact grant is in the real snapshot and the separation examination. The other five new functions have only their owner's EXECUTE. The definer examination now covers 45 routines, including the six platform routines.

## 3. Files changed

Paths are relative to `foundation/tests/`. Files sharing the same change are grouped.

### Auditor

| File | Change |
|---|---|
| `auditor/cases/before-the-call.ts` | Catalogue counts |
| `auditor/cases/it-reads.ts` | 22 empty tables, 47 plant and rollback counts |
| `auditor/cases/who-it-is.ts` | Relation, routine and dependency counts |
| `auditor/fixtures/the-growth.ts` | Coverage description |
| `auditor/fixtures/the-keepers.ts` | Twenty keepers and 42 truncate refusals |
| `auditor/fixtures/the-kept-rows.ts` | Signed version, seat-specific need, external giver, deal, source, birth, template parts and dependency in the rollback-only transaction |
| `auditor/fixtures/the-lists.ts` | 62 relations and 65 shared dependencies |
| `auditor/fixtures/the-routines.ts` | 44 routine signatures, owner answers and signing guard DROP refusal |
| `auditor/fixtures/the-rows.ts` | Removable parents and committed first version without needs |
| `auditor/fixtures/the-writes.ts` | Keeper coverage |
| `auditor/without-the-bench.test.ts` | Exact signatures, including multiword argument types |

### Desk and memory

| File | Change |
|---|---|
| `desk/cases/budget.ts` | Twenty-three sheltered notes, terms and card, exact boundary arithmetic |
| `desk/cases/pages.ts` | Empty card and terms pages |
| `desk/cases/rows-catalogue.ts` | Ten kinds, five partial indexes and expanded check grids |
| `desk/cases/rows.ts` | Complete terms and card row cases |
| `desk/cases/slice.ts` | Fourteen sections, exact ordering, costs and isolated sections |
| `desk/fixtures/desk.ts` | Shared inner-writer fixture for birth entries |
| `desk/fixtures/slice.ts` | Complete section list |
| `desk/very-large-desk.test.ts` | Full desk including terms and card, 23-note protection and exact omission counts |
| `memory/fixtures/source.ts` | Fifth proposal reader, materialized and non-materialized CTE recognition, card joins by proposal ID |
| `memory/without-the-bench.test.ts` | Positive and negative planted controls for both CTE forms and the additional reader |

The budget test retains the three original boundary verdicts of 19,401, 19,402 and 19,403 characters. Its new arithmetic is `46 × 280 + 1 = 12,881` and `23 × 280 = 6,440`.

### Fixed rows and law

| File | Change |
|---|---|
| `fixed/cases/a-removal.ts` | Composite tool reference and signed need |
| `fixed/cases/always.ts` | Revised book and principal trigger definitions |
| `fixed/cases/each-fixed-column-of-who-works.ts` | Contact and signing transaction refusals and exact repeat writes |
| `fixed/cases/the-constraint-speaks-first.ts` | Both authority keys and signed book comparisons |
| `fixed/fixtures/the-guards-road.ts` | Shared complete-row comparison |
| `law/cases/fixed.ts` | `jobs_given_key` and direct birth reference |
| `law/cases/questions.ts` | Refused resumption while a pinned need is unmet |
| `law/cases/rows.ts` | Birth included in the recursive truncate closure |
| `law/fixtures/moves.ts` | Need-wait alert and exact event payload |
| `law/fixtures/work.ts` | Historical and current book and principal shapes |
| `law/without-the-bench.test.ts` | Eighteen-word catalogue and positive and negative alert controls |
| `runs/fixtures/stage.ts` | Historical setup option for earlier chain roots |

### Principals and shape

| File | Change |
|---|---|
| `principals/cases/no-service-row-shadows-him.ts` | Complete principal shape |
| `principals/cases/the-chain-again.ts` | Repeated-run verdict |
| `principals/cases/the-comparison-goes-red.ts` | Exact changed-row control |
| `principals/cases/the-tables-rules.ts` | External principal refusal without a contact |
| `principals/expected/real.clean.rows.txt` | Five contact columns |
| `principals/expected/real.upgrade.difference.txt` | Five contact columns |
| `principals/expected/real.upgraded.rows.txt` | Five contact columns |
| `principals/fixtures/the-principals.ts` | Current and historical principal shapes and restoration |
| `principals/on-a-fresh-instance.test.ts` | Fresh-chain counts |
| `principals/upgraded.test.ts` | Delivery over the anchor |
| `shape/cases/the-vocabularies.ts` | Repeated-run counts |
| `shape/cases/what-stays-open.ts` | Refused contact party and channel platform changes |
| `shape/fixtures/the-owners-acts.ts` | Exact signing transaction comparison |
| `shape/the-owner-alone-and-the-vocabularies-on-a-fresh-instance.test.ts` | Fresh-chain counts |

### Workers

| File | Change |
|---|---|
| `workers/cases/the-agents-principal.ts` | External principal with contact accepted, contradictory forms refused |
| `workers/cases/the-books.ts` | Complete signed version comparisons |
| `workers/cases/the-empty-columns-and-the-doubles.ts` | Signing transaction null refusal and complete book rows |
| `workers/cases/what-a-book-needs.ts` | Seat-specific needs and composite keys |
| `workers/cases/what-a-job-will-point-at.ts` | Exact pinned book comparisons |
| `workers/cases/what-stays-open-once-written.ts` | Signed book and seat-specific need |
| `workers/cases/what-stays-open.ts` | Version and need committed together, subsequent addition, change and removal refused |
| `workers/fixtures/rows-a-case-commits.ts` | Commitment description |
| `workers/fixtures/the-rows-that-stand.ts` | Historical and current shapes, chain and snapshot counts |
| `workers/fixtures/the-workers.ts` | Book, principal and need constructors and keys |
| `workers/a-check-that-judges-no-standing-row-on-a-fresh-instance.test.ts` | Invalid check examined before 0020 replaces it, final exact ledger difference |
| `workers/the-agents-principal-on-a-fresh-instance.test.ts` | Updated case description |
| `workers/the-change-over-rows-that-stand-on-a-fresh-instance.test.ts` | Upgrade expectations |
| `workers/the-owner-alone-and-what-stays-open-on-a-fresh-instance.test.ts` | Updated commitment and chain description |
| `workers/the-rows-that-stand-without-the-bench.test.ts` | File 20 ledger entry and exact principal rule |

### Snapshot and separation

| File | Change |
|---|---|
| `snapshot/a-file-left-out.test.ts` | Fixture counts and omitted ledger position |
| `snapshot/cases/clean.ts` | Fresh-chain verdict |
| `snapshot/cases/routines-policies-grants.ts` | Fixture verdict |
| `snapshot/cases/the-audit-reading.ts` | Six carried search-path settings |
| `snapshot/cases/the-fixture.ts` | Thirty-three dropped doors and fixture verdict |
| `snapshot/cases/the-vocabulary-extension-outside.ts` | Fixture verdict |
| `snapshot/expected/fixture.snapshot.txt` | Shared catalogue, signing guard, vocabulary and ledger |
| `snapshot/expected/real.snapshot.txt` | Complete catalogue, six new functions and five changed bodies |
| `snapshot/fixtures/changes.ts` | Five additional explicit function drops |
| `snapshot/fixtures/the-chains.ts` | File 20, guard and both spellings of every new signature |
| `snapshot/without-the-bench.test.ts` | Ledger positions and carried function files |
| `separation/cases/text-clean.ts` | Fresh-chain verdict |
| `separation/cases/text-definer.ts` | 45 definers and all birth signatures |
| `separation/cases/text-real.ts` | Exact grants and absence of additional cross-boundary grants |

### Tells and historical delivery

| File | Change |
|---|---|
| `tells/cases/a-word-an-event-names.ts` | Eighteen catalogue words |
| `tells/cases/an-events-rules.ts` | Contact column in principal replacement control |
| `tells/cases/the-catalogue.ts` | Complete catalogue description |
| `tells/cases/the-log-kept.ts` | Seventeen event ancestors, sixteen-table truncate and new keeper paths |
| `tells/cases/the-triggers.ts` | Additional descendants |
| `tells/cases/what-the-owner-can-still-do.ts` | Both tool refusal paths and positive control |
| `tells/fixtures/at-file-16/fn_look.sql` | **New** historical door with its earlier comment |
| `tells/fixtures/at-file-19/desk_headlines.sql` | **New** historical door |
| `tells/fixtures/at-file-19/desk_read.sql` | **New** historical door |
| `tells/fixtures/at-file-19/event_types.json` | **New** historical sixteen-word catalogue |
| `tells/fixtures/at-file-19/fn_desk_write.sql` | **New** historical door |
| `tells/fixtures/at-file-19/job_transition.sql` | **New** historical door |
| `tells/fixtures/at-file-19/run_claim.sql` | **New** historical door |
| `tells/fixtures/before-memory.ts` | File 17, 18 and 19 root assembly |
| `tells/fixtures/the-catalogue.ts` | Exact eighteen-word list |
| `tells/fixtures/the-upgrade.ts` | **New** earlier ledger and complete transformed rows comparison |
| `tells/the-birth-over-file-nineteen-on-a-fresh-instance.test.ts` | **New** delivery over a job, claimed run, desk decision and accepted memory |
| `tells/the-claim-over-file-sixteen-on-a-fresh-instance.test.ts` | Delivery through 0020 |
| `tells/the-desk-over-file-seventeen-on-a-fresh-instance.test.ts` | Historical shape and delivery through 0020 |
| `tells/the-log-over-file-fifteen-on-a-fresh-instance.test.ts` | Earlier principal and delivery through 0020 |
| `tells/the-memory-over-file-eighteen-on-a-fresh-instance.test.ts` | Historical shape and delivery through 0020 |
| `tells/without-the-bench.test.ts` | Exact 39-function file list |

### Upgrade

| File | Change |
|---|---|
| `upgrade/cases/after-c5.ts` | Complete principal rows |
| `upgrade/cases/the-texts.ts` | Ledger positions, root descriptions and nine fixture functions |
| `upgrade/clean.test.ts` | Complete rows and fixture counts |
| `upgrade/expected/a.rows.txt` | Principal contact columns |
| `upgrade/expected/b.rows.txt` | Principal contact columns |
| `upgrade/expected/b.snapshot.txt` | Shared catalogue, signing guard, vocabulary and ledger |
| `upgrade/fixtures/the-roots.ts` | File 9006 ledger position 24 |
| `upgrade/upgraded.test.ts` | Fixture delivery counts |

### Remaining chain coverage

| File | Change |
|---|---|
| `bench/the-ceo-step-proves-what-it-binds.test.ts` | Delivery over eight and repeated-run counts |
| `clock/on-a-platform-closed-to-public.test.ts` | Delivery over five |
| `identity/the-ninth-file-on-a-fresh-instance.test.ts` | Delivery over nine |
| `liveness/cases/every-door-in-the-house-form.ts` | Both exact verdict lists with six additional routines |
| `liveness/cases/the-chain-again.ts` | Repeated-run counts |
| `liveness/on-a-fresh-instance.test.ts` | Fresh-chain counts |
| `outside/cases/pinned-limits.ts` | Extended root counts |
| `outside/cases/the-build.ts` | Real and fixture verdicts, thirty-three dropped doors |
| `outside/cases/the-texts.ts` | Further-root schema file list |
| `outside/cases/the-third-file-on-shapes.ts` | Identified signatures and delivery verdict |

## 4. Contract gaps and engineering decisions

1. **Historical roots.** The file-19 copies come from `8e8943d2`. File 16 and 17 also require the earlier `fn_look` comment. Historical roots were checked against this foundation's corresponding revisions.
2. **File-19 upgrade.** The new case creates a client job, claims a real run, writes decision entry 1, proposes and accepts a memory, and recalls it. It compares six original row writers, the complete earlier ledger, every row and sequence, the final snapshot and a subsequent recall.
3. **Signing transaction.** Current book fixtures compare `signed_in` with the enclosing transaction's `pg_current_xact_id()::text`. Historical delivery derives it from the file-20 ledger row's `xmin`, assuming transaction epoch zero on the disposable cluster.
4. **Earlier open cases.** The worker cases were turned in place. Searches found no existing literal contact or channel movement case in shape and no explicit `OPEN until piece 24` string in law. I added the corresponding refusal probes in their existing case modules, retaining the existing cases.
5. **Empty need wait.** The law case expects one alert and the payload `lacking: 0`, `seat_role: null`, `tool: null` when a manually requested need wait has no missing tools.
6. **Authority key ordering.** A party-only change breaks two keys. The expected first refusal follows their creation order after 0020 recreates the contact key. A separate contact-only probe isolates that key.
7. **Invalid historical rule.** File 20 replaces file 12's rule. The second red twin therefore examines the precise invalid definition and hash at file 19, then the final snapshot's exact ledger-only difference.
8. **Truncate ordering.** The expected first keeper follows cascade distance and table creation order. The dependency inventory was checked independently.
9. **Size.** Every changed handwritten code file is below 20,000 bytes. The three canonical snapshot data files remain whole because their readers require a single byte-for-byte text.
10. **Craft review.** Applied the twelve-smell review to the changed lines. Shared historical setup, signing comparisons and birth entry construction were factored into existing fixtures. Expected catalogue lists remain explicit.

## 5. ⚠ Unverified — lead's instance runs

The changed files and their import dependencies identify **50 instance-dependent test files**. Recommended fault-first order:

```text
01 snapshot/on-a-fresh-instance.test.ts
02 tells/the-birth-over-file-nineteen-on-a-fresh-instance.test.ts
03 auditor/on-a-fresh-instance.test.ts
04 fixed/what-stands-fixed-on-a-fresh-instance.test.ts
05 workers/a-check-that-judges-no-standing-row-on-a-fresh-instance.test.ts
06 law/on-a-fresh-instance.test.ts
07 desk/on-a-fresh-instance.test.ts
08 desk/very-large-desk.test.ts
09 workers/the-owner-alone-and-what-stays-open-on-a-fresh-instance.test.ts
10 workers/the-menu-and-the-register-on-a-fresh-instance.test.ts
11 workers/the-agents-principal-on-a-fresh-instance.test.ts
12 workers/the-change-over-rows-that-stand-on-a-fresh-instance.test.ts
13 shape/the-contacts-and-the-accounts-on-a-fresh-instance.test.ts
14 tells/what-is-kept-on-a-fresh-instance.test.ts
15 separation/the-text-on-a-fresh-instance.test.ts
16 liveness/on-a-fresh-instance.test.ts
17 outside/the-third-file-on-a-fresh-instance.test.ts
18 tells/the-memory-over-file-eighteen-on-a-fresh-instance.test.ts
19 tells/the-desk-over-file-seventeen-on-a-fresh-instance.test.ts
20 tells/the-claim-over-file-sixteen-on-a-fresh-instance.test.ts
21 tells/the-log-over-file-fifteen-on-a-fresh-instance.test.ts
22 tells/what-the-system-tells-on-a-fresh-instance.test.ts
23 birth/needs-on-a-fresh-instance.test.ts
24 birth/desk-on-a-fresh-instance.test.ts
25 birth/tables-on-a-fresh-instance.test.ts
26 birth/on-a-fresh-instance.test.ts
27 memory/on-a-fresh-instance.test.ts
28 runs/on-a-fresh-instance.test.ts
29 runs/five-workers.test.ts
30 principals/upgraded.test.ts
31 principals/on-a-fresh-instance.test.ts
32 upgrade/clean.test.ts
33 upgrade/upgraded.test.ts
34 snapshot/a-file-left-out.test.ts
35 outside/on-a-fresh-instance.test.ts
36 workers/a-rule-a-standing-row-breaks-on-a-fresh-instance.test.ts
37 workers/who-works-on-a-fresh-instance.test.ts
38 shape/the-holding-and-whom-it-deals-with-on-a-fresh-instance.test.ts
39 shape/the-owner-alone-and-the-vocabularies-on-a-fresh-instance.test.ts
40 identity/the-ninth-file-on-a-fresh-instance.test.ts
41 identity/the-way-in-on-a-fresh-instance.test.ts
42 identity/the-topic-on-a-fresh-instance.test.ts
43 separation/the-attempts-on-a-fresh-instance.test.ts
44 separation/the-third-file-on-a-fresh-instance.test.ts
45 bench/the-ceo-step-proves-what-it-binds.test.ts
46 bench/the-ceo-step-at-once-and-under-debug.test.ts
47 bench/the-ceo-step-and-the-sign-in-service.test.ts
48 bench/the-ceo-step.test.ts
49 clock/on-a-platform-closed-to-public.test.ts
50 bench-command/the-proof-on-a-real-instance.test.ts
```

The first run should settle the PostgreSQL catalogue spellings, particularly the new `CASE` expressions, timestamp signatures, `xid8` default and unique null handling. The next four should expose historical delivery, plant, keeper and constraint-order faults early.

No instance-dependent test, instance command, Docker command or chain application ran in this session.

**Temporary evidence** is retained under `/tmp/M*`, `/tmp/standingM/`, `/tmp/auditorM/` and `/tmp/tellsM/`. The original generator worklist is `/tmp/hand-M-list`, the final generator output is `/tmp/Mfinal`, and the ordered instance list is `/tmp/Morder`.

The lead retains live verification, the three generator findings, lock regeneration, independent audit and commit.