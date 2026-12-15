# B85 — stage 1, piece 21: runs, attempts and the claim

**What stands when it closes:** a ready part is taken by exactly one worker, and the taking is a row — the run. While
a part is worked it has one open run and no other; the worker that holds it renews its lease, and whoever comes back
late with a run that is over is refused at every door. A worker that falls silent loses the part, and that counts; an
engine that was down, or a machine that slept, loses nothing, and that does not count. After the third counted loss
the part stops and he is told. Nothing of it is on his screen yet (35), and no engine runs yet (33): the actors are
the tests'.
**Which command proves it:** `pnpm foundation:verify --all --rev <the code's commit>` prints `LOCKS_GREEN
pieces=19`, the new lock `piece-21` among them.

Written 2026-12-15 by the lead (Fable 5.2 at xhigh) from PLAN.md §2 C to §2 G, N.1, N.2 and N.4, BUILD.md §6 and §11,
piece 20's SPEC §2 and §8, the pg-boss trial (`work/jobs/20261214-pgboss-tezgah/REPORT.md`) and two reading reports
(`evidence/R1-report.md`, `evidence/R2-report.md`). **This contract holds no code.** A sentence marked **[choice]**
decides what no source decides; its reason stands beside it.

## 1. What the piece leaves standing

- Four tables — `os.engines`, `os.runs`, `os.run_attempts`, `os.tool_calls` — in one schema file, `0017`.
- Nine doors granted to `os_engine`, the first that let someone act: `engine_start`, `engine_sweep`, `run_claim`,
  `run_renew`, `run_end`, `attempt_start`, `attempt_end`, `call_start`, `call_end`; and two doors of doors granted to
  nobody, `fn_run_may_act` and `fn_run_over`.
- The law extended as piece 20's decision 16 says, by its doors' bodies: a part is `working` exactly while it has an
  open run; the cap's block raises its alert; a part made ready wakes the engine; the events carry their run.
- `os.parts` given `attempts` and `cap`; `os.events` given `run_id`.

Not here, each named with its piece in §8: the engine's process, its LISTEN and its windows (33), what a seat is and
starts (32, 39), the model door (37), the gate on a result (40), a handover (40), a pause (27), capacity per lane, his
stop and cancel (stage 2), money booked from an attempt (stage 2).

## 2. What is decided here [the lead], with the reason

### The words

