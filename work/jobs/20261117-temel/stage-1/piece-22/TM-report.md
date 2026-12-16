# Piece 22 — Test hand M

**Implementation complete. Live database verification and one generator defect remain with the lead.**

Changed 62 files under `foundation/tests/`, including one new upgrade test. No changes to `db/`, `desk/`, locks or the generator. Nothing staged or committed.

## 1. Verification

| Check | Result |
|---|---|
| `pnpm -s foundation:typecheck` | Passed, exit 0 |
| `git diff --check -- foundation/tests` | Passed, exit 0 |
| Generator first write, with temporary parser workaround | 64 moves, 136 BY HAND, 0 unsettled |
| Generator second write | One snapshot line-count correction |
| Generator final write | 0 moves |
| Generator final check, with workaround | `MOVES 0 (none) BY_HAND 105 UNSETTLED 0`, exit 0 |
| Unmodified generator | Failed, exit 1. Defect below |
| Independent snapshot and rows verification | Passed |
| Largest changed handwritten code file | 19,672 bytes |
| Instance-free tests | 468 passed, 15 sandbox connection failures |

### Generator defect

The requested command fails before producing its worklist.

```text
python3 work/jobs/20261117-temel/stage-1/tools/move-texts.py --from a65b357f --check

AttributeError: 'Function' object has no attribute 'returns'
```

`move-texts.py` line 118 reads `f.returns` unconditionally. The declaration parser requires a literal space between `)` and `returns`. `desk_headlines.sql` has a newline there, so its `Function` constructor returns before assigning that attribute.

I reproduced this on the dry run, `--write` and `--check`. I ran the generator through `/tmp/desk-m.25ArTlwk/run.py`, allowing whitespace before `returns` in that invocation's parser. The repository script remains unchanged.

All five new functions subsequently appeared on the BY HAND list because their argument types exceed the generator's supported vocabulary. I derived their lines separately.

The final wrapped check reported:

```text
MOVES 0 (none) BY_HAND 105 UNSETTLED 0 from=a65b357f S=17->18 F=22->27 V=4->4 C=5->5
```

The remaining reminders include intentional catalogue decisions, sequence checks, word-count candidates and reminders that look for routine names in their former files. None was marked `UNSETTLED`.

### Instance-free tests

Each file ran separately with the requested Vitest command.

| File relative to `foundation/tests/` | Passed | Failed |
|---|---:|---:|
| `auditor/without-the-bench.test.ts` | 26 | 0 |
| `fixed/without-the-bench.test.ts` | 2 | 0 |
| `law/without-the-bench.test.ts` | 13 | 0 |
| `outside/without-the-bench.test.ts` | 143 | 3 |
| `passes/function-files-hold-their-function.test.ts` | 24 | 0 |
| `runs/without-the-bench.test.ts` | 15 | 0 |
| `separation/without-the-bench.test.ts` | 91 | 3 |
| `snapshot/without-the-bench.test.ts` | 45 | 1 |
| `tells/without-the-bench.test.ts` | 5 | 0 |
| `upgrade/without-the-bench.test.ts` | 94 | 8 |
| `workers/the-rows-that-stand-without-the-bench.test.ts` | 4 | 0 |
| `workers/without-the-bench.test.ts` | 6 | 0 |
| **Total** | **468** | **15** |

The initial subprocess-based runs lost stdout and stderr. I reproduced that independently with Node's `execFile`, then restored output transport through ordinary pipes using a temporary launcher under `/tmp`. The four affected test files ran again.

All 15 remaining failures produced `connect EPERM` where `ECONNREFUSED` was expected. I checked every failure. No assertion was changed to accommodate the sandbox.

## 2. Snapshot and catalogue inventory

The independent verification script checked byte ordering, uniqueness, all 18 schema hashes, preservation of earlier non-ledger lines, column names and nullability, constraints, indexes, triggers, function bodies, comments and grants.

