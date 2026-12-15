## Test Hand B — piece 20

**L1–L12 written. Typecheck passed. The pre-implementation tests are red as intended.**

I added 16 files under `foundation/tests/law/`, containing 69 registered cases by static inspection. No existing test, database file, lock, or shared work record was changed. Nothing was staged or committed.

### 1. Files delivered

All paths below are relative to `foundation/tests/law/`.

| File | Coverage |
|---|---|
| `on-a-fresh-instance.test.ts` | Fresh instance, real chain, four logins, independent cases and teardown |
| `without-the-bench.test.ts` | L5 guard text equality, L9 source checks, planted controls and event comparison controls |
| `cases/rows.ts` | L1 jobs, L2 parts, L3 dependencies and retention |
| `cases/fixed.ts` | L3–L4 trigger definitions, fixed and mutable fields, removal, foreign keys |
| `cases/guard.ts` | L5 guard conditions, transaction provenance, upsert, MERGE, replication and incorrect trigger arrangements |
| `cases/pairs.ts` | L6–L7 explicit tables of all 100 status pairs |
| `cases/questions.ts` | L6–L8 malformed calls, refusal precedence, delivery conditions, waits and isolation |
| `cases/dependencies.ts` | L7 readiness, returns, ended jobs, transitive blocking and automatic moves |
| `cases/at-once.ts` | L8 concurrent transactions and observed blocking |
| `cases/writer.ts` | L10 writer scopes, topics, redundant arguments and direct event references |
| `cases/owner.ts` | L5, L10 and L11 signatures, privileges, real logins and signed-in HTTP |
| `cases/story.ts` | L12 complete stage story and the cap road |
| `fixtures/work.ts` | Independent companies, clients, principals, agents, seats, types, books, jobs and parts |
| `fixtures/evidence.ts` | Scoped before/after readings, refusals, event writer and private messages |
| `fixtures/moves.ts` | Door calls, source-state routes, event and row comparison, dependency invariant |
| `fixtures/source.ts` | SQL reading, assignment targets, event words and guard text extraction |

### 2. Verification

**✓ VERIFIED**

`pnpm -s foundation:typecheck`

```text
TYPECHECK exit 0
```

`pnpm -s exec vitest run --config foundation/tests/vitest.config.ts law/without-the-bench.test.ts`

```text
Test Files  1 failed (1)
Tests       3 failed | 6 passed (9)
```

The three failures are the intended pre-implementation failures.

| Failing case | Observed cause |
|---|---|
| L5 The first form in 0016 equals the function file | No `fn_moved` definition |
| L9 Real files present, one door per family and static SQL | `0016-jobs-parts-and-the-law.sql`, `fn_moved.sql`, `job_transition.sql` and `part_transition.sql` absent |
| L9 The catalogue has exactly the thirteen move words | Catalogue returned `[]` |

All six independent controls passed. They include deliberately corrupted events, source spellings, forbidden writes, event words, static SQL restrictions and a changed guard body.

During construction, a planted `CASE WHEN` expression exposed a scanner defect. The scanner stopped before a subsequent protected assignment. I corrected the expression handling, retained the control and reran the file successfully apart from the three expected failures.

`python3 /tmp/law20-inventory.py`

```text
files 16 bytes 97698 max 12029
job 15 49
part 10 26
```

The script also found all ten named rules, 20 direct imports from existing fixture files, unique case titles and no prohibited filenames. Every handwritten file is below 20,000 bytes.

I checked the new lines against the twelve engineering-craft smells. Shared row construction, refusal handling, event comparison and source reading are centralized.

**⚠ UNVERIFIED**

`on-a-fresh-instance.test.ts` requires the disposable instance, real chain with piece 20, four logins, the bench identity and the platform HTTP service. Its 60 registered cases were not run.

`without-the-bench.test.ts` requires only the repository files. Its three remaining failures require the implementation.

No instance command, database test, lock command or full suite was run.

### 3. Wrong-law detection matrix

