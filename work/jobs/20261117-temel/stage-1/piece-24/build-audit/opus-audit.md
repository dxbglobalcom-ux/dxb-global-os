# Blind audit of piece 24, the birth door

**Result: no class A fault found by reading.** All fifteen decisions of §2 stand in the files. I found no road to any of these:
- a second job for one message
- a client's job without that client's own live signed deal
- another client's card on a desk
- the sweep ending a wait for approval

Six class B findings remain, and none of class C. The first three concern the foundation and are cheapest to fix now, while `os.book_tools` is empty and nobody is granted the birth doors.

| # | Finding | Verdict on the claim |
|---|---|---|
| 1 | A class's check cannot be made to wait for work opened after the birth | REFUTED |
| 2 | The first signed need freezes a seat role's wall and a tool's reach for good | REFUTED |
| 3 | The owner can write `signed_in` by hand and extend a signed list later | REFUTED |
| 4 | The claim and the sweep compare every open job with a list that only grows | UNVERIFIED |
| 5 | An unknown job type is answered `birth.no_master` | REFUTED |
| 6 | The terms' words can be missing from the first slice, and nothing says to open them | REFUTED |

**Limits of this pass**
- Nothing was run. `evidence/first-run.out` is not in the piece's folder, so that the 176 cases are green is UNVERIFIED here.
- There was no git. I judged the files as they stand in the tree and could not confirm that they equal `e7dd70e6` and `8e8943d2`.
- I had no interpreter, so the matcher for decision 11 is a proof with worked desks (part e).

**Short names:** `0020` is `db/schema/0020-the-birth.sql`. A bare `*.sql` is in `db/functions/`, and a bare `*.ts` is in `foundation/tests/birth/cases/`. SPEC is piece 24's. STANDS means STANDS AFTER ATTEMPTED REFUTATION.

---

## Part 1: forty ways it could be wrong and still pass

I wrote the list from the contract before opening the SQL and added the outcomes afterwards.

1. The repeat is looked for in the statement that waits. No: lock at `job_open.sql:97`, new statement at `:114`.
2. "Now" is the transaction's start. No: `clock_timestamp()` at `:89` and `:175`.
3. An end counts as inside. No: strict `<` at `:166-169`.
4. The relationship's own time is forgotten. No: `:167`.
5. A NULL falls through a refusal. No: `is not true` at `:148,183,186,189`.
6. Steps 4 to 6 rest on several readings. No: one statement, `:164-182`.
7. A repeat is compared with later changes. No: the birth and the first entries, `:118-119`.
8. The headline or the deal is compared for a client's message. No: `:124-127`.
9. A job without a book is asked for every book's needs. No: `job_open.sql:290`, `job_transition.sql:49,74`, `run_claim.sql:130`, `needs_sweep.sql:27,44`.
10. `<> all` over an empty list or a NULL book drops a job. No: `run_claim.sql:47,96`.
11. The claim's second reading reuses the first list. No: `run_claim.sql:96`.
12. `again` never ends. No: only a held job gives it, `needs_sweep.sql:31-34`.
13. The sweep raises on every pass. No: at most one call does (part d).
14. The sweep ends a wait whose reason has changed. No: `needs_sweep.sql:38-46`.
15. The sweep stops a job with an open run. No: `needs_sweep.sql:24-26,41-43`.
16. **The owner writes `signed_in` by hand. Yes: Finding 3.**
17. `signed_in` is changed later. No: `0020:15-17`.
18. COPY, MERGE or a replica session escapes the guard. No: `enable always`, `0020:53-55`.
19. The contact's principal is NULL after the conflict. No: `job_open.sql:243-246`.
20. A broad handler swallows a cancellation. No: the door has no handler, and `fn_look` lets it through.
21. `birth.no_commission` says which fact failed. No: one raise, `:189-191`.
22. The key is counted in characters. No: `octet_length`, `:56` and `0020:204`.
23. A list of another shape passes. No: `:65-69`, `fn_part_open.sql:38-44`.
24. An empty tier passes. No: `:46-47`.
25. The due date follows the session's zone. No: `:145,237`.
26. The card passes 8,000 once escaped. No: the finished text is measured, `fn_client_card.sql:60,68`.
27. The names' order follows the locale. No: `fn_client_card.sql:30`.
28. Memory is read at two moments. No: one statement, `fn_client_card.sql:23-35`.
29. A job without a client gets a card. No: `job_open.sql:270`.
30. Twenty-two or twenty-four notes are sheltered. No: `desk_read.sql:179-180`.
31. An absent card is announced as missing. No: `desk_read.sql:89`, `desk_headlines.sql:81`.
32. A part's needs are read before the job is held. No: `fn_part_open.sql:49`, then `:73`.
33. An `own` part of an owner that is no agent gets no seat. No: refused, `fn_part_open.sql:65-71`.
34. A type row passes limits the desk refuses later. No: `0020:242-246` against `fn_desk_write.sql:45-49,82-88`.
35. `job.need_unmet` speaks before `job.no_such_move`. No: `job_transition.sql:39-53`.
36. The pinned version is not the highest. No: `job_open.sql:235`.
37. The master's load counts ended jobs. No: `:215-216`.
38. A check is unknown over a NULL. No: part f.
39. A key with an empty member holds nothing. No, for the births: part f.
40. **An alert names nothing. Yes, in one race: part d.**

