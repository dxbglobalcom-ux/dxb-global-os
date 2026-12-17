# Audit of piece 24, the birth door

**No class A finding. Six class B, one class C.** Every decision of §2 stands in the files. I found no road to a job without its client's signed deal, no road to a second job for one message, no crossing of clients' memory, and no way for `needs_sweep` to end a wait for his approval.

**What this rests on:**
- I read the working tree. I had no shell, so no `git show`, and cannot confirm the tree equals commits e7dd70e6 and 8e8943d2.
- `evidence/first-run.out` is not in the folder, nor any other `*-run.out`. **That the 176 cases pass is UNVERIFIED.**
- I left `BENCH-report.md` closed, because its name matches your rule. Its figures are quoted only from SPEC §3.

## Part 1: how it could be wrong and still pass
I wrote 40 before opening the SQL. They are grouped here with what the code then showed.

| # | The way it could be wrong | Outcome |
|---|---|---|
| 1 | Replay compared with the latest brief or terms | Refuted, `job_open.sql:118-119` |
| 2, 3 | Replay or facts read in the statement that waits | Refuted, `:97`, `:114`, `:160`, `:164` are separate |
| 4, 13 | `said_at` or `signed_at` judged by the transaction's clock | Refuted, `:89`, `:175` |
| 5 | An end taken for inside | Refuted, `:166-169` |
| 6, 7 | NULL or an empty list in the replay | Refuted, `:123-148` |
| 8 | Due date cut or shown in the session's zone | Refuted, `:145`, `:237` |
| 9 | A name that is both variable and column | Refuted, all qualified |
| 10, 11, 12 | Source's party, relationship's time, erasure not judged | Refuted, `:165-167` |
| 14 | The deal's lock blocks key checks or misses its end | Refuted, `no key update` |
| 15 | His order's company not compared | Refuted, `:138` |
| 16, 17 | A refusal names the job, or a raw `23505` shows a key | Refuted, `:149`; the locks come first |
| 18, 19 | Ended jobs counted, wrong tie-break, no principal | Refuted, `:211-216` |
| 20 | Moves made in the giver's name | Refuted, `:264`, `:289-291` |
| 21, 22, 23 | Needs read before the lock, reused after it, or lost to a NULL | Refuted, `run_claim.sql:47`, `:96`, `:130` |
| 24, 26 | The sweep ends another wait, or moves a job with an open run | Refuted, `needs_sweep.sql:38-46` |
| 25 | `again` said of a job that is no candidate | Refuted |
| 27, 28, 29, 30 | Card counted in bytes, `more` unmeasured, locale order, another company's memory | Refuted, `fn_client_card.sql:25-70` |
| 31, 32 | Card after the headlines, 25 notes left somewhere | Refuted, `desk_read.sql:165`, `:180` |
| 33 | Cancellation or class 40 swallowed | Refuted, `fn_look.sql:27-31` |
| 34, 35 | Dependencies judged before the lock, or `ready` too early | Refuted, `fn_part_open.sql:49`, `:73-101` |
| 36 | A savepoint refused | Refuted, the top transaction's number is used |
| **37** | **`signed_in` supplied by the writer** | **Stands: B1** |
| 38, 39 | A check unknown over NULL, the seven not tied to the route | Refuted, `0020:84-87`, `:201-203` |
| 40 | Principal read on an old snapshot | Refuted, `job_open.sql:243-246` |

## Part 2: findings

### B1. A signed version's list can be opened again by a plain insert
- **Claim:** a version takes its needs only in the transaction that signs it (decision 10).
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding:** `signed_in` is only a default (`0020-the-birth.sql:14`), and `books_fixed` judges updates alone (`:15-16`). A writer can therefore name a future transaction number.

```sql
insert into os.books (id, job_type_id, version, path, hash, signed_in)
  values (:b, :t, 2, 'books/x', repeat('a',64),
          ((pg_current_xact_id()::text::numeric + 20)::text)::xid8);
-- a job is born and pins :b, lacking nothing
select pg_current_xact_id();   -- repeat until it answers one less than that number
insert into os.book_tools (book_id, seat_role_id, seat_role_wall, tool_id, tool_reach)
  values (:b, :seat, 'walled', :tool, 'door');   -- accepted
```