These are the cases intended to turn red for each specified defect. Database-dependent detections remain predictions until the lead runs them.

| Wrong law | File and case title |
|---|---|
| Allows a forbidden job move | `pairs.ts` — **L6 All 64 job pairs** |
| Allows a forbidden part move | `pairs.ts` — **L7 All 36 part pairs** |
| Omits the type condition | `questions.ts` — **L6 Unclear jobs cannot route but can fail or be cancelled** |
| Omits mandatory or open-part delivery checks | `questions.ts` — **L6 Delivery with mandatory and optional work, including no parts** |
| Delivers during a pending choice | `questions.ts` — **L6 Choice holds delivery, all five waits resume without a record until their owning pieces** |
| Omits readiness on any entry road | `dependencies.ts` — **L7 Readiness on all three roads, including a late dependency** |
| Omits result-in-use protection | `dependencies.ts` — **L7 Return while a consumer works, is done, failed, waiting or blocked** |
| Omits broken-dependency protection | `dependencies.ts` — **L7 Broken dependency prevents return until repaired** |
| Allows work after a job ends | `dependencies.ts` — **L7 All targets freeze after delivery, close, cancellation and failure** |
| Omits blocking or reaches only direct dependents | `dependencies.ts` — **L7 Failure and cap block the chain and side branch in ID order** |
| Omits automatic readiness or its withdrawal | `dependencies.ts` — **L7 Last dependency readies, return withdraws readiness** |
| Wrong event word or `from` | `pairs.ts` — both complete pair tables, through `checkMove` |
| Missing or incorrect `after` | `dependencies.ts` — **L7 Failure and cap block the chain and side branch in ID order** |
| Wrong actor on an automatic move | Same case, using a distinct acting principal |
| Wrong event topic | `writer.ts` — **L10 Narrowest scope, one private look and the three earlier scopes** |
| Wrong automatic event order | `dependencies.ts` — **L7 Failure and cap block the chain and side branch in ID order** |
| Refusal leaves an event, changed row or message | `pairs.ts`, `questions.ts`, `dependencies.ts` — shared second-session comparisons in `refused` |
| Writer accepts a job together with its company | `writer.ts` — **L10 Redundant ancestors and missing rows send nothing** |

**The six guard conditions**

| Omitted condition | `cases/guard.ts` case |
|---|---|
| (a) Correct arrival word | **L5 job / part word, row, family and from each bind the event** |
| (b) Correct row and family | Same case, separate wrong-row and crossed-family events |
| (c) Correct `from` | Same case, separate incorrect, absent and null values |
| (d) Correct presence and value of `on` | **L5 Wait alone, wrong or missing on, and on outside waiting** |
| (e) Increasing event number | **L5 job / part current and smaller event numbers cannot be reused** |
| (f) Same transaction | **L5 job / part earlier, concurrent and future-dated committed events** |

The smaller-number probe stages an otherwise matching event before the preceding move in the same transaction. The transaction probe includes a concurrent commit and a forged future timestamp. Positive controls cover released savepoints and nested PL/pgSQL blocks.

**Locking and isolation**

| Wrong law | File and case title |
|---|---|
| Job judges before acquiring its row | `at-once.ts` — **L8 Job waits for routing commit** |
| Delivery judges stale parts | `at-once.ts` — **L8 Delivery waits for completion commit** and its rollback counterpart |
| Part judges before acquiring the job row | `at-once.ts` — **L8 Part waits without holding its row and sees cancellation** |
| Two completions miss or duplicate readiness | `at-once.ts` — **L8 Second completion alone readies the shared dependent** |
| Job lock blocks an event reference | `at-once.ts` — **L8 An event naming a held job finishes before release** |
| Either door accepts REPEATABLE READ | `questions.ts` — **L8 job / part refuses REPEATABLE READ and other non-READ COMMITTED levels** |

The concurrency cases use `pg_blocking_pids` as their barrier. Elapsed time bounds failure.