---

## Part 2: the audit

### Does every decision of §2 stand?

Yes. Decision 10's sentence "closed when it is signed" has the hole of Finding 3.

| Decision | Where it stands |
|---|---|
| 1 deals | `0020:61-97` |
| 2 outsider as principal | `0020:101-134` |
| 3 sources and births | `0020:138-213` |
| 4 the door in its order | `job_open.sql:39-94`, `96-110`, `114-155`, `159-182`, `183-227` |
| 5 what is written | `job_open.sql:211-293` |
| 6 order of locks | `job_open.sql:97` or `106`, then `160`, then `243-246` |
| 7 brief, terms, card | `0020:265-290`, `fn_client_card.sql:17-70`, `desk_read.sql:72-89,164-181`, `desk_headlines.sql:22-24,64-92`, `fn_desk_write.sql:29-37,82-88,169` |
| 8 the type's rows | `0020:217-261` |
| 9 opening a part | `fn_part_open.sql:18-102` |
| 10 needs | `0020:3-58`, `fn_needs_unmet.sql:7-12`; the guard's text in `fn_book_signed.sql` equals `0020:34-49` |
| 11 the check at `working` | `job_transition.sql:49-53,70-80`, `run_claim.sql:47,96,128-133` |
| 12 the sweep | `needs_sweep.sql:11-60`, `0020:156` |
| 13 RESTRICT, two-valued checks, fifteen rules | all found |
| 14, 15 nothing installed; process | nothing to hold in a file |

The two event words are at `db/reference/event_types.json:6,16`.

### Findings

#### Finding 1 (B): a class's check cannot wait for later work

- **Claim:** "the checks a class fixes must not hang on a caller who may forget one" (SPEC:157).
- **Verdict:** REFUTED for work opened after the birth. The code does what decisions 8 and 9 say; the gap is in the contract.
- **Finding:**
  - A type's row may need only earlier rows of the same type (`0020:250-260`), and all rows open at the birth (`job_open.sql:277-288`).
  - A dependency is written only for the part being opened (`fn_part_open.sql:93-96`). Yet §7 row 30 has the owner open the three designs later, through `part_open`.
  1. The type has place 1, `plan`/`own`, and place 2, `check`/`class`, needing 1. At birth the plan is `ready` and the check `waiting`.
  2. The plan is claimed. In its run the owner opens a design, and a merge that needs the design.
  3. `run_end(<plan's run>, 'done')` makes the check `ready` (`part_transition.sql:86-88,112-121`).
  4. Even a single worker then takes the check before the merge, because the check became ready earlier (`run_claim.sql:103`).
