# Audit: codes A and B of runs, attempts and the claim

**Code B should enter the tree, after three changes.** Neither code has a class A finding. I could not make two workers hold one part, two doors deadlock, or the two codes answer differently with sessions side by side.

They differ in `fn_run_over`, the one door that ends a run. Code A's can end nothing and say nothing. Code B's ends the run or raises.

I ran nothing, because there is no database here. Everything below comes from reading the files and the two outputs. What only a run can settle is marked UNVERIFIED, with its statements. Both first runs passed 264 of 264 (`first-A.out:83`, `first-B.out:82`).

`0017` stands for `db/schema/0017-runs-and-the-claim.sql`, and a function's name stands for its file.

## PART 1: forty ways to be wrong, and what became of each

I wrote the list before opening the SQL. The cells give the lines that rule each fault out.

**The claim** (`run_claim`)

| # | The code could be wrong because it… | Code A | Code B |
|---|---|---|---|
| 1 | takes the part it saw before the lock | 86-109 | 86-108 |
| 2 | does not ask the job's status again | 92 | 93 |
| 3 | locks and reads in one statement | locks 67, 76; reads 86 | locks 68, 77; reads 86 |
| 4 | judges the engine's life once, before the wait | 122-125 | 121-124 |
| 5 | writes the looks it read before the wait | 121-122 | 120-121 |
| 6 | says `nothing` after it saw a candidate | 58-62 | 56-60 |
| 7 | hides a job behind a LIMIT | none, 40-56 | none, 39-54 |
| 8 | swallows a timeout that was not the job's | 75-79 | 76-80 |
| 9 | loses the job's lock with the handler's block | 75-79 | 76-80 |
| 10 | counts its one second per wait | see below | see below |
| 11 | orders jobs by parts nobody can take | 47-55 | 45-53 |
| 12 | counts load in its own lane or service only | 104 | 104 |
| 13 | keeps the worker chosen before the lock | 103-107 | 103-107 |

**The sweep** (`engine_sweep`)

| # | The code could be wrong because it… | Code A | Code B |
|---|---|---|---|
| 14 | judges thirty seconds by the transaction's start | 31-42 | 32-42 |
| 15 | counts its look after choosing whom to end | 41-46, then 49 | 41-46, then 50 |
| 16 | asks again only "still open", not "still due" | 77-85 | 75-85 |
| 17 | keeps the first reading's reason | 81 | 80 |
| 18 | says `none` while one is held | 67, 72 | 65, 70 |
| 19 | ends another service's run | 60, 85 | 60, 85 |
| 20 | keeps a passed-over job held | see below | see below |

**The fence, the ends and the law**

| # | The code could be wrong because it… | Code A | Code B |
|---|---|---|---|
| 21 | locks the run before the job | `run_end:31-32`, `engine_sweep:65, 70` | `run_end:31-32`, `engine_sweep:63, 68` |
| 22 | judges the life before the wait | `run_end:33`, `fn_run_may_act:30` | `run_end:34`, `fn_run_may_act:29` |
| 23 | lets a caller through on a NULL comparison | `is distinct from`, `fn_run_may_act:41` | `<>`, `fn_run_may_act:39`; holds today |
| 24 | reads the count before the job is held | `fn_run_over:35`, after the callers' locks | `fn_run_over:73`, the same |
| 25 | zeroes the count on `working → waiting` | `part_transition:132` | `part_transition:130` |
| 26 | names the worker on a `done` that became `withdrawn` | `fn_run_over:56-60` | `fn_run_over:56-57, 67-72` |
| 27 | reads an act's facts in the locking statement | `fn_run_may_act:26`, then 30 | `fn_run_may_act:25`, then 29 |
| 28 | takes the run and then the job for an act | the run only, `fn_run_may_act:26` | the run only, `fn_run_may_act:25` |
| 29 | asks `part.run_open` only of the run named | `part_transition:69-71` | `part_transition:68-70` |
| 30 | alerts on a block nobody asked for | `part_transition:129-130` | `part_transition:128-129` |
| 31 | puts the wake in a block that rolls back | `fn_run_over:116`, no handler | `fn_run_over:88`, no handler |
| 32 | wakes the engine on the claim's own routing | `job_transition:68` | `job_transition:68` |
| 33 | mishandles an empty or unknown run | `part_transition:31`, `job_transition:27`, `fn_event:39` | the same lines |