The benchless case **L6 L7 Event comparison rejects planted changes to a cascade** already demonstrated rejection of corrupted event words, actors, payloads, ordering, missing events, wrong topics and unexpected alerts.

### 4. Lock handover

Inventory entry for the lead:

```json
{ "piece": "piece-20", "lock": true }
```

Lock scope:

```json
{
  "piece": "piece-20",
  "dirs": ["foundation/tests/law"],
  "config": "foundation/tests/vitest.config.ts"
}
```

| Test file | Suite | Cases |
|---|---|---:|
| `law/on-a-fresh-instance.test.ts` | `piece 20 — jobs, parts and the law` | 60 |
| `law/without-the-bench.test.ts` | `piece 20 — the law without the bench` | 9 |
| **Total** | | **69** |

The exact case list, with `file`, `suite`, `name` and `count` for each entry, is available from the temporary mechanical inventory script.

```bash
python3 /tmp/law20-inventory.py --json
```

I verified that its JSON parses and reports 69 distinct entries. This is a static inventory. The lock tool's collection remains outstanding.

**Existing imports widening the lock**, relative to `foundation/tests/`:

- `bench/fixtures/` — `ordered-steps.ts`, `real-bench.ts`, `the-ceo-step.ts`
- `broadcast/fixtures/the-door.ts`
- `chain/fixtures/` — `command.ts`, `throwaway-database.ts`
- `fixed/fixtures/` — `reading-the-catalogue.ts`, `the-guards-road.ts`
- `identity/fixtures/the-platform.ts`
- `liveness/fixtures/the-callers.ts`
- `roles/fixtures/` — `bench-command.ts`, `catalogue.ts`, `the-run.ts`
- `separation/fixtures/attempts-forms.ts`
- `shape/fixtures/` — `the-owners-acts.ts`, `the-shape.ts`
- `tells/fixtures/` — `reading-a-function-file.ts`, `the-keeper.ts`, `the-looks.ts`
- `workers/fixtures/the-workers.ts`

Their transitive imports also enter the lock's protection.

### 5. Contract gaps and decisions

1. **Fixed `parts.origin` and `parts.company_id`.** Neither can change alone to another valid value on the selected row while all competing constraints stand. For these two probes, I remove the competing constraint inside a transaction, retain the real fixed trigger and restore by rollback. The unmodified catalogue is checked separately.

2. **Own job with a client on its event.** Both `events_job_own_fkey` and `events_job_client_fkey` necessarily fail. The contract fixes neither one's precedence. The case requires `23503` and one of those two names.

3. **Unnamed constraints.** Where the contract supplies columns and referenced tables without a constraint name, the case obtains the name from the catalogue. The foreign-key definitions are checked independently against a handwritten list.

4. **Messages.** The law and guard cases require the specified SQLSTATE, opening and applicable name. They leave unspecified explanatory prose free. For incorrectly installed triggers, the guard may be identified through the server's exception context.

5. **Refusal precedence.** An absent row cannot simultaneously have a status or an ended parent. Those neighbouring judgments use paired absent-row and existing-row probes. Conditions confined to mutually exclusive destination statuses cannot be violated together.

6. **Dependents and ended jobs.** I introduced late dependencies where a ready or working source otherwise makes the required negative example unreachable. For delivered and closed jobs, the freeze cases use the reachable `done` and optional `failed` sources. Cancellation and failure cover all six sources.

7. **Source reading.** L9 is a lexical reading of static SQL, including quoted names, comments, line breaks, update arms and constant string combinations. It does not claim general semantic analysis of arbitrary SQL expressions. The existing piece-19 reader enforces the specified runtime-construction restrictions.

8. **Scope.** The live brief assigns the fixture rename, §5 M, lock generation, bench execution and commits elsewhere. I left all of them untouched, including `work/STATE.md`.

**Handover status:** the test files are ready for the lead's review and the independent Fable audit. Database behavior and lock verification remain unmeasured.