- **Impact:**
  - If the check ends `done`, `job.mandatory_part_not_done` (`job_transition.sql:58-60`) has nothing left to refuse, and the site can be delivered unchecked.
  - If it ends `failed`, delivery stops. Taken back, it may go `ready` again at once (`part_transition.sql:54`).
  - No door can write "the check needs the merge".
- **Evidence:** by reading. `work/jobs/20261117-temel/stage-1/BUILD.md:843` had allowed a dependency on a standing `waiting` part, "never closing a cycle". Piece 20's story has the check depend on the merge (`piece-20/SPEC.md:552-554`).
- **Correction required:**
  - Give `fn_part_open` one more list: the standing `waiting` parts that shall need the new one. Refuse it where the new part already needs one of them, directly or through others. Today only `job_open` calls the function.
  - If the designs and the merge are meant to be rows of the type, no code changes. Then §7 must say that everything a class's check waits for is itself a row.

#### Finding 2 (B): the first signed need freezes wall and reach

- **Claim:** a role's wall or a tool's reach changes under grants by one statement that moves the grant rows too, and a third word widens the check (`piece-18/SPEC.md:110-112,117-118,406-407`).
- **Verdict:** REFUTED as soon as one signed version names the role or the tool.
- **Finding:** `0020:26-29` ties each need to the pairs `(id, wall)` and `(id, reach)`, and `0020:56-58` keeps the need's row whole. With one signed need on `:role` and `:tool`:

```sql
with r as (update os.seat_roles set wall='unwalled' where id=:role returning id)
  update os.seat_role_tools g set seat_role_wall='unwalled' from r where g.seat_role_id=r.id;
-- expected: 23503 book_tools_seat_role_fkey
with t as (update os.tools set reach='machine' where id=:tool returning id)
  update os.seat_role_tools g set tool_reach='machine' from t where g.tool_id=t.id;
-- expected: 23503 book_tools_tool_id_fkey
update os.book_tools set seat_role_wall='unwalled' where seat_role_id=:role;
-- expected: 23001 os.fn_keep
```

- **Impact:**
  - Piece 30 signs the first list. Piece 32 then refuses to start where a handler's reach differs from its row (`BUILD.md:822`), and by then a wrongly declared reach can never be corrected.
  - The only way out is a new tool and a new version, or a new seat role with new agents.
- **Evidence:** both kinds of change are locked as accepted in `foundation/tests/workers/cases/the-grants.ts:20-21,103` and `what-stays-open.ts:156-161` beside it. They stay green only because no need names their rows. §6 and §7 do not mention it. The refusals are read, not run.
- **Correction required:**
  - Key the need onto `seat_roles (id)` and `tools (id)` alone, and let `fn_book_signed` judge the pair once, at the signing. A need that becomes impossible later is then simply unmet, and the job waits and says so.
  - Decision 10 prescribes today's keys, so this is the lead's to decide. At the least, §6 states the freeze and §7 gains a row for 32.

#### Finding 3 (B): `signed_in` can be written by hand

- **Claim:** "A version's needs are closed when it is signed" (SPEC:174).
- **Verdict:** REFUTED for a statement the tables' owner can write.
- **Finding:** `signed_in` has only a default (`0020:14`), its guard fires after update only (`0020:15-17`), and `fn_book_signed.sql:11-15` trusts the column. On a quiet instance, each statement in its own transaction:

```sql
insert into os.books (id, job_type_id, version, path, hash, signed_in)
values (:book, :type, 2, 'books/site-2.md', repeat('a',64),
        ((pg_current_xact_id()::text)::bigint + 1)::text::xid8);
insert into os.book_tools (book_id, seat_role_id, seat_role_wall, tool_id, tool_reach)
values (:book, :role, 'walled', :tool, 'door');   -- a later transaction: taken
```

