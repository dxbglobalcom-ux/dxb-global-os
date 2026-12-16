# Audit of the desk (piece 22, code at 7e029fca)

**Verdict: no class A finding.** Every decision of §2 that a file can carry stands in the files. I found no road from one job's desk to another's. There is one class B finding (the cost on a very large desk, unmeasured) and four class C.

**Limits of this pass**
- I had only file reading and search: no shell, no database. **The script you asked for was not run.** In its place are a proof by induction and two of the tests' sums redone by hand (Part 2c).
- I read the files as they stand in the working directory. I could not compare them with the commits.
- `first-run.out` is the only run of the code in `evidence/`. It shows 196 passed, on a tree where the code was still uncommitted over `a65b357f` (lines 1–8). No run there names `7e029fca`.

## PART 1: forty ways to be wrong, and what the code does

I wrote this list after reading only the contract and the file names, before opening any SQL. All forty are refuted by reading. "fn" is `fn_desk_write.sql`; the others are named by their door.

| # | Way to be wrong | Where it is refuted |
|---|---|---|
| 1 | Authorship look-up forgets the job | `desk_write:97` |
| 2 | One-note look-up forgets the job | fn:174 |
| 3 | Part status read before the lock | fn:112, lock at 90 |
| 4 | Owner read in the statement that waits | `desk_write:85`, lock at 77 |
| 5 | `desk_at` or next number from an old snapshot | `desk_read:57`, fn:190 |
| 6 | Same request looked for before the lock | fn:94 |
| 7 | Request looked for across jobs | fn:95 |
| 8 | NULLs compared with `=` in a retry | fn:101–104 |
| 9 | Inputs compared as a set | fn:97–99 |
| 10 | Empty array passes as unknown | fn:55 |
| 11 | NULL element in `inputs` | fn:65 |
| 12 | Length in bytes | fn:85 |
| 13 | Replacing or closing refused at forty | fn:168, 180 |
| 14 | Closing entries counted as decisions | fn:182 |
| 15 | One result per job, not per part | fn:172 |
| 16 | A closed note still "stands" | fn:175–176 |
| 17 | A run with no agent commands | `desk_write:85` |
| 18 | `walk` forgotten beside `check` | `desk_write:85`, `desk_read:52` |
| 19 | `not_yours` said of another kind | `desk_write:97` |
| 20 | Raw key error names another job's part | fn:111–116 |
| 21 | Last run taken by time | `desk_read:130` |
| 22 | A later open run ignored | `desk_read:128–131` |
| 23 | `outcome` empty on an input | `desk_read:122` |
| 24 | `latest` is only the next link | `desk_read:98–106` |
| 25 | Line walked quadratically | one key step per link |
| 26 | Body handed in a second section | `desk_read:175` |
| 27 | `whole` wrong | `desk_read:199–200` |
| 28 | `M` and `H` count the row itself | `desk_read:169` |
| 29 | Half rounded | `desk_read:180` |
| 30 | Oldest twenty-five sheltered | `desk_read:159` |
| 31 | Notices not charged | `desk_read:224` |
| 32 | Missing rows not counted as left out | `desk_read:209` |
| 33 | Pages skip by offset | `desk_headlines:79, 87`; a fixed list at 117 |
| 34 | Result ordinals move | `desk_headlines:115` |
| 35 | A check sees the maker's handover | `desk_headlines:77`, `desk_open:62` |
| 36 | Name is both variable and column | all qualified; every section ran |
| 37 | The "look" swallows a cancellation | `fn_look:27`, `desk_write:110` |
| 38 | `desk_open` joins by number alone | `desk_open:42, 72` |
| 39 | `entries` counts missing rows | `desk_read:190` |
| 40 | A CHECK answers unknown | `0018:37–41, 124–131` |

## PART 2: the audit

### Does it do what was asked?
- Decisions 1–17 stand in the files.
- Decision 18 (nothing to buy) and decision 19 (the process) leave nothing in a file to judge.

