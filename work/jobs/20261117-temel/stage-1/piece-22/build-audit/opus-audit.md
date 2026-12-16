Every line cited below is re-read and confirmed; this is the finished report.

# Piece 22, the desk: audit of the code

**No A. Four B, one C.** I found no way for a worker to read, write, name or sense another job's desk. Every decision of §2 stands in the files, except one sentence of decision 12. B1 and B2 matter most, and both concern old orders:
- A part is never told which of its own notes still stand.
- No page says that a decision was withdrawn.

| | Claim tested | Verdict |
|---|---|---|
| B1 | A worker is handed what its part needs | REFUTED for lines the part itself wrote |
| B2 | What changed after a page was shown is said by the next answer | REFUTED for a withdrawn line |
| B3 | The cases hold what a check's pages leave out | REFUTED past the first fifty rows; the code is right |
| B4 | The doors stay cheap on a very large desk | UNVERIFIED |
| C1 | `fn_look` never undoes its caller's work | REFUTED by the file's own header |

The verdict is on the claim: REFUTED means the piece does not keep it.

**Limits of this audit**
- I could only read files. The script you asked for was not run; I recomputed the budget by hand.
- I read the working directory and could not compare it with commit 7e029fca.
- The only run of the code in the evidence folder, 196 of 196 (`first-run.out:57-58`), was made with the code files still uncommitted over a65b357f.

Door names below stand for `db/functions/<name>.sql`; `0018` is the schema file.

## Part 1: ways it could be wrong and still pass

I wrote these from the contract alone, before opening any SQL. None of the 46 is in the code.

1. "Is it replaced?" asked without the job. Every such test carries it: `desk_read:85, 92, 125`, `desk_headlines:81, 91, 126`, `desk_open:42, 47`, `fn_desk_write:120, 131, 176, 183`.
2. Inputs joined by the spec's number alone. The job is there: `desk_read:107`, `desk_headlines:107`, `desk_open:72`.
3. The same request found by `request_id` alone. With the job: `fn_desk_write:95`.
4. The next number read in the statement that waits. Lock at `fn_desk_write:90`, number at `:190`.
5. The owner read with the unlocked look-up. Read after the lock: `desk_write:85-89`.
6. A part's status read before the lock. After it: `fn_desk_write:112`.
7. `written_at` from `now()`. It is `clock_timestamp()`: `fn_desk_write:194`.
8. `=` on an empty column when requests are compared. `is not distinct from`: `fn_desk_write:97-104`.
9. `places`, `reasons` or their order left out there. All compared in order: `fn_desk_write:97-99`.
10. The caller's empty part compared with a result's stored part. Filled in first: `desk_write:105`.
11. `kind not in (…)` with an empty kind. Asked apart: `fn_desk_write:39`, `desk_write:26`.
12. `array_lower` empty on `{}`. `cardinality` refuses it: `fn_desk_write:55`.
13. An empty or doubled array element missed. `fn_desk_write:65-66, 70`.
14. Decisions counted over closed ones or over every desk. `fn_desk_write:181-183`.
15. The limit of forty striking a replacement. Asked only where nothing is replaced: `fn_desk_write:168, 180`.
16. "One note from part to part" wrong after the owner closed it. `fn_desk_write:174-176`.
17. "A check's note" judged by the caller's part. By the author's part: `desk_write:96-100`.
18. `desk.not_yours` said of a missing entry or another kind. `desk_write:95-98`.
19. A raw constraint error with its detail. None is reachable through `desk_write`; messages are rebuilt at `:110-112`.
20. A body measured in bytes, or after the repeat look-up. In characters, before it: `fn_desk_write:85`.
21. A name that is both variable and column on a rare branch. I walked every statement; none is ambiguous.
22. `latest` as the newest of the kind, or only the next one. The line is followed to its end: `desk_read:98-106`.
23. `ended` wrong or empty. The last link's own `closes`: `desk_read:105`.
24. `stands` by time, or without the part's status. By run number, part `done`: `desk_read:123-131`.
25. `outcome` of the part's last run. Of the run that wrote: `desk_read:122, 135`.
26. A needed result judged by its writer's outcome alone. By `stands`: `desk_read:139-144`.
27. An empty window giving NULL for M or H. `coalesce`: `desk_read:164-165`.
28. M or H counting the row at hand. The frame stops one row before: `desk_read:169`.
29. The half taken of the budget, or an odd A not cut down. `desk_read:62, 180`.
30. The oldest twenty-five notes sheltered, or twenty-five over both kinds. `desk_read:158-159`.
31. A body handed twice, or never. `desk_read:156, 175`.
32. `whole` true on a later row when the body was never handed. `desk_read:183-185, 199-200`.
33. The read's row counting missing rows, or forgetting the notices' 80. `desk_read:190-192, 224`.
34. A page numbering its rows after the cut. Needs are numbered before it: `desk_headlines:115-117`.
35. Page and slice drifting apart. The sections and the `stands` test are the same in both.
36. `all` showing a check another's handover, or hiding its own. `desk_headlines:77`.
37. The page's bound on the replacer said wrongly. It follows from the entry's own bound: `desk_headlines:79-81`.
38. A refused opening that still writes a read. Refusals at `desk_open:59-66`, the row at `:74`.
39. A check that answers unknown. I walked each one; `rows-catalogue.ts:148` asks them all.
40. A composite key silenced by one empty column. Silent only where it should be (section d).
41. A failed "look" caught so widely that a cancellation is swallowed. `fn_look:27-30`.
42. A door without the isolation question. All five have it.
43. The right to act judged on what was read before the wait. Read again after: `fn_run_may_act:26-39`.
44. The run locked before the job. The job comes first in all four doors.
45. The keys' own locks in another order. They are shared key locks, compatible with the one strength used.
46. EXECUTE left with PUBLIC, or an open `search_path`. Closed in all five files.