- **Impact:** with a larger number the same works after a job has pinned the version. That open job then gets a need nobody signed, its claim is passed over, and the sweep makes it wait.
- **Evidence:** `signing.ts:29-31` tries only an UPDATE of the column. No case inserts it.
- **Correction required:** an after-insert row guard on `os.books`, `enable always`, that refuses a `signed_in` other than `pg_current_xact_id()`, with its own case.

#### Finding 4 (B, small): the comparison list only grows

- **Claim:** asking once a call keeps the claim as cheap as without the question (SPEC:197).
- **Verdict:** UNVERIFIED.
- **Finding:**
  - `run_claim.sql:47,96` and `needs_sweep.sql:28` use `j.book_id <> all(array(select …))`. PostgreSQL 17 hashes that only for a constant array, so here every element is compared for every job.
  - The list holds one row for each missing need of every version ever signed, and those rows are never removed. A retired tool leaves its old versions unmet for ever.
  - 20,000 open jobs against 3,000 such rows is 60 million comparisons a claim. SPEC gives 24 ms but not how many unmet rows stood.
- **To run:** with 20,000 routed jobs, 200,000 ended ones and 3,000 versions naming a tool nobody holds:
  - `explain (analyze, buffers)` of `run_claim.sql:41-55` in both forms
  - `\timing` on `select * from os.run_claim('seat', :life)` and `select * from os.needs_sweep()`
- **Correction required:**
  - In both tests of the claim: `not exists (select 1 from os.fn_needs_unmet(null) n where n.book = j.book_id)`. This also covers a job without a book, and it is the form the static test's own control uses (`fixtures/files-controls.ts:26`).
  - In the sweep: `not in (select …)`.

#### Finding 5 (B, small): an unknown job type is called a missing master

- **Claim:** an id that no row holds is a shape, `22023` (`piece-21/SPEC.md:291-293`).
- **Verdict:** REFUTED for `job_type`.
- **Finding:** `job_open.sql:211-219` answers `birth.no_master`. The company, the actor and the run are judged as shapes, but only at `:228-234`. From piece 29 on, the id comes through the master's tool, so an invented type would read as an office without a master.

```sql
select * from os.job_open(:worker, null, 'ceo', null, null, null, :company, null,
  gen_random_uuid(), 'k', null, now(), 'H', 'W', 'O', 'D', 'M', 'normal', null, null, null);
-- today: OS001 birth.no_master; due: 22023
```

- **Evidence:** `parts.ts:119-133` uses only types that exist.
- **Correction required:** ask for the type's row, for the company's own work, before the master is chosen.

#### Finding 6 (B, words only): the terms may be missing from the first slice

- **Claim:** "The job starts with the giver's words untouched, what done means …" (SPEC:4-5).
- **Verdict:** REFUTED for the first slice; the desk itself holds the terms.
- **Finding:**
  - At 20,000, with the longest spec and card, 2,625 characters remain, and the brief is served before the terms (`desk_read.sql:164-166,208-209`).
  - With a brief of 2,600 characters, the shortest terms (135) are withheld while the brief is handed. Terms longer than 2,625 are always withheld in that case.
  - §7 row 38 has only the card opened unasked.
- **Evidence:** arithmetic in part e. `desk-slices.ts` tries only a brief of 200,000 characters.
- **Correction required:** §7 row 38 says "a card or terms whose body was not handed".

### a. Who may set the holding to work: STANDS

