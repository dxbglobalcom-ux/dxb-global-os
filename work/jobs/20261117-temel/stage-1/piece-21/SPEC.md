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
2. **Every run of this piece is a part's.** `part_id` is not empty. A run that answers a turn (29) has no part: that
   piece loosens the column and says, in one check, which of the two a run has. A column left empty-able now would be
   a run that belongs to nothing.

### The tables

3. **`os.engines`** — the engine's own state (PLAN §2 E). `principal_id uuid`, the primary key, onto
   `os.principals (id)`; `life bigint not null`, above zero (`engines_life_check`); `started_at`, `looked_at`
   `timestamptz not null`, finite (`engines_times_check`). One row for each service that claims; none is seeded — the
   first start writes it. `principal_id` is fixed (`engines_fixed`); a row never leaves (`engines_kept`).
   *`life` is a number and not a time* **[choice]**: whether a run belongs to a dead engine is then never a question
   of two clocks.
4. **`os.runs`.** No column has a default.

   | Column | Type and rule |
   |---|---|
   | `id` | `uuid`, the primary key — what a worker shows at every door |
   | `job_id`, `part_id` | `uuid not null`; key `runs_part_fkey (job_id, part_id)` onto `os.parts (job_id, id)` |
   | `number` | `integer not null`, above zero (`runs_number_check`); unique `runs_part_number_key (part_id, number)` |
   | `agent_id` | `uuid`, key `runs_agent_fkey` onto `os.agents (id)` — who sits; empty only where no seat works (decision 9) |
   | `opened_by` | `uuid not null`, key `runs_opened_by_fkey` onto `os.engines (principal_id)` — the service that took it |
   | `life` | `bigint not null` — that engine's life when it was taken |
   | `claimed_at`, `renewed_at`, `lease_until` | `timestamptz not null`, finite (`runs_times_check`) |
   | `lease` | `interval not null`, above zero (`runs_lease_check`) — how long a silence this run is allowed |
   | `ended_at` | `timestamptz` |
   | `outcome` | `text`; check `runs_outcome_check`: one of `done`, `failed`, `broken`, `lost`, `outage`, `job_ended`, and given exactly when `ended_at` is |

   **One open run to a part, held by the database**: the unique index `runs_one_open_idx (part_id) where ended_at is
   null`. Fixed: `runs_fixed` on `id`, `job_id`, `part_id`, `number`, `agent_id`, `opened_by`, `life`, `claimed_at`,
   `lease`, `end=ended_at`. **An ended run changes no more**: `runs_over_fixed`, `os.fn_fixed` on `outcome`,
   `renewed_at`, `lease_until`, hung `after update … for each row when (old.ended_at is not null)`. Kept: `runs_kept`.
   - *The six ends.* `done` and `failed`: the worker's own answer — the part is made, or it is judged that it cannot
     be, or a check did not pass. `broken`: the seat ended without an answer and its runner says so. `lost`: the lease
     ran out. `outage`: the engine that took it is dead. `job_ended`: the job ended under it. **`broken` and `lost`
     count toward the cap; the others never do.** Whether a run counted is read from its outcome and stored nowhere
     a second time. The ends a handover (40), a pause (27) and his stop (stage 2) bring arrive with them, by the check
     said again.
   - *A run carries no company and no client*: its scope is its job's, read through the key.
5. **`os.run_attempts`.** `id uuid`, the primary key; `run_id uuid not null`, key onto `os.runs (id)`; `model_id uuid
   not null`, key onto `os.models (id)`; `started_at timestamptz not null`; `ended_at`; `outcome text`, one of `answered`, `failed`, given
   exactly when `ended_at` is (`run_attempts_outcome_check`); `failure text`, given exactly when the outcome is
   `failed`, a code of the form `^[a-z][a-z0-9_]*$` and 64 characters at most (`run_attempts_failure_check`);
   `input_tokens`, `output_tokens`, `cache_read_tokens`, `cache_write_tokens bigint`, none below zero
   (`run_attempts_tokens_check`); `cost numeric`, above zero and finite, with `currency text`, three capital letters,
   both or neither (`run_attempts_cost_check`); and tokens and cost only on an ended attempt
   (`run_attempts_spend_check`). Fixed: all but the spend, `outcome` and `failure` plainly, `end=ended_at`; an ended
   attempt changes no more (`run_attempts_over_fixed`, on everything that is written at the end). Kept.
   - *Unknown is empty, never zero.* A cost of zero is refused: what costs no money is subscription work or our own
     card, and its cost is empty. A token count of zero is a real answer (nothing was read from the cache).
   - *No number of its own, nor a call's*: two calls of one run may start at the same moment, and a number would make
     the second wait for the first or fail. Their order is their start, then their id.
   - *Why a model was changed* is read from the attempt before: its outcome and its failure. The master's choice of a
     brain, with its reason, is 37's.
   - *An attempt left open under an ended run is "not known"*, and is shown as that; nobody writes an end for it but
     the one who made the call.