### a. Another's desk
- Every look-up on entries, inputs, runs, parts and dependencies carries the job, taken from the run's own fixed row.
- The one index without the job, `desk_entries_one_of_a_part_idx`, starts with a part's id. A part belongs to one job.
- A part of another job and one that does not exist leave by the same `raise`, so code, words and context are equal.
- Timing: no query reads by anything but this job's keys. I saw no difference to measure.

### b. The SQL beside a second session

| Door | Read before the wait | Locks, in order | Held at return |
|---|---|---|---|
| `desk_write` | the run's job (never changes) | job, run, then key shares | job, run |
| three reading doors | the same | job, run, then key shares | job, run |
| `fn_desk_write` | nothing | job, then key shares | job |

- **Pairs with earlier doors:**
  - `run_end`, `fn_run_over` and `run_claim` take the job first.
  - `run_renew` takes only the run.
  - `engine_sweep` takes the engine, then skips a held job or run.
  - The law's moves take the job, then the parts. A key share passes their lock strength.
  - I found no cycle.
- **A failed send:** the entry stays.
- **A cancellation, class 40 or P0004:** none is caught by `desk_write`, so all is undone.
- **The same request twice at once:** the second waits, then reads the first's row.

### c. The slice
- **The budget holds, by induction.** The invariant is `used` + the cost of all sheltered rows still to come ≤ `A`.
  - At the start it is at most 69 × 280 = 19,320, under the smallest `A` of 19,400.
  - A body is handed only if `used + h + b + M ≤ A`, which keeps it.
  - A sheltered headline moves its cost from one term to the other.
  - An unsheltered headline needs `used + h + M ≤ A`.
  - At most six notices cost 480, inside the 600 set aside.
- **Two sums redone by hand against the code:**
  - `M` deciding: 280 + 7,840 + 11,280 = 19,400. It fits, and two notices make 19,560.
  - An odd `A` of 19,401: 80 + 81 + 9,540 + 9,700 = 19,401. It fits.
- **The pages and the slice** use the same sentence for `stands`, `latest`, `ended` and the missing rows.
- **The read's own row** counts what decision 4 says.

### d. What no test sees
- Every CHECK is true or false over its nullable columns. The keys with a NULL column are silent only where decision 3 says so.
- I found no rule of the-chain.md §3 broken.
- The cost on the large desk is finding 1, and one comment is finding 5.

### e and f
See findings 2 to 4.

## Findings

### 1. The slice carries every body through its sorts, and the large-desk cost was never recorded · Class B

- **Claim:** a slice on a very large desk costs what it hands, not what stands there.
- **Verdict:** UNVERIFIED.
- **Finding:**
  - `desk_read.sql:118–137` materialises every row in force with its `body`. Lines 155–170 then sort that set by entry, by section, backwards and forwards.
  - Line 176 measures the body of each entry's first row, even where nothing more can fit.
  - Scenario: any run may write open items and nothing limits them. The owner's run asks for 24,000 characters on a desk with 20,000 of them in force. All 20,000 bodies go through the sorts to hand out a small part. The job's row is held throughout, so every other door of that job waits.
  - `desk_headlines.sql:76–79` has a smaller risk. The kind stands inside an OR with `requested`, so a reused general plan may read the whole desk for a `decision` page. That can only show from the sixth call in one session.
- **Evidence:** SPEC §3 promises `evidence/scale.md`, "measured at the build". The file does not exist.
- **Correction required:** measure and write `scale.md`. If bodies prove the cost, carry `char_length(body)` through the query and read the body by `(job_id, number)` only for a row that is handed one.

Run this on an empty desk. `:run` is an open run of the job's owner, `:actor` its principal:

```sql
-- as the tables' owner: 200,000 entries, a plan replaced 4,999 times, 20,000 open items in force
insert into os.desk_entries (job_id, number, request_id, kind, part_id, run_id, from_part_id,
  actor_id, replaces, closes, headline, body, written_at)
select r.job_id, n, gen_random_uuid(), case when n <= 5000 then 'plan' else 'open_item' end,
       null, r.id, r.part_id, :'actor',
       case when n between 2 and 5000 then n - 1 when n > 25000 then n - 20000 end,
       false, 'line ' || n, repeat('x', 1000), now()
  from os.runs r cross join generate_series(1, 200000) n where r.id = :'run';
analyze os.desk_entries;

-- as os_engine, in ONE session, each at least seven times, with \timing on
select count(*) from os.desk_read(:'run', 24000);
select count(*) from os.desk_headlines(:'run', 'decision', 0);
select count(*) from os.desk_headlines(:'run', 'all', 0);
select count(*) from os.desk_headlines(:'run', 'all', 199900);
select * from os.desk_open(:'run', 1);
select os.desk_write(:'run', gen_random_uuid(), 'open_item', null, 'one more', null, null, false, null, null, null);

-- from another session, before and after the slices
select temp_files, temp_bytes from pg_stat_database where datname = current_database();
```

### 2. Piece 28's source has no column and no argument · Class C

- **Claim:** §8 says everything later pieces must change.
- **Verdict:** REFUTED, in one small place.
- **Finding:** §8 gives piece 28 an entry with "its source". `os.desk_entries` has no such column and `fn_desk_write` no such argument. Unless the source is folded into the request's uuid, 28 adds a column and drops the writer's signature. §8 names dropped signatures only for 26.
- **Evidence:** `0018-the-desk.sql:9–24`, `fn_desk_write.sql:5–8`.
- **Correction required:** one clause in §8's row for 28. No code.

### 3. The 600 set aside holds seven notices, not eight · Class C

- **Claim:** new sections can join the slice with only the sheltered sum said again.
- **Verdict:** REFUTED.
- **Finding:** six sections can lose rows today, costing 480. A seventh makes 560. An eighth makes 640, and the answer could pass its budget by 40. Pieces 25, 27 and 28 each bring a kind that may get its own section. §8 speaks only of the sheltered rows.
- **Evidence:** `desk_read.sql:61–62`; SPEC decision 11.
- **Correction required:** one clause in §8's rows for 25, 27 and 28.

### 4. Three wrong doors the tests would not clearly catch · Class C

- **Claim:** the cases judge every sentence of §5.
- **Verdict:** REFUTED for these three. The code itself is right in all of them.
- **Finding:**
  - **A check's pages past fifty.** A door that cut the page to fifty first and hid handovers afterwards would stay green. Fifty handovers in a row would then give a check an empty page, and it would stop early. The check's case has only four entries (`pages.ts:41–67`).
  - **Two desks with a replaced line.** The D desks contain no replacement (`separation.ts:24–40`). A successor look-up that forgot the job is caught only by rows that earlier cases left on the same instance.
  - **The last run by number.** No case sets the clock back, so a door that ordered runs by time would stay green.
- **Evidence:** the cases named above.
- **Correction required:** none to close. The first is worth one case, because its failure would be silent.

### 5. A comment promises more than the door does · Class C

- **Claim:** the owner "can never put its words in another part's line" (`desk_write.sql:2–3`).
- **Verdict:** REFUTED as worded.
- **Finding:** the owner may close another part's note or open item. The closing entry carries the owner's own headline and body in that line. This is what decision 6 intends.
- **Evidence:** `desk_write.sql:95–101`.
- **Correction required:** say "can close but never replace another part's line".

## PART 3

**What the brief needs that the piece does not yet meet**
1. The cost on a very large desk is not measured (finding 1).
2. `evidence/` holds no run that names the code's own commit. `pnpm foundation:verify --all --rev 7e029fca` would settle it.

**What I would change first**
1. Measure the large desk and write `evidence/scale.md`.
2. If the measurement shows it, take the bodies out of the slice's sorts.
3. Add the one case for a check's pages with more than fifty handovers before other entries.