| Text | Lines |
|---|---:|
| `snapshot/expected/real.snapshot.txt` | 3,666 |
| `snapshot/expected/fixture.snapshot.txt` | 1,945 |
| `upgrade/expected/b.snapshot.txt` | 1,961 |

All three contain the same 121 new catalogue lines, including the run's triple key.

| Catalogue item | New lines |
|---|---:|
| Relations, including the identity sequence | 4 |
| Columns, including the sequence's columns | 37 |
| Constraints | 34 |
| Indexes | 12 |
| Enabled-A triggers | 3 |
| Relation grants | 27 |
| Table comments | 3 |
| Sequence definition | 1 |

The real snapshot additionally contains 776 lines for the five new functions, including 747 body lines, five settings, five argument lines, five comments and nine grants. Four grants belong to `os_engine`.

File `0018-the-desk.sql` occupies ledger position 18 in all three texts with SHA-256:

```text
2cb254398840b721659e518a467aa761b08a0fc640d04a5796674d6a5066a45c
```

The five existing rows texts gained exactly the initial position of `os.desk_reads_id_seq`. Their previous lines were preserved byte for byte.

No change was needed in the outside or separation expected texts. The new objects and privileges remain within the covered side. `fn_look.sql` changed only its introductory source comment.

## 3. Files changed

All paths below are relative to `foundation/tests/`.

### Auditor — 11 files

| File | Change |
|---|---|
| `auditor/cases/before-the-call.ts` | Catalogue counts |
| `auditor/cases/it-reads.ts` | Twelve empty kept tables, 25 planted and rollback counts, 32 definitions |
| `auditor/cases/who-it-is.ts` | Relation, routine and dependency counts |
| `auditor/fixtures/the-growth.ts` | Updated coverage description |
| `auditor/fixtures/the-keepers.ts` | Three desk keepers and their statement refusals |
| `auditor/fixtures/the-kept-rows.ts` | Brief, spec, input and reading planted and read within the rollback-only transaction |
| `auditor/fixtures/the-lists.ts` | Three tables, identity sequence and 54 shared dependencies |
| `auditor/fixtures/the-routines.ts` | Five signatures and owner answers, including the relocated answer maps |
| `auditor/fixtures/the-rows.ts` | Updated plant description |
| `auditor/fixtures/the-writes.ts` | Sequence-specific DROP refusals and relocated routine answers |
| `auditor/without-the-bench.test.ts` | Updated exact catalogue descriptions |

### Chain verdicts and function coverage — 15 files

| File | Change |
|---|---|
| `bench/the-ceo-step-proves-what-it-binds.test.ts` | Delivery and repeated-run counts |
| `clock/on-a-platform-closed-to-public.test.ts` | Delivery over file 5 |
| `identity/the-ninth-file-on-a-fresh-instance.test.ts` | Delivery over file 9 |
| `liveness/cases/every-door-in-the-house-form.ts` | Both complete verdict lists, including all five desk functions |
| `liveness/cases/the-chain-again.ts` | Repeated-run verdict and two kept sequences |
| `liveness/on-a-fresh-instance.test.ts` | Fresh-chain verdict |
| `outside/cases/pinned-limits.ts` | Extended fixture count |
| `outside/cases/the-build.ts` | Real and fixture verdicts, 22 dropped doors |
| `outside/cases/the-texts.ts` | Further-root schema list |
| `outside/cases/the-third-file-on-shapes.ts` | Five identified routine signatures and delivery verdict |
| `separation/cases/text-clean.ts` | Fresh-chain verdict |
| `separation/cases/text-definer.ts` | 33 definers and five new routine identities |
| `shape/cases/the-vocabularies.ts` | Repeated-run verdict |
| `shape/the-owner-alone-and-the-vocabularies-on-a-fresh-instance.test.ts` | Fresh-chain verdict |
| `workers/the-owner-alone-and-what-stays-open-on-a-fresh-instance.test.ts` | Fresh-chain verdict |