**Rows, spend, upgrade and cost**

| # | The code could be wrong because it… | Code A | Code B |
|---|---|---|---|
| 34 | lets a wrong row in on a NULL check | section b | section b |
| 35 | takes NaN or infinity as a cost | `0017:124`, `attempt_end:27` | `0017:123`, `attempt_end:27` |
| 36 | reads "already ended" before holding the row | `attempt_end:39-45`, `call_end:28-34` | `attempt_end:40-45`, `call_end:28-33` |
| 37 | lets an ended attempt's spend change | `0017:135-138` | `0017:134-137` |
| 38 | has an ambiguous name in an untested branch | arguments qualified | bare names match no column |
| 39 | looks for working parts without the table lock | `0017:8`, then 11 | `0017:8`, then 11 |
| 40 | walks finished runs | section b | section b |

Thirty-seven are REFUTED for both codes. The other three:

- **10, UNVERIFIED, and no fault of the codes.** PostgreSQL applies `lock_timeout` to each wait. A claim queued behind another claim on the same held job can therefore wait up to two seconds. Decision 11 names that very clause. To see it, hold the only job, start two claims 50 ms apart and time the second.
- **20, true of both, harmless.** A passed-over job stays held until commit. Decision 11 says so for the claim, and the sweep waits for nobody while holding it.
- **40, UNVERIFIED in time.** See section b.

Rows 4, 5 and 14 are right in both codes, but no case would catch a door that got them wrong (finding 6).

## PART 2: the audit

### First question: does every decision of §2 stand in the files?

Yes in both, except one sentence of decision 16 (finding 2).

| Decision | Code A | Code B |
|---|---|---|
| 2-6, the four tables | `0017:26-172` | `0017:25-171` |
| 7, count, cap, the event's run | `0017:19-24, 175-177` | `0017:18-23, 89-91` |
| 8, the law's sentences | `part_transition:64-73, 129-139` | `part_transition:63-72, 128-137` |
| 9, who acts | `fn_run_over:60` | `fn_run_over:67-72` |
| 10, whether a run may act | `fn_run_may_act:26-52` | `fn_run_may_act:25-50` |
| 11, the claim | `run_claim:31-137` | `run_claim:30-132` |
| 12-14, start, beat and sweep | `engine_start:19-32`, `run_renew:17-25`, `engine_sweep:31-98` | `engine_start:19-33`, `run_renew:20-28`, `engine_sweep:32-122` |
| 15-16, the end | `run_end:27-45`, `fn_run_over:35-117` | `run_end:27-48`, `fn_run_over:33-92` |
| 17, READ COMMITTED | all fourteen function files | all fourteen |
| 18-19, spend and use | the four doors | the four doors |
| 20, no new event word | `first-A.out:1-15` | `first-B.out:1-15` |
| 21, refusals | every message read | every message read |
| 23, nothing asked of the platform | no lock function called | no lock function called |

Decisions 1, 22 and 24-26 ask nothing of the SQL. Code B still names the later stop's place (`run_claim:2-3`).

### a. The SQL

**The claim.**
- **Reading:** it reads the life and the list of jobs without a lock, then tries jobs one by one, skipping held ones. Holding one, it reads status, part, dependencies and worker afresh in one statement.
- **`nothing`:** only when the first list is empty.
- **`again`:** the wait ran out, or the jobs it got had nothing left.
- **What it holds at return:** on `taken`, the job, its run, its part and any passed-over jobs. On `again`, only the passed-over ones.
- **The one wait:** it happens only when the claim holds no job (A 72, B 74). The handler encloses one statement, so a timeout while writing is an error.
- **Two claims at the same instant:** on two jobs they can choose the same least busy agent, because nothing locks an agent. That is allowed while one loop claims (decision 22). Stage 2's capacity must remember it.