| Road | Why it holds |
|---|---|
| Two clients of one company, same key | One source, one birth; the second is `birth.source_reused` (`job_open.sql:120-150`) |
| One party, client of two companies | The use's company and the deal's client must be the authority's own relationship (`:168,171`) |
| One person for two parties | Two contacts, two principals (`0020:101-114`) |
| An account that passed on | The use is judged at `said_at` (`:169`); the old key under the new use is refused (`:125`) |
| The CEO's order | The giver is read from `os.principals`, never from an argument (`:106`) |
| The company's own work, closed doors | No shape of an outsider's call reaches it (`:44-47`); `clock`, `revenue` and `owner` stop at `:92-94` |
| A part, or another function | Only `job_open.sql:249` writes `os.jobs` |
| The tables' owner | A false birth fails at its keys. A job with no birth is possible, and SPEC:83-84 says so |

### b. Once and whole: STANDS

- **Twice, at once or years later:** the second call waits at the source, then reads the birth in a new statement. What it compares never changes.
- **A fault, a cancellation or a lost connection:** it is all one transaction, so nothing stays, and the same call is then born.
- **An answer lost after the commit:** the same call is answered `again`.
- **After a refusal:** nothing is kept, and the call is judged anew.

### c. Locks: STANDS, no deadlock found

| Door | Takes, in order |
|---|---|
| `job_open` | source or CEO's principal, deal, contact's principal, its own new job |
| a deal's end | the deal |
| a signing | inserts only (key-share on type, seat role, tool) |
| `needs_sweep` | jobs with `skip locked`; it waits for none |
| `run_claim` | jobs with `skip locked`; it waits a second at most, and only while holding none (`:75-83`) |
| run, desk and part doors | job, run, parts |
| `memory_decide` | proposal, then client or company, compatible with a birth's key-share |

Every fact judged after a wait is read in a new statement. This assumes one call per transaction, as `foundation/contracts/the-chain.md:213` demands.

### d. The needs: STANDS, except Finding 3

- **Roads into `working`:** `job_transition.sql:49` asks from `routed` and from every wait. The claim asks for a job already working (`run_claim.sql:130`).
- **The sweep:** it touches a waiting job only where `waits_on = 'need'`, before and after the lock (`needs_sweep.sql:23,40`). No wait turns into another without passing `working`.
- **A signed list:** update, delete, truncate and a later insert are refused. An unpinned version with an empty list can still be removed and written again, as a locked case accepts. No job names it.

| A tool changes between | What happens |
|---|---|
| the claim's two readings | the job is passed over |
| the second reading and the move | that claim is refused whole |
| the sweep's reading and `working` | the sweep itself raises `job.need_unmet` (`:51`); §7 row 33 says this only of a claim |
| the reading and `waiting` | one alert with an empty seat role and tool and `lacking` 0 (`job_transition.sql:73-80`); the next sweep resumes the job; no correction asked |

### e. The desk: STANDS, except Finding 6

- **Card:** it has one reader for one company and client, and the words come by the proposal's id (`fn_client_card.sql:31-34`). JSON escaping keeps quotes, backslashes and control characters inside the value. The finished text is what is measured, so 8,000 holds at every size.
- **Slice, pages and `all`:** all three name both kinds, and an absent card is simply not listed.
- **Decision 11, proof.** Let A be the budget less 600.
  - There are at most 69 sheltered rows of at most 280, so 19,320, within A at every budget from 20,000.
  - Each step of the walk keeps "used plus sheltered rows still to come" within A (`desk_read.sql:195,208-209`).
  - No sheltered row is ever dropped. With seven notices of 80, the sum is at most the budget less 40.
  - A seventieth row would make 19,600 and break at 20,000.

| Worked desk | 20,000 | 24,000 |
|---|---|---|
| Longest spec and card, brief of 200,000, terms of 135 | 16,910; brief's body withheld | 16,910; brief's body withheld |
| The same with a brief of 2,600 | 19,375; terms' body withheld | 19,510; all handed |
| 69 rows of 280 | 80 left for bodies | 4,080 left for bodies |

### f. What no test sees

