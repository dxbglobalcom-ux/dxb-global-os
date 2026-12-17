# Piece 26 — measured on the real code (db/ at 119b4f36, PostgreSQL 17.6), 2026-12-17

Three bench runs, each raised by the house fixture and removed: `measure.sh a|b|c` (a = 1-3, b = 4, c = 5-7).
Raw numbers and full plans: `measured.txt` (last block of each file counts). Bench after each: `INSTANCE_ABSENT`.
Times are client round trips, three runs, median first. Plans are `explain (analyze, buffers)` of the door's own query text, read from `db/functions/`.

## 1. The hash check
- Result: PostgreSQL 17.6 holds it as `CHECK ((hash = encode(sha256(convert_to(files, 'UTF8'::name)), 'hex'::text)))`.
  `sha256` and `encode` are immutable. `convert_to` is STABLE; PostgreSQL does not enforce immutability in a CHECK, so it is accepted.
- Cost at 546,011 bytes / 2,000 lines: the hash expression alone 1.0 ms; the list-form check plus the hash 7.0 ms (ordinary), 5.8–5.9 ms (the slow shapes).
- What would bite: the same expression would not be allowed as a generated column or an index expression (those need immutable functions).
  That is the documented rule; I did not try it. As written (the door computes the hash, the table re-checks it), it stands.

## 2 and 3. The real os.artifact_put at 2,000 files
Lists: ordinary paths of 199 characters (3 separators), 546,011 bytes; 97-separator paths (`0000/a/a/…`), 198 characters, 544,011 bytes;
alternating `1-` paths (`1-1-…-1-a0000`), 195 characters, 538,011 bytes. Each size is 1,000,000 bytes (2.0e9 in total).
The share of each step comes from the real door refused at a chosen point (the loop: last line out of order; loop + folder sort: a file that is also a folder),
from the real `os.fn_looks_secret` called on the same 2,000 paths, and the rest by difference.

| shape | whole put | loop (2,000 lines) | folder sort | fn_looks_secret ×2,000 | rest (insert checks, hash, lookups, event) |
|---|---|---|---|---|---|
| ordinary | 63.9 ms | 16.3 ms (25 %) | 2.9 ms (5 %) | 34.3 ms (54 %) | ~10.5 ms (16 %) |
| 97 separators | 54.1 ms | 16.4 ms (30 %) | 2.5 ms (5 %) | 24.6 ms (45 %) | ~10.6 ms (20 %) |
| alternating `1-` | **1,566 ms** [1554, 1566, 1572] | 16.2 ms (1 %) | 3.3 ms | **1,571 ms** (~100 %) | within noise |

- Result: one hostile hand-in costs about **1.6 s**, nearly all of it in `fn_looks_secret`, 0.79 ms per path on average.
  The cause is its card-number walk: every digit of `1-1-1…` is its own group, and from each of the ~95 boundaries it walks back over up to 19 digits, in plpgsql.
  The 97-separator path costs nothing extra (54 ms against 64 ms ordinary). The bound is the 2,000 lines × 200 characters the door allows,
  so I found no shape that reaches tens of seconds. Digits can only be joined by `-` in a path (no blanks are allowed), and `1-` gives the most boundaries.
- Locks: polled from a second session 300 ms into the hostile call, it held only its own `virtualxid` ExclusiveLock.
  It held no table lock and no row lock, because the job row (`for no key update`) is taken only after all the checks.
  It did hold a snapshot (backend_xmin 1299) for the whole 1.6 s, and it occupies one backend.
- The fastest and right form is the one in the code: `string_to_array(files, E'\n')`, one plpgsql pass with a per-line regex
  (`{0,9}` and `[A-Za-z0-9_./-]*` with an `octet_length(path) > 200` test, so no repetition bound comes near 255), and then one window over
  `translate(path, '/', '!') collate "C"` with `lag` and `starts_with(path, prior || '/')`. It refused both the folder cases built here.
  I wrote no alternative forms; the brief's comparison of ways was for a draft, and the code has since chosen one.
- What would bite: the privacy check is 45–100 % of every put, and it is where an adversary's time goes. A writer who adds a second per-path test
  to that loop doubles it. Nine versions on one run (4.9 MB in total) left a following one-file put at 5.9 ms.

## 4. The real 0022 over a chain standing at file 21
Loaded by the owner before 0022: 20,002 `desk_inputs` (1,000 specs × 20 over 1,100 copied decision entries), 20,001 `tool_calls`
(copies of one real call), and 200,013 events of the job.
- Result: all 53 statements of 0022, in one transaction, rolled back, three times: **73.2 ms** [73.2, 81.9, 67.3].
  From the first `lock table` to the last statement: 68.7 ms (sum of medians). Statements over 2 ms:
  `create index events_job_idx` 38.9 ms · `alter table os.desk_inputs …` 9.4 ms · `alter table os.tool_calls …` 2.9 ms · `create table os.approvals` 2.2 ms.
- The real chain once (0022, the functions pass of 62, the ledger, the connection): **499 ms**, `{"state":"applied","standing":22,"functions":62}`.
  Afterwards `desk_inputs.artifact` is null on all 20,002 rows; `tool_calls.job_id` and `artifact` were added without a table rewrite (2.9 ms at 20k rows).