1. **A run is one taking of one part; an attempt is one call of a model inside a run.** The plan uses "attempt" for
   both (PLAN §2 F "every claim creates a new attempt (its run)"; §2 G "each provider attempt is its own
   `run_attempts` row"). From here: *run* for the claim, *attempt* for the provider's call. **"The part's current
   attempt" is its open run.** The lease, the fence and the cap are the run's; a change of model inside a run is a new
   attempt, moves no lease and counts toward nothing. PLAN N.1's "the attempt row keeps the time of its last lease
   renewal" is the run's row.
2. **Every run of this piece is a part's.** `job_id` and `part_id` are not empty. A run that answers a turn (29) has
   neither: it may be the run that opens the job. That piece loosens both, says in one check which of the two a run
   has — the whole pair or the whole turn —, and gives such a run its scope, its topic and its seat's authority.
   Columns left empty-able now would be a run that belongs to nothing.

### The tables

3. **`os.engines`** — the engine's own state (PLAN §2 E). `principal_id uuid`, the primary key, onto
   `os.principals (id)`; `life bigint not null`, above zero (`engines_life_check`); `looks bigint not null`, not below
   zero (`engines_looks_check`); `started_at`, `looked_at` `timestamptz not null`, finite (`engines_times_check`). One
   row for each service that claims; none is seeded — the first start writes it. `principal_id` is fixed
   (`engines_fixed`); a row never leaves (`engines_kept`).
   *`life` and `looks` are numbers and not times* **[choice]**: whether a run belongs to a dead engine, and how long a
   worker has been silent, are then never questions of a clock (decisions 12 to 14).
4. **`os.runs`.** No column has a default.

   | Column | Type and rule |
   |---|---|
   | `id` | `uuid`, the primary key — what a worker shows at every door |
   | `job_id`, `part_id` | `uuid not null`; key `runs_part_fkey (job_id, part_id)` onto `os.parts (job_id, id)` |
   | `number` | `integer not null`, above zero (`runs_number_check`); unique `runs_part_number_key (part_id, number)` |
   | `agent_id` | `uuid`, key `runs_agent_fkey` onto `os.agents (id)` — who sits; empty only where no agent works (decision 9) |
   | `opened_by` | `uuid not null`, key `runs_opened_by_fkey` onto `os.engines (principal_id)` — the service that took it |
   | `life` | `bigint not null`, above zero (`runs_life_check`) — that engine's life when it was taken |
   | `claimed_at`, `renewed_at` | `timestamptz not null`, finite (`runs_times_check`); equal at the claim; after it `renewed_at` is the worker's own last beat and nobody else writes it |
   | `renewed_look` | `bigint not null`, not below zero (`runs_look_check`) — the engine's `looks` at that beat |
   | `ended_at` | `timestamptz`, finite when given (`runs_times_check`) |
   | `outcome` | `text`; check `runs_outcome_check`: one of `done`, `failed`, `broken`, `lost`, `outage`, `withdrawn`, `job_ended`, and given exactly when `ended_at` is |

   **One open run to a part, held by the database**: the unique index `runs_one_open_idx (part_id) where ended_at is
   null`. Fixed: `runs_fixed` on `id`, `job_id`, `part_id`, `number`, `agent_id`, `opened_by`, `life`, `claimed_at`,
   `end=ended_at`. **An ended run changes no more**: `runs_over_fixed`, `os.fn_fixed` on `outcome`, `renewed_at`,
   `renewed_look`, hung `after update … for each row when (old.ended_at is not null)`. Kept: `runs_kept`. Both guards
   `enable always`.
   - *The seven ends.* `done` and `failed`: the worker's own answer — the part is made, or it is judged that it cannot
     be, or a check did not pass. `broken`: the seat ended without an answer and its runner says so. `lost`: the
     worker fell silent. `outage`: the engine that took it is dead. `withdrawn`: its agent may no longer act.
     `job_ended`: the job ended under it. **`broken` and `lost` count toward the cap; the others never do.** Whether a
     run counted is read from its outcome and stored nowhere a second time. The ends a handover (40), a pause (27) and
     his stop (stage 2) bring arrive with them, by the check said again: each ends its run, and the next worker's is
     a new one.
   - *A run carries no company and no client*: its scope is its job's, read through the key.
   - *No time is compared with another in a check*: a clock set back would refuse a true row. A length of time is
     shown from the two times, and one that comes out below zero is "not known".
5. **`os.run_attempts`.** `id uuid`, the primary key; `run_id uuid not null`, key onto `os.runs (id)`; `model_id uuid
   not null`, key onto `os.models (id)`; `replaces_id uuid`, key `run_attempts_replaces_fkey (run_id, replaces_id)`
   onto this table's own unique pair `(run_id, id)`, and never itself; `started_at timestamptz not null`, finite, `ended_at` finite when given
   (`run_attempts_times_check`); `outcome text`, one of `answered`, `failed`, given
   exactly when `ended_at` is (`run_attempts_outcome_check`); `failure text`, given exactly when the outcome is
   `failed`, a code of the form `^[a-z][a-z0-9_]*$` and 64 characters at most (`run_attempts_failure_check`);
   `input_tokens`, `output_tokens`, `cache_read_tokens`, `cache_write_tokens bigint`, none below zero
   (`run_attempts_tokens_check`); `cost numeric`, above zero and finite, with `currency text`, three capital letters,
   both or neither (`run_attempts_cost_check`); and tokens and cost only on an ended attempt
   (`run_attempts_spend_check`). Fixed: all but the spend, `outcome` and `failure` plainly, `end=ended_at`; an ended
   attempt changes no more (`run_attempts_over_fixed`, on everything that is written at the end but `ended_at`, which
   the first guard holds). Kept (`run_attempts_kept`); the first guard is `run_attempts_fixed`.
   - *Unknown is empty, never zero.* A cost of zero is refused: what costs no money is subscription work or our own
     card, and its cost is empty. A token count of zero is a real answer (nothing was read from the cache).
   - *No number of its own, nor a call's*: two calls of one run may start at the same moment, and a number would make
     the second wait for the first or fail. Their order is their start, then their id.
   - *Why a model was changed* is said and not guessed: the new attempt names the one it `replaces`, whose outcome and
     failure stand. Two calls may overlap, so "the one before" names nothing. A change that was a choice and no failure
     is the master's, with its reason: 37's.
   - *An attempt left open under an ended run is "not known"*, and is shown as that; nobody writes an end for it but
     the one who made the call.
6. **`os.tool_calls`.** `id uuid`, the primary key; `run_id uuid not null` onto `os.runs (id)`; `tool_id uuid not null` onto `os.tools
   (id)`; `started_at timestamptz not null` and `ended_at`, finite (`tool_calls_times_check`); `outcome`,
   one of `done`, `refused`, `failed`, given exactly when `ended_at` is (`tool_calls_outcome_check`); `failure`, the
   same form, given exactly when the outcome is not `done` (`tool_calls_failure_check`). The call's duration is its two
   times. Fixed, over-fixed and kept as decision 5 (`tool_calls_fixed`, `tool_calls_over_fixed`, `tool_calls_kept`). It hangs from the run and not from an attempt **[choice]**: a
   session calls tools across its own turns, and which provider call asked is not known at the tool's door.
   The artifact version a check names is a column 26 adds.
7. **`os.parts` gains** `attempts integer not null` — the counted losses since the part was last given back by its
   owner — and `cap integer not null`, above zero, with `attempts` between zero and `cap` (`parts_attempts_check`).
   Rows that stand are given 0 and 3, and the two columns are left with no default: the door that opens a part says
   its cap (24, 39) and writes 0. *Three* **[choice]**: no source names the number; the trial used it. A cap that
   stands is changed by his control alone (stage 2). `attempts` is written by
   `fn_run_over` and set back to zero by the law, on the move that gives a part back — `failed`, `blocked` or `done`
   to `waiting` — and by nobody else (a reading case).
   **`os.events` gains** `run_id uuid`, key `events_run_fkey` onto `os.runs (id)`. No key ties it to the event's part:
   a part blocked unasked carries the run that caused it. Index `parts_ready_idx (lane) where status = 'ready'`.
   **Every key of this file is ON DELETE RESTRICT**, immediate, not deferrable.

### The law's new sentences

8. **`os.fn_event`, `os.job_transition` and `os.part_transition` take the run**: an argument `run uuid` after the
   last of their row arguments — `fn_event(type, actor, company, client, job, part, run, payload, alert)`,
   `job_transition(job, status, actor, waits_on, run)`, `part_transition(part, status, actor, run)` — empty where no
   run acted. The old signatures are dropped by `0017`. Each of the three refuses a run no row holds (`22023`) in its
   own name: the doors with their other shapes, the writer before it sends, as it does a part; every event a door writes, asked or unasked, carries the run it was given. A run's event
   may name another job than the run's own (a seat that opens one, 39).
   In `part_transition`:
   - **In a job that has not ended, a part is `working` exactly while it has an open run** — one sentence, two rules.
     (An ended job's parts are frozen in the status they had, `working` too: that status is history, and no one works
     it.) A move to `working` names, in
     `run`, the part's open run: `part.no_open_run`. A move out of `working` is taken only when no run of the part is
     open: `part.run_open` — who ends a part's work ends its run first, in the same transaction. Both are judged after
     the pair; `part.no_open_run` after `part.job_not_routed` and before *may be ready*. *Why in the law:* a door of a
     later piece that forgets the run would leave a part worked by nobody, or a worker with no part, and no one would
     see it.
   - **`working → blocked`, asked, raises its alert** — it is the cap's (piece 20, decision 11), and the alert names
     that very event. No other move does; a part blocked unasked raises none.
   - **What lets a part be taken says `NOTIFY os_wake`** — the statement, no payload: a part that becomes `ready`, and
     in `job_transition` a job that becomes `routed` or comes back from `waiting` to `working`, for its parts may have
     stood ready all along. It is a hint: a lost one costs
     time and never a part, and a false one costs one claim that answers `nothing`.
   - **A part given back begins again**: `attempts` is zero from that move on (decision 7).

### Who acts

9. **The doors are granted to `os_engine`** — the login of the engine and of the runners it starts (32, 39): no other
   login stands for them, and an agent holds none (PLAN §2 C). Every door asks `os.fn_actor()` itself and refuses a
   session that is nobody (`42501`). **A service reaches only the runs it opened** (`run.not_yours`).
   **Whose act an event says it is:** what the engine does — the claim, a loss, an outage, the cap — the service's
   principal; what a worker answers, `done` or `failed`, its agent's. A part of lane `seat` is worked by an agent and
   never by nobody; on the other lanes the part's named agent where it names one, else none, and then the service acts.
   **What the login cannot tell:** two runners of one engine are one principal here. That a runner shows only its own
   run is held by the code that binds it (39), not by the database.
10. **`os.fn_run_may_act(run uuid)` returns one row: `job`, `part`, `actor`** — the one question every later door asks
    before a worker's act (22, 23, 26, 27, 39). It refuses, in this order: an empty run or one no row holds (`22023`);
    `run.not_yours`; `run.not_current` — the run is over, **or its engine's life is**; `run.job_ended`;
    `run.agent_not_active` — suspended, archived, or no principal stands for him. It takes the run's row `for no key update` and reads everything else after it, so the run
    stays open until the act is committed. *One strength of lock everywhere*: a shared one, raised later by a renewal in
    the same transaction, is a deadlock between two acts of one run.
    *What is read once is true at that instant:* an act that read its job alive and commits beside the job's
    cancelling, or beside a new engine's start, is the act that came first. A door whose effect needs the job to stand
    until it commits takes the job's row, **before** it asks this question (decision 17).

### The claim

11. **`os.run_claim(lane text, life bigint)` returns one row: `answer`, `run`, `job`, `part`, `agent`.** Three
    answers, and the last four are empty in two of them: `taken`; `nothing` — when it looked, no part of this lane
    could be taken; `again` — one could, and this call did not get it. **`again` is never said as `nothing`**: an
    engine told "nothing" sleeps until the next wake.
    - **What can be taken:** a part of the lane that is `ready`, whose every dependency is `done`, whose job is
      `routed` or `working`, and for which a worker stands (below). *The dependencies are asked here too*, though a
      ready part has them: one row the law would refuse must not be picked first, and refused, for ever. *A job that
      waits starts nothing new* **[choice]**: while his choice is open the merge that rests on it is already ready by
      its dependencies; what runs, finishes. *`wake_at` and `not_after` are not read*: a due time wakes an owner and is
      no leave to start (PLAN N.4; 33).
    - **In what order: first the job, then the part in it** **[choice]**. The job: its `priority`, the larger first;
      its `due_at`, the earlier first, none last; the smallest `status_event_id` among its parts that can be taken; its
      id. The part: its `status_event_id`. An older, less urgent job can wait as long as more urgent ones keep coming:
      ageing belongs to capacity (stage 2).
    - **How it takes one, without ever waiting for a job while it holds anything** (piece 20, decision 13). It reads
      the jobs in that order and holds none. It tries them one by one, by their key, `for no key update skip locked`;
      the first it gets, it reads afresh — the first part of that job that can be taken now — and takes that. A job
      that has none left is passed over, and may stay held until the call commits; one it never tried is free. Where it got no job at all, it waits for the first one's row, one second at
      most, and reads that one afresh. Where it got one and found nothing in it, or the second is gone: `again`.
      **`nothing` has one road: its first reading found no job that can be taken.** Whatever it lost after that, waiting
      or not, is `again`.
      *The lock is never taken by the statement that joins and orders*: measured, that statement can answer a part
      just taken by another and leave a second job locked (`evidence/T-report.md`, T-b).
      So one job held by a door that hangs stops no other job, and five workers on one job's five parts are given
      five parts. The second is bounded by the function's own `lock_timeout` clause, which gives the caller its own
      back (T-c); only the wait for the job is answered, any other is an error.
    - **The worker.** A part that names an agent is worked by that one, on every lane. On lane `seat` one that names
      none: among the agents of its seat role the one with the fewest open runs — on every lane, whoever opened them —,
      then by id. An agent is `active` and a
      principal stands for him; where a part needs one and none does, it cannot be taken.
    - **What it writes**, in this order: the run — the next number, the engine's life and looks; the job `routed →
      working`, where it was only routed — a job someone works on says so; the part `ready → working`. Through the
      law, with the run.
    - Refused: a lane that is no word of the three, an empty lane or life (`22023`); an engine that has not started
      (`engine.not_started`); a life that is not the engine's now (`engine.life_over`).

### The lease

12. **The lease is four looks of the engine, not a length of time** **[choice]**. `os.engines.looks` counts how often
    the engine looked for silent workers, at most once in thirty seconds; a run carries the count at its worker's last
    beat; **a run whose engine has looked four times since is lost.** *Why:* an engine that is down, a machine that
    sleeps, a database that restarts do not look, so their time counts toward nobody without anyone having to tell why
    time passed; a worker that truly died is lost after four looks whatever else happened; and no clock set forward or
    back can end a run or keep one. A living worker, renewing every thirty seconds, has at least ninety seconds and
    three beats before the fourth look. Both numbers are starting values, unmeasured; both stand once, in the sweep.
    **`os.run_renew(run uuid)` returns nothing**: it writes `renewed_at` and `renewed_look`. Refused as
    `fn_run_may_act` says, whole. It never waits for a job. **A run that is four looks old and that nobody has ended
    yet is still renewed, and still finishes** **[choice]**: the run is over when it is ended; nobody else holds the
    part, and the work is not thrown away. *A beat says no "look"* **[choice]**: every worker's beat twice a minute is
    no news; the surface's slow reread shows it.
13. **`os.engine_start()` returns the new `life`**: one more than the row's, or 1, with `started_at` and `looked_at` now
    and `looks` as it stood. Called once, when the engine starts and has ended the seats a dead one left behind (33).
    From its commit every run of an earlier life is over for its worker (`run.not_current`) and an outage's for the
    sweep; the engine that died, if it still breathes, can neither claim nor sweep.
14. **`os.engine_sweep(life bigint)` returns one row: `answer`, `run`, `became`** — at most one run ended at each call,
    so one transaction moves one job. Refused like the claim; its life is asked after the engine's row is held, so that a
    start that committed meanwhile is seen. In order:
    1. it holds the engine's row (`for no key update`: anything stronger deadlocks with a claim that writes its run,
       T-g); where thirty seconds have passed since `looked_at`, or it lies ahead of the clock, it counts a look and
       writes `looked_at`;
    2. among the runs it opened itself (decision 9) it looks for an open one that should end — another service's life
       and looks say nothing of it —, in this order, the oldest beat first in each: its job has ended
       (`job_ended`); its life is an earlier one (`outage`); its agent is no longer active or no principal stands for
       him (`withdrawn`); four looks have passed since its beat (`lost`);
    3. it takes the job's row, then the run's, **passing over what others hold**, and reads again holding both; one
       that no longer should end is passed over, and one whose parts somebody holds without the job too;
    4. the answers: `ended`, with the run and the status its part stands in now — `working`, where its job had ended; `again` — some should have ended when it looked, and all are held;
       `none`. **It waits for nobody**, and the engine does not wait for it: on `again` it goes on with its claims and
       comes back at its next round (33).
    The engine calls it at its start and at least once a minute, until it answers anything but `ended`.
15. **`os.run_end(run uuid, outcome text)` returns what became of it: the part's new status, or `job_ended` or
    `withdrawn`.** The worker's side of the end: `done`, `failed`, `broken`; another word is `22023`. Refused: an empty
    run or one no row holds; `run.not_yours`; `run.not_current`, as decision 10 reads it. **A run whose job has ended is
    ended as `job_ended`, and one whose agent may no longer act as `withdrawn`**, whatever it asked: the late report is
    not taken, the caller is told, and no row is left open.
16. **`os.fn_run_over(run uuid, outcome text)`** is the one place a run ends: `run_end` and `engine_sweep` call it and
    nobody else writes an end. **It takes the job's row, then the run's, itself** — a caller that holds them already
    waits for nothing, and one of a later piece that does not cannot turn the order round — and reads everything after.
    It returns one row: `ended_as`, the outcome written, and `became`, the status the part stands in then. It ends the
    run or it refuses, never neither: a run already over is `run.not_current`, and `job_ended` said of a job that has
    not ended is `22023`, for it would leave a part `working` with nobody. It gives the part its next status through the
    law, with this run:

    | Outcome | The part |
    |---|---|
    | `done`, `failed` | the same word |
    | `broken`, `lost` | one more in `attempts`, never past `cap`; `blocked` when that reaches `cap` — or stood there already, where his control lowered it under an open run —, otherwise as `outage` |
    | `outage`, `withdrawn` | `ready` — or `waiting`, where a dependency is no longer done |
    | `job_ended` | stays as it is: an ended job's parts are frozen (piece 20, decision 11); the job's topic is told "look" |

    Where the job has ended every outcome is written as `job_ended`.
17. **One order of locks, for this piece and every later one**: the engine's row, the job's, the run's, the parts' in
    the order of their ids, then a run's attempts and calls. A door that needs only a later one takes only that; none
    goes back, and none takes a row twice at two strengths (what a key's own check takes, `KEY SHARE`, disturbs none of
    them). **Every call of a door is a transaction of its own** for
    the engine and the runner: no row is held across a model's call, a tool's or a process's start. Every door of this
    piece refuses a transaction that is not READ COMMITTED (`law.read_committed`).

### What a worker spends and uses

18. **`os.attempt_start(run uuid, model uuid, replaces uuid)` returns the attempt's id**; `fn_run_may_act` first, then
    the model: one no row holds is `22023`, one that is not `active` is `run.model_not_active`; `replaces` is empty or
    an ended attempt of the same run (`22023`). *No open run, no call.*
    **`os.attempt_end(attempt uuid, outcome text, failure text, input_tokens bigint, output_tokens bigint,
    cache_read_tokens bigint, cache_write_tokens bigint, cost numeric, currency text)` returns nothing, and asks
    neither that the run is current nor that the job stands**: the money is spent, and a worker that lost its part
    while a model was answering still says what that cost — and says nothing else: a late end renews nothing and proves
    nothing for a successor. Only the service that opened the run may. It takes the attempt's row and then reads it, so
    of two ends at once one is taken and one is `run.attempt_over`, the same words or not; where the first is rolled
    back the second is taken.
19. **`os.call_start(run uuid, tool uuid)` returns the call's id** and **`os.call_end(call uuid, outcome text, failure
    text)` returns nothing**, the same way: the start asks `fn_run_may_act` and that the tool is given to the part's
    seat role (`run.tool_not_given`); the end is taken from its own service also when the run is over (`run.call_over` a second time).
    **The start and the end of a call, and the start and the end of an attempt, say "look"** on the job's topic through
    `os.fn_look` (N.2). What that send answered is kept nowhere: the row is the truth and the surface reads again on
    its own clock.
20. **No new event word** **[choice]**. A run opens and ends with a move of its part, and that move's event carries
    the run; how it ended is the run's row. The one end that moves no part — its job had ended — is told by the job's
    own event and a "look".
21. **Every refusal of a rule is `OS001`**, the message the door's name, the rule's, then plain words, as piece 20's
    decision 12; a shape is `22023`. The order in every door: the call's shape; the isolation; who calls; then the
    order its decision gives. An id that is empty or that no row holds is a shape (`22023`): an empty one is judged with the call's shape, first
    of all; one no row holds where its decision reads that row — the run in `fn_run_may_act`, the model, the tool and
    `replaces` after it, in that order. No message, a shape's included, says a status, an outcome or a wait the caller
    did not give (piece 20, decision 12). Names of arguments and answers that
    are columns' names too are always said with the function's or the table's (T-e).
    The rules of this piece, twelve: `part.no_open_run`, `part.run_open`, `engine.not_started`,
    `engine.life_over`, `run.not_yours`, `run.not_current`, `run.job_ended`, `run.agent_not_active`,
    `run.model_not_active`, `run.tool_not_given`, `run.attempt_over`, `run.call_over`.

### What the trial handed, and the platform's functions

22. **Of the three findings of the pg-boss trial handed here:** "renew before the sweep after a sleep" is answered by
    decision 12, which no engine can forget because there is nothing to remember. His stop's lock and the lane's are
    stage 2's, with stop and capacity; their place is named: the first statement of `run_claim`, before any row. Until
    then one loop claims (PLAN N.1) and counts for itself what it starts (33).
23. **Nothing new is asked of the platform.** The wake is the statement `NOTIFY`, which asks no privilege; no lock
    function is called. So "granted by name what a login needs" (PLAN §12, rows 7b and 10) is answered by needing
    none — and tried: with the lock functions and `pg_notify()` taken from PUBLIC, every door of the piece works.
24. **A model check of the protocol, on paper** (BUILD §6): not taken. The protocol is one lock for a job, one index
    for an open run and one number for a life; the interleavings the blind pass walked — sixty-six pairs and the triples
    that matter — stand as cases where they decide something (§5, C), and the trial of
    five workers walks the rest by chance with the same sentences asserted. Nothing is installed.
25. **Ready before ours**: a ready carrier was tried on 2026-12-14 and refused (`REPORT.md`).
26. **The piece is heavy** (`audit.md` §4): it grants the first doors through which a worker acts. How it is built and
    audited: BUILD §6, the paragraph of 2026-12-15. The order of the texts is piece 20's decision 19.

## 3. Measured, and not

**Measured:** the two reports, each with its lines; the trial's findings; piece 20's law on the bench; and, asked for
this contract (`evidence/T-report.md`, 2026-12-15): `NOTIFY` in a definer function needs no privilege, is heard once a
transaction and only at commit, and is lost in a block that is rolled back (T-a); the ordered, joined, skipping lock
answers stale parts and can leave a job locked (T-b); a function's `lock_timeout` clause gives the caller its own back
(T-c); the two guards on one table hold (T-d); a function that returns a table, and its ambiguous names (T-e); 89
connections free (T-f); the engine's row under `for update` deadlocks with a claim (T-g); a frozen client's or
server's locks stand for the whole sleep, and nothing on the server ends them (T-h).
**At scale** (`evidence/scale.md`, 2026-12-16): with a hundred thousand finished runs a claim takes 2.3 ms and a sweep 0.6 —
as with ten thousand; neither reads a finished run, and no further index earns its place.
**Not measured:** how long a real seat is silent; what an attempt's tokens mean for each carrier (37).

## 4. The files

`db/schema/0017-runs-and-the-claim.sql` · new in `db/functions/`: `engine_start.sql`, `engine_sweep.sql`,
`run_claim.sql`, `run_renew.sql`, `run_end.sql`, `attempt_start.sql`, `attempt_end.sql`, `call_start.sql`,
`call_end.sql`, `fn_run_may_act.sql`, `fn_run_over.sql` · changed: `fn_event.sql`, `job_transition.sql`,
`part_transition.sql`. They obey the-chain §3 whole, and piece 20's §4 on static SQL and messages. `fn_moved` is not
said again. No word, no seeded row.

## 5. The cases

Piece 18's §5 and piece 20's rules hold whole: each refusal built so that one rule alone can refuse; every status
reached through the doors; a run reached through the claim, except where a case says the owner writes it. Time is moved
by the owner writing an engine's `looked_at`, never by waiting. After every refusal: nothing
written, nothing sent, read from a second session.

**R — the rows.** Each table's accepted and refused rows at their named constraints, one case for each rule alone: a
second open run of one part; a run of another job's part; a life, a number, a look out of range; an outcome without an
end and an end without one; each word list; every column that may not be empty, empty; times not finite; cost zero,
negative, infinite, not a number, without its currency, a currency alone; a token count of zero taken, below zero
refused; spend, an outcome or a failure on an open attempt or call; a failure with `answered`, without one on `failed`,
in no form; an attempt that replaces another run's, or itself. Fixed columns, one by one; an ended run, attempt and call
changed in each column that is written at the end; removal and truncation. Every key RESTRICT, against a spelled list.
`attempts` above `cap`.

**W — the law's new sentences.** `working` asked with no run, with another part's, with an ended one; left with its run
open, towards each of the five statuses. The cap's alert: one, naming the block's event; none for a part blocked by
it, none for any other of the pairs. A run no row holds. The run on every event of a cascade. `attempts` back to zero
on each of the three returns and on no other move. The wake: once for a transaction that readies three parts; for a
job routed and a job resumed, and not for the claim's own `routed → working`; none when it is rolled back; a false one
changes nothing; a listener that was away reads the state and finds the part; an event of a later number committed
first, then the earlier: both parts are claimed. Piece 20's cases hold with a run where a part works; where a case
needs a part `working` against the law's other rules, the owner writes the run, and the case says so.

**K — the claim.** What can be taken, each condition alone, the dependency among them: a `ready` part with one not done,
first in the order, is passed over and the next job's is taken. The order: each of the job's four keys deciding, then
the part's. The worker — named, on each lane, suspended, without a principal; unnamed: fewest runs, by id, none. The
run's row, whole; the events and their actors; `routed → working` once. Each answer in its case. Every refusal, a
life that is over among them.

**E — the ends and the lease.** Each outcome, its part, its count, its actor. Two losses and the third: `blocked`, one
alert, everything behind it `blocked`. An outage three times over, a withdrawal three times over: still ready,
`attempts` zero. Looks: counted after thirty seconds and not after twenty-nine, once for many calls, and where
`looked_at` lies ahead; a run lost at the fourth since its beat and not at the third; a day without a look ends
nothing, and the dead worker in it is lost four looks later. A renewal on time, at four looks and not yet swept,
after the sweep, after a successor claimed: the last two `run.not_current`. **A worker that returns after its part
passed to a successor is refused at every door of the piece but the two that record what it spent and used**, and the
successor's run and part are as they were; the same after `engine_start` and before any sweep, after two starts, and
taken again after a start that was rolled back. A job cancelled under a run, long before any fourth look: renewal,
start and end each as its decision says; the sweep closes it at once, the part stays `working`, no loss is counted. An
agent suspended under a run, the same. The sweep: one run at a call, its order, each answer; a loss that reaches the cap
with parts behind it, and one of those parts held alone. **`fn_run_over` asked by itself**, through a door the case makes
and removes: without the caller's locks, on a run that is over, `job_ended` on a job that lives. **A cap lowered under an
open run:** the loss is written, the part blocked, and the runs behind it are swept.

**C — at once**, sessions held at a barrier: two claims on one part; two on two parts of one job; a claim with the
first job's row held — the second job's part is taken at once; with the only job held — `again` after the bound, the
caller's `lock_timeout` as it was; a job whose last part was taken between the reading and the lock, with a wait and
without one: `again` both times. Renewal against
renewal, against the sweep, and the end against the sweep, each in both orders, the first committed and rolled back;
two acts of one run that both renew in their transactions; a claim that waits for its job while the engine starts anew:
`engine.life_over`, no run; two ends of one run; an end that waits while its job is cancelled; two sweeps and two first
starts; two jobs held — one wait, not two; an act against the job's cancelling and against the
sweep; a claim against its job's cancelling, both orders. A start of the engine against a claim, a renewal, an end and
a sweep of the old life, and against another start. **A sweep whose first run is held, by its job and by its row: it
ends the next one, and a claim of another job goes on.** Two ends of one attempt.
**Five workers on one job**: forty parts with chains, forks and diamonds; five sessions claim and then end `done`,
`broken` or fall silent by a seeded chance, each part at most twice unlucky; a sixth sweeps, its looks moved by the
owner. Asserted from a seventh session at every step, in one statement: no part with two open runs; `working` exactly
where a run is open; no part begun before what it needs was done. At the end: each part with one `done` run, no
deadlock, the job delivered. The seed is printed. Beside it one part unlucky three times: blocked, the job not
deliverable, returned by its owner, delivered. **Measured and written, not asserted:** the trial's minutes, the claims
a second, and one failure over five hundred parts.

**S — spend and use.** An attempt and a call, whole; the model's four statuses; a tool not given to the seat role; a
failed attempt's spend kept, and the attempt that replaces it naming it while a third overlaps both; an end after the run is over, taken; a second end, with
the same words and with others, one "look" for both; a run of another service's, written by the owner; the "look" of
each.

**P — who may.** The nine doors to `os_engine` and to no other login, the two and the three law doors to nobody; no
runtime login reads one of the four tables; his sign-in over HTTP refused each by its name. On a platform closed to PUBLIC (decision 23).

**L — read from the files.** Only `run_claim` opens a run and only `fn_run_over` ends one; only `fn_run_over` and
`part_transition` write `attempts`; only the two law doors write a status (piece 20's L9, its signatures moved). Each
with a planted control.

**M — what moves in the locked directories:** `evidence/R2-report.md` §5 is the forecast; the worklist is the test
hand's first act. The mechanical part — counts, ledger positions, hashes, body lines — is written by the generator
(BUILD §6; validated on piece 19's and 20's records first), what says who may do what by hand. The upgrade over rows:
a chain at file 16 with a part and its events, `0017` applied — the part with 0 and 3, the rest as it was; and one
with a part `working`: `0017` refused at that file, nothing changed.

## 6. The order, the hands and the commits [the lead]

1. This contract, read blind once by Astra at max, its facts measured on the bench, corrected and signed by the lead
   on 2026-12-15 (§9). Done.
2. The generator, validated.
3. The tests R to L by one Astra session at high, locked and seen red; piece 20's cases moved with them.
4. The code twice, from this contract and those tests, in two copies apart: Astra at high, Astra at max. Each is run
   on the bench by the lead; its first run is kept as it fell.
5. Both are audited at once by Fable 5.2, Opus 5.5 at max and Sol, named A and B by lot. The better one enters the
   tree, its findings fixed; M is bound to it; the chain's proof; the verdict.

## 7. Known limits, said before the build

- **The lease trusts the runner**: a runner that renews for a seat that died keeps the part. What a seat does while it
  renews is the watcher's (stage 2).
- **The database ends a run, not a process.** A worker that lost its run can no longer begin anything here; its seat is
  ended by the engine before a successor starts (33), and what it began outside is the outward path's (27, 41).
- **A claim that committed and whose answer was lost** is a run nobody works: four looks later it is lost, and counts.
- **The claim's second is one for each lock it queues for**: a second waiter on the same job stands behind the first
  and then behind the holder, two seconds at the most. One loop claims (33).
- **A table's own lock stops every door, the sweep too**: only a change of the schema takes one, and the engine is down
  while a chain file is applied.
- **A sleep between two looks of a machine that keeps falling asleep** can bring four looks close together in waking
  time; a living worker is then lost once, and that is one of three.
- **Two engines under one login** fence each other: the second start makes the first one's runs an outage's. One unit,
  one engine is the machine's (33).
- **A provider that is down burns a part's three losses** if its runner says `broken`. Telling that apart is 37's.
- **A ready part nobody can take** — no active agent with a principal — stays `ready` and raises nothing here (33).
- **The owner's code can still write a run's row**; the index, the checks and the fixed columns hold its form.
- **A part `working` in a standing database before `0017`** would have no run: the file refuses to be applied while one
  stands. The company's instance has none.

## 8. Done when

The commits of §6 stand; the verdict green; the audit's A and B fixed, each on its own case; `the-chain.md` brought up
to the seventeenth file; PLAN.md's named adaptation (the two words, *run* and *attempt*; the lease as looks);
BUILD.md's Done note with the side-by-side of the two codes; and §11's rows:

| For | What this contract hands it |
|---|---|
| 22 | a desk entry that holds its run to its job by key needs a unique `(job_id, id)` on `os.runs` |
| 22, 23, 26, 27, 39 | `fn_run_may_act` before every act, the job's row taken before it where the act needs the job; each door its own case of a run that is over |
| 24, 40 | *what can be taken* stands twice in `run_claim`, before the lock and after it: a new condition goes into both |
| 24 | the job's needs check is asked at `routed → working`, which the claim makes: its condition is a candidate's condition too, so that one job that lacks a tool never stops the claim of others; a part's `cap` and its 0 said at birth; an `own` part names its owner's agent and a `called` one another agent than its owner's, for the claim gives an unnamed part to any agent of its seat role |
| 25 | the screening part has a run, so its job is routed before it is screened; nothing else of the job is opened until it is done |
| 27 | the pause: an end word of its own that counts nothing, and what a part waits on — changed together with its status, so `part_transition` and `fn_run_over` each take one more argument |
| 29 | a run that answers a turn (decision 2): both columns loosened, one check, its scope, topic and authority; the source message's key; the sweep, `fn_run_may_act` and `fn_run_over` join the job and would pass such a run over in silence, the spend's and the call's "look" has no job's topic, and the one-open-run index holds nothing for an empty part |
| 32, 39 | the runner renews every thirty seconds, says `broken` when its seat ends without an answer, and is bound in code to the one run it was started with — another run's id under the same login is its case; a call begins only after its row is committed; a tool refused to a seat is recorded by the outer door |
| 33 | `engine_start` after the dead engine's seats are ended, its life carried to every claim and sweep; a seat started only after its claim is committed; the seat of a run the sweep ended is ended before the next claim; the sweep every thirty seconds, a minute at most, until it answers anything but `ended`; `again` never asked in a closed loop; the window's limit counted by the one loop that claims; a read of its own for what stands still — a ready part nobody can take, a due time, a `waiting` part that may be ready — with one standing alert; **a part the cap blocked (`attempts` at `cap`) is never returned by it, only one a dependency blocked**; when it wakes next, as a column of its row |
| 34 | an open run is stranded where its job has ended, its life is an earlier one, or the liveness row of its `opened_by`'s login is overdue — asked in this order, so that a new engine's beat never shows a dead one's workers as working |
| 35 | who works a part, since when and the last renewal from the open run; an attempt open under an ended run shown as not known |
| 37 | the attempt's row committed before the provider is called, and an answer that was lost reconciled before it is asked again; what tokens mean for each carrier; the choice of a brain with its reason — columns, the two guards said again, one argument more; `stub`; a subscription's quota; a provider that is down, told apart from a seat that broke, without a part taken again at once for ever |
| 40 | the handover's end word, its run closed and the successor's a new one that counts nothing; the gate inside `run_end`'s `done`; a check never given to the agent that made what it checks — a condition of the claim's worker; an index of `tool_calls` by run, where the gate reads them |
| stage 2 | his stop and the lane's capacity as the claim's first statements, by a fair lock; time under his stop an outage's; cancel reaching an open run; ageing in the order; the attempt's cost booked |

## 9. The contract's blind pass, and what was taken (2026-12-15)

GPT-6.3 Astra at max, read-only, from a copy that named no model (`ASTRA-contract.md`; 198k tokens, 13 minutes): "do
not start writing the tests" — nine A, eleven B, one C. Beside it the bench's eight answers (`evidence/T-report.md`).
**Taken:** an engine's life checked at every act, claim and sweep (A1); one strength of lock, and what an answer
promises said as what it holds (A2, A3); a suspended agent's run withdrawn, not counted and not finished (A2); a sweep
that waits for nobody (A4); **the lease as looks instead of minutes** — the audit showed that no reading of clocks can
tell sleep from silence, so none is read (A5); the law's sentence for jobs that have not ended, whose runs the sweep
closes at once (A6); the order as the job's and then the part's, the lock apart from the ordered reading (A7); the
attempt that says which one it replaces (A9); the named worker on every lane (B1); the cap's block never undone by a
repair (B3); due times left to their owner (B4); dependencies asked by the claim (B5); the rows' gaps (B6); one winner
of two ends (B7); the turn's run described as it will be (B9); the cases (B10); the upgrade refused over a working part
(B11). **Handed on in §8:** committing before anything is started, ending a lost seat before its successor, the bound
runner, the reads of what stands still (A8, B2, B8). **Not taken, with the reason:** a "look" at every beat — twice a
minute from every worker is no news (B8); a check that an end is not before its start — a clock set back would refuse
a true row (B6).

**The cases' own reading, before any code (2026-12-15).** 165 cases by one Astra session at high, piece 20's 87 moved by
a second; read against §5 by a hand of another maker (Opus 5.5, high) and by the lead: two findings that mattered — a
right claim would have been red for holding a job it had passed over, and `nothing` in place of `again` was judged only
where the claim had waited — and eleven smaller; seven were this contract's own unclear sentences, put right in decisions
5, 6, 8, 10, 11, 14 and 21 and in §5 C. 177 cases after it.

## 10. The two codes and their audit (2026-12-16)

Two Astra sessions wrote the code apart from each other, at high and at max. **Both passed all 264 cases at their first
run on the server.** Fable 5.2 (high), Opus 5.5 (max) and Sol (xhigh) read both at once, named A and B by lot
(`build-audit/`). All three chose B, each for the same reason: its `fn_run_over` ends a run or refuses, where A's could
end nothing without saying so and would have stranded a part on a false `job_ended`.
**Taken into B:** `fn_run_over` takes its two locks itself and answers two columns (decision 16); a cap lowered under an
open run no longer stops the sweep (16); one constraint's name after the house's; two untrue comments; the cases of §5 E
and C that nobody had asked for, and the outcome words a message may not say.
**Not taken, with the reason:** Sol's blocking finding, that the sweep waits where somebody holds a table's lock — true,
and only a schema change takes one (§7); `again` said of a run renewed in that same instant — it costs one round; whose
run it is asked before its lock — one service opens runs today, and a refusal frees the row at once; the key check's
`KEY SHARE` as a second strength — it conflicts with none of ours.
The cases the audit asked for: 36, by a session that saw no code — 213 in `foundation/tests/runs/`.