6. **`os.tool_calls`.** `id uuid`, the primary key; `run_id` onto `os.runs (id)`; `tool_id uuid not null` onto `os.tools (id)`; `started_at`, `ended_at`; `outcome`,
   one of `done`, `refused`, `failed`, given exactly when `ended_at` is (`tool_calls_outcome_check`); `failure`, the
   same form, given exactly when the outcome is not `done` (`tool_calls_failure_check`). The call's duration is its two
   times. Fixed, over-fixed and kept as decision 5. It hangs from the run and not from an attempt **[choice]**: a
   session calls tools across its own turns, and which provider call asked is not known at the tool's door.
   The artifact version a check names is a column 26 adds.
7. **`os.parts` gains** `attempts integer not null` — the counted losses since the part was last given back by its
   owner — and `cap integer not null`, above zero, with `attempts` between zero and `cap` (`parts_attempts_check`).
   Rows that stand are given 0 and 3, and the two columns are left with no default: the door that opens a part says
   its cap (24, 39). *Three* **[choice]**: no source names the number; the trial used it. `attempts` is written by
   `fn_run_over` and set back to zero by the law, on the move that gives a part back — `failed`, `blocked` or `done`
   to `waiting` — and by nobody else (a reading case).
   **`os.events` gains** `run_id uuid`, key `events_run_fkey` onto `os.runs (id)`. No key ties it to the event's part:
   a part blocked unasked carries the run that caused it. Index `parts_ready_idx (lane) where status = 'ready'`.
   **Every key of this file is ON DELETE RESTRICT**, immediate, not deferrable.

### The law's new sentences

8. **`os.fn_event`, `os.job_transition` and `os.part_transition` take the run**: an argument `run uuid` after the
   last of their row arguments — `fn_event(type, actor, company, client, job, part, run, payload, alert)`,
   `job_transition(job, status, actor, waits_on, run)`, `part_transition(part, status, actor, run)` — empty where no
   run acted. The old signatures are dropped by `0017`. The writer refuses a run no row holds (`22023`) before it
   sends, as it does a part; every event a door writes, asked or unasked, carries the run it was given. A run's event
   may name another job than the run's own (a seat that opens one, 39).
   In `part_transition`:
   - **A part is `working` exactly while it has an open run** — one sentence, two rules. A move to `working` names, in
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
   never by nobody; on the other lanes the part's named agent where it has one, else none, and then the service acts.
10. **`os.fn_run_may_act(run uuid)`** — the one question every later door asks before a worker's act (22, 26, 27, 39):
    it answers the run's job, part and the principal it acts as, or refuses, in this order: an empty run or one no row
    holds (`22023`); `run.not_yours`; `run.not_current` — the run is over; `run.job_ended`; `run.agent_not_active`. It
    holds the run's row `for share` to the end of the transaction, so what it answered stays true until the act is
    committed. **A door that also needs the job's row takes the job's first** (decision 17).

### The claim