- Locks: access exclusive on jobs, runs, tool_calls, desk_entries and desk_inputs from the first statement until the chain commits.
  The index build adds a share lock on events. The chain runs its work in one transaction (`foundation/chain/src/session.ts`, `inOneTransaction`).
  Whether the functions pass shares that transaction I did not read, so the hold is between 69 ms and 499 ms at this size.
- What would bite: `events_job_idx` is built without `concurrently` inside the upgrade. It is the largest step and grows with the whole event log
  (38.9 ms at 200k). At 20 M events it would be about 4 s, all writers held; that is a straight-line extrapolation, not measured.
  The desk_inputs step re-checks its new foreign key, unique key and check over every row (9.4 ms at 20k).

## 5. The real os.needs_sweep over 2,000 jobs waiting on a choice
2,000 copies of one real waiting job (job, its 3 parts, the gate's run, its question), written by the owner. The move guards `jobs_moved` and
`parts_moved` were switched off for the copy only and on again before timing. Answers are rows in `os.choices` (`words 'Revise'`).
Each sweep ran as the engine in `begin … rollback`.
- Result: 0 answered **4.4 ms** [5.5, 4.2, 4.4] → `nothing` · 1 answered (the last copy) **5.4 ms** → `resumed` that job · 2,000 answered **1.5 ms** → `resumed` the first.
- Plan of the candidate query: `Seq Scan on jobs j … Rows Removed by Filter: 2001`. For each job, `Index Scan Backward using asks_job_idx on asks q
  Index Cond: ((job_id = j.id) AND (kind = j.waits_on))` with a limit of 1, then `choices_pkey` and `approvals_pkey` probes (loops=2001, 0.002 ms each).
- Does the scan grow with other jobs' rows? Not with closed ones. With the 2,000 copies closed, the planner moved to
  `Bitmap Index Scan on jobs_open_idx` (the partial index of open jobs that 0020 already made). A new partial index on `status`, tried once and rolled back,
  gave the same plan shape: **no index is needed**. The sequential scan seen first was the planner's choice while all 2,001 rows were open.
- What would bite: the sweep is linear in open jobs, about 2 µs each for the newest-question test. The recheck after the row lock is by primary key.
  Copies left out: births, desk entries and screenings, so the `need` and `ruling` branches carried no load here.

## 6. The real os.fn_answers
Copy 1's job: 5,100 events (50 of them `choice.answered`), interleaved among 205,020 events in all.
- With `events_job_idx`: **2.5 ms** [4.0, 2.5, 2.5]. The loop query (1.37 ms) is `Bitmap Index Scan on events_job_idx … rows=5103`,
  then the type filter removes 5,050 (3,331 heap blocks). Headline `Answered by the CEO: 50`.
- Without it (dropped in a rolled-back transaction): **9.9 ms** [10.0, 9.6, 9.9]. `Parallel Seq Scan on events e … Rows Removed by Filter: 68323` per worker:
  this grows with other jobs' events, and the index 0022 adds is what ends it.
- What would bite: with the index the cost still grows with the job's own events of every type, not only its answers. Every event row of the job is fetched
  and filtered (3,331 blocks for 50 answers). A partial index on the four answer types would fetch only 50; I did not try it, because the brief said not to tune.

## 7. The real os.fn_artifacts
A job of 200 versions (2 made by the door, 198 by the owner on the same work run) among 200,000 versions of 2,000 other jobs (100 each).
- Result: **1.9 ms** [3.0, 1.9, 1.4], 200 rows. The query alone takes 0.38 ms.
- Plan: every table is reached by index — `artifacts_version_key` (job_id …), `artifacts_run_key` in a BitmapAnd, `runs_part_number_key` (Index Scan Backward, limit 1),
  `parts_job_id_key`. No line scans other jobs' rows. `artifact_checks` and `approvals` were sequentially scanned only because they were empty;
  each has a job index (`artifact_checks_job_idx`, `approvals_job_idx`) that was not loaded here.
- What would bite: nothing at this size. `os.artifact_put` calls it once per put, so it adds about 2 ms to a put on a job of 200 versions.

## What I read whole, what I only searched, what I could not measure
- Read whole: the BRIEF; `db/schema/0022`; `db/functions/` artifact_put, fn_looks_secret, needs_sweep, fn_answers, fn_artifacts;
  `foundation/tests/runs/fixtures/instance.ts`; `tells/fixtures/before-memory.ts`; the file-21 tells test; piece 25's measure-2 scripts;
  `artifacts/fixtures/world.ts`.
- Searched or read in part: schema 0015–0021 (table definitions, keys, indexes, triggers of events, jobs, parts, runs, desk_entries, desk_inputs, tool_calls);
  fn_moved (its insert rule); fn_fixed (its refusal); decision.ts; scene.ts; screened.ts; chain `session.ts`.
- Not read: `piece-26/SPEC.md` and `foundation/contracts/the-chain.md` §3. The opening message moved the measurements onto the committed code,
  and I measured that code against its own text.
- Could not measure: the single slowest `fn_looks_secret` call (a target-list clock reading gave 0.00 ms; the evaluation order is not guaranteed),
  so only the per-path average is given. I did not read whether the functions pass shares 0022's transaction.
  Also unmeasured: the sweep on real born jobs and its need/ruling branches; artifact_checks and approvals loaded with rows; the old brief's draft tables (superseded by the code).