**The sweep.** It takes the engine's row first, judges the time after that wait, asks the whole question again under both locks, and ends at most one run. Both codes also refuse to wait for a part held alone, which the contract implies but does not name.

**The order of locks.**

| Door | Takes, in order | Waits for |
|---|---|---|
| `engine_start` | engine | engine |
| `engine_sweep` | engine, job, run, parts | engine only |
| `run_claim` | job, run, part | one job, holding nothing |
| `run_end` | job, run, parts | job, then run |
| `run_renew`, `attempt_start`, `call_start` | run | run |
| `attempt_end`, `call_end` | its own row | that row |
| `job_transition` | job | job |
| `part_transition` | job, parts by id | job |

Only `run_end` waits for another door while already holding a row. Whoever holds a run alone waits for nothing more, so no cycle closes. "Two of these doors can deadlock" is REFUTED for both codes.

**The end.** Code A counts the loss and then moves the part; code B moves and then counts. Both do it in one transaction, so nobody outside sees a difference.

**The refusals.** The order of judging is right in every door. No message says a status, an outcome or a wait the caller did not give.

**Finding 1, class B: a loss can become impossible to write, and the sweep then stands still for the whole service.**
- **Code:** A and B.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION. No door of today reaches it; his cap control at stage 2 will.
- **Finding:**
  - Both ask by equality whether the next loss blocks, `attempts = cap - 1` (A `fn_run_over:36`; B `fn_run_over:73`, `engine_sweep:75`).
  - Take an open run on a part with two losses and cap 3, and lower the cap to 2. The check allows it.
  - The next loss sends the part to `ready` and tries to write 3 (A 101, B 90), which the server refuses with `23514`.
  - `run_end(r, 'broken')` fails every time. The sweep fails too, and its look is rolled back with it.
  - Once that run is first in line, no look is counted and no silent worker behind it is found.
- **Evidence:** `parts_attempts_check` (A `0017:22`, B `0017:21`); SPEC.md:116-117. §8 does not mention it.

```sql
-- owner; :p is a ready seat part, cap 3, its job routed
update os.parts set attempts = 2 where id = :'p';
select * from os.run_claim('seat', :life);        -- engine: taken, run :r
update os.parts set cap = 2 where id = :'p';      -- owner: passes
select os.run_end(:'r', 'broken');                -- engine: expect 23514
-- then four looks, the owner moving looked_at back 31 seconds before each:
select * from os.engine_sweep(:life);             -- the fourth and every later call: 23514
```

- **Correction required:** ask `attempts >= cap - 1` and write `least(attempts + 1, cap)`, in code B in both files.

**Finding 2, class B: `fn_run_over` does not take the rows decision 16 says it holds.**
- **Code:** A and B.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION. Today's two callers hold both rows, so nothing goes wrong now.
- **Finding:** it reads its facts without a lock (A 35-44, B 33-40). Suppose a later door, such as a pause, a handover or his cancel, calls it bare:
  1. Session 1 writes the run's end and so holds the run.
  2. Session 2's `run_end` takes the job and waits for the run.
  3. Session 1 enters the law and waits for the job: `40P01`.

  If session 2 ended the run first, session 1 gets the guard's raw `23001` instead of `run.not_current`.
- **Evidence:** SPEC.md:246-248; `fn_fixed.sql:47-49`.
- **Correction required:** read the run's fixed `job_id`, lock the job, lock the run, then read the facts. Rows already held cost no wait.

**Finding 3, class B: code A's `fn_run_over` can leave a run open and tell nobody.**
- **Code:** A.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding:** for the four outcomes a sweep uses, if the part's row is held elsewhere, it returns no row and raises nothing (55, 79-88). Only the sweep looks for the missing row (`engine_sweep:90-93`). A later `perform os.fn_run_over(r, 'withdrawn')` would commit believing the run over while the worker works on.
- **Evidence:** the owner runs `begin; select id from os.parts where id = :'p' for update;`. A probe door like the one at `fences.ts:24-30` then calls `fn_run_over(:'r', 'withdrawn')`. Expect no row, no error and an empty `ended_at`.
- **Correction required:** raise here, and keep passing-over in the sweep, as code B does (`engine_sweep:93-115`).

