# Test Hand A — Piece 20, first commit

**Rename implemented. Independent green verdict still pending.** All 443 fixture occurrences were migrated across 32 files. Typecheck passed, the new guard passed its red and green trials, and all 98 selected fixture-related tests passed. Four complete test files remain red because of the execution environment.

No staging, commit, lock regeneration, database modification or instance operation was performed.

## 1. Changes by file

All paths below are relative to `foundation/tests/`.

| File | Change |
|---|---|
| `outside/cases/the-build.ts` | Catalogue identities and trigger dependency |
| `outside/cases/the-texts.ts` | Inside-object examples |
| `outside/expected/fixture.outside.txt` | Trigger dependency |
| `outside/expected/further.outside.txt` | Trigger dependency |
| `separation/cases/text-check-pure.ts` | Synthetic dependency, publication and grant lines |
| `separation/cases/text-real.ts` | Malformed dependency example |
| `snapshot/a-file-left-out.test.ts` | Trigger function, orphan verdict and 9004 hash |
| `snapshot/cases/owners-roles-structure.ts` | Table, trigger, index, constraint and view |
| `snapshot/cases/routines-policies-grants.ts` | Function, policies and grants |
| `snapshot/cases/the-audit-grants-publication-large-object.ts` | Publication cases |
| `snapshot/cases/the-audit-triggers-indexes-policies.ts` | Trigger, foreign key and primary index |
| `snapshot/expected/fixture.snapshot.txt` | Names, hashes and byte order |
| `snapshot/fixtures/chain/functions/count_parts.sql` | Renamed to `count_widgets.sql`, including its contents |
| `snapshot/fixtures/chain/functions/parts_touch.sql` | Renamed to `widgets_touch.sql`, including its contents |
| `snapshot/fixtures/chain/schema/9003-inside.sql` | Fixture objects and stale header |
| `snapshot/fixtures/chain/schema/9004-outside.sql` | Trigger function and file reference |
| `snapshot/fixtures/the-chains.ts` | Left-out function filename |
| `snapshot/without-the-bench.test.ts` | Expected function list |
| `upgrade/cases/after-c5.ts` | Queries, refusal message and embedded rows order |
| `upgrade/cases/the-texts.ts` | Snapshot differences, 9005 hash, function list and both row orders |
| `upgrade/clean.test.ts` | Embedded clean rows and sequence order |
| `upgrade/expected/a.rows.txt` | Table, sequence and byte order |
| `upgrade/expected/b.rows.txt` | Table, sequence and byte order |
| `upgrade/expected/b.snapshot.txt` | Names, hashes and byte order |
| `upgrade/fixtures/chain-b/functions/count_parts.sql` | Renamed to `count_widgets.sql`, including its contents |
| `upgrade/fixtures/chain-b/schema/9005-grade-size-notes.sql` | Table, check and index |
| `upgrade/fixtures/rows.sql` | Five inserts and their description |
| `upgrade/fixtures/the-roots.ts` | Edited statement, C index and 9006 hash |
| `upgrade/fixtures/variants/9005-not-null-no-default.sql` | Table references |
| `upgrade/fixtures/variants/9006-rows-decide.sql` | Table and conditional index |
| `upgrade/upgraded.test.ts` | Expected differences, query and server refusal |
| `workers/without-the-bench.test.ts` | Reserved names and one all-schema guard |

The three replacement function files are untracked, ready for the lead to stage alongside the three removed paths.

## 2. Mechanical verification

Scripts retained in `/tmp/dxb-hand-a.tMkUjlzr/`:

- `measure.py` — original inventory and SHA-256 measurements.
- `rename.py` — scoped substitutions, file moves, hash propagation and byte sorting.
- `check.py` — independent comparison against the original index contents, hash consumers, line multisets and ledger positions.
- `order.cjs` — embedded rows and spelled order verification.
- `imports.cjs` — TypeScript import closure and affected test files.
- `paths` — original and replacement paths.

### Occurrences

| Original name | Before | Old fixture references left |
|---|---:|---:|
| `os.parts` | 235 | 0 |
| `parts_touch` | 57 | 0 |
| `parts_view` | 38 | 0 |
| `count_parts` | 36 | 0 |
| `parts_id_seq` | 23 | 0 |
| `parts_read` | 11 | 0 |
| `parts_pkey` | 7 | 0 |
| `parts_kind_idx` | 7 | 0 |
| `parts_write` | 6 | 0 |
| `parts_qty_check` | 6 | 0 |
| `parts_kind_fkey` | 6 | 0 |
| `parts_size_check` | 3 | 0 |
| `parts_code_idx` | 3 | 0 |
| `"parts"` | 3 | 0 |
| `parts_grade_idx` | 2 | 0 |
| **Total** | **443** | **0** |