## Part 2: the audit

### Does every decision of §2 stand?

Yes, except the one sentence in B2.

| Decisions | Where |
|---|---|
| 1, 3, 5: entries, the line, kept whole | `0018:9-74` |
| 2, 4, 5: inputs and reads | `0018:76-138` |
| 6: who may write | `desk_write:20-113` |
| 7, 8: the writer's order, the lengths, forty | `fn_desk_write:29-201` |
| 9, 10, 11: the slice, one moment, the budget | `desk_read:44-220` |
| 12: the pages | `desk_headlines`, one sentence not kept |
| 13: one entry whole | `desk_open` |
| 14: one row per reading | `desk_read:223`, `desk_headlines:159`, `desk_open:74` |
| 15, 16, 17: grants, refusals, locks | all five files |

Decisions 18 and 19 are choice and process; no file holds them.

### B1: a part is not told which of its own lines still stand (class B)

- **Claim:** "A worker that takes a part is handed what that part needs."
- **Verdict:** REFUTED for the notes and open items the part itself wrote.
- **Finding:** Only a run of the author's part may replace or close a check's note (`desk_write:95-103`), and the writer wants its number (`fn_desk_write:173-178`). The slice and the note pages ask only for notes addressed *to* the part (`desk_read:90`, `desk_headlines:87`). Take a maker P with two checks, C and D:
  1. C's run c1 writes note 40 to P and ends `failed`. P goes back, repairs, and ends `done`.
  2. C runs again as c2. `desk_read(c2, 24000)` names 40 nowhere. c2 finds the repair good and ends `done`. 40 stays in force.
  3. D writes note 44 to P and ends `failed`. C and P are taken back.
  4. P's next run is handed 40 and 44, both sheltered, both as standing orders.
  5. The owner tries to close 40 and hears `desk.not_yours`.

  **Impact:** a worker is handed an order that no longer holds, and nobody sees it. Had c2 wanted to write a new note, it would have heard "name the entry to replace" without the number.
- **Evidence:**
  - The code carries decision 9 faithfully; decision 9's list lacks this section.
  - The number can be found by paging `all` for notes whose `part` is one's own, but nothing tells the run to look. With 20,000 entries in force that is up to 400 calls.
  - An open item's row names no author at all.
  - The tests hold the number themselves (`writers.ts:100-109`), so they never meet this.
- **Correction:**
  - Add one unsheltered section, say `own_note`, after `own_result`, in the slice and as a page word.
  - No signature changes. The words at `0018:129`, the two reading doors and the tests' lists do.
  - A seventh notice makes 560, still inside the 600 set aside.
  - At the least, name the road through `all` in §8's row for 40.

### B2: a withdrawn line is said by no page (class B)

- **Claim:** decision 12: what was replaced after it was shown "is said by its successor, or by `desk_at` in the next answer of any door".
- **Verdict:** REFUTED for a line that was closed.
- **Finding:**
  1. W asks `desk_headlines(w, 'decision', 0)` and gets every decision, 7 among them; the last ordinal is 30.
  2. The owner closes 7; that is entry 31.
  3. W asks on with `after` = 30 and gets no row. The door knows `desk_at` is 31 but writes it only to `os.desk_reads`, which W cannot read.
  4. `desk_open` has no `desk_at` column (`desk_open:3-7`).

  **Impact:** W has "been shown everything" and goes on obeying 7. Entry 31 is in no page, because a closing entry is never in force. The gate of piece 40 would catch it, but only when the part ends.