- **Checks over nullable columns:** all two-valued. STANDS.
- **Keys with an empty member:** for the company's own work, `own`, the commission check and the 7-or-0 rule hold the birth (`0020:180,200-203`). STANDS.
- **The file over standing rows:** it locks, looks and refuses itself. Standing books take the file's own transaction number, so their lists are closed. STANDS.
- **Comments:**
  - The one on `os.book_tools` (`db/schema/0013-the-menu-and-the-register.sql:49`) still names only tools; say it again with the seat role.
  - The one on `fn_book_signed` is untrue until Finding 3 is fixed.
- **The chain's rules,** two points for the text owed at the close:
  - `0020:14` keeps a default that `the-chain.md:110-111` says the same file drops; decision 10 needs it.
  - `the-chain.md:229` has invisible characters (U+E0000 to U+E007F) refused in words kept for good. A brief keeps them, and §6 names only the secret.
- **Cost:** by reading, the repeat, the deal and the master's load each go through an index, and the sweep does not read ended jobs. The figures in SPEC:193-198 are the contract's own. Finding 4 is the open point.

### g. What comes later, beyond §7

| For | What would have to change |
|---|---|
| 25, 26, 28, 35 | nothing found |
| 29 | Finding 5 |
| 30, 31 | Findings 1 and 2 |
| 33 | one sentence: the sweep, too, can be refused with `job.need_unmet` |
| 38 | Finding 6 |
| stage 2, an unclear job | it has no type (`BUILD.md:817`), but `job_births.job_type_id` is `not null` and `job_births_given_fkey` carries it (`0020:167,182-183`) |
| stage 3, a deal with lines of several types | `deals.job_type_id`, `deals_scope_key` and `job_births_deal_fkey` carry one type |
| the subscription | one more argument of `job_open`, so a new signature; cheap while nobody is granted it |
| the erasure | `job_births.source_key` is kept whole and may hold an address; `BUILD.md:889` does not name it |

### h. The tests against §5

I found no case that turns red for a right door. These wrong doors stay green:

1. **`now()` instead of the clock** at `job_open.sql:89,175` (SPEC:107). Case: session A runs `begin; select pg_current_xact_id();`. Session B signs a deal with `signed_at = clock_timestamp()` and commits. A then opens it with `said_at = clock_timestamp()` and must be `born`.
2. **The CEO's order on a client's deal,** with only the headline, words, budget or assumptions changed. `replay.ts:98-105` changes only the deal.
3. **The master's load** counted over `routed` jobs alone, or with `delivered` counted as open (`parts.ts:135-157`).
4. **`job_open.sql:228-234` is reached by no case:** an unknown company, an actor of the wrong kind, a run with no row. The same holds for the unknown type of Finding 5.
5. **The same message after its job was cancelled or failed.** K2 stops at `closed`, and `commission.ts:156-157` sends a new message.
6. **The gaps of Findings 2, 3 and 6:** a wall or reach changed under a need, `signed_in` inserted by hand, a middling brief.

---

## Part 3

**What the brief needs that the piece does not meet**

1. A class's check that waits for work opened after the birth (Finding 1).
2. A wall and a reach that can still be changed or corrected once a book is signed (Finding 2).
3. A signed list that no statement of the owner's can extend (Finding 3).
4. A claim whose cost does not grow with every version ever signed; to be measured (Finding 4).
5. An unknown job type refused as a shape (Finding 5).
6. Words missing from §7: the terms for 38, the sweep's refusal for 33, the unclear job for stage 2, lines of several types for stage 3, the source's key for the erasure.
7. The cases of part h, and the comment on `os.book_tools`.
8. The raw output of the first run, which the brief names and the folder does not hold.

**The three things I would change first**

1. Let a standing `waiting` part be given a need on a newly opened one, so that a class's check can wait for the merge (Finding 1).
2. Take wall and reach out of the needs' keys while the table is empty, and judge the pair once, at the signing (Finding 2).
3. Refuse a hand-written `signed_in` at the insert (Finding 3).