- **Impact:** the list of an open job changes after its birth, and the next sweep stops it. Only the owner's hand can do this.
- **Evidence:** the guard compares only the stored number (`0020:42-44`). N11 and N12 try an update and a rewrite, never an insert that gives the column (`signing.ts:29-31`, `:52-59`).
- **Correction:** a guard after insert on `os.books`, enabled always, refusing `signed_in` other than `pg_current_xact_id()`. Add its own case.

### B2. A finished job is stopped for a tool nobody needs any more
- **Claim:** the sweep holds a job between runs when a seat lacks its tool.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding:** `needs_sweep.sql:24-28` and `:41-46` ask only for no open run, not whether any part is left.
  1. Every part is `done` and the job is `working`.
  2. The tool is taken back, for instance because it is retired.
  3. `needs_sweep()` answers `waits` and raises an alert.
  4. `job_transition(job, 'delivered', …)` answers `job.no_such_move`, for `waiting` leads only to `working`, `cancelled` or `failed` (`job_transition.sql:39-46`).
  5. `working` answers `job.need_unmet`.
- **Impact:** checked work is withheld from the client until the tool is given again. A retired tool holds every open job on that version. His release (27) meets the same wall, and §7 foresees only a need that is met later.
- **Evidence:** decision 12's words allow this, so the gap is in the contract too. No N case has a job whose parts are all done.
- **Correction:** in both readings, the `working` branch also asks for a part whose status is not `done`. From reading, N6 and N7 stay green. Give 27 the question of finished work released after a tool is retired.

### B3. The sweep can fail, or raise an alert that names nothing
- **Claim:** `needs_sweep` answers one of four words.
- **Verdict:** STANDS by reading. The window is very short and UNVERIFIED by a run.
- **Finding:** a tool can move between the reading at `:38` and the door's own reading.
  - **Taken back before `:51`:** `job_transition.sql:49-52` raises `job.need_unmet` out of the sweep, under another door's name.
  - **Given before `:54`:** the job waits with `seat_role` null, `tool` null and `lacking` 0, and an alert is raised (`job_transition.sql:73-80`). `job_open.sql:290-291` has the same window.
- **Impact:** nothing is corrupted and the next look repairs it. But §7's row for 33 names only a refused claim, so an engine built from it would treat this as a fault.
- **Evidence:** N10 changes the grant before the second reading, never after it.
- **Correction:** say in §7 (33) that a sweep refused by `job.need_unmet` is asked again at the next look. Say in decision 11 that `lacking` may be 0.

### B4. One signed need freezes a seat role's wall and a tool's reach for good
- **Claim:** the two pair keys only refuse a need the seat could never be given.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding:** `book_tools_seat_role_fkey` and `book_tools_tool_id_fkey` carry `wall` and `reach` (`0020:26-29`), and `book_tools_kept` refuses every change (`:56-58`).
  - Changing the wall and its grants in one statement is refused with `23503`.
  - Moving the need's rows along with them is refused with `23001`.
- **Impact:** piece 18 §7 hands stage 2 exactly that road: "a seat role's wall is changed, under grants, by one statement that moves its grant rows with it" (`piece-18/SPEC.md:406`). A tool wrongly declared `door` can no longer be corrected once any version, even an old one, names it.
- **Evidence:** `tools_fixed` deliberately leaves `reach` free (`0014:81-82`). Neither §6 nor §7 says it is now fixed.
- **Correction:** name it in §6 and in §7's stage 2 row. The way out is a new seat role or tool row, or a later file that says the two keys again. Check both declarations before 30 signs the first book.

### B5. The terms can be withheld at a job's start, and no later piece is told
- **Claim:** the job starts with what done means.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION, by arithmetic.
- **Finding:** take the longest spec and card and a 200-character brief headline. Their cost, with the terms' headline, is 8,280 + 8,102 + 280 + 113 = 16,775 characters.

| Budget | Left for the terms' body | A body that does not fit |
|---|---|---|
| 20,000 | 2,625 | three fields of 1,000 |
| 24,000 | 6,625 | those and twenty assumptions of 300, about 9,400 |

- **Impact:** the master sees only "What is owed, and when it is done". §7's row for 38 opens a withheld card before the master starts, but says nothing of the terms.
- **Evidence:** `desk_read.sql:208-209`. D8 uses the short terms, so it cannot show this.
- **Correction:** in §7 (38), terms whose body was not handed are opened before the master starts, like the card.

