# Blind audit of piece 20, jobs, parts and the law

**Verdict: no A finding, so the code does not hold the piece.** There are three B findings. Two are states the contract leaves open and the code follows faithfully; one is a missing line for piece 26. Every decision of §2 stands in the files.

I had no database and no git. Run results come from the saved outputs; the rest is my reading at HEAD. Below, STANDS means the fault stands, and REFUTED means I attacked the code there and it held.

## PART 1
The fifty ways were written before I opened the SQL and stand earlier in this session. Three hit: 22 and 25 became finding 1, and 24 is already handed to pieces 26 and 27. The rest are refuted, or covered in the tables below.

## PART 2: findings

### 1. A repaired failure leaves what stood behind it `blocked`, and nobody is told to wake it. Class B
- **Claim:** a job can stop for good after its failure has been repaired.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding:**
  - `db/functions/part_transition.sql:84` promotes only dependents that are `waiting`.
  - Take merge M, then check C, then walk W. C fails and W becomes `blocked`. M and C are returned, redone and `done`, but W stays `blocked`.
  - Nothing is `ready`, nothing is working, no event follows and no alert is raised (decision 7). Delivery is refused with `job.mandatory_part_not_done` or `job.part_open`.
  - The same gap holds for a part returned to `waiting`, or opened, after its dependencies are already `done`: no later completion will promote it.
- **Evidence:**
  - Decision 11 makes `blocked → waiting` an asked move, but SPEC §8 names no asker. Its row for piece 40 covers the checked part only.
  - BUILD.md:419-420 and :583 do not name one either.
  - `law/cases/dependencies.ts:59-61` returns each part by hand, and the L12 story has nothing behind its failing check.
- **Correction required:** one hand-over line in SPEC §8 and BUILD §11.
  - For 40: the door that returns a part also returns what its failure blocked, from the top down.
  - For 21 and 33: the sweep asks `ready` for every `waiting` part that may be ready.
  - Each gets a case. The law itself need not change.

### 2. A part can be worked under a job that was never routed. Class B
- **Claim:** decision 1 says "an unclear job is not worked", but the part door does not hold it.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION, by reading; the run is UNVERIFIED.
- **Finding:** `part_transition.sql:44` asks only whether the job has ended. A part of a `received` job with no type passes to `ready`, `working` and `done`. The first claim written in piece 21 could spend money on it.
- **Evidence:** lines 44-54 hold no other reading of `job_status`. Neither §7 nor §8 says this limit. To settle it, as the owner, with J an untyped `received` job and P its part:
  ```sql
  begin;
  select os.part_transition(P, 'ready', A);
  select os.part_transition(P, 'working', A);
  rollback;
  ```
  I expect two event numbers and no refusal.
- **Correction required:** I recommend refusing `ready → working` while the job is `received`, as an eleventh named rule with its case. No law case I read works a part through the door under a `received` job. The alternative is to state the limit in §7 and give the condition to pieces 21 and 24.

### 3. The record a job waits for will sit outside the guard. Class B
- **Claim:** piece 26's planned key from `waits_on` to its record can be changed with no event.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding:** `fn_moved.sql:40-43` compares three named columns. A new column on `os.jobs` can be repointed while the job waits, and neither `jobs_moved` nor `jobs_fixed` speaks. A wait could then end on another record.
- **Evidence:** §8's row for 26 and 27 names the key but not the guard. Decision 16 says later pieces extend the law through the doors' bodies, which would not cover this.
- **Correction required:** one line in §8 for 26: the file that adds the column also says the guard again, in the schema file and the function file together.

## What I attacked and could not break

| Area | Result |
|---|---|
| **Lock** | REFUTED. The part door reads only the part's job id before the lock; everything judged is read in a later statement. The job door does the same. The mode lets a key check through. |
| **Part moving under a delivery** | REFUTED for every move through the doors. Opening a part does not wait for this lock; decision 13 gives that to 24 and 39. |
| **Deadlock** | REFUTED between the two doors. Crossing two jobs, or holding a part first, still deadlocks, as decision 13 says. |
| **Roads into `ready` or `working`** | REFUTED. All pass the one test at `part_transition.sql:94-104`. |
| **Propagation** | REFUTED. `UNION` ends a diamond and a cycle, the asked part moves first, then id order. |
| **Second failure** | REFUTED. Parts already `blocked` or `failed` are left alone. |
| **Guard's six conditions** | REFUTED. A JSON null `on`, a reused number, a savepoint and a concurrent commit are all judged rightly. |
| **Transaction arithmetic** | REFUTED for this transaction and its children, across a wrap too. A very old event can be refused with `22023` instead of `23001`; §7 already calls that unmeasured. |
| **Writer** | REFUTED. It reads the part and the job before it sends (`fn_event.sql:36-50`). Only the two doors call it. |
| **Refusals** | REFUTED. The order is decision 12's, and no message holds a row's value or an uncalled status word. |
| **NULLs in checks and keys** | REFUTED. Every nullable key column is covered by a check or by the `own` key. |
| **Hidden words, views, built SQL** | REFUTED. The function files hold no `concat`, `chr`, `U&` or built statement, and the one view in `os` is the broadcast's. |
| **Guard text in 0016 and its file** | REFUTED. Equal by reading, and the locked case passed. |
| **the-chain.md §3** | REFUTED. I found no broken rule beyond the recursive query's bare name, which the contract allows. |

**Cost at five hundred parts:** one indexed walk, then one event, one send and one guard check per part. The trial measured 300 parts in 62 ms on rough code. This code's own time is UNVERIFIED; time one failure over 500 dependents with `\timing`.

## What comes later

| Piece | Change beyond decision 16 and §8 |
|---|---|
| 21 | none to a key; an index for the claim |
| 22, 24, 27, 33, 39, 41 | none found |
| 26 | finding 3 |
| 35 | an index on `os.events` by job; a row that never moved has no `status_event_id`, so its last mover is its birth's event |
| 40 | finding 1 |

## The tests
- **Loosened assertions:** UNVERIFIED, because I could not see the earlier text. At HEAD I found none in the files I read. Run `git diff d2686074^ 2bd02345 -- foundation/tests`.
- **Expected lines:** the constraint, trigger, index and function lines I sampled follow from the SQL. The proof run says `SNAPSHOT_EQUAL lines=1848` on both the clean and the upgraded build.
- **Counts:** 15 and 10 allowed moves, 13 words, 16 functions and 43 relations are right.
- **The auditor's kept rows:** the proof still stands. Its own connection is allowed to read each table, and the same role sees the planted rows inside the rolled-back transaction.
- **Cases that cannot go red:** none found. Two soft spots, not findings:
  - No case holds a diamond.
  - Every law case, L10 included, accepts a send that timed out (`evidence.ts:45`).

**The runs:**
- The law passed 76 of 76, and the locks say `LOCKS_GREEN pieces=18`.
- `tools:test` is **not** green, at 993 of 994. The one red asks for board row B85 to be rewritten after the code's commit. That is a record owed at the close, but the command must be run again.
- That the judged tree `b79bf1e6` is the code commit's is UNVERIFIED: `git rev-parse 48a55a46^{tree}`.

## PART 3
**What the brief needs that the piece does not meet:**
1. A repaired job that cannot stop unseen (finding 1).
2. "An unclear job is not worked", held or said as a limit (finding 2).
3. A wait bound to its record once records exist (finding 3).
4. A green `tools:test` at the close.

**What I would change first:**
1. Name who wakes the parts behind a repaired failure, before piece 21's contract is written.
2. Refuse work on a part while its job is `received`.
3. Write the guard's line into piece 26's hand-over.