11. **`os.run_claim(lane text)` returns one row: `answer`, `run`, `job`, `part`, `agent`, `lease_until`.** Three
    answers, and the last five are empty in two of them: `taken`; `nothing` — no part of this lane can be taken now;
    `again` — one may be, but its job was busy or it was gone when this call reached it: ask again at once. **`again`
    is never said as `nothing`**: an engine told "nothing" sleeps until the next wake.
    - **What can be taken:** a part of the lane that is `ready`, whose job is `routed` or `working`, whose own and
      whose job's `wake_at` is empty or past and `not_after` empty or ahead, and for which a worker stands (below). *A
      job that waits starts nothing new* **[choice]**: while his choice is open the merge that rests on it is already
      ready by its dependencies; what runs, finishes.
    - **In what order** **[choice]**: the job's `priority`, the larger first; its `due_at`, the earlier first, none
      last; the part longest ready — the smaller `status_event_id`; its id. An older, less urgent part can wait as
      long as more urgent ones keep coming: ageing belongs to capacity (stage 2).
    - **How it takes one, without ever waiting for a job while it holds a part** (piece 20, decision 13). It finds the
      first such part *whose job's row is free* and takes that job's row — `for no key update`, passing over rows
      others hold. Only if every such job is held, and holding nothing itself, does it wait for the first one's, one
      second at most; a second gone is `again`. Holding the job it reads afresh: the first part *of that job* that can
      be taken now; none left is `again`. So one job held by a door that hangs stops no other job, and five workers on
      one job's five parts are given five parts.
    - **The worker** of lane `seat`: the part's named agent, where it names one; else, among the agents of the part's
      seat role, the one with the fewest open runs, then by id. He is `active` and a principal stands for him; where
      none does, the part is no candidate.
    - **What it writes**, in this order: the run — the next number, the engine's life, the lease of **three minutes**
      from now; the job `routed → working`, where it was only routed — a job someone works on says so; the part `ready
      → working`. Through the law, with the run.
    - Refused: a lane that is no word of the three or empty (`22023`); an engine that has not started
      (`engine.not_started`).

### The lease

12. **`os.run_renew(run uuid)` returns the new `lease_until`**: now and the run's own `lease`. It touches the run's
    row and no other, so it never waits for a job. Refused: as `fn_run_may_act` says, but for the agent — a worker
    being suspended is told at its next act, and the engine is not told it died. **A lease that has run out and that
    nobody has ended yet is still renewed, and still finishes** **[choice]**: the run is over when it is ended, not
    when a clock says so; nobody else holds the part, and the work is not thrown away.
    A worker renews every **thirty seconds**. Both numbers are starting values, unmeasured; the lease stands once, in
    the claim, and travels on the run's row.
13. **`os.engine_start()` returns the new `life`**: one more than the row's, or 1, with `started_at` and `looked_at`
    now. Called once, when the engine starts and has ended the seats a dead one left behind (33). Whatever run an
    earlier life opened is from that moment an outage's.
14. **`os.engine_sweep()` returns one row: `answer`, `run`, `became`** — one run ended at each call, so one transaction
    moves one job; the engine calls it until it answers `none`, at its start and at least once a minute. In order:
    1. it holds the engine's row and reads how long ago it last looked; it writes `looked_at` at every call that answers;
    2. **more than two minutes ago — the engine, the machine or the database was away:** no run is ended. Every open
       run of this life is given its whole lease again from now, and the answer is `woke`. A worker that came back
       with the machine renews; one that did not is found when that lease runs out, and then it counts;
    3. an open run of an earlier life is ended as `outage`, whatever its lease;
    4. an open run whose lease has run out — read again holding the job's and the run's row — is ended as `lost`;
    5. the answers: `ended` with the run and what its part became; `again` where the only such runs stand under jobs
       others hold; `none`.
    *Why two minutes and three:* a worker that renewed at most thirty seconds before the machine slept has two and a
    half minutes left; a sleep the sweep cannot see is two minutes at most. *An engine that never looks within two
    minutes would end no run:* its interval is 33's, with its case.
15. **`os.run_end(run uuid, outcome text)` returns what the part became.** The worker's side of the end: `done`,
    `failed`, `broken`; another word is `22023`. Refused: an empty run or one no row holds; `run.not_yours`;
    `run.not_current`. **A run whose job has ended is ended as `job_ended`, answered as that, and moves no part** — the
    late report is refused and the worker's row is not left open.