- **Evidence:** rows leave the page only inside its loop (`desk_headlines:149-156`). §7 says a later change "is in the pages"; a withdrawal is not.
- **Correction:**
  - Let an empty page answer one row holding `desk_at` alone. No signature changes; the cases that expect no rows move (`pages.ts:37`, `slice.ts:267`, `very-large-desk.test.ts:163` among them).
  - `desk_open` can gain the column with 26, which drops its signature anyway.
  - Or correct both sentences, and say that only a new slice tells of a withdrawal.

### B3: no case holds the filter inside the page's cut (class B)

- **Claim:** the cases hold that a check's pages leave out other parts' handovers and nothing else.
- **Verdict:** REFUTED past fifty rows. The code is right.
- **Finding:** the door filters handovers inside the `limit 50` (`desk_headlines:77`) and again after it (`:137`). Suppose a later edit kept only the second filter:
  1. Fifty parts each have a handover in force, then comes decision 51.
  2. A check asks `desk_headlines(c, 'all', 0)`. The cut takes the fifty handovers and the filter removes them all.
  3. The check gets an empty page, reads it as the end, and never sees the decision.
- **Evidence:** `pages.ts:41-67` has one hidden handover among four entries. The very large desk's readers are all work parts.
- **Correction:** one case with fifty foreign handovers before a decision.

### B4: the cost of the owner's slice is not known (class B)

- **Claim:** the doors stay cheap on 200,000 entries.
- **Verdict:** UNVERIFIED.
- **Finding:**
  - The owner's `desk_read` carries the whole body of every open item in force through one materialized step and up to four sorts (`desk_read:118-136, 156-170`). With 20,000 items of 1,000 letters that is about 20 MB each time.
  - It also tests every decision and open item ever written (`:81-85`).
  - The job's row is held meanwhile, so the job's other doors wait.
- **Evidence:** read from the statements. The contract's 37 to 89 ms were measured on rough doors. `evidence/scale.md`, which §3 promises, is not in the folder.
- **Correction:** run the statements at the end of this report before the close. If the slice is slow, carry only `char_length(body)` and fetch a body by its key when it is handed.

### C1: a comment that contradicts its own file (class C)

- **Claim:** the catalogue says `fn_look` "never undoes its caller's work" (`fn_look:37`).
- **Verdict:** REFUTED by the header this piece corrected (`fn_look:3-4`).
- **Finding:** class 40, a cancellation and a failed assertion all undo the caller's work. A reader of the catalogue is told the opposite.
- **Evidence:** both texts stand in the one file.
- **Correction:** one line. It is older than this piece, but the file is already open.

### a. Another's desk

**STANDS AFTER ATTEMPTED REFUTATION.**
- Every look-up, join, count and replacement test carries the job, and so does every key that follows a number.
- Another job's part and a missing part take the same road and get the same words (`fn_desk_write:112-116`).
- The one count that runs over all jobs, `desk_reads.id`, leaves no door.
- What remains is another run's id under the same login, which piece 39 binds.

### b. The SQL beside a second session

**STANDS AFTER ATTEMPTED REFUTATION.** No pair of doors forms a cycle while each call is its own transaction.

| Call | Locks, in order |
|---|---|
| The four desk doors | job, run, the keys' shared locks; a write then sends for at most 250 ms |
| `fn_desk_write` | job |
| `run_claim` | job (skips held ones, then waits 1 s), new run, parts |
| `run_end`, `fn_run_over` | job, run, parts |
| `engine_sweep` | engine, job (skip), run (skip), parts (no wait) |
| `engine_start` | engine |
| `run_renew`, `attempt_start`, `call_start` | run |
| `attempt_end`, `call_end` | their own row |
| `job_transition` / `part_transition` | job / job, then parts by id |

- **Before the wait** a desk door reads only the run's fixed job. Everything it judges is read after. It holds the job and the run until the commit.
- **The same request twice:** the second waits, finds the first's row and returns its number. After a rollback it writes its own.
- **A send that fails** leaves the entry. A cancellation, class 40 or a failed assertion undoes all.

### c. The slice

