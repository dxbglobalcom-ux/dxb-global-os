# Piece 21 — Blind contract audit

**Verdict: REFUTED. Do not start writing the tests against this version of the contract.**

The central design is viable. One run per claim, a unique index on open runs, the job row as the common lock, and the existing transition doors are sound foundations.

The contract nevertheless permits an old engine to finish work after a restart, a suspended worker to finish a part, a sweep to stop unrelated work, and a model switch to lose its reason. Its central invariant also contradicts the preceding piece's treatment of ended jobs.

I found **nine blocking findings (A), eleven corrections to make now (B), and one older documentation finding (C)**.

This was a read-only audit. No repository files were written, no database was accessed, and no implementation or tests were created. The database-dependent conclusions and the statements needed to check them are listed separately.

## Evidence and scope

The audited contract is [piece-21/blind/SPEC.md](work/jobs/20261117-temel/stage-1/piece-21/blind/SPEC.md), 380 lines.

| Reference | Source |
|---|---|
| S | [The blind contract](work/jobs/20261117-temel/stage-1/piece-21/blind/SPEC.md) |
| P | [PLAN.md](work/jobs/20261117-temel/PLAN.md) |
| B | [BUILD.md](work/jobs/20261117-temel/stage-1/BUILD.md) |
| L | [Piece 20's contract](work/jobs/20261117-temel/stage-1/piece-20/SPEC.md) |
| CH | [The chain](foundation/contracts/the-chain.md) |
| R1 | [First reading report](work/jobs/20261117-temel/stage-1/piece-21/evidence/R1-report.md) |
| R2 | [Second reading report](work/jobs/20261117-temel/stage-1/piece-21/evidence/R2-report.md) |
| PB | [The pg-boss trial](work/jobs/20261214-pgboss-tezgah/REPORT.md) |

References below give line numbers in these files.

The knowledge graph was 15 commits behind `HEAD`. I used the named sources directly. The relevant standing SQL and baseline documents matched `HEAD`.

```
git rev-parse --short HEAD
cd2d3d1b

git rev-list --count 5a63f260..HEAD
15

sha256sum work/jobs/20261117-temel/stage-1/piece-21/blind/SPEC.md
6309bb868b3ea59480476e8ad4468104cb6bec4acd16e4a0c2531a689b8e587e

git diff --exit-code HEAD -- <named baseline files>
exit 0
```

The handoff registration procedure requires a write and access to a restricted state file. I left that record untouched, consistent with the read-only assignment.

---

# PART 1 — Before opening the contract

I recorded the following 44 failure scenarios before reading the blind contract.

| # | Failure scenario |
|---:|---|
| 1 | Two first claims use the same ready snapshot. |
| 2 | A chooser locks a part before its job while the law takes the job first. |
| 3 | Two jobs are acquired in opposite orders after a skipped or rejected candidate. |
| 4 | A joined row stays stale after waiting for its parent. |
| 5 | Applying a limit before skipping locked rows hides the rest of the queue. |
| 6 | A bad first worker, part or dependency wins every scan. |
| 7 | Perpetual high priority or an unfortunate identifier starves a peer. |
| 8 | Five claimants serialize on one job and four stop looking. |
| 9 | Routing or returning from a wait makes a ready row usable without a wake. |
| 10 | A rollback or dropped wake leaves work until a sweep that only expires runs. |
| 11 | A due time passes silently, overrides a dependency or ignores its deadline. |
| 12 | A seat starts on a claim that subsequently rolls back. |
| 13 | An ambiguously committed claim is repeated and nobody owns the first run. |
| 14 | Renewal uses transaction time from before its wait. |
| 15 | The equality instant permits both renewal and expiry, or neither. |
| 16 | A sweeper expires a renewed row it read before waiting. |
| 17 | An old end updates a successor by part or worker instead of run. |
| 18 | A job ends with live runs whose parts can no longer move. |
| 19 | A different part door enters `working` without a run or leaves it with one. |
| 20 | A dependent starts while the result it uses is being taken back. |
| 21 | A final failure blocks descendants but misses, duplicates or misattributes its alert. |
| 22 | Provider retries, success, handover or outages count as worker failures. |
| 23 | Repair never clears the cap, or an ordinary retry clears it. |
| 24 | Two sweeps spend the final attempt twice. |
| 25 | One unavailable job prevents expiry elsewhere or advances a shared checkpoint incorrectly. |
| 26 | A short sleep crosses a nearly expired lease and counts as a failure. |
| 27 | A slow sweep forgives genuine deaths, including runs born after the gap. |
| 28 | A clock adjustment manufactures a death or revives stale authority. |
| 29 | A database restart is mistaken for a worker failure. |
| 30 | An old engine completes a claim after restart cleanup, or a second boot invalidates a new life. |
| 31 | A worker survives expiry and keeps spending alongside its replacement. |
| 32 | Another connection with the same login acts as a different runner. |
| 33 | Inactivation, a wrong seat, incorrect scope or a forged actor survives the authority check. |
| 34 | NULL, `MATCH SIMPLE` or three-valued checks disconnect an event, run, part or client. |
| 35 | A cascading event loses the causal run or identifies the wrong affected part. |
| 36 | A run closes with child work open and a failed provider's spend lost. |
| 37 | Repeated or late usage overwrites, disappears or counts twice. |
| 38 | Unpriced, partial, nonfinite or rounded amounts become known zero or false totals. |
| 39 | A provider error becomes a success, or a switch loses its reason. |
| 40 | Event sequence order masquerades as commit order, or a failed notification undoes state. |
| 41 | A previous function signature or grant remains usable after upgrade. |
| 42 | End or cost history can be changed twice, removed or bypassed with NULL. |
| 43 | A model call starts before its durable row or is retried after uncertain dispatch. |
| 44 | A process beats while its claim loop is dead and stranded work appears active. |

---

# PART 2 — Audit

## 2.1 Does the contract build what was asked?

**Only in part.** The following is the first requirements check, before the detailed attempted refutations.

| Binding requirement | Contract coverage | Verdict |
|---|---|---|
| P 56–76, 82–119. One chain, known actors, consistent scope, protected history | D2–9, §4, R/P/M | Partial. The job key works for part runs. The turn-run extension and child constraints need correction. |
| P 264–286. Current run, active agent, seat authority, job scope | D9–10, D18–19 | **Refuted.** A run lock cannot preserve all these facts. Finishing bypasses the active-agent check. |
| P 325–327, 339. Runs, attempts, tools, duration and cap | D4–7 | Partial. The distinction between run and provider attempt is sound. |
| P 350–358. One law, dependency checks and frozen ended jobs | D8, D15–17 | **Refuted.** The unconditional `working` invariant conflicts with terminal jobs. |
| P 362–374. Events, truthful state, wake and engine observations | D3, D7–8, D19–20 | Partial. Causal runs are carried correctly. Recovery and renewal observations are incomplete. |
| P 380–385. Atomic ownership and late workers | D10–17 | **Refuted.** Boot does not fence old workers immediately. |
| P 386–395. Capacity, runner, watcher and reporting | D22, §8 | Appropriate staged split, subject to the progress and dispatch findings below. |
| P 396–398. Silence, outages and the cap | D12–16 | **Refuted.** Sweep delay is treated as evidence of sleep. |
| P 401–412. Stop and cancellation | D22, §8 | Correctly deferred to stage 2 under B 44–49. The existing terminal-job semantics still bind now. |
| P 416–445. Provider rows, cost, failure and switch reason | D5, D18, §8 | **Refuted.** Concurrent calls make the inferred reason unreliable. |
| P 828–844. Real liveness and stranded work | D3–4, D12–14, §8 | Partial. A new beat can make the old engine's work look alive. |
| P 848–852. Every door write tells its job to look | D8, D19 | Partial. Renewal and recovery writes are missing. |
| P 870–876. Due occurrence, deadline, dependency and owner | D11, §8 | Partial. Eligibility and a reminder are conflated. |
| B 432–448. Piece 21's rows, wake, races and measurements | §5 | Partial. Lost and false wakes, several decisive interleavings and viable five-worker assertions are missing. |
| B 760, 769, 777, 783 and L 648. The inherited obligations | D5–19, §5 | Partial. The keys, signatures and cap path are present. Authority, outage and concurrency are incomplete. |
| CH 80–188, 338–384. Chain discipline and proof | §4–6, §8 | Largely compatible. The upgrade precondition and mechanical generation exception need to be explicit. |

I have kept the stage boundary. No finding asks piece 21 to build the full router, capacity manager, stop system, process supervisor, model carrier or booked-money ledger.

## 2.2 Blocking findings

### A1 — The engine's life is recorded but does not fence authority

**Claim.** S 186–188 says an earlier life's run becomes an outage's run from the moment `engine_start()` advances the life. S 354–355 says two engines under one login fence each other.

**Verdict: REFUTED.**

**Finding.**

1. Engine life 7 claims part P as run R.
2. `engine_start()` commits life 8.
3. No sweep has yet closed R.
4. A runner from life 7 calls `run_renew(R)`, `attempt_start(R, model)`, `call_start(R, tool)` or `run_end(R, 'done')`.
5. R is still open, belongs to the same service, and its job and agent remain valid.
6. Every condition listed in D10 or D15 can pass.

The old engine can submit a result, spend money or consume a loss that D13 assigned to an outage.

There is a second failure. `run_claim(lane)` and `engine_sweep()` do not receive the life of the engine calling them. A delayed call from the old process can enter after the restart and operate under the current life.

A second immediate restart makes this worse. Life 9 can begin before life 8 finishes clearing life 7.

**Evidence.** S 47–52, 61–62, 137–147, 151, 174–175, 179–205, 354–355. P 73–74 and 381–385.

The FK to `engines(principal_id)` proves that the engine exists. It says nothing about whether the run belongs to its current life.

**Correction required.**

- Give the engine loop a specific expected life which claim and sweep must present.
- Check `run.life = engine.life` on every worker operation that grants authority.
- Make the comparison stable against an overlapping `engine_start`. Specify the actual lock and its lifetime.
- Map an obsolete run to outage cleanup without accepting its result or counting a loss.
- Preserve the two late accounting operations, restricted to existing child rows.
- Specify restart versus in-flight claim, overlapping starts, two consecutive restarts, cleanup delays, and rollback outcomes.

The mechanism should allow independent jobs to progress. A shared lifecycle lock held behind an indefinitely blocked sweep would exchange one failure for another.

### A2 — `fn_run_may_act` promises more than its lock protects

**Claim.** S 146–147 says holding the run `FOR SHARE` means “what it answered stays true until the act is committed.”

**Verdict: REFUTED.**

**Finding.**

1. Session A begins `attempt_start` for R and obtains the run's shared lock.
2. Session B cancels or fails the job through `job_transition`.
3. B takes the job's row, writes its event and commits.
4. A commits its attempt after the job has ended.

Nothing in the standing job door requires B to lock R. The same issue arises when an agent is suspended, a model is banned or a tool grant is removed.

There is a direct error even without concurrency.

1. An active agent claims R.
2. The agent becomes suspended.
3. `run_renew` expressly ignores that status.
4. D15 accepts `run_end(R, 'done')` after checking the run's existence, ownership and current state.

The suspended agent can finish client work. It can also keep an unfinishable part alive indefinitely if the runner keeps renewing.

**Evidence.**

- P 270–272 requires the current run, an active agent and a seat allowed to perform the act.
- S 143–147, 179–183 and 202–205.
- [job_transition.sql](db/functions/job_transition.sql) lines 28–40 and 60–63 lock and change the job without locking its runs.
- `0012` lines 52–74 allow agent status and tool-grant changes.
- `0013` lines 58–69 allow model status changes.
- A foreign key's key-share lock does not prevent an update to a non-key status.

**Correction required.**

Define the precise instant when an operation is authorized.

An operation whose committed effect depends on a live job must acquire the required parent protection before the run, then reread the facts. Specify how mutable agent, role, model and grant decisions remain valid for the required interval.

For `done` and `failed`, require active, correctly seated authority. Give the service a separate cleanup outcome for a worker that lost authority. Decide how such a worker stops renewing and how its part becomes visible for reassignment.

A service may record historical spend after a loss of authority. That permission must never authorize new work.

### A3 — The lock order still admits a deadlock

**Claim.** D17 gives one order sufficient for every door in this piece and the later pieces.

**Verdict: REFUTED.**

**Finding.** Two sessions can observe exactly that table order and still deadlock through lock promotion.

| Step | Session A | Session B |
|---|---|---|
| 1 | Begin. Start an attempt on R. Hold `FOR SHARE` on R. | |
| 2 | | Begin. Start a tool call on R. Hold `FOR SHARE` on R. |
| 3 | Renew R. The update waits for B's shared lock. | |
| 4 | | Renew R. The update waits for A's shared lock. |

Neither transaction went backwards from part to job. Both tried to strengthen the same lock. PostgreSQL must break the cycle.

The same hazard exists inside two concurrent renewals if renewal reuses D10's shared-lock implementation before updating.

A separate cycle is possible when a later caller first acquires the run through the helper, then requests the job while an ending caller holds the job and waits for that run. D17 prohibits this sequence in principle. The public transaction boundary needs to make that prohibition usable.

**Evidence.** S 143–147, 179–185, 218–220. L 336–347. PostgreSQL 17's [row-lock conflict table](https://www.postgresql.org/docs/17/explicit-locking.html#LOCKING-ROWS).

**Correction required.**

- State which public calls may share a transaction.
- Require an operation that will update a run to take its write-strength lock first.
- Define the order for multiple runs, multiple jobs and child rows, including recovery's bulk update.
- Keep provider calls, tools and process operations outside SQL transactions.
- Require a guarded update or a fresh reread under the decisive lock.
- Add the lock-promotion case and its rollback variant to C.

### A4 — The sweep can stop the entire queue

**Claim.** One stuck job cannot stop another. S 166–167 explicitly promises this.

**Verdict: REFUTED.**

**Finding 1 — a busy job.**

1. J1 has an expired run.
2. A transaction holds J1.
3. J2 contains a free, ready part.
4. `engine_sweep()` answers `again` because its only expirable run belongs to J1.
5. The single claiming loop is instructed to sweep until `none` and to ask `again` immediately.

The loop can repeat indefinitely without calling `run_claim` for J2.

**Finding 2 — a busy run.**

1. A worker operation holds R `FOR SHARE`.
2. The sweep obtains the engine and job rows.
3. It waits for the write lock on R.
4. Other jobs can now wait behind the engine's own row.

The `woke` branch is broader still. It updates **every** open run of the current life. One blocked run can hold up all recovery.

**Finding 3 — repeated selection.** D14 does not specify which expirable run is selected, how a locked run is skipped, or how the sweep advances past a row that repeatedly fails.

**Evidence.** S 189–201, 218–220, 248–251 and 374. P 380 requires a periodic sweep. P 834 requires the claiming loop itself to beat.

**Correction required.**

Define a bounded sweep pass.

- Skip or bound waits on both the job and the run.
- Distinguish no expired work from expired work temporarily unavailable.
- Guarantee that claiming, due-time handling and the engine beat receive service between retries.
- Prevent a failed candidate from repeatedly blocking the same pass.
- Preserve the recovery decision for rows skipped during a wake.
- Do not hold an engine-wide exclusive lock while waiting indefinitely for a particular worker.

Test all three failures with unrelated runnable work present.

### A5 — The three timing numbers cannot distinguish sleep from failure

**Claim.** A three-minute lease, thirty-second renewal and two-minute gap in sweeps correctly distinguish a silent worker from sleep or engine downtime.

**Verdict: REFUTED.**

**Finding.** The arithmetic in S 199–201 is valid for one favorable schedule. Its inference about why time passed is invalid.

Assume the last sweep was at second 0 and a living worker last renewed at second −29. Its deadline is 151.

| Schedule | D14's result | Consequence |
|---|---|---|
| A 119-second sleep, immediate resumption | No recovery branch. 32 seconds of lease remain. | Normally survives if renewal receives CPU promptly. |
| A 120-second gap | No recovery branch. 31 seconds remain. | Only one second of margin beyond the nominal renewal interval. |
| A 121-second gap | `woke`. Deadline becomes 301. | Grace is granted even if the worker actually died. |
| Two 89-second suspensions, with sweeps at 89 and 178 before the worker gets CPU | Neither gap exceeds 120. At 178 the lease is lost. | Living worker charged for suspension. |
| Dead worker, checks at 121, 242 and 363 | Deadlines become 301, 422 and 543. | The dead worker can keep its part forever. |
| Healthy engine, sweeps delayed by contention, overload or a long transaction | `woke` | Genuine losses can be forgiven. |
| Engine dies after a worker had already expired but before the next sweep | Earlier-life rule assigns outage | An independently failed worker may escape its count. |
| Database is unavailable briefly, the process survives, connections return | Same life and potentially no gap over 120 | The rows cannot identify the interruption. |

There is a further race when a machine sleeps **during** a sweep, after the gap decision and before the expiry check. A later wall-clock sample can expire workers before recovery. PB 101–103 expressly leaves that schedule unverified.

The clock is also unspecified. PostgreSQL's `now()` and `CURRENT_TIMESTAMP` represent transaction start. A blocked renewal using either can set a deadline that is already stale when the renewal commits.

A forward clock change smaller than the recovery threshold can manufacture a loss. A backward change can extend work indefinitely or move `looked_at` and `renewed_at` backwards.

**Evidence.** S 179–201, 248–249, 265–271, 307–313. P 396–398 says “Time the engine itself was down or the machine asleep ... count toward no attempt.” PB 95 and 101–103.

The timing examples above were calculated against the contract's stated rule. They are not database measurements.

**Correction required.**

1. Separate a real worker renewal from recovery grace. A sweep must never forge a worker's last beat.
2. Define a server-time sample and the points at which it is taken after waits.
3. Define expiry at equality.
4. Give piece 33 a concrete recovery signal or protocol for a detected interruption, including database reconnection, before expiry is permitted.
5. Ensure a sweep already in flight cannot apply a stale classification after resume.
6. Give an uncertain gap an explicit disposition. Repeating uncertainty must raise a visible problem instead of indefinitely extending dead work.
7. Test a genuine death during a gap, consecutive short sleeps, delayed sweeps, clock changes, and both forms of database restart.

There is no SQL calculation that can reliably distinguish two histories producing identical timestamps and rows. This needs one precise agreement between the database and the engine.

### A6 — The central `working` invariant is false under the existing law

**Claim.** S 23–24 and 121–126 require a part to be `working` exactly while it has an open run.

**Verdict: REFUTED.**

**Finding.**

1. Claim P. It becomes `working` and R is open.
2. The job moves to `cancelled` or `failed`, both legal moves from `working`.
3. `run_end` or the sweep closes R as `job_ended`.
4. D16 expressly leaves P unchanged.
5. P is `working` forever, with no open run.

The other intermediate inconsistency also exists. Between the terminal job move and cleanup, the job has ended but R remains open. D14 does not even make a current-life, unexpired run on an ended job an immediate cleanup candidate.

**Evidence.**

- L 270–272, 315–316 and 615–616 freeze ended jobs' parts, including `working` ones.
- [part_transition.sql](db/functions/part_transition.sql) 44–45 refuses every move after the job ends.
- S 204–217 requires the frozen state.
- S 321 asserts the unconditional invariant in C.

Both sentences cannot hold after the same legal sequence.

**Correction required.**

Retain piece 20's freeze. State the invariant over **nonterminal jobs**.

On ended jobs, the part's status is historical. Its worker has no authority. Define when remaining runs are closed, make them eligible for cleanup immediately, and give the terminal-job rule explicit precedence over loss counting and recovery grace.

Require the screen and open-run counts to exclude terminal work. Add the exact sequence above to E and C.

### A7 — The claim's prescribed reread can violate its own ordering

**Claim.** D11 selects the first eligible part by global priority, due date, ready age and id, while skipping held jobs.

**Verdict: REFUTED.**

**Finding.** Let J1 and J2 already be working, with equal priority and due date.

| Part | Job | Ready event |
|---|---|---:|
| A | J1 | 1 |
| B | J2 | 2 |
| C | J1 | 3 |

1. Session X's ordered scan sees A, B, C.
2. Another session claims A and commits before X locks J1. The job itself remains `working`.
3. X's original join still selects J1.
4. Its fresh reread of J1 finds C.
5. D11 instructs it to take C.

B was ahead of C both before and after the concurrent claim. B's job was free throughout.

A second issue concerns `SKIP LOCKED`. Under READ COMMITTED, a row that matched an earlier snapshot can be locked and subsequently fail its recheck after a concurrent update. A joined locking query returning no result does not itself prove that the transaction holds no job lock.

The fallback rule at S 164 therefore needs more precision.

**Evidence.** S 151–170. L 336–347. PostgreSQL 17's [locking clauses](https://www.postgresql.org/docs/17/sql-select.html#SQL-FOR-UPDATE-SHARE) and [READ COMMITTED semantics](https://www.postgresql.org/docs/17/transaction-iso.html#XACT-READ-COMMITTED).

**Correction required.**

Choose and state one implementable ordering guarantee.

I recommend preserving the selected candidate's identity and ordering key. Lock only its job, re-evaluate the complete predicate under a fresh statement, and retry if the original candidate has disappeared or no longer qualifies. Do not silently substitute a different, lower-ranked part of that job.

Define the observation point for `nothing`. A global claim cannot guarantee that no concurrent transaction makes another row eligible after its observation.

The contract must also specify how the waiting fallback starts without previously acquired job locks, and how its one-second bound is enforced and restored.

### A8 — One open run does not yet prevent two live workers or duplicate dispatch

**Claim.** The ownership protocol prevents duplicate work and ensures a restart loses nothing.

**Verdict: REFUTED.**

**Finding 1 — ordinary expiry.**

1. A runner becomes unresponsive to the database while its seat continues working.
2. A healthy engine expires R.
3. P becomes ready and is claimed as R2.
4. A replacement seat starts.
5. The first seat resumes or completes work already in progress.

The index prevents two open database rows. It cannot terminate a process or recall a provider request.

The contract assigns old-seat cleanup at engine start, but the same danger exists at ordinary lease transfer.

**Finding 2 — dispatch and commit.**

- Starting a seat or a billable call before its start transaction commits can leave real work with no durable record after rollback.
- A committed claim whose response is lost can leave an open run with nobody responsible for it.
- Repeating a provider request solely because the outcome was lost can pay twice.

**Evidence.** P 381–385 and 417–420. B 541–545, 550–558, 579–586 and 595–601. S 171–173, 224–235, 350–355 and 373–377.

**Correction required.**

The database contract must hand the following requirements to 33, 37 and 39 explicitly.

- Commit claim before launching its seat.
- Commit a provider or tool start before permitting the corresponding external operation.
- Keep the durable operation identifier through dispatch and recovery.
- Reconcile uncertain dispatch before repeating it.
- Fence the previous runner and deal with surviving seat processes before starting a replacement for the same part.
- Make an unlaunched or abandoned committed claim recoverable.
- Never keep SQL row locks across provider I/O.

The existing outward-path rule handles certain outward effects. It does not settle duplicate provider spend or two live seat processes.

### A9 — A model switch loses its reason under concurrency

**Claim.** S 90–93 says two calls may overlap and that the reason for changing models is read from the previous attempt.

**Verdict: REFUTED.**

**Finding.**

One run contains the following attempts.

| Attempt | Start | End | Result |
|---|---:|---:|---|
| A | 10 | 30 | Failed, provider limit |
| B | 20 | 50 | Answered |
| C | 40 | 60 | Replacement for A |

The order by start and id is A, B, C. The previous attempt for C is B, which succeeded. A's failure is retained, but its relationship to C has disappeared.

Equal timestamps are worse. Random identifiers can reverse even the apparent order of calls.

**Evidence.** P 418–420 requires that “a failed primary's spend and the reason for the switch are never lost.” S 79–95 explicitly permits overlap. D18 has no causal argument.

**Correction required.**

Give a replacement attempt a durable relationship to the attempt it replaces, within the same run. Record a separate reason where the change was a deliberate choice rather than a failure.

An optional predecessor key, or an equivalent explicit call-chain identity, is sufficient. No full router is needed here.

Test interleaved calls, equal timestamps, two independent retries, a failed primary with spend, and a replacement whose own result fails.

---

## 2.3 Corrections required now

### B1 — Worker selection is incomplete across lanes and origins

**Claim.** D9 and D11 identify a legal worker for every candidate.

**Verdict: REFUTED.**

**Finding.** D11 requires an active agent and a principal for the `seat` lane. D9 also permits named agents on `machine` and `studio`. Those named agents can be suspended or have no principal.

There is a second ambiguity. For two agents with the same role, the least-loaded selection can assign the owner's `own` part to another agent or give a `called` part back to its owner.

An unnamed agent can also change roles after claiming. The run references only the agent id. Its tool check subsequently uses the part's role.

**Evidence.** S 137–142, 168–170, 231–233. L 108–115. `0012` lines 64–90. `0016` lines 60–68 and 202–204.

**Correction required.** Apply active status, principal existence and correct role to every named worker. Reserve service execution for explicitly unstaffed work. Require pieces 24 and 39 to pin or constrain the eligible worker for `own` and `called` origins. Preserve or recheck role authority for the run.

Define the actor of `broken`, including an ordinary loss below the cap.

### B2 — A shared login cannot identify a particular runner

**Claim.** D9 distinguishes ownership sufficiently, and S 94–95 says only the caller that made a call can end it.

**Verdict: REFUTED.**

**Finding.** Every connection authenticated as `os_engine` resolves to the same principal through [fn_actor.sql](db/functions/fn_actor.sql).

A runner possessing another runner's run identifier can renew or finish that run and start a model or tool operation against it. Possession of another child identifier also permits the first and final accounting report for that child. The same login can invoke `engine_start()`.

`run.not_yours` distinguishes services. It cannot distinguish two runners of this service.

**Evidence.** S 137–147, 224–233 and 354–355. CH 211–225. P 281–286 explicitly places the run binding in trusted runner code.

**Correction required.** State this trust boundary plainly. Keep the service login if desired. Bind run and child identifiers in trusted code inaccessible to generated model input, and keep the lifecycle operations outside the ordinary worker interface.

Add a same-login substitution case to piece 39. In piece 21, separately exercise a truly foreign service's run through a controlled fixture and the refusal of an ungranted login.

### B3 — The cap can be accidentally reset through the recovery handoff

**Claim.** The third counted loss stops the part until its owner gives it back.

**Verdict: REFUTED as a complete handoff.**

**Finding.** A capped part may have no dependencies or only completed dependencies. Piece 33 must find blocked parts whose dependencies are whole again.

If that recovery treats the capped root as an ordinary dependency block, `blocked → waiting` clears its counter. The part starts another three-loss cycle.

**Evidence.** S 102–107, 127–133 and 210–215. L 306–308 and 655. B 790.

**Correction required.** Hand piece 33 an explicit distinction between a cap block and a dependency block. Only an authorized return of the cap block may reset its counter. A public recovery path must not infer that authorization from healthy dependencies.

The existing `after` payload and counted-attempt columns provide enough information. A new status is unnecessary.

### B4 — A due reminder is being used as a scheduling prohibition

**Claim.** D11's interpretation of `wake_at` and `not_after` implements N.4.

**Verdict: REFUTED.**

**Finding.** P 870–876 defines a due occurrence that wakes an owner, including a job still waiting on something else. B 553–554 says it “wakes its owner once and advances nothing.”

D11 excludes every part of a job with a future `wake_at`. It can consequently stop work unrelated to the reminder.

There is an exact boundary error too. `0016` permits `wake_at = not_after`. Under “past” and “ahead”, no instant meets both strict inequalities.

Once `not_after` passes, a ready row remains ineligible. S 357 acknowledges that it raises nothing here.

**Evidence.** S 155–158, 357 and 374. `0016` lines 39–41 and 81–83. L 447–448.

**Correction required.** Specify whether each time is a reminder, an earliest permitted start, or a deadline for a particular occurrence. State inclusive boundaries, consumption and clearing. Require a durable owner disposition for a missed occurrence, a separate check of dependencies, and a rescan after downtime.

Piece 33 may implement the timer. Piece 21 must leave it a coherent interpretation.

### B5 — A permanently invalid candidate can stop later claims

**Claim.** The claim always progresses past an unusable part.

**Verdict: REFUTED.**

**Finding.** D11 checks status and worker availability. The standing transition law independently checks whether every dependency is done.

A high-priority ready row whose dependency was incorrectly attached after readiness can repeatedly enter the claim, fail `part.dependency_not_done`, roll back, and return to exactly the same queue position.

This is a defensive case already required by piece 20. Future needs and wait predicates produce the same hazard if the candidate filter and transition law diverge.

**Evidence.** S 155–173 and 370. L 157–159 and 505–514. [part_transition.sql](db/functions/part_transition.sql) 97–105.

**Correction required.** Give the claim a common complete eligibility predicate, rechecked after the job lock. Require a known invalid candidate to be skipped or isolated with a visible disposition. Do not turn arbitrary database errors into silent `nothing`.

Test an unusable first candidate followed by an independent valid candidate.

### B6 — The row contract leaves unacceptable unknowns

**Claim.** D3–7 provide complete constraints for the stored information.

**Verdict: REFUTED.**

**Finding.** The following details are missing or leave the test writer to infer what the database must refuse.

| Row | Gap | Required correction |
|---|---|---|
| `engines` | The relationship between start, observation and clock changes is unspecified. | Define how backward readings are treated. |
| `runs` | `life` has no stated positive check. `lease` has no stated finite check. | Require positive life and a finite, positive duration. |
| `runs` | The three initial times and the meaning of `renewed_at` on recovery are incompletely specified. | Define initialization and distinguish a worker beat from grace. |
| `runs` | The finish may precede the claim or be negative infinity. | Require finite times and a defined clock-adjustment policy. |
| `run_attempts` | There is no explicit finite start or end rule. | Require finite timestamps and meaningful ordering. |
| `tool_calls` | `run_id` is described as a key without an explicit type and `NOT NULL`. `started_at` lacks its full definition. | Specify `uuid NOT NULL` and `timestamptz NOT NULL` respectively. |
| `tool_calls` | Duration can become negative or indeterminate. | Specify the end/start relationship and unknown outcome treatment. |
| `parts` | New-row `attempts = 0` is inferred from the upgrade and examples. The cap's mutability is unclear. | State the birth values and who can ever change the cap. |

The standing guard `fn_fixed` prevents rewriting a filled end and entering an end in the future. It does not prohibit an end before the start.

**Evidence.** S 47–110, 288–293. [fn_fixed.sql](db/functions/fn_fixed.sql) 41–55. CH 132–138.

**Correction required.** Spell the missing constraints and give each negative case a named result. The NULL-specific requirements are listed in §2.8 below.

### B7 — Ending a child needs an atomic first-writer rule

**Claim.** A second attempt or call end always receives `run.attempt_over` or `run.call_over`.

**Verdict: UNVERIFIED.**

**Finding.**

1. Two sessions read the same open attempt.
2. Both decide they are the first reporter.
3. The first writes and commits.
4. The second continues after its wait.

A naive implementation can overwrite, receive a generic guard error, or succeed again with identical data and send a second look. `fn_fixed` alone cannot distinguish an identical repeated answer from the first.

The contract also needs to distinguish an unknown cost accompanying a final answer from an operation still awaiting its first accounting answer. D5 permanently freezes an ended attempt.

**Evidence.** S 86–95, 224–235 and 326–328. The existing guard compares stored values and rejects changes.

**Correction required.** Require a conditional update of an unfinished child or a write lock followed by a fresh read. Exactly one successful end and one look. The loser must receive the named refusal. Rollback by the first reporter must permit the second.

State how a later cost correction, if required, is recorded without rewriting history or charging twice.

### B8 — The liveness and wake contract is incomplete

**Claim.** The surface and the engine receive all necessary indications of work.

**Verdict: REFUTED.**

**Finding.**

- S 179–180 says renewal touches the run and no other row. N.2 requires every door write to notify its job's channel.
- D14 gives recovery grace to many runs without specifying how their surfaces learn what changed.
- A newly started engine can beat under the same login while earlier-life runs are still open. S 375–376 can show those dead seats as active.
- A worker's last real renewal can be overwritten by a bulk recovery if the meaning of `renewed_at` is left open.
- No door in the nine gives the engine a general state read of unclaimable ready work, due work and stranded waits. The engine has no direct table grants.

**Evidence.** P 373–374, 828–840 and 848–852. S 179–201, 234–236 and 374–376. CH 211–225.

**Correction required.** Specify the look policy for lease and recovery writes. Hand piece 33 the necessary read operation for its sweep obligations. Hand pieces 34–35 the precedence of terminal job, obsolete life and overdue beat, together with the actual worker renewal time.

A newly beating service must not resurrect the previous service's workers on the screen.

### B9 — The turn-run extension cannot be made as described

**Claim.** Piece 29 needs only to loosen `part_id` and add a check.

**Verdict: REFUTED.**

**Finding.** The stage's story includes a turn whose answering run opens a job. That run exists before the job.

S 58 requires both `job_id` and `part_id` to be non-null. Dropping only the second requirement leaves a mandatory job id. The composite FK also stops checking the job id once the part id is NULL under `MATCH SIMPLE`.

The helper assumes a part, a job and its topic. The tool check assumes a part's seat role. These assumptions cannot all hold for a run that answers the first turn.

**Evidence.** S 41–43, 58, 143–147, 231–235 and 372. P 856–858. B 523–526 and 595–599.

**Correction required.** Describe the actual extension for 29.

- A complete job-and-part pair, or a complete turn identity.
- A valid company and principal scope for the turn.
- The appropriate seat authority and notification topic.
- Opening, checking and ending a turn run without inventing a job.
- A key for the answering run and the delegated source message.

Keep the part-only requirement in the current table until 29. Make the future handoff accurate now.

### B10 — Several cases cannot establish what they claim

**Claim.** §5 provides a sufficient and executable set of cases.

**Verdict: REFUTED.**

**Finding.** Some cases are unreachable, some can pass without checking their stated property, and others require a contract decision that has not been made.

The full case-by-case list is in §2.9.

**Evidence.** S 281–340. B 437–447. L 505–529 and 552–557.

**Correction required.** Correct the case list before handing it to the test writer. In particular, separate the successful five-worker delivery trial from the legitimate exhaustion trial.

### B11 — Upgrade and expected-text obligations are incomplete

**Claim.** The upgrade is safe because no `working` row can stand before `0017`.

**Verdict: REFUTED.**

**Finding.** S 359 says “There is none: no door moved one before.”

Piece 20 has an owner-callable transition door. Its own law cases reach `working`. A populated 0016 database can legally contain such a row.

Applying 0017 without a precondition gives that part no open run. The new invariant fails immediately and no ordinary claimant can take it.

There is a second consistency issue. CH 345 requires hand-written expected changes. S 337–339 delegates mechanical lines to a generator. The generator is a reasonable and separately authorized improvement. Its precise exception needs recording in the chain discipline while preserving an independent expectation for behavior and permissions.

**Evidence.** S 337–340, 359 and 363–365. L 273–284, 348–355 and 505–507. CH 103–104, 338–371. R2 235–324.

**Correction required.**

- Refuse the upgrade explicitly if unsupported active rows stand, or provide an authorized conversion.
- Test the refusal with a real populated 0016 fixture and verify rollback.
- Specify the successful upgrade of ordinary rows and all three previous signatures.
- Record the limited mechanical-generation exception alongside the existing two-writer test discipline.
- Preserve separately reviewed grant, constraint, trigger and behavior expectations.

---

## 2.4 Older finding

### C1 — The carrier trial's locator is stale

**Claim.** BUILD 448 points directly to the applicable findings.

**Verdict: REFUTED.**

The relevant four findings are the consecutive items at PB 90–96, including the sleep ordering and lock ordering. BUILD directs the reader to the “last table but one”. R1 267 also identified this discrepancy.

**Correction required.** None in this audit. Correct the locator when BUILD is next updated.

---

## 2.5 Walking the operations in time

I grouped all **66 unordered pairs of the eleven operations**, including a second invocation of the same operation. The following tables use both possible orders for each group. The grouping was checked mechanically for missing pairs.

| Symbol | Operation |
|---|---|
| K | Claim |
| R | Renew |
| E | End a run |
| S | Sweep |
| B | Start an engine |
| A | Start a model attempt |
| M | End a model attempt |
| T | Start a tool call |
| D | End a tool call |
| J | Move a job |
| P | Move a part through another door |

### The READ COMMITTED rule used throughout

A new statement after a successful wait sees the preceding holder's committed state. If the preceding holder rolls back, the waiter must judge the earlier state.

A prior join, earlier variable or earlier statement does not acquire a new snapshot merely because the caller subsequently obtained a lock. A locking statement may re-evaluate the particular updated row while still operating with older joined facts.

An uncommitted newly inserted run or child may be invisible to a concurrent lookup. Its identifier must not be handed to another process before commit.

A refusal must roll back its changes, events and transactional notifications. Sequence numbers need not be returned.

### Claim and lifecycle operations

| Pair | What the two orders must produce |
|---|---|
| K / K | For one part, the first committed claim wins. The second rereads `working` and cannot claim it. If the first rolls back, the second may take it. For different parts of one job, the second must re-evaluate the remaining eligible set. |
| K / R, A, T | A newly claimed run becomes usable after commit. Earlier use may see no row. A previous run's renewal or start cannot reach the newly inserted run through a part-only lookup. |
| K / E | An end returning a part to ready is visible after commit. A claim arriving before that commit can have an empty scan and needs the committed wake or rescan. A stale end after K must address its own run and be refused. |
| K / S | The same rule applies to recovered work. Where sweep wins, the claimant obtains a new run. Where its transaction rolls back, there is no newly available part. Recovery must not modify the successor. |
| K / B | A claim committed before the new life belongs to the previous life. A delayed old claim after boot must be refused. **A1 leaves the latter possible.** An aborted boot must preserve the previous life. |
| K / J | A committed cancellation or wait before the locked reread disqualifies the part. A completed claim before cancellation leaves a terminal job with cleanup due. A rolled-back cancellation leaves the part claimable. |
| K / P | If the part is no longer ready after obtaining the job, retry. If its result or dependency changed, re-evaluate the candidate. A committed claim makes a competing direct move out of `working` subject to `part.run_open`. |

### Renewal, ending and sweep

| Pair | What the two orders must produce |
|---|---|
| R / R | Serialize updates on the run. The second must calculate its deadline after the wait. Rollback by either caller must not leave the other with an artificially older deadline. Shared-lock promotion creates A3. |
| R / E | First renewal can complete, then the end closes R. First committed end means renewal receives `run.not_current`. An aborted end permits renewal. |
| R / S | First committed renewal prevents a stale expiry. First committed expiry prevents renewal. The sweep must reread the deadline while holding the decisive run lock. |
| R / A, T | Starting an act under `FOR SHARE` can delay renewal. A renewal must not wait across an external call. A shared-lock upgrade can deadlock. |
| R / J | A terminal job committed before renewal must be refused. Job termination concurrent with renewal is insufficiently protected by a run-only lock. A2 applies. |
| R / P | A legitimate independent move on another part is compatible. A move of the running part must fail while R is open. The old run cannot be kept alive after a successful replacement. |
| E / E | The first committed end alone writes its outcome, count, event and alert. The loser receives `run.not_current`. An aborted first attempt leaves the run open. |
| E / S | The job and run locks serialize the result. A committed worker answer defeats expiry. A committed expiry defeats the worker's result. The earlier-life and terminal-job precedence must be stated. |
| E or S / A or T | A child admitted first may retain its row after the end. An end committed first prevents new child starts. The run lock can preserve this ordering, subject to the other missing authority locks. |
| E or S / J | First terminal job move means cleanup without changing any part or charging a loss. First worker completion can enable delivery. An expiry committed first can prevent delivery by making the part ready or blocked. |
| E or S / P | Only the ending operation may close R and ask for the corresponding transition. A competing direct move must reread the job and refuse while R remains open. If the end commits first, the other move is judged against the resulting status. |
| S / S | Two sweepers must never close or count one run twice. A prior committed renewal, cleanup or end disqualifies the candidate. A failed sweep must not advance the recovery checkpoint. |

### Engine start

| Pair | What the two orders must produce |
|---|---|
| B / R, E, A, T | A committed act from the old life may precede a boot. A committed boot must revoke later authority immediately. S currently does not enforce this. |
| B / B | The starts must serialize the first insert as well as incrementing an existing row. A second start invalidates the first life. An aborted second start leaves the preceding life valid. |
| B / S | If sweep commits first, its own classification stands. If boot commits first, the old sweeper must not act in the new life. A second boot during cleanup must preserve the distinction between all obsolete lives and the current one. |
| B / J, P | Life advancement need not move jobs or parts directly. It must nevertheless revoke the old runs' ability to move them before any worker action is admitted. |

### Child operations and the law

| Pair | What the two orders must produce |
|---|---|
| A / A, A / T, T / T | Two legitimate starts may coexist. Each has its own id, authorization and look. Their completion order must not invent a causal relationship. |
| A or T / J | A committed terminal job before the start must prevent admission. A committed wait can leave existing work running under D11's choice. A cancellation concurrent with a shared run lock exposes A2. |
| A or T / P | A direct removal of work from an open run is refused. A different part may move independently subject to the job protocol. |
| J / J | The second job move rereads the new job status and its wait. The original L law determines the valid transition. |
| J / P | Delivery waits for the part's committed result. Cancellation or failure first freezes the part. A rolled-back terminal transition allows the part move. |
| P / P | Same-job serialization protects joint dependencies, cascades and result withdrawal. Two final dependencies completed together must ready their child exactly once. |
| M or D / K, R, E, S, B, J, P | A legitimate late report may fill its existing unfinished child once. It must never renew, move work, authorize a check for a successor or affect another run. This remains true after either order and after a boot. |
| M or D / A or T | A child start must commit before its identifier is dispatched. Ending a different child is independent. A start that rolls back leaves nothing that can be ended. |
| M / M, D / D, M / D | Different children are independent. Two ends of the same child require exactly one successful writer. Rollback by the first must permit the second. B7 is the missing atomic rule. |

### The important triples

| Sequence | Required result | Present contract |
|---|---|---|
| Renew → sweep → successor claim | A committed renewal prevents transfer. After a successful transfer the old renewal is refused. | Sound if the deadline and state are reread under the correct lock. |
| Sweep → successor claim → old end | Successor unchanged. The late worker cannot submit its result. | Sound through the run identity after a committed ordinary sweep. |
| Start engine → old worker end → sweep | Old end refused. Run is recovered as outage. | **Fails A1.** |
| Old claim in flight → restart → second restart | No old process may acquire current-life authority. All obsolete runs remain identifiable. | **Fails A1.** |
| Attempt start → job cancellation → attempt commit | No newly committed authority against an ended job under D10's promise. | **Fails A2.** |
| Worker act holds run → sweep waits → another claim | Other job continues. | **Fails A4.** |
| Machine sleeps during sweep → worker resumes → expiry | Recovery precedes loss classification. | **Fails A5.** |
| Job cancellation → end → state reader | Frozen status shown as ended work, with no current worker. | **Fails A6's unconditional invariant.** |
| First claim changes A → next claimant rereads J1 → B remains free | B precedes lower-ranked C under the stated order. | **Fails A7.** |
| Old provider call → replacement run → late provider answer | Cost belongs to the old run once. No new work becomes authorized. | Correct intent. B7 requires atomicity. |
| Third loss → cascading blocks → automatic dependency repair | Cap root stays stopped until authorized return. | **B3 needs explicit protection.** |
| Two simultaneous child starts → both renew | No lock-promotion deadlock. | **Fails A3 under the permitted composition.** |

### Deadlock conclusion

The existing job-first rule remains valuable. It prevents the already demonstrated part-before-job cycle and protects same-job dependency moves.

It does not settle lock promotions, preexisting shared locks, multiple-run ordering, or an engine-wide recovery operation waiting on a worker. Those must be covered before claiming deadlock resistance.

The precise runtime behavior remains **UNVERIFIED** until the PostgreSQL trials below.

---

## 2.6 The queue that stands still

These are the states in which the engine must still make progress or tell the owner what prevented it.

| State | Required behavior | Current coverage |
|---|---|---|
| Part becomes ready | Transactional wake | D8 covers it. |
| Job becomes routed with ready parts | Wake | D8 covers it. |
| Job resumes from waiting | Wake | D8 covers it. |
| Claim moves routed job to working | No additional wake from that move | Correct. |
| Three parts become ready in one transaction | Identical notifications may coalesce. State scan finds all three. | W covers coalescing. |
| Transaction rolls back | No committed wake or work | W covers it. |
| Notification is lost | Periodic state scan still claims the part | Missing at 21 despite B 439. |
| Notification is false | No state change or model call | Missing at 21. |
| Event numbers commit in reverse order | State scan sees both | W covers the intended result. |
| Listener connects after a commit | Commit `LISTEN`, scan current state, then wait | No precise reader case. |
| All candidate jobs are busy | Bounded retry, no false empty queue | D11's intent is correct. Lock details are incomplete. |
| First job is busy, another job is free | Take the free job | K/C cover the basic case. |
| First candidate repeatedly fails the law | Continue to other work and expose the fault | Missing. |
| A sweep candidate is busy | Other sweeps, claims, beats and timers continue | Missing. |
| Recovery encounters a shared-locked run | No engine-wide stall | Missing. |
| No matching agent or principal | Visible standing condition with later rescan | Deferred to 33, which needs a read path. |
| Agent becomes eligible again | State rescan or explicit wake | No complete handoff. |
| An active job has an overdue reminder | Wake owner once and apply the occurrence rules | Partly specified. |
| Deadline has passed | Return the occurrence unfired and expose it | An alert is mentioned, disposition is incomplete. |
| Cap reached | Exactly one alert, no automatic requeue | Correct immediate path, incomplete recovery handoff. |
| Higher-priority work continuously arrives | Lower-priority work may starve under the stated choice | Disclosed and assigned to stage 2. |

One platform qualification matters. PostgreSQL can fail a transaction **at commit** if the notification queue is full. A committed notification is only a hint, but notification infrastructure can also prevent the state transaction from committing. The engine must treat an unsuccessful or ambiguous commit as a recovery problem before dispatching anything.

### Can the claim actually be written?

**Verdict: STANDS AFTER ATTEMPTED REFUTATION, with the ordering correction in A7.**

PostgreSQL 17 permits an ordered joined selection that locks the job alone.

This is the relevant shape for an isolated, eligible machine-lane fixture.

```sql
SELECT j.id AS job_id, p.id AS part_id
FROM os.jobs AS j
JOIN os.parts AS p ON p.job_id = j.id
WHERE p.status = 'ready'
  AND p.lane = 'machine'
  AND j.status IN ('routed', 'working')
ORDER BY j.priority DESC,
         j.due_at ASC NULLS LAST,
         p.status_event_id,
         p.id
LIMIT 1
FOR NO KEY UPDATE OF j SKIP LOCKED;
```

The full query must include the complete worker, time and other eligibility conditions. This example deliberately isolates the locking question.

The contract must require the following operational details.

1. `OF j` is essential. Locking both joined relations defeats the job-first protocol.
2. Do not reduce the queue to one preliminary candidate before applying the skip behavior.
3. Use a fresh statement under the job lock to judge the selected candidate and the prior holder's changes.
4. Keep a failed candidate from leaving hidden locks behind before the waiting fallback.
5. Distinguish no candidate from locked or changed candidates.
6. Treat `lock_timeout` as a limit on each lock acquisition. It is not, by itself, a one-second elapsed-time limit on an entire procedure.
7. Restore the caller's setting on success, refusal and timeout.
8. Define the lock acquired for the engine life before waiting for a job.
9. Keep the ordered selection compatible with future needs checks and grants.

A particularly simple alternative is to read ordered candidate identities without locking parts, probe stable job keys individually and acquire only the first successful job lock. Revalidate that candidate. A rejected probe must leave the transaction in a state that can safely continue or return `again`.

No new queue system is required.

---

## 2.7 The law and the nine doors

### The law's changes that stand

**Verdict: STANDS AFTER ATTEMPTED REFUTATION.**

The following decisions should remain.

- A fresh run represents a fresh taking of a part.
- One partial unique index prevents two open runs for the same part.
- The run's composite key reaches the same job and part.
- A claim opens its run before moving the part to `working`, in the same transaction.
- Ending closes the run before moving the part out of `working`, in the same transaction.
- The cap is applied at `working → blocked`, without inventing a `ready → blocked` transition.
- The cap's alert names the requested block's event. The dependency blocks behind it do not each raise an alert.
- A dependency event carries the causal run of the requested move.
- A run-to-event FK must not require the event's affected part to equal the run's part.
- Attempt count increases on `lost` and `broken`. Normal completion, a judged failure and an outage do not consume those retries.
- A model retry does not increase the part's failure count.

These conclusions rely on the transition doors remaining the sole writers and the ending helper checking the locked run again before closing it. The terminal-job exception in A6 remains necessary.

### Authority and acts after an end

| Door | What must be established | Audit |
|---|---|---|
| `engine_start` | Known engine service, serialized creation or increment, immediate invalidation of prior lives | A1 |
| `engine_sweep` | Current engine life, bounded access, fresh run and job judgment, exact classification | A1, A4, A5 |
| `run_claim` | Current engine, valid lane, complete candidate and worker authority | A1, A7, B1 |
| `run_renew` | Own current run, valid life, job disposition, protected time sample | A1–A3, A5 |
| `run_end` | Own current run, permitted worker answer, service cleanup where needed | A1, A2, A6 |
| `attempt_start` | Current authorized worker, active model, committed row before dispatch | A1, A2, A8 |
| `attempt_end` | Own service, existing unfinished attempt, historical accounting only | B2, B7 |
| `call_start` | Current authorized worker and tool grant applicable to that seat | A1, A2, B1 |
| `call_end` | Own service, existing unfinished tool row, historical result only | B2, B7 |

I support allowing the last two accounting operations after the parent run ends. Losing a worker does not make the provider's cost disappear.

The contract needs to say equally clearly that these late rows cannot become proof of work by a successor. In particular, a late successful check must remain bound to its original run and artifact version when pieces 26 and 40 consume it.

### The message and signature rules

The three changed law signatures at S 114–119 are correctly placed. Their old signatures must be removed with `DROP FUNCTION IF EXISTS` in 0017, as CH 103–104 requires.

The contract should freeze the exact parameter and result types for all new functions before the test side begins, including the columns of `fn_run_may_act`, the meaning of `became` for terminal cleanup, unused NULL fields, `run_renew` and the return type of `call_start`.

D21 provides a useful general refusal order. It needs individual decisions for absent model, tool, attempt and call ids, an unstarted sweep, terminal-job precedence and malformed late reports.

There is also a future logging conflict. S 232 refuses an ungranted tool and §5 expects refusals to leave nothing. B 599 requires every tool call to leave a row. Piece 39 must distinguish an attempted unauthorized invocation from an authorized tool execution and record the refusal through a non-raising outer operation where a record is required.

---

## 2.8 The rows and the NULL checks

PostgreSQL accepts a `CHECK` expression that evaluates to NULL. An FK does not imply `NOT NULL`. The following are the exact logical requirements the writer and test writer must share.

| Condition | Required interpretation |
|---|---|
| Engine life | Non-null and positive. |
| Run identifier, job, part, sequence, opener, life and lease | Non-null. Positive life and sequence. |
| Run agent | NULL only for explicitly service-worked parts. |
| Claim and renewal times | Non-null and finite. |
| Lease | Positive and finite. A three-minute duration must mean elapsed minutes. |
| End and outcome | Both absent or both present, with a recognized outcome. |
| Attempt parent and model | Both non-null, both valid keys. |
| Tool parent and tool | Both non-null, both valid keys. |
| Attempt and tool start | Non-null and finite. |
| Failed attempt | A failure code exists exactly for `failed`. |
| Tool failure | A failure code exists exactly for `refused` or `failed`. |
| Open attempt or call | No final outcome, failure or final spend. |
| Tokens | Each observed count is nonnegative. NULL means unobserved, zero is real. |
| Cost and currency | Both absent or both present. Positive, finite cost and a valid three-letter currency. |
| Part counters | Non-null, `cap > 0`, `0 <= attempts <= cap`. |
| Event run | Optional valid run. Exact job/part equality is deliberately not required. |
| Ended rows | Immutable end, outcome, failure, spend and other final fields, including unchanged-value replay handling at the door. |

Useful examples of null-safe expressions for the contract's intended semantics are:

```sql
(ended_at IS NULL) = (outcome IS NULL)
```

```sql
(failure IS NOT NULL) = ((outcome = 'failed') IS TRUE)
```

```sql
(failure IS NOT NULL) =
  ((outcome IN ('refused', 'failed')) IS TRUE)
```

```sql
(cost IS NULL AND currency IS NULL)
OR
(cost IS NOT NULL AND currency IS NOT NULL
 AND cost > 0 AND cost < 'Infinity'::numeric
 AND currency ~ '^[A-Z]{3}$')
```

The upper bound on the numeric value matters. PostgreSQL sorts numeric `NaN` above ordinary numeric values and positive infinity. Testing `cost > 0` alone admits it.

These are requirements for the eventual expressions. No SQL for piece 21 exists yet, so I am not claiming an unseen implementation contains any particular faulty expression.

### Future compatibility

| Later piece | What must fit the current contract |
|---|---|
| 22 — desk | An authorization answer with stable job, part and acting principal, held for the authorized operation. |
| 23 — memory | The same current-run check for agent proposals and the master's authority. Add this to S 369's handoff. |
| 24 — birth | Initial counter and cap, ownership constraints, and the same needs condition on every transition into working, including resumption. |
| 25 — screening | A screening part that needs a model must be able to obtain a run under the routing sequence. |
| 26 — artifact | A tool check must be able to name its immutable version and its result. |
| 27 — approval | The pause outcome must close the worker's run without consuming a loss. The request remains bound to the current run. |
| 28–29 — messages and turns | Source-message delegation, jobless answering runs and their authority. B9 applies. |
| 30–31 — office and paper story | A genuine check-tool result, retry and handover-compatible law, with the same ownership checks. |
| 32–33 — wall and engine | Safe seat death, launch boundary, recovery detection, queue progress and full state reads. |
| 34–36 — liveness and screen | Obsolete life and terminal job recognized before presenting working seats. Real last renewal retained. |
| 37 — model | Switch causality, provider outcome mapping, subscription quota, carrier usage, brain and effort, and `stub` identity. |
| 38 — context | Stable run identity for usage observations, with unknown distinguished from zero. |
| 39 — runner | Code-bound identities, no cross-run substitution, authorized execution and refused invocation records. |
| 40 — quality and handover | Original run and artifact evidence, checker independence and successor-only authority. |
| 41–42 — executor and intake | No row lock carried across external work. Durable receipt and deduplication remain their responsibilities. |
| 43–45 — trials and verdict | Idle-call count, failed spend and real per-part cost must remain measurable from the rows. |

`run_attempts` needs a switch relationship now. Subscription quota and the carrier's additional usage details can arrive through an attempt-keyed extension at 37. The contract should name that path instead of implying that four token counts and a cash amount describe every carrier's spend.

---

## 2.9 Audit of the cases

**Verdict: REFUTED as a complete test contract.**

| Case | Finding | Correction required |
|---|---|---|
| R, S 288–293 | No explicit negative cases for NULL tool parent, missing start, open row with failure, currency alone, reversed times, infinite duration or nonpositive run life. | Add one case per independent rule. Include `NaN` and both infinities. |
| W, 295–300 | Piece 20's existing cases do not all remain reachable through ordinary claim and end operations. | Name the owner fixtures allowed for isolated law cases. In particular, a requested `working` with a deliberately broken dependency and the direct `working → waiting` law pair. |
| W | Reverse commit and notification coalescing do not prove lost-wake or false-wake recovery. | Add committed LISTEN, disconnect, state rescan, and false notification cases. |
| K, 302–305 | “Each key alone deciding” is impossible for the final part id. | `status_event_id` of a legitimately ready part is already unique because the event belongs to that part. Remove the impossible behavioral tie case or prove the final ordering term structurally. |
| K | No exact observation point for `nothing`, or stale global ordering case. | Add the J1/A, J2/B, J1/C schedule from A7. |
| K | No high-ranked permanently invalid candidate followed by valid work. | Add B5's poisoned candidate and forward progress assertion. |
| E, 307–313 | Testing 119 and 121 seconds alone cannot establish the classification. | Test equality, repeated short gaps, actual worker death, delayed sweeps and clock discontinuities. |
| E | “A job cancelled under a run ... the sweep closes it” is insufficiently specified. | Test an unexpired run, both orders with expiry, historical `working` and no counted loss. |
| E | No suspended-worker end after a successful claim. | Require the named refusal or designated service cleanup. |
| C, 315–318 | Only one start-versus-claim race. | Add delayed old-loop claim and sweep, `start → old end`, overlapping starts, second restart and rollbacks. |
| C | No simultaneous renewals or shared-lock promotion. | Add those exact barriers and require forward progress. |
| C | No held-run recovery with a free unrelated job. | Test the blocked sweep, bulk grace and independent claim together. |
| C, 319–324 | Seeded `broken` and silence can legally reach three losses on a mandatory part. The final assertion still requires delivery. | Separate successful delivery with bounded losses from a cap-exhaustion scenario, or explicitly script an authorized repair before requiring delivery. |
| C | A seventh session reading later cannot prove no claimant said `nothing` when another row was free at the earlier observation. | Use controlled barriers with independently known candidates for the exact stock-at-claim property. |
| C | Several independent read statements can themselves observe different commits. | Evaluate the invariant in one query or an appropriate observer snapshot. |
| C | “Each done part with one done run” is false after legitimate rework and resubmission. | Scope that assertion to a trial without rework or count the correct work generation. |
| C | Five workers and seeded chance do not force the important interleavings. | Retain the stress trial beside deterministic, individually reachable schedules. |
| S, 326–328 | No simultaneous two-end race or repeated identical end. | Assert one winner, one named refusal, one look, plus first-writer rollback. |
| S | No interleaved model switch or same-start-time case. | Add A9's actual causal counterexample. |
| S | “Another service's” cannot reach `run.not_yours` merely by using an ungranted login. | Create a controlled foreign-service run and call through the granted engine login. Test ACL refusal separately. |
| P, 330–331 | “No login reads a table” is too broad. The engine already has clock rights, and the bench auditor reads tables. | Scope the assertion to runtime access to the relevant `os` tables. Include the intended owner and auditor exceptions. |
| P | No explicit case reaches the missing principal through a granted door. | Give the case an isolated controlled fixture. |
| L, 333–335 | The exclusive-writer checks do not prove the life fence, authority predicate or correct outcome assignment. | Use behavioral cases for those properties. Keep planted controls for source restrictions. |
| M, 337–340 | The populated upgrade example omits a preexisting live row and inserted fixtures that now need explicit counters. | Cover successful backfill, unsupported active state, rollback, old signatures, all affected fixture inserts, and a second chain run. |

D24's decision not to install a model-checking tool is reasonable. Its reason that the interleavings are few does not survive this audit. The deterministic cases above provide useful coverage without adding another tool.

---

## 2.10 Every marked choice

| Decision | Choice | Verdict |
|---|---|---|
| D3, S 51–52 | Integer life instead of timestamps | **STANDS AFTER ATTEMPTED REFUTATION.** It is the right identity mechanism once its enforcement is added. |
| D6, S 99–100 | Tool calls belong to runs | **STANDS AFTER ATTEMPTED REFUTATION.** It fits a session spanning multiple provider calls. Preserve the later artifact and check linkage. |
| D7, S 105 | Three counted losses | **STANDS AFTER ATTEMPTED REFUTATION.** Suitable as the stated initial choice. The governing distinction is that losses are counted after failed ownership, never as a turn or spending limit on running work. |
| D11, S 157–158 | No new work while the job waits | **STANDS AFTER ATTEMPTED REFUTATION** for the thin story. Existing runs may finish, and a valid resume must wake the engine. |
| D11, S 159–161 | Priority, due date, oldest ready event, id | **REFUTED as implemented by the prescribed reread.** The policy itself is reasonable. A7 applies. A smaller event id is an explicit ordering convention, not a measure of commit time. |
| D12, S 181–183 | Expired but unswept runs may renew and finish | **STANDS AFTER ATTEMPTED REFUTATION** for exclusive database ownership, provided the engine life remains current and the first decisive lock wins. It must be documented as the exact expiry interpretation because P 396 and B 434 otherwise suggest expiry itself ends authority. |
| D20, S 237–239 | No new event word | **STANDS AFTER ATTEMPTED REFUTATION** for claim, finish, recovery and cap transitions. The run row carries the outcome. Terminal cleanup and non-event looks still require explicit treatment. |

The choice of three losses deserves one qualification. P 1279 identifies B75 as the cap's source. The specified materials do not establish three as the CEO's chosen permanent policy. It should remain the trial's initial engineering value.

---

## 2.11 R1 §3 — all twelve conflicts

| R1 issue | Decision or unresolved matter |
|---|---|
| C1 — Two meanings of attempt | **Decided.** D1, S 35–40. One run per taking, one provider attempt per call. |
| C2 — Runs without parts | **Partly decided.** D2, S 41–43. The proposed extension is insufficient for a jobless answering run. B9. |
| C3 — Cost column versus cost row | **Decided.** D5 and S 29, 379. Amount and currency now, booked cost in stage 2. |
| C4 — Capacity and stop | **Decided at the right stage.** D22 and S 374, 379. Stage 1's one-loop window check remains 33's. The exact fair lock belongs to stage 2. |
| C5 — Cap at the next claim versus the present loss | **Decided correctly.** D16, S 213–214. Block at the counted loss through the existing `working → blocked` transition. |
| C6 — Alert's event | **Decided correctly.** D8, S 127–128. The requested block's own event carries the alert. |
| C7 — Which downtime counts | **Decision made, refuted.** D13–14 cannot reliably identify the interruption. A5. |
| C8 — Current attempt at later doors | **Partly decided.** D10 and S 369. The helper is appropriate, its promised protection is incomplete, and the memory handoff is omitted. |
| C9 — Database outage case versus process outage case | **Partly decided.** E/C and S 374. Piece 21 must settle durable classification. Piece 33 must prove the real process interruption and recovery signal. |
| C10 — `NOTIFY` versus `pg_notify()` | **Decided correctly in principle.** D23 uses the literal statement. No new function grant is needed for a function it never calls. T-a must verify the definer path. |
| C11 — Trial locator | **Older issue.** PB 90–96 contains the applicable findings. BUILD's locator remains wrong. |
| C12 — Cap versus no turn cap | **Compatible.** D4 and D16 charge completed loss events. A running job is never stopped merely for turns, tokens or cost. |

## 2.12 R1 §3 — all twenty-five questions

| # | Answer in the contract or remaining decision |
|---:|---|
| 1 | D1, D3–4 define run, engine, life, lease and counted outcome. A1 requires real life enforcement. |
| 2 | D7 chooses 3, stored on the part. Its initial value and mutability need explicit treatment. |
| 3 | D11–12 choose 180 and 30 seconds. **Clock and time-sampling points remain open.** |
| 4 | D13–14 choose engine life and gap. **The proposed classification fails A5.** |
| 5 | D14 gives grace before ordinary expiry. **A sweep already in progress and actual sleep/reconnect detection remain open.** |
| 6 | D4 and D16 distinguish `failed`, `broken`, `lost` and `outage`. The provider-down classification is handed to 37. |
| 7 | D9 chooses `os_engine`. Same-login runner authority needs B2's explicit limit. |
| 8 | D8 puts literal `NOTIFY os_wake` in the transition doors, with no payload. |
| 9 | D11 chooses the job first with a fresh reread. A7 requires a safe treatment of the failed probe and original candidate. |
| 10 | D11 chooses priority, due date, ready event and id. A7 applies. |
| 11 | D8 gives the alert to the requested `part.blocked` event and adds the run argument. |
| 12 | D7–8 reset after `failed`, `blocked` or `done` returns to `waiting`. Automatic recovery must preserve a cap block. |
| 13 | D4 and S 378 defer the handover end word to 40. **Whether handover closes the old run and opens a fresh, uncounted claim needs an explicit sentence.** |
| 14 | D4–6 name the current outcome vocabularies. More detailed provider classifications remain 37's. |
| 15 | D5 supplies four token fields. S 271 and 377 expressly defer carrier meanings. Preserve full provider usage, unobserved values and quota. |
| 16 | D6 puts the tool call on the run and assigns the version column to 26. |
| 17 | D10–11 check active seats. **D15 and named non-seat workers are incomplete.** |
| 18 | D12 borrows the terminal-job refusal from D10. The concurrent job-end case requires A2. |
| 19 | D15–16 perform completion through the law. S 378 assigns the quality gate inside `run_end`. Artifact hand-in and final completion still need a clear atomic relationship in 26 and 40. |
| 20 | D20 uses existing transition events. The additional looks for renewal and recovery remain missing. |
| 21 | D8 adds the run to `job_transition`, as required. |
| 22 | D3–7 define fixed, ended and kept data. Scope through the job is sound for part runs. B6 and B9 remain. |
| 23 | BUILD 447's comparison instruction is a build-record obligation. D26 refers to that arrangement but does not say how the one-sentence result is recorded. Keep this with the lead's comparison, outside the database protocol. |
| 24 | C 319–324 requests elapsed time, claims per second and the 500-part failure. Specify a reproducible fixture, the start/end of measurement and the result recorded. No invented performance threshold is needed. |
| 25 | D24 explicitly declines the additional model-checking tool. The decision can stand once the deterministic race cases are corrected. |

---

## 2.13 PostgreSQL 17.6 checks required before implementation is trusted

**Verdict: UNVERIFIED.** There is no database in this assignment. None of the following is presented as an executed test.

These statements are for the existing disposable bench. Use separate actual `os_engine` connections for public doors. `O` means the authorized owner fixture connection. The `:'name'` expressions are psql variables containing the fixture's committed UUIDs.

### T-a — Statement `NOTIFY`, privileges and coalescing

On the disposable instance, let the privileged setup remove PUBLIC's access to the notification function as in the standing closed-platform case.

```sql
REVOKE EXECUTE ON FUNCTION pg_catalog.pg_notify(text,text)
FROM PUBLIC;
```

Listener connection:

```sql
LISTEN os_wake;
SELECT 1;
```

Owner connection, with three independent waiting parts that may become ready:

```sql
BEGIN;
SELECT os.part_transition(:'p1', 'ready', :'actor', NULL);
SELECT os.part_transition(:'p2', 'ready', :'actor', NULL);
SELECT os.part_transition(:'p3', 'ready', :'actor', NULL);
COMMIT;
```

Check one notification and three ready rows. Repeat on fresh rows with `ROLLBACK`. Check no committed notification.

Then send a false wake without changing state.

```sql
NOTIFY os_wake;
```

The engine must reread state and start no work. Disconnect the listener, commit another ready move, reconnect, commit `LISTEN`, and scan before waiting. The committed part must be found without requiring a second notification.

### T-b — Ordered selection, busy jobs and stale candidates

Session A:

```sql
BEGIN;
SELECT id
FROM os.jobs
WHERE id = :'j1'
FOR NO KEY UPDATE;
```

Session B executes the ordered locking query from §2.6.

With J1 held and J2 free, B must reach J2. With only J1 eligible, the implemented claim must return `again` after its specified bounded path.

For the stale-candidate test, use a barrier after candidate enumeration. Claim the first part of J1 in the other connection, commit it, and release the barrier. A subsequent job-local reread must not silently bypass the higher-ranked J2 part.

### T-c — Lock bound and restoration

On the engine connection with the only candidate's job held elsewhere:

```sql
BEGIN;
SET LOCAL lock_timeout = '7s';
SHOW lock_timeout;
SELECT clock_timestamp();
SELECT * FROM os.run_claim('machine');
SELECT clock_timestamp();
SHOW lock_timeout;
ROLLBACK;
```

Measure elapsed time at the client as well. Repeat with the caller's original setting at `0`, `100ms` and `7s`. Verify the original setting after a timeout, a successful claim and an ordinary refusal.

### T-d and T-e — Trigger and result definitions

Owner connection after the proposed schema and functions exist:

```sql
SELECT c.relname, t.tgname, t.tgenabled,
       pg_get_triggerdef(t.oid, true)
FROM pg_catalog.pg_trigger AS t
JOIN pg_catalog.pg_class AS c ON c.oid = t.tgrelid
JOIN pg_catalog.pg_namespace AS n ON n.oid = c.relnamespace
WHERE n.nspname = 'os'
  AND c.relname IN
      ('engines', 'runs', 'run_attempts', 'tool_calls')
  AND NOT t.tgisinternal
ORDER BY c.relname, t.tgname;
```

```sql
SELECT p.proname,
       pg_get_function_identity_arguments(p.oid),
       pg_get_function_result(p.oid),
       p.prosecdef,
       p.proconfig
FROM pg_catalog.pg_proc AS p
JOIN pg_catalog.pg_namespace AS n ON n.oid = p.pronamespace
WHERE n.nspname = 'os'
  AND p.proname IN
      ('engine_start', 'engine_sweep', 'run_claim',
       'run_renew', 'run_end', 'attempt_start',
       'attempt_end', 'call_start', 'call_end',
       'fn_run_may_act', 'fn_run_over',
       'fn_event', 'job_transition', 'part_transition')
ORDER BY p.proname;
```

Verify the `WHEN (old.ended_at IS NOT NULL)` predicate, `ENABLE ALWAYS`, one signature per function, exact result columns, the definer setting and the house search path. Compare the resulting snapshot using the real chain proof.

### T-f — Connection capacity

```sql
SHOW max_connections;
SHOW superuser_reserved_connections;
SHOW reserved_connections;

SELECT backend_type, count(*)
FROM pg_catalog.pg_stat_activity
GROUP BY backend_type
ORDER BY backend_type;
```

Reserve sufficient space for the five workers, sweeper, observer, lock-barrier connections and the platform's existing processes. This is a measurement, with no result assumed here.

### T-g — Sleep and expiry

For a fresh fixture with one open run, emulate a skipped sweep and a nearly elapsed lease from the owner connection.

```sql
BEGIN;
UPDATE os.engines
SET looked_at = clock_timestamp() - interval '119 seconds'
WHERE principal_id = :'engine';

UPDATE os.runs
SET lease_until = clock_timestamp() + interval '32 seconds'
WHERE id = :'run';
COMMIT;
```

Engine connection:

```sql
SELECT * FROM os.engine_sweep();
```

Repeat on fresh fixtures with the following owner-side values.

| Age of `looked_at` | Remaining lease | Purpose |
|---:|---:|---|
| 119 seconds | 32 seconds | Just under the bound |
| 121 seconds | 30 seconds | Just over the bound |
| 89 seconds | −27 seconds | A second short interruption |
| 121 seconds | −1 second | Real worker death mixed with a gap |
| −60 seconds | 180 seconds | Backward wall-clock observation |

After each, read:

```sql
SELECT r.id, r.life, e.life AS engine_life,
       r.renewed_at, r.lease_until, r.ended_at, r.outcome,
       p.status, p.attempts, p.cap
FROM os.runs AS r
JOIN os.engines AS e ON e.principal_id = r.opened_by
JOIN os.parts AS p ON p.id = r.part_id
WHERE r.id = :'run';
```

A real machine suspension, frozen engine and seat, reconnecting database, and suspension of a sweep between its two relevant decisions remain separate process trials. Moving timestamps alone cannot establish those results.

### Additional decisive checks

**Restart before cleanup**

Engine A obtains a committed run R. Engine B then executes:

```sql
SELECT os.engine_start();
```

Before any sweep, use separate fresh fixtures for each of the following operations from A.

```sql
SELECT os.run_renew(:'run');
SELECT os.attempt_start(:'run', :'model');
SELECT os.call_start(:'run', :'tool');
SELECT os.run_end(:'run', 'done');
```

All new authority from the obsolete life must be refused. Repeat after two starts, and after rolling back the newer start.

**Shared-lock promotion**

Engine A:

```sql
BEGIN;
SELECT os.attempt_start(:'run', :'model');
```

Engine B:

```sql
BEGIN;
SELECT os.call_start(:'run', :'tool');
```

Then issue this concurrently on both:

```sql
SELECT os.run_renew(:'run');
```

Observe the wait graph from the observer connection.

```sql
SELECT pid, wait_event_type, wait_event, pg_blocking_pids(pid)
FROM pg_catalog.pg_stat_activity
WHERE datname = current_database()
  AND wait_event_type = 'Lock';
```

A protocol admitting both transactions as written risks `40P01`. After correction, the permitted transaction composition must complete without that cycle.

**Terminal job**

With a committed active run, the owner invokes:

```sql
SELECT os.job_transition(
    :'job', 'cancelled', :'actor', NULL, NULL
);
```

Then the engine invokes:

```sql
SELECT os.run_end(:'run', 'done');
SELECT * FROM os.engine_sweep();
```

Inspect the part, run and job together. The part must retain its historic status, the run must have no current authority, and no loss may be charged.

**Simultaneous cost reports**

Two engine sessions execute the following against the same open attempt, first with matching and then with different amounts.

```sql
BEGIN;
SELECT os.attempt_end(
    :'attempt', 'failed', 'provider_limit',
    100, 8, 0, 0, 0.015, 'USD'
);
```

Commit the first while the second waits. Require one stored amount, one successful answer, one look and one `run.attempt_over` refusal. Repeat with the first session rolling back.

**NULL and nonfinite semantics**

```sql
SELECT
    (NULL::text = 'failed') AS unknown_comparison,
    ('NaN'::numeric > 0) AS nan_passes_positive,
    ('Infinity'::numeric > 0) AS infinity_passes_positive,
    ('NaN'::numeric < 'Infinity'::numeric) AS nan_below_infinity;
```

The final schema must reject invalid rows independently of the public door's validation.

---

# PART 3 — What remains unmet

## One consolidated list

1. Immediate revocation of authority on an engine restart, including old calls still in flight.
2. A current-run check that protects the necessary job, agent, seat and grant facts.
3. Safe transaction composition and lock strength, with no shared-lock promotion cycle.
4. Bounded queue recovery that continues serving unrelated jobs.
5. A reliable distinction between worker silence, engine interruption, machine sleep and uncertain time.
6. A consistent invariant for working parts of live jobs and frozen parts of ended jobs.
7. A deterministic claim order and a defensible observation point for `nothing`.
8. Protection against a permanently invalid first candidate.
9. A coherent interpretation of reminders, deadlines and missed occurrences.
10. Legal selection of named workers on every lane and correct ownership of `own` and `called` work.
11. An explicit statement of what the shared engine login can and cannot distinguish.
12. A committed-start and recovery agreement that prevents abandoned claims and duplicate dispatch.
13. A durable causal relationship between a failed provider attempt and its replacement.
14. Atomic, once-only late accounting, with subscription usage and unknown cost preserved.
15. A complete row contract for NULL, finite values, child ownership, timestamps and immutability.
16. A cap that automatic dependency recovery cannot silently clear.
17. Truthful liveness through restart and recovery, with all necessary looks and state reads.
18. A viable extension to a turn run that precedes the job it creates.
19. A safe upgrade from a populated 0016 database.
20. Deterministic cases for the missing races, lost and false wakes, and a five-worker trial whose required result is actually reachable.

## The three things I would change first

### 1. Make ownership a single enforceable rule

Define exactly when a run may act, including its engine life, parent job, active worker, seat and lock strength. Require all authority-bearing doors to use that rule. Settle the terminal-job exception and the two historical-accounting exceptions at the same time.

This protects the desk, artifacts, approval requests, tools and model calls that will depend on piece 21.

### 2. Replace the inferred outage rule with a defined recovery protocol

Keep the lease, renewal and sweep intervals as initial measurement values. Establish the interruption signal and time semantics that let the engine use them safely. Ensure an obsolete engine cannot act, a sleeping worker is not charged, and a dead worker cannot keep receiving grace indefinitely.

Make sweep progress independent of any one locked job or run.

### 3. Complete the claim and spending contracts before locking the cases

Define the candidate reread, the exact worker selection, the commit-to-launch boundary, the relationship between provider retries, and the once-only late report. Then replace the unreachable and probabilistic assertions with deterministic schedules, retaining the five-worker and 500-part measurements.

**Recommendation.** Keep the four-table design and the existing law. Correct these nine blocking findings in the contract before the test-writing session begins. The required work is concentrated in the ownership protocol, recovery semantics and the evidence that will prove them. No additional job runtime, full router or stage-2 control system is needed to resolve it.