**Finding 4, class B: code A's `fn_run_over` writes `job_ended` on a job that has not ended.**
- **Code:** A.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION. Today only the sweep gives that word, after reading the job under its lock.
- **Finding:** on a live job it closes the run and returns before the law (56-58, 95-99). The part stays `working` with no open run. No claim takes it, no sweep finds it and no alert is raised: work standing still unseen.
- **Evidence:** SPEC.md:133. Code B refuses the call (`fn_run_over:54-55`).
- **Correction required:** take code B's refusal.

### b. What no test sees

**CHECKs that pass on NULL: REFUTED as a fault in both.** Code B leans on NULL in six checks where code A says the empty case in words (B `0017:67, 114, 116, 122, 153, 155`). I walked every combination, and no wrong row passes. Code A's form is clearer.

**Keys with an empty column: REFUTED as a fault.** `runs_agent_fkey`, `run_attempts_replaces_fkey` and `events_run_fkey` are unchecked when empty, and empty is a legal answer in each.

**Finding 5, class B: three comments and one message say what is not so.**
- **Code:** A and B.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding and evidence:**
  - A `fn_run_may_act:2` says "two workers can each renew". One run has one worker; it means two acts.
  - A `0017:12` says "finish its work before upgrading". A part frozen under an ended job cannot be finished.
  - B `fn_run_may_act:4` says a worker can act "until someone actually ends its run". The door refuses earlier, at 42-50.
  - B `0017:88` says a dependent's event may come from another job. Dependents share one job (`0016:93-94`).
- **Correction required:** rewrite the sentences in the code that enters.

**`the-chain.md` §3:** I found no rule broken. Only a query's own names are bare, as in HEAD's `part_transition.sql:77`.

**The upgrade and its refusal: UNVERIFIED.** Both codes take the table lock, check, and then change the table. To run it on a chain at file 16 with a ready part in a routed job:

```
select os.part_transition(:'p', 'working', :'actor');     -- owner, the old law
node foundation/chain/src/cli.ts up --root <the code's db>
-- expect FAILED 0017-runs-and-the-claim.sql …, then CHAIN_RED file-failed applied=0
```

**Cost at ten thousand finished runs: UNVERIFIED.** By reading, neither code walks finished runs. The next number comes from `runs_part_number_key`, open runs from `runs_one_open_idx`, and ready parts from `parts_ready_idx`. What grows is the number of ready parts, read across the lane and again in the job taken.

```sql
-- owner; :job is routed, with 500 ready seat parts
insert into os.runs (id, job_id, part_id, number, agent_id, opened_by, life,
                     claimed_at, renewed_at, renewed_look, ended_at, outcome)
select gen_random_uuid(), p.job_id, p.id, n, null, e.principal_id, e.life,
       now(), now(), e.looks, now(), 'outage'
  from os.parts p, generate_series(1, 20) n, os.engines e where p.job_id = :'job';
analyze os.runs;
-- engine, with \timing on, before and after the insert
begin; select * from os.run_claim('seat', :life); rollback;
begin; select * from os.engine_sweep(:life); rollback;
```

### c. What comes later

This is the same for both codes, and none of it rewrites a standing row.

| Piece | Beyond what §8 says |
|---|---|
| 22 | If a desk entry's run is held to its job by key, `os.runs` needs a unique `(job_id, id)`. |
| 24 | "Can be taken" stands twice in `run_claim`, so the needs check enters both places. |
| 27 | What a part waits on must change together with its status (`the-chain.md:142-144`), so `part_transition` and `fn_run_over` each need a new argument. §8 names the thing, not the two signatures. |
| 29 | The sweep, `fn_run_may_act` and `fn_run_over` join the job with an inner join, so a turn's run would silently never be lost. `runs_one_open_idx` does not hold for an empty `part_id`, so a turn needs its own index. |
| 33 | Nothing; its wake time is an added column. |
| 37 | The choice's reason needs new columns, the two guards said again, and a new argument for `attempt_start`. An uncounted end for a provider that is down is a new word in the check, `run_end` and `fn_run_over`. |
| 39 | Nothing. |
| 40 | "Never the maker of what it checks" ties the worker to the part, in three places of `run_claim`. The gate reads a run's calls, and `os.tool_calls` has no index on `run_id`. |

### d. The tests against §5

**Finding 6, class B: eight things no case judges.**
- **Code:** neither; both codes are right on 1-4, 6, 7 and 8 by reading. Row 5 is where findings 2 to 4 hide.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.

| # | Not judged | The wrong door that stays green | The case to add |
|---|---|---|---|
| 1 | A claim waiting while an engine starts; only a claim that acted first is tried (`at-once.ts:255-270`) | reads life and looks once | hold the only job, start the claim, run `engine_start()`, release; expect `engine.life_over` and no run |
| 2 | Load "whoever opened them" (`claims.ts:237-246` uses one service) | counts its own service's runs | the owner writes another service's open run for one agent; the claim takes the other |
| 3 | No outcome in a message (`stage.ts:107-111` lists statuses and waits) | says "the run was lost" | add the seven missing outcome words |
| 4 | The "look" through `os.fn_look` | a failed send undoes the record of spend | lock `realtime.messages`; `attempt_end` must still be taken |
| 5 | `fn_run_over` called by itself; it is only refused for privilege (`permissions.ts:134-139`) | findings 2, 3 and 4 | a probe door as at `fences.ts:24-30` |
| 6 | Two sweeps at once; two first starts at once | counts two looks, or fails on the key | a barrier case for each |
| 7 | Two held jobs | waits a second for each | hold both; expect `again` after one second |
| 8 | A loss at the cap found by the sweep with parts behind it, and a part held alone (`ends.ts:103-116` has neither) | waits, or locks too few parts | one case each; here the two codes differ most |

- **Correction required:** add the cases before the tests are locked again.

**Cases that could turn red for a right door.** Both codes are green here.
- `claim-races.ts:144-157` demands exactly `1s` and at least 950 ms, where decision 11 says "at most".
- The same case allows 1,800 ms in all.
- `ends.ts:150-153` fails if a second passes between the owner's 29-second mark and the sweep.

## PART 3: the two beside each other

| | Code A | Code B |
|---|---|---|
| Class A findings | 0 | 0 |
| Class B findings | 5 (1, 2, 3, 4, 5) | 3 (1, 2, 5) |
| Under concurrency | right on every pair I walked | the same |
| Clarity | better rows file; `fn_run_over` mixes ending a run with the sweep's passing-over | better doors; the cap's rule stands in two files |
| Size | 1,218 lines | 1,217 lines |
| Cost at scale | same indexes; a `broken` at the cap walks the chain twice | same indexes; it walks the chain once |
| One failure over 500 parts | 122.0 ms | 126.3 ms |

The timings are one run each, so they show no difference between the codes.

**Code B should enter.** Every later end of a run will go through `fn_run_over`, and code B's is the one a later caller can trust. It raises when it cannot end the run, refuses a false `job_ended`, and leaves passing-over to the sweep.

**Take from code A:**
- the checks that say the empty case in words, without `collate "C"`;
- the name `run_attempts_other_check`, after the house's `part_dependencies_other_check`;
- `is distinct from` where the service is compared, in five doors;
- arguments always qualified with the function's name;
- the comment on an event's run (`0017:174`).

**What the brief needs that the piece does not meet:**
1. The door that ends every run does not keep the order of locks itself (finding 2).
2. A loss under a lowered cap cannot be written, and one such run stops the sweep (finding 1).
3. Eight things no case judges (finding 6).
4. The cost at ten thousand finished runs is unmeasured.
5. The upgrade and its refusal have not been run.

**The three things I would change first in code B:**
1. Ask the cap by `>=` and bound the count, in `fn_run_over` and `engine_sweep`.
2. Have `fn_run_over` lock the job, then the run, then read.
3. Bring in code A's checks, constraint name and null-safe comparison, and put right the two untrue comments. The cases of finding 6 go in beside these changes.