**STANDS AFTER ATTEMPTED REFUTATION.**
- **The fourteen exact sums of `budget.ts`**, recomputed by hand from decision 11, all match: 19,400 · 19,403 · 332 · 19,481 · 10,141 · 19,560 · 12,903 · 19,400 · 19,301 · 19,302 · 19,321 · 19,401 · 19,402 · 19,403.
- **Why the budget holds at any size:** before each row, `used` plus all sheltered headlines still to come is at most A. It starts at 19,320 or less against 19,400, and all three branches keep it. Six notices add 480, so the sum ends at least 120 under the budget.
- `outcome`, `stands`, `latest`, `ended`, `whole` and the missing rows follow decision 9. The pages give the same rows as the slice.
- **No fault, but worth knowing:** a spec may name as input the very spec it replaces. That input is out of force from birth, so its body is held back.

### d. What no test sees

- **Checks:** none answers unknown over its empty columns.
- **Keys:** each is silent only where its column must be empty: a part on kinds without one, a run on a brief or a first spec, `replaces` on a first entry, `entry` on a slice or a page.
- **the-chain §3:** no rule is broken.
- **Cost, read and not measured:**
  - `desk_write` and `desk_open` use index probes. A first decision also reads every decision ever written.
  - `desk_headlines` walks from `after` until fifty entries stand. A first page behind 180,000 replaced entries crosses all of them.
  - A plan replaced 5,000 times costs the slice nothing, unless an input names an old one; then it takes one step per replacement.

### e. What comes later, beyond §8

- **40:** the section of B1.
- **24 and 38:** a brief is one `body`. The giver's own words and the holding's criteria cannot be told apart by code, so 38 cannot mark the outside words as data. Decide this in 24's contract, because entries never change.
- **40 and 38:** `os.desk_reads` has no index by run, and the gate must find a run's last slice. One index, no key.
- **23, 25, 26, 27, 28, 39:** §8 covers what I found.

### f. The tests against §5

Every sentence of groups R, T, S, D, E, C, P and L has a case. Beside B3, three wrong doors would stay green; the code is right in each:
- A check opens a maker's handover that has been *replaced* (`pages.ts:64` tries only one in force).
- A handover is the *second* input of a check's spec (`validation.ts:211` names it first).
- A second first `brief` through `fn_desk_write` gets a raw unique error in place of `desk.one_stands`.

One case could turn red for a right door on a loaded machine: `requests.ts:104-118` must see the writer waiting within 160 or 250 ms. It passed in the one run.

## Part 3

**What the brief needs that the piece does not meet**
1. An order that no longer holds can still be handed on: a check's note that its own check found settled (B1).
2. A withdrawn decision is not said to a worker who pages on (B2).
3. "However large the desk has grown" holds for the budget, but the cost is unmeasured (B4).
4. No case guards a check's pages against hiding a decision (B3).

**The three things I would change first**
1. Tell a part's next run which of its own notes still stand.
2. Let an empty page say `desk_at`.
3. Measure the true doors on the large desk, and add B3's case, before the close.

**Statements that settle B4**

```sql
-- psql, disposable instance, chain up, empty desk.
-- :job :part :run :actor = one open run of the job's owner on a work part
set role os_owner;
insert into os.desk_entries (job_id,number,request_id,kind,part_id,run_id,from_part_id,actor_id,
                             replaces,closes,headline,body,written_at)
select :'job'::uuid, n, gen_random_uuid(), 'plan', null, :'run'::uuid, :'part'::uuid, :'actor'::uuid,
       nullif(n-1,0), false, 'plan '||n, repeat('p',1000), clock_timestamp()
  from generate_series(1,5000) n;
insert into os.desk_entries (job_id,number,request_id,kind,part_id,run_id,from_part_id,actor_id,
                             replaces,closes,headline,body,written_at)
select :'job'::uuid, n, gen_random_uuid(), 'open_item', null, :'run'::uuid, :'part'::uuid, :'actor'::uuid,
       case when n > 25000 then n-20000 end, false, 'item '||n, repeat('i',1000), clock_timestamp()
  from generate_series(5001,200000) n;
analyze os.desk_entries;
reset role;

-- As os_engine, one session, \timing on, each eight times;
-- then all again after: set plan_cache_mode = force_generic_plan;
select count(*) from os.desk_read(:'run', 24000);
select count(*) from os.desk_headlines(:'run', 'all', 0);
select count(*) from os.desk_headlines(:'run', 'all', 199900);
select count(*) from os.desk_headlines(:'run', 'decision', 0);
select count(*) from os.desk_open(:'run', 1);
select os.desk_write(:'run', gen_random_uuid(), 'decision', null, 'd', null, null, false, null, null, null);
-- With auto_explain (analyze, buffers, nested statements), look for "external merge Disk".
```