16. **`os.fn_run_over(run uuid, outcome text)`** is the one place a run ends: `run_end` and `engine_sweep` call it and
    nobody else writes an end. It holds the job's row, then the run's; writes the end; and gives the part its next
    status through the law, with this run:

    | Outcome | The part |
    |---|---|
    | `done`, `failed` | the same word |
    | `broken`, `lost` | one more in `attempts`; `blocked` when that reaches `cap`, otherwise as `outage` |
    | `outage` | `ready` — or `waiting`, where a dependency is no longer done |
    | `job_ended` | stays as it is: an ended job's parts are frozen (piece 20, decision 11); the job's topic is told "look" |

    Where the job has ended every outcome is written as `job_ended`.
17. **One order of locks, for this piece and every later one**: the engine's row, the job's, the run's, the parts' in
    the order of their ids. A door that needs only a later one takes only that; none goes back. Every door of this
    piece refuses a transaction that is not READ COMMITTED (`law.read_committed`).

### What a worker spends and uses

18. **`os.attempt_start(run uuid, model uuid)` returns the attempt's id**; `fn_run_may_act` first, then the model:
    one no row holds is `22023`, one that is not `active` is `run.model_not_active`. *No open run, no call.*
    **`os.attempt_end(attempt uuid, outcome text, failure text, input_tokens bigint, output_tokens bigint,
    cache_read_tokens bigint, cache_write_tokens bigint, cost numeric, currency text)` returns nothing, and asks
    neither that the run is current nor that the job stands**: the money is spent, and a worker that lost its part
    while a model was answering still says what that cost. Only the service that opened the run may; a second end is
    `run.attempt_over`.
19. **`os.call_start(run uuid, tool uuid)`** and **`os.call_end(call uuid, outcome text, failure text)`**, the same
    way: the start asks `fn_run_may_act` and that the tool is given to the part's seat role (`run.tool_not_given`); the
    end is taken from its own service also when the run is over (`run.call_over` a second time).
    **The start and the end of a call, and the start and the end of an attempt, say "look"** on the job's topic through
    `os.fn_look` (N.2). What that send answered is kept nowhere: the row is the truth and the surface reads again on
    its own clock.
20. **No new event word** **[choice]**. A run opens and ends with a move of its part, and that move's event carries
    the run; how it ended is the run's row. The one end that moves no part — its job had ended — is told by the job's
    own event.
21. **Every refusal of a rule is `OS001`**, the message the door's name, the rule's, then plain words, as piece 20's
    decision 12; a shape is `22023`. The order in every door: the call's shape; the isolation; who calls; then the
    order its decision gives. The rules of this piece, eleven: `part.no_open_run`, `part.run_open`,
    `engine.not_started`, `run.not_yours`, `run.not_current`, `run.job_ended`, `run.agent_not_active`,
    `run.model_not_active`, `run.tool_not_given`, `run.attempt_over`, `run.call_over`.

### What the trial handed, and the platform's functions

22. **Of the three findings of the pg-boss trial handed here:** the renewal before the sweep is decision 14's second
    step, held by the door so that no engine can forget it. His stop's lock and the lane's are stage 2's, with stop and
    capacity; their place is named: the first statement of `run_claim`, before any row. Until then one loop claims
    (PLAN N.1) and counts for itself what it starts (33).
23. **Nothing new is asked of the platform.** The wake is the statement `NOTIFY`, which asks no privilege; no lock
    function is called. So "granted by name what a login needs" (PLAN §12, rows 7b and 10) is answered by needing
    none — and tried: with the lock functions and `pg_notify()` taken from PUBLIC, every door of the piece works.
24. **A model check of the protocol, on paper** (BUILD §6): not taken. The protocol is one lock for a job, one index
    for an open run and one number for a life; its interleavings are few and stand as cases (§5, C), and the trial of
    five workers walks the rest by chance with the same sentences asserted. Nothing is installed.
25. **Ready before ours**: a ready carrier was tried on 2026-12-14 and refused (`REPORT.md`).
26. **The piece is heavy** (`audit.md` §4): it grants the first doors through which a worker acts. How it is built and
    audited: BUILD §6, the paragraph of 2026-12-15. The order of the texts is piece 20's decision 19.

## 3. Measured, and not