### B6. A job of unclear type has no place at this door, and §7 does not say so
- **Claim:** §7 names what later pieces must change.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding:** a job says "unclear" by having no type, and stage 2 brings the door that types it (`piece-20/SPEC.md:70-73`, `:660`). Here `job_births.job_type_id` is `not null` (`0020:167`) and the door demands a type.
- **Impact:** dropping `not null` alone is not enough. With a null member, `job_births_given_fkey` no longer checks `came_through` or `giver_id`.
- **Correction:** one line in §7's stage 2 row: `not null` dropped, and a second key on `(job_id, came_through, giver_id)`.

### C1. An empty version that no job pins can be deleted and written again with a list
- **Verdict:** STANDS. It is older than this piece and already a standing OPEN case (`workers/cases/what-stays-open.ts:106`).
- **Impact:** none on a job, for `jobs_book_fkey` holds any pinned version.

## What I tried to break and could not

**a. Who may set it to work.**
- A client's job needs a deal that was locked and then read again for its client, its signing and its end (`job_open.sql:157-191`).
- Two companies, two parties and an account passed on are parted by authority, relationship and use.
- The owner's own hand can write a job without a birth, as decision 3 says. It can also write a birth whose source counts for another party. Decision 3's list of what the rows do not hold omits that one; add it.

**b. Once and whole.** One transaction, no handler around the writes, and births that are never changed. After a lost connection the same call answers `born` or `again` truthfully.

**c. Locks.**

| Door | Order | Against a birth |
|---|---|---|
| `job_open` | source or CEO, deal, its new job | no cycle |
| Two births, one contact | the second waits for the first's insert | the first needs nothing the second holds |
| `run_claim`, `needs_sweep` | a job, skipping held ones | never takes a source or deal |
| Ending a deal | the deal alone | waits, or is seen |
| Signing a book | compatible key checks only | neither waits |

A later outer door that puts several clients' messages into one transaction could deadlock. Piece 28 should keep one message to a transaction.

**d. Needs.** `job_transition` is the only road into `working`, and a claim on a working job asks once more after its insert (`run_claim.sql:130`).

**e. The desk.**
- Every accepted card text was itself measured at 8,000 characters or less, and JSON quoting holds an outsider's text inside its value.
- The 69 sheltered rows cost at most 69 × 280 = 19,320, under the 19,400 available. Every other row or body is added only if what is protected still fits, so no sheltered row can drop at 20,000 or 24,000.
- This is a proof by reading. I ran no matcher.
- Names stop at the first that does not fit. That leaves a clean place to resume, so I do not call it a fault.

**f. Unseen by tests.** No check is unknown over a nullable column. I found no broken rule of the-chain §3. Costs are UNVERIFIED; run this over 200,000 births:

```sql
set plan_cache_mode = force_generic_plan;
prepare r(text, uuid, text) as select b.job_id from os.job_births b
  where b.came_through = $1 and b.source_key = $3
    and (b.source_id = $2 or (b.source_id is null and $2 is null));
explain (analyze, buffers) execute r('client', :source, :key);
```

It should use `job_births_source_key` on both arms, not a scan of one route's births.

**g. Later.** Beyond B4 and B6: `fn_needs_unmet` answers only a `tool`. When connections, skills or data get rows, its return type changes, so a schema file must drop it, and `job_transition`'s payload changes too. For 25, 26, 28, 29, 30, 31, 33, 35, the lines, the deals and the subscription I found nothing else beyond §7.

**h. Tests against §5.**
- No case covers B1, B2 or the windows of B3.
- D8 does not try long terms.
- A door that also locked the authority, the use or the contact would stay green, though decision 4 forbids it.
- D6 cannot tell "stop at the first name" from "skip it", so decision 7 should say which is meant.
- I found no case that would turn red for a right door.

## Part 3: what the brief needs and the piece does not yet meet
1. A signed list closed against every statement (B1).
2. Finished work that a retired tool cannot hold back (B2).
3. A sweep whose refusal the engine's builder knows of (B3).
4. A wall and a reach that can still be corrected, or the limit said (B4).
5. The terms certain to reach the master (B5).
6. The cost of an unclear job written down (B6).
7. The run's raw output in the evidence folder.

**The three I would change first:** B2, because it would stop real, finished work; B1, because it breaks a promise of the foundation and the repair is small; B5, because one line now saves a master from starting without knowing what is owed.