### Principals and existing rows — 7 files

| File | Change |
|---|---|
| `principals/cases/the-chain-again.ts` | Repeated-run verdict and two sequences |
| `principals/cases/the-rows-after-a-clean-build.ts` | Exact sequence lines and 13-line text |
| `principals/expected/real.clean.rows.txt` | Undrawn desk-reading identity |
| `principals/expected/real.upgrade.difference.txt` | Same new sequence |
| `principals/expected/real.upgraded.rows.txt` | Same new sequence |
| `principals/on-a-fresh-instance.test.ts` | Fresh-chain verdict |
| `principals/upgraded.test.ts` | Eleven applied files and exact upgrade difference |

### Snapshots — 10 files

| File | Change |
|---|---|
| `snapshot/a-file-left-out.test.ts` | Fixture verdicts and omitted file's ledger position |
| `snapshot/cases/clean.ts` | Fresh-chain verdict |
| `snapshot/cases/routines-policies-grants.ts` | Fixture verdict |
| `snapshot/cases/the-fixture.ts` | Dropped doors and fixture verdict |
| `snapshot/cases/the-vocabulary-extension-outside.ts` | Fixture verdict |
| `snapshot/expected/fixture.snapshot.txt` | Catalogue and ledger |
| `snapshot/expected/real.snapshot.txt` | Catalogue, ledger and all five functions |
| `snapshot/fixtures/changes.ts` | Explicit drops of the five desk functions |
| `snapshot/fixtures/the-chains.ts` | File 18 and both spellings of every desk signature |
| `snapshot/without-the-bench.test.ts` | Ledger ranges and descriptions |

### Upgrade and workers — 11 files

| File | Change |
|---|---|
| `upgrade/cases/after-c5.ts` | Desk sequence and four-sequence kept verdict |
| `upgrade/cases/the-texts.ts` | Exact sequence lists, ledger positions and root descriptions |
| `upgrade/clean.test.ts` | Clean rows text and fixture verdicts |
| `upgrade/expected/a.rows.txt` | Undrawn desk sequence |
| `upgrade/expected/b.rows.txt` | Undrawn desk sequence |
| `upgrade/expected/b.snapshot.txt` | Catalogue and ledger |
| `upgrade/fixtures/the-roots.ts` | File 9006 at position 22 |
| `upgrade/upgraded.test.ts` | Fixture verdicts and four kept sequences |
| `workers/fixtures/the-rows-that-stand.ts` | Delivery verdict and snapshot length |
| `workers/the-change-over-rows-that-stand-on-a-fresh-instance.test.ts` | Both new sequences in the exact rows difference |
| `workers/the-rows-that-stand-without-the-bench.test.ts` | File 18 excluded from the file-11 root |

### Keys, truncate reach and historical upgrades — 8 files

| File | Change |
|---|---|
| `law/cases/fixed.ts` | Exact direct referencing-table lists for plain TRUNCATE |
| `law/cases/rows.ts` | Exact recursive closure of eleven tables for cascading TRUNCATE and the root keeper's refusal |
| `runs/cases/structure.ts` | Added `runs_job_part_id_key UNIQUE (job_id, part_id, id)` to the exact key list |
| `tells/cases/the-log-kept.ts` | All three desk tables in the explicit truncate statement |
| `tells/the-claim-over-file-sixteen-on-a-fresh-instance.test.ts` | Files 17 and 18, preserved rows and new sequence |
| `tells/the-desk-over-file-seventeen-on-a-fresh-instance.test.ts` | **New** file-17 upgrade case |
| `tells/the-log-over-file-fifteen-on-a-fresh-instance.test.ts` | Three-file delivery over committed events and alerts |
| `tells/without-the-bench.test.ts` | Exact list of 27 function files |

## 4. Assumptions and engineering decisions