**Measured:** the two reports, each with its lines; the trial's findings; piece 20's law on the bench.
**Asked of the bench before the tests** (a hand's, rough, its statements given to no writer): T-a, `NOTIFY` inside a
definer function with `pg_notify()` closed to PUBLIC, and several in one transaction; T-b, `for no key update … skip
locked` on the job of an ordered join, under two and five sessions; T-c, the one-second wait inside a function and what
of it is left to the caller's `lock_timeout`; T-d, a guard hung with `when (old.ended_at is not null)` and its line in
the snapshot; T-e, a function that returns a table, in the snapshot's and the house form's lines; T-f, the bench's
`max_connections`; T-g, a machine's sleep as a frozen engine and a frozen session.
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
by the owner writing a run's `lease_until` or an engine's `looked_at`, never by waiting. After every refusal: nothing
written, nothing sent, read from a second session.

**R — the rows.** Each table's accepted and refused rows at their named constraints: a second open run of one part; a
run of another job's part; an outcome without an end and an end without one; each word list; cost zero, negative, not
finite, without its currency; a token count of zero taken, below zero refused; spend on an open attempt; a failure
with `answered`, without one on `failed`, in no form. Fixed columns, one by one; an ended run, attempt and call changed
in each column that is written at the end; removal and truncation. Every key RESTRICT, against a spelled list.
`attempts` above `cap`.

**W — the law's new sentences.** `working` asked with no run, with another part's, with an ended one; left with its run
open, towards each of the five statuses. The cap's alert: one, naming the block's event; none for a part blocked by
it, none for any other of the pairs. A run no row holds. The run on every event of a cascade. `attempts` back to zero
on each of the three returns and on no other move. The wake heard by a session that listens, once for a transaction
that readies three parts; for a job routed and a job resumed, and not for the claim's own `routed → working`; not heard when that transaction is rolled back; an event of a later number committed first,
then the earlier: both parts are claimed. Piece 20's cases hold with a run where a part works.

**K — the claim.** What can be taken, each condition alone; the order, each key alone deciding; the worker — named,
fewest runs, by id, suspended, without a principal, none; `machine` and `studio` with and without a named agent. The
run's row, whole; the events and their actors; `routed → working` once. `nothing` and `again`, each in its case. An
engine not started.

**E — the ends and the lease.** Each outcome, its part, its count, its actor. Two losses and the third: `blocked`, one
alert, everything behind it `blocked`. An outage three times over: still ready, `attempts` zero. A renewal on time,
late and not yet swept, after the sweep, after a successor claimed: the last two `run.not_current`. **A worker that
returns after its lease passed to a successor is refused at every door of the piece but the two that record what it
spent and used**, and the successor's run, part and lease are as they were. A job cancelled under a run: renewal,
start and end each as its decision says; the sweep closes it. The sweep: one run at a call; `woke` after two minutes
and a second, not at two minutes less a second; the life before the lease.

**C — at once**, sessions held at a barrier: two claims on one part; two on two parts of one job; a claim with the
first job's row held — the second job's part is taken at once; with the only job held — `again` after the bound;
renewal against the sweep, and the end against the sweep, each in both orders; an act holding `fn_run_may_act` against
the sweep; a claim against its job's cancelling, both orders; a start of the engine against a claim of the old life.
**Five workers on one job**: forty parts with chains, forks and diamonds; five sessions claim and then end `done`,
`broken` or fall silent by a seeded chance, a sixth sweeps. Asserted at the end and, from a seventh session, at every
step: no part with two open runs; `working` exactly where a run is open; no part begun before what it needs was done;
each done part with one `done` run; no deadlock; no worker told `nothing` while a part it could take stood free; the
job delivered. The seed is printed. **Measured and written, not asserted:** that trial's minutes, the claims a second,
and one failure over five hundred parts.

**S — spend and use.** An attempt and a call, whole; the model's four statuses; a tool not given to the seat role; a
failed attempt's spend kept and a second attempt beside it; an end after the run is over, taken; a second end; another
service's; the "look" of each.

**P — who may.** The nine doors to `os_engine` and to no other login, the two and the three law doors to nobody; no
login reads a table; his sign-in over HTTP refused each by its name. On a platform closed to PUBLIC (decision 23).

**L — read from the files.** Only `run_claim` opens a run and only `fn_run_over` ends one; only `fn_run_over` and
`part_transition` write `attempts`; only the two law doors write a status (piece 20's L9, its signatures moved). Each
with a planted control.

**M — what moves in the locked directories:** `evidence/R2-report.md` §5 is the forecast; the worklist is the test
hand's first act. The mechanical part — counts, ledger positions, hashes, body lines — is written by the generator
(BUILD §6; validated on piece 19's and 20's records first), what says who may do what by hand. The upgrade over rows:
a chain at file 16 with a part and its events, `0017` applied — the part with 0 and 3, the rest as it was.

## 6. The order, the hands and the commits [the lead]

1. This contract, signed and committed. Astra at max reads it blind (`blind/`), once; what it shows is taken; the
   bench hand answers §3; the contract's commit.
2. The generator, validated.
3. The tests R to L by one Astra session at high, locked and seen red; piece 20's cases moved with them.
4. The code twice, from this contract and those tests, in two copies apart: Astra at high, Astra at max. Each is run
   on the bench by the lead; its first run is kept as it fell.
5. Both are audited at once by Fable 5.2, Opus 5.5 at max and Sol, named A and B by lot. The better one enters the
   tree, its findings fixed; M is bound to it; the chain's proof; the verdict.

## 7. Known limits, said before the build

- **The lease trusts the runner**: a runner that renews for a seat that died keeps the part. What a seat does while it
  renews is the watcher's (stage 2).
- **An act already sent is not called back.** A worker that lost its run can no longer begin anything here; what it
  began outside the database is the outward path's (27, 41).
- **Two engines under one login** fence each other: the second start makes the first one's runs an outage's. One unit,
  one engine is the machine's (33).
- **A provider that is down burns a part's three losses** if its runner says `broken`. Telling that apart is 37's.
- **A ready part nobody can take** — no active agent, `not_after` gone by — stays `ready` and raises nothing here (33).
- **The owner's code can still write a run's row**; the index, the checks and the fixed columns hold its form.
- **A part `working` in a standing database before `0017`** has no run. There is none: no door moved one before.

## 8. Done when

The commits of §6 stand; the verdict green; the audit's A and B fixed, each on its own case; `the-chain.md` brought up
to the seventeenth file; PLAN.md's named adaptation (the two words, *run* and *attempt*; decision 14's "away");
BUILD.md's Done note with the side-by-side of the two codes; and §11's rows:

| For | What this contract hands it |
|---|---|
| 22, 26, 27, 39 | `fn_run_may_act` before every act, the job's row taken before it; each door its own case of a run that is over |
| 24 | the job's needs check is asked at `routed → working`, which the claim makes: its condition is a candidate's condition too, so that one job that lacks a tool never stops the claim of others; a part's `cap` said at birth |
| 27 | the pause: an end word of its own that counts nothing, and what a part waits on |
| 29 | a run that answers a turn: `part_id` loosened, one check |
| 32, 39 | the runner renews every thirty seconds, says `broken` when its seat ends without an answer, and acts under the run it was started with |
| 33 | `engine_start` after the dead engine's seats are ended; the sweep at least once a minute and until it answers `none`; `again` asked at once; the window's limit counted by the one loop that claims; a ready part nobody can take and a part past its `not_after` found, with one standing alert; when it wakes next, as a column of its row |
| 34 | an open run is stranded where the liveness row of its `opened_by`'s login is overdue |
| 35 | who works a part, since when and the last renewal from the open run; an attempt open under an ended run shown as not known |
| 37 | what tokens mean for each carrier; the choice of a brain with its reason; `stub`; a provider that is down, told apart from a seat that broke, without a part taken again at once for ever |
| 40 | the handover's end word; the gate inside `run_end`'s `done`; a check never given to the agent that made what it checks — a condition of the claim's worker |
| stage 2 | his stop and the lane's capacity as the claim's first statements, by a fair lock; time under his stop an outage's; cancel reaching an open run; ageing in the order; the attempt's cost booked |

## 9. The contract's blind pass, and what was taken