The initial measurement matched R2 exactly, with 443 occurrences on 343 lines in 32 files. The replacement names occur 452 times, including the additional guard references.

**Concurrent work appeared during verification.** The initially absent `foundation/tests/law/` directory now contains genuine piece-20 references to `os.parts`. The unrestricted search returned 44 matches across four files in that directory. I left them untouched.

The fixture-only grep returned exit 1, with no matches.

```bash
rg -n '\bos\.parts\b|\bparts_[a-z0-9_]+|\bcount_parts\b|"parts"|\bon parts\b|\btable parts\b|\bparts\.(id|code|qty|kind)\b' \
  foundation/tests -g '!node_modules' -g '!**/law/**' \
  -g '!{logins,auditor,ceo}.json'
```

English prose remains unchanged, including `kinds of parts` and `parts of the fixture`.

### SHA-256 changes

The four hashes spelled in tests moved at all eight original consumer locations.

**9003-inside.sql**
```text
a4035d4978c6f4aac58fef4399cdf885688c96982d0cde00cd5a88ba26802eca
→ 13a3302273963eb8556b39a167fdad49fb0a448839ef2daeb595455e45be9560
```

**9004-outside.sql**
```text
0662df2a2f858496760b78a70113ad9443820745cf0e11b641ba587b91cd9ebe
→ bd7fbc6021beec85907e9cdbf3e84ceca8e4e1f3db47648a68fb66db9a538eed
```

**9005-grade-size-notes.sql**
```text
84045c55951c232b139cd8a61ce7840d4d8051e0cf32b430fb055ec0dd56a20d
→ edbe4693e97a88b45c57d9df8ea694322232e89457c65f9e900b6cc561bf002e
```

**9006-rows-decide.sql**
```text
08dc15e38c53af79086ebedace4314928338fe958e26ab928b3048e5577b7923
→ 1e34c2fc0e89c6a5a10c56290030dc1bd5447e950e185dfc13b4eb8e36e26cec
```

Five other changed SQL files had no spelled hash consumers.

| File | Old SHA-256 → new SHA-256 |
|---|---|
| A `count_widgets.sql` | `bfba95bf90fbba0ea71b924519742a5d051078594c54e51680bad4efeb383acb` → `ed67798bc4cb92c6b36959098d1e0a810c0a7dacc1cd517388cfd9c27362774f` |
| `widgets_touch.sql` | `d6c084d8b061acba994d9691a324730bcc23ef0122c5a8d9f64b55fd747162e5` → `e9cf79d043bacb4451fbf053db61a0e8ceed81e0069063b37cea9063d2fbe585` |
| B `count_widgets.sql` | `c9c9b04b7b038bf1c39fe31b791f1a79112729d059c1224b59167da14ee81b0e` → `3d14271ed8618975fb5dee15a180d5e1097b7d1c1d7cd9d21ed944fc4746a1ea` |
| `rows.sql` | `3853711bc84afefdaa07af75b4158440cc0f30264d260532f394dfcaae3038c1` → `1594608efb7c05d51ad9ca0c49518641428c58ecbaf5f8d1a5eb085e32088eb9` |
| `9005-not-null-no-default.sql` | `c508c0f8de1a90127508ef1b38dcfd881b0cbf1c894712f297b598bf9508f9b3` → `1c8d939280f87097780b6d15d5c8718480da5f7ee6295af113a0ff7244a0273d` |

### Byte order

Python sorted the existing handwritten lines by their bytes, preserving headers and final newlines. Independent `LC_ALL=C sort -c` checks passed.

| Expected text | Lines | Positions changed by sorting |
|---|---:|---:|
| `snapshot/expected/fixture.snapshot.txt` | 1,476 | 238 |
| `upgrade/expected/b.snapshot.txt` | 1,492 | 242 |
| `upgrade/expected/a.rows.txt` | 19 | 12 |
| `upgrade/expected/b.rows.txt` | 20 | 12 |
| `outside/expected/fixture.outside.txt` | 84 | 0 |
| `outside/expected/further.outside.txt` | 138 | 0 |

`node order.cjs` independently returned:

```text
CLEAN_B_ROWS 14 body lines byte sorted
C6_TEXT 26 body lines byte sorted
a 18 kinds match
b 19 kinds match
```

The embedded C6 rows place `widgets` after `scratch`. Both sequence lists place `widgets_id_seq` after `ticket_seq`.

No expected-text line count or ledger position changed.

## 3. ✓ VERIFIED

`pnpm -s foundation:typecheck` passed twice after the guard was introduced, including the final tree check.

`git diff --check -- foundation/tests` passed.

`python3 /tmp/dxb-hand-a.tMkUjlzr/check.py` returned:

```text
Name, hash, text multiset, ledger and path checks passed
```

### Guard

The new case reads every schema entry from the real chain. It covered all 15 current schema files.

I temporarily appended `create table os.widgets (id int);` to the input in memory. The guard failed independently of the original piece-18 cases:

```text
0001-roles.sql: expected [ 'widgets' ] to deeply equal []
Tests 1 failed | 5 passed (6)
```

After removing the planted input, the same test file passed 6/6. The permanent instrument also checks the distinction between `os.widgets` and `public.widgets`, and detects a reserved index name.

### Vitest

Each file ran separately using the prescribed command.

```bash
pnpm -s exec vitest run --config foundation/tests/vitest.config.ts <file>
```

| File | Full run passed | Full run failed | Selected fixture cases |
|---|---:|---:|---:|
| `snapshot/without-the-bench.test.ts` | 17 | 29 | 13/13 |
| `upgrade/without-the-bench.test.ts` | 52 | 50 | 10/10 |
| `outside/without-the-bench.test.ts` | 85 | 61 | 13/13 |
| `separation/without-the-bench.test.ts` | 72 | 22 | 62/62 |
| `workers/without-the-bench.test.ts` | 6 | 0 | All passed |
| `workers/the-rows-that-stand-without-the-bench.test.ts` | 4 | 0 | All passed |
| **Total** | **236** | **162** | **98/98 selected in the first four files** |

The final four filtered runs used `-t` with these patterns respectively:

```text
A\.1 |A\.3
A\.3
A the three expected texts
A\.1 |A\.2 the expected file|A\.3 |§4 where
```

## 4. ⚠ UNVERIFIED — execution environment

**The four full files above need another run in the lead's normal terminal, with no instance standing.**

The initial snapshot run encountered a listed instance. A second run after the list became empty cleared both instance-presence failures.

The remaining failures concern subprocess output. The refusal tests received empty output instead of their expected CLI lines or connection-refusal stderr.

An independent Node probe reproduced the fault without the chain:

```text
Node child printing process.version → exit 0, stdout ""
/usr/bin/printf child              → exit 0, stdout "word"
Node child using fs.writeSync      → exit 0, stdout "hi"
```

The child output descriptor was a socket, and querying it returned `PermissionError: [Errno 1] Operation not permitted`. The environment also refused `ptrace`. The alternate terminal connector required approval, which this session's approval policy disabled.

I did not alter the runner, mock subprocess output or weaken assertions. The full standalone green verdict remains outstanding.

## 5. Instance tests for the lead

The TypeScript import-closure script found **20 affected test entry points**, comprising the six no-instance files above and these **14 instance files**.

```text
auditor/on-a-fresh-instance.test.ts
liveness/on-a-fresh-instance.test.ts
outside/on-a-fresh-instance.test.ts
outside/the-third-file-on-a-fresh-instance.test.ts
separation/the-attempts-on-a-fresh-instance.test.ts
separation/the-text-on-a-fresh-instance.test.ts
separation/the-third-file-on-a-fresh-instance.test.ts
snapshot/a-file-left-out.test.ts
snapshot/on-a-fresh-instance.test.ts
upgrade/clean.test.ts
upgrade/upgraded.test.ts
workers/a-check-that-judges-no-standing-row-on-a-fresh-instance.test.ts
workers/a-rule-a-standing-row-breaks-on-a-fresh-instance.test.ts
workers/the-change-over-rows-that-stand-on-a-fresh-instance.test.ts
```

The auditor and liveness entries reach the edited `snapshot/fixtures/the-chains.ts` transitively.

None of these 14 files was run. The lead retains bench ownership.

## 6. Contract interpretations and review

- R2 §0.5 correctly identified the omission in BUILD. The workers list already contained `code`, `bytes` and `count_parts`. I preserved the first two and renamed the third.
- I included the identity sequence and six fixture relation names in the guard's shared list, counting the two primary indexes, three explicit indexes and identity sequence together. Table-local checks, policies and triggers remain scoped to their tables.
- The guard follows the existing schema-file inspection approach. It covers explicit schema-qualified creation and index declarations in the house form. It is not a full PostgreSQL parser and cannot establish the result of arbitrary dynamically constructed SQL.
- I replaced the stale 9003 header with a count-independent description so that adding the next real schema file does not immediately invalidate it.
- I preserved fixture comment data containing the English word “parts”.
- I reviewed my changes against the 12 design smells. The distributed edits are necessary because the locked handwritten expectations independently spell the fixture objects.

**Handover:** the rename is ready for diff review. The lead still needs the four unrestricted no-instance reruns, the 14 instance tests and lock regeneration before declaring this first commit independently green.