- **File-17 upgrade.** The new case builds a pinned root of 17 schema files, 22 functions and four vocabularies. It uses the real engine claim, captures the committed open run's complete server text and `xmin`, applies exactly `0018`, then compares the run, earlier ledger entries, every row, sequence positions and the final snapshot.
- **Historical function files.** The file-17 root reuses the current `fn_look.sql`. Its executable text is unchanged from `a65b357f`. Its introductory comment has no catalogue effect.
- **Upgrade event count.** The first claim is expected to leave four events, from routing, readiness and the two transitions to working.
- **Auditor plant.** The brief and first spec use the contract's permitted no-run form. The reading names the existing planted outage run. The owner and auditor read the same uncommitted plant before rollback.
- **Sequence ownership.** The desk identity's owner DROP refusal follows the existing events identity precedent.
- **Truncate coverage.** The previously undiscovered `law/` lists now check the direct referencing tables and the complete recursive closure independently. The cascade refusal is checked against the named starting table.
- **Catalogue spelling.** The generated expressions, check constraints, array argument identities, function result lists and escaped body text were derived using the snapshot reader's source, SQL declarations and standing catalogue forms. Their exact PostgreSQL deparse remains the first live comparison.
- **Size.** The three snapshot data files necessarily exceed 20,000 bytes. Every changed handwritten code file stays below the ceiling. Moving the two owner-response maps into `the-routines.ts` kept the responsibilities together and avoided exceeding it.
- **Craft review.** Applied the twelve-smell review to the changed lines. Repeated expected spellings remain where independent locked comparisons require them.

No case under `desk/` needed to move.

## 5. ⚠ Unverified — lead's instance runs

The following **29 instance-dependent test files** were identified from the changed files and their import dependencies. Recommended fault-first order:

```text
01 snapshot/on-a-fresh-instance.test.ts
02 tells/the-desk-over-file-seventeen-on-a-fresh-instance.test.ts
03 auditor/on-a-fresh-instance.test.ts
04 law/on-a-fresh-instance.test.ts
05 runs/on-a-fresh-instance.test.ts
06 tells/what-is-kept-on-a-fresh-instance.test.ts
07 tells/the-claim-over-file-sixteen-on-a-fresh-instance.test.ts
08 tells/the-log-over-file-fifteen-on-a-fresh-instance.test.ts
09 outside/the-third-file-on-a-fresh-instance.test.ts
10 liveness/on-a-fresh-instance.test.ts
11 separation/the-text-on-a-fresh-instance.test.ts
12 upgrade/clean.test.ts
13 upgrade/upgraded.test.ts
14 principals/upgraded.test.ts
15 principals/on-a-fresh-instance.test.ts
16 workers/the-change-over-rows-that-stand-on-a-fresh-instance.test.ts
17 snapshot/a-file-left-out.test.ts
18 outside/on-a-fresh-instance.test.ts
19 workers/a-rule-a-standing-row-breaks-on-a-fresh-instance.test.ts
20 workers/a-check-that-judges-no-standing-row-on-a-fresh-instance.test.ts
21 workers/the-owner-alone-and-what-stays-open-on-a-fresh-instance.test.ts
22 workers/the-agents-principal-on-a-fresh-instance.test.ts
23 shape/the-owner-alone-and-the-vocabularies-on-a-fresh-instance.test.ts
24 separation/the-attempts-on-a-fresh-instance.test.ts
25 separation/the-third-file-on-a-fresh-instance.test.ts
26 identity/the-ninth-file-on-a-fresh-instance.test.ts
27 bench/the-ceo-step-proves-what-it-binds.test.ts
28 clock/on-a-platform-closed-to-public.test.ts
29 bench-command/the-proof-on-a-real-instance.test.ts
```

No instance command, Docker command or instance-dependent test was run. The lead retains the bench, lock regeneration, generator correction, independent audit and commit.

**Temporary evidence and scripts** are under `/tmp/desk-m.25ArTlwk/`, including the original generator failure, BY HAND worklist, wrapped checks, test outputs and independent verification scripts.