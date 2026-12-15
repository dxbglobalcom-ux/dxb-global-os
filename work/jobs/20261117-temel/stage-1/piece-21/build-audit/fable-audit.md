# Blind audit: piece 21, codes A and B

**Put code B into the tree.** Neither code has a class A finding. A has four class B findings and B has two, all in `fn_run_over` or the sweep. Every decision of §2 stands in both codes except one clause of decision 16 (finding 1).

- **Method:** I read the files and the two outputs; nothing was run. Both outputs show 264 of 264 cases passed.
- **Tests read:** I read `foundation/tests/runs/` in the working directory. With no git, I could not confirm it equals commit `1b987b23`.
- **Earlier reports:** I opened no `*-report.md` and no `ASTRA-contract.md` in the piece's folder.

## PART 1: ways to be wrong and still pass

I wrote 44 before opening any SQL. "Refuted" means both codes are right by reading.

| # | The way it could be wrong | Verdict |
|---|---|---|
| 1–6 | Claim: stale snapshot after the lock, wide handler, leaked timeout, eaten wake, wrong `nothing`, job status not asked again | Refuted: A `run_claim.sql:64-112`, B `:65-111` |
| 7, 8 | Life or looks read before the wait | Refuted: read at the insert (A `:118-125`, B `:119-124`). **No test judges it** (T1) |
| 9, 11–13 | Lock order reversed, or the sweep waits on a job | Refuted |
| 10, 14–16 | Recheck on old values; life, job, agent or look read before the run's lock | Refuted: each is a separate statement after the lock |
| 17–21 | Four looks, earlier life, 30 seconds, time taken after the lock, two first starts | Refuted |
| 22–25 | Count raced, reset, or charged to the wrong end | Refuted, but see finding 4 |
| 26–28 | CHECK passing on NULL, NaN, the composite key | Refuted: every half-given pair comes out false, not NULL |
| 29–34 | Ambiguous names, second end, another service's attempt, lost run on a cascade, wake, order of rules | Refuted |
| 35 | Load counted for this service only | Refuted. **No test judges it** (T4) |
| 36 | Named agent without a principal; unnamed part off the seat lane | Refuted |
| 37 | Two claims on two jobs pick the same least-busy agent | Happens; the contract promises nothing else |
| 38 | Agent suspended between choice and insert | Happens; the sweep withdraws the run, no loss counted |
| 39, 41–44 | Grants and signatures, isolation order, due order, sweep answers | Refuted |
| 40 | A message names an outcome | Refuted by reading. **The test is partly blind** (T3) |

## PART 2: the audit

### What holds in both codes

| Door | Waits on | Holds at return |
|---|---|---|
| `engine_start` | engine | engine |
| `engine_sweep` | engine only; job and run `skip locked`, parts `nowait` | engine, jobs it tried, the run, its parts |
| `run_claim` | one job, only while holding none | jobs it tried, the run, the part |
| `run_end` | job, then run | job, run, parts |
| `run_renew`, `attempt_start`, `call_start` | run | run |
| `attempt_end`, `call_end` | its own row | its own row |
| the two law doors | job, then parts by id | the same |

- **Deadlock:** no pair of doors can deadlock when each call is its own transaction (decision 17). Key checks take `KEY SHARE`, which passes `no key update`.
- **The one wait:** its handler covers only the job's row statement. The table lock is already held from the skip round, so nothing else is swallowed.
- **Upgrade:** both lock `os.parts`, refuse a `working` part, and give standing rows 0 and 3.

### Findings

**1. `fn_run_over` does not take the rows the contract says it holds**
- **Code:** A and B. **Class B.** **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding:** Decision 16 says "It holds the job's row, then the run's". Neither code locks them there; both only comment that the callers do (A `fn_run_over.sql:1`, B `:1-2`).
  1. A later door (27 or 40) calls it without the locks, beside a `run_end`.
  2. Both read `ended_at` as empty.
  3. The second update waits, then meets `runs_fixed` with `23001`.
  4. The caller gets a guard's error instead of `run.not_current`.
- **Evidence:** today's two callers do hold both rows, so nothing fails now.
- **Correction:** lock the job, then the run, `for no key update`, before the main read. On rows already held this waits for nobody.

**2. `job_ended` is accepted on a live job**
- **Code:** A. **Class B.** **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding:** `fn_run_over.sql:56-58` keeps the caller's word when the job is alive, and `:93-99` ends the run and returns.
  1. `fn_run_over(run, 'job_ended')` is called on a `working` job.
  2. The run ends and the part stays `working` with no open run.
  3. The claim never takes it, the sweep never sees it, and the job cannot be delivered.
- **Evidence:** B refuses it with `22023` (`fn_run_over.sql:54-55`). Today's sweep passes the word only under the job's lock, so it is not reachable yet.
- **Correction:** B's refusal.

**3. `fn_run_over` can decline by returning no row**
- **Code:** A. **Class B.** **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding:** `:79-88` guesses "I am in a sweep" from the outcome word, and on a held part returns an empty set. A later caller passing `outage`, `lost` or `withdrawn` without checking `found` takes a run that is still open for an ended one.
- **Evidence:** only A's `engine_sweep.sql:90` checks. B keeps this in the sweep (`:93-115`), and its `fn_run_over` either ends the run or raises.
- **Correction:** B's placement.

**4. A part already at its cap makes the sweep fail on every call**
- **Code:** A and B. **Class B.** **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding:** "the next loss blocks" is tested as `attempts = cap - 1` (A `fn_run_over.sql:36`; B `fn_run_over.sql:73`, `engine_sweep.sql:75`).
  1. A `working` part has `attempts` 1.
  2. `update os.parts set cap = 1` is accepted by the check.
  3. The worker falls silent. The test is false, so the part goes to `ready` and `attempts` becomes 2.
  4. `parts_attempts_check` refuses with `23514` and the sweep rolls back.
  5. The next call meets the same run first, so no run behind it is ended.
- **Evidence:** only the owner's hand can do this today; stage 2's cap control will do it.
- **Correction:** test `attempts + 1 >= cap`, and write `least(attempts + 1, cap)`.

**5. The one-second wait can last about two seconds**
- **Code:** A and B. **Class B, words only.** **Verdict:** UNVERIFIED.
- **Finding:** `lock_timeout` bounds each lock separately. A second waiter first queues behind the first, then waits for the holder.
- **Evidence to gather:**
  1. S0: `begin; select id from os.jobs where id = :job for no key update;`
  2. S1: `select * from os.run_claim('seat', :life);`
  3. S2, 0.1 s later: the same call, timed.
- **Correction:** one sentence in §7. One loop claims today, so the code can stay.

### What no test sees: cost
- **Reading:** finished runs enter neither door's work. Open runs come through `runs_one_open_idx`, the next number through `runs_part_number_key`, and ready parts through `parts_ready_idx`.
- **Measured in the outputs:** blocking 499 parts took 122.0 ms in A and 126.3 ms in B. Claims a second (60.88 and 54.84) ran on different seeds and do not compare.
- **UNVERIFIED:** the plan at 10,000 finished runs. Run `explain (analyze, buffers) select id from os.runs where opened_by = :engine and ended_at is null;` and expect `runs_one_open_idx`.

### What comes later, beyond what §8 says (both codes)

| Piece | What has to change |
|---|---|
| 22, 33, 39 | Nothing |
| 24, 40 | Bodies only. The "can be taken" test stands twice in each `run_claim`, so a new condition goes into both |
| 27 | `part_transition` and `fn_run_over` gain an argument for what the part waits on, because the guard wants status and wait changed together |
| 29 | Both unique rules hold nothing for an empty `part_id`. The inner join on `os.jobs` hides such a run from the sweep. `attempt_end` builds an empty topic, which `fn_look` refuses, so its spend would be lost |
| 37 | `attempt_start` gains the reason, and `run_attempts_fixed` is said again. A cost learned after the end cannot be written |

### The tests against §5
All four are **class B**. Both codes are right in each; a wrong door would stay green.

- **T1. A start against a waiting claim.** §5 C asks for it; `at-once.ts:255-270` tries only the claim that acted first. A claim that checked its life once, before the wait, would pass.
  - **Case:** hold the only job, let the claim wait, commit `engine_start`, release. Expect `engine.life_over` and no run.
- **T2. `run_end` waiting while its job is cancelled, and two `run_end` on one run.** Neither is tried at once.
- **T3. Words in messages.** The list in `stage.ts:108` lacks `broken`, `lost`, `outage`, `withdrawn`, `answered` and `refused`.
- **T4. "Whoever opened them".** No case counts another service's open run in an agent's load.

Finding 2 also has no case: A is green with it. One case could turn red for a right door on a loaded machine: `claim-races.ts:154` allows 1.8 s for a one-second wait.

## PART 3: the two side by side

| | A | B |
|---|---|---|
| Class A findings | 0 | 0 |
| Class B findings (with 5, words only) | 1, 2, 3, 4 (5) | 1, 4 (5) |
| Correct under concurrency | Yes, through today's callers | Yes, through today's callers |
| Clarity | `fn_run_over` has a hidden sweep mode and its own copy of the cascade | `fn_run_over` is plain; the copy sits in the sweep |
| Size, `fn_run_over` + sweep | 121 + 103 lines | 96 + 127 lines |
| Cost at scale | Same reads | Same reads |

**Why B:** its `fn_run_over`, the one place a run ends, either ends the run or raises, and it refuses the word that would strand a part. It also moves the part before counting the loss, so it needs no early locking of the chain.

**Take from A:**
- `fn_run_over` answering both `ended_as` and `became`, which removes the second read in B's `run_end.sql:44`.
- `is distinct from` in the ownership checks, so an empty value is refused at once.

**What the brief needs and the piece does not yet meet:**
- Decision 16's two locks inside `fn_run_over` (finding 1).
- A sweep that one bad count cannot stop (finding 4).
- §5 C's start against a waiting claim (T1), and the cases of T2 to T4.
- An exact sentence for the one-second bound (finding 5).

**The three things I would change first in B:**
1. Take the job's and then the run's row inside `fn_run_over`.
2. Correct the cap arithmetic in `fn_run_over.sql:73` and `:90`, and in `engine_sweep.sql:75`.
3. Give `fn_run_over` A's two-column answer, and add the T1 case with it.
