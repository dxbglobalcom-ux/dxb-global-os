# Independent verdict — HOLD

**All four responsibilities have been assigned, and both software trials are required before the first anchor move. The written contracts still contain blockers that could leave legitimate work permanently open, permit stale delivery or produce misleading completion evidence.**

The correction fits the existing foundation. I recommend resolving the following issues within the identified pieces, without reopening the overall architecture.

The governing obligations are `ceo/00-CEO-WISHES.md:149–157,163–169,197–203` and `ceo/ceo-approvals.json:4951–4956`.

## A — Blockers

### A1. A waiting job cannot obtain the worker needed to interpret the client's reply

`BUILD.md:640–643,1012,1036` · `SPEC.md:516–525,593–602` · `db/functions/run_claim.sql:47–55,94–104` · `needs_sweep.sql:31–36,61–66`

The owner sends version 2, asks for acceptance and ends its run. The job waits for approval. The client requests a correction. The message needs screening and interpretation by a worker, but both claim scans exclude waiting jobs. The sweep requires an answer before resuming.

**Impact:** The commissioned software trial and the site can stall at their first genuine reply.

**Required correction:** Piece 28 must specify an authorized, recoverable way to process incoming messages while the job waits. It must preserve the existing wait, prevent ordinary production from resuming prematurely and accommodate a screening doubt requiring the CEO.

### A2. A correction does not have a complete transition and permission contract

`SPEC.md:399–405,416–420,522,603–610,635–646` · `db/functions/job_transition.sql:72–83` · `fn_approval_give.sql:70–75`

A first correction recorded separately from an answer does not satisfy the existing approval wait. A correction following a yes cannot replace the immutable answer. Furthermore, the specified gate calculation and request evidence groups omit an explicit correction state.

Consider a second covered change arriving after version 3 receives its release but before dispatch. The earlier acceptance has already been invalidated, yet the new change need not alter any listed evidence group.

**Impact:** Either the owner cannot start the revision or a release remains usable against superseded instructions.

**Required correction:** Define how the first correction resolves the question negatively, how later corrections supersede an existing answer, and how the outstanding correction records enter the gate and delivery evidence. Recheck their identities at proposal, decision and dispatch. A revision must identify which corrections it resolves. Require the same verified contact authority, commission, sending and timing checks for corrections as for acceptance.

### A3. The software revision path contradicts its zero-choice requirement

`SPEC.md:281–297,307–318` · `BUILD.md:666–677,953` · `db/functions/part_transition.sql:105–122` · `fn_artifacts.sql:12–25`

Version 1 fails its total check. The next-round instructions require a standing pick or approved sample. The commissioned program has neither. Ending its mandatory check part as `failed` also blocks the owner gate, which is supposed to open the corrective work.

**Impact:** The very first repair can become unreachable before version 2 exists.

**Required correction:** Make the pick and approved-sample prerequisites conditional on the applicable type and phase. Specify the software producer's replacement inputs. Distinguish a completed inspection reporting a negative result from a failed checking process. Prove the recorded negative blocks release for the intended reason and permits the owner to prepare the next round through the actual doors.

### A4. Successful tool use cannot establish the required execution evidence

`BUILD.md:662–682,1040` · `SPEC.md:667–679,700–711` · `db/schema/0017-runs-and-the-claim.sql:144–168` · `0022-what-a-job-makes.sql:263–274` · `db/functions/artifact_put.sql:117–119`

A tool call records one artifact and its outcome. It carries no binding to the fixture, independently expected result, actual report or intended internal recipient. An independent checker also cannot register its execution report through `artifact_put`, which admits work parts alone.

**Impact:** A successful invocation against a different fixture, accompanied by a separately prepared correct report, could produce apparently sufficient evidence. The prescribed independent report lacks a specified publication path.

**Required correction:** Specify the trusted writer and immutable execution evidence joining the exact program, fixture, expected result, actual output, checking run, tool call and recipient where applicable. Piece 31 must exercise that writer and reject substitution of each component individually.

### A5. The common completion function has no reliable runtime caller

`SPEC.md:647–679,704–712,766–770` · `BUILD.md:759–777` · `db/functions/run_end.sql:43–48` · `needs_sweep.sql:79–89`

The receiver confirms the sample before the client's answer and the gate's final successful run. Consequently, invoking completion at receipt is too early. The internal job never reaches the executor. The proposed private function has no specified invocation after the last prerequisite becomes true.

**Impact:** Scripted private calls can pass while ordinary operation leaves completed jobs working indefinitely.

**Required correction:** Assign completion evaluation to an existing authorized runtime path after relevant changes, with a durable sweep for missed wakes. Prove both paths close once after their last prerequisite, including a restart between evidence and evaluation.

## B — Corrections in this pass

### B1. Separate pending project dependencies from accepted inputs

`PLAN.md:1090–1102,1480,1494` · `db/schema/0016-jobs-parts-and-the-law.sql:88–97` · `db/functions/artifact_open.sql:36–39`

Training must wait before an installation has an accepted version. The proposed edge already requires that exact accepted version and hash. Concurrent opposite edges could also pass separate cycle checks.

Define the pending requirement and its subsequent accepted binding, serialize graph changes per project, and specify the authorized handoff reader. Existing artifact access is job-local. Exercise concurrent cycles, withdrawal during consumption and independent work continuing.

### B2. Bind installation acceptance to the continuing project dependency

`PLAN.md:238–245,856–858,1078–1102,1502`

The installation responsibility correctly includes reproduction, target verification, restoration and independent execution. The project fixture currently proves only a versioned input.

An accepted installation can subsequently be restored to an earlier build while its original artifact hash remains valid. Require the stage-4 integration trial to invalidate the corresponding installation handoff and block new dependent claims. Bind permission to each authorized target and effect, including migration and restoration.

### B3. Resolve the meaning of a current result at closure

`SPEC.md:584–585,603–610,654–661` · `db/functions/fn_artifacts.sql:18–25`

An unsent version 3 can become current by name while version 2 remains the client's legitimately accepted result. Requiring generic currentness at closure can strand the job or select the wrong version.

Define the contractual result through its sending and acceptance chain. Test this case separately from an actual outstanding correction.

### B4. Correct the internal trial's revenue assertion

`BUILD.md:46–51,678–682` · `PLAN.md:1494–1500`

Revenue records arrive in stage 3. Piece 31 cannot substantiate a measured revenue balance of zero. Assert the absence of commercial records and effects available at stage 1. Repeat the revenue assertion against actual accounting records in stage 3.

## C — Earlier issues exposed by these paths

- **Ambiguous approval.** `BUILD.md:1036` both rejects praise alone as acceptance and offers praise as sufficient approval. Remove the unconditional example. Require unambiguous acceptance of the identified sending or clarification.
- **Site checks.** `PLAN.md:1274–1279`, `BUILD.md:650–655,910` and `SPEC.md:281–291` leave the four first-user walks and visual comparison insufficiently explicit in the trial assertions. A single passing browser check could conceal missing coverage. Require each applicable check and its omission case.
- **Lesson ordering.** `BUILD.md:657–660,986` conflicts over when the lesson is proposed. `memory_propose.sql:66–80` requires a live owner run. Propose before closure and accept at or after closure.

## Required delivery sequence

A working sample or covered revision belongs to the **open job**. Its checked and screened version receives its own CEO release, enters the outbox once, obtains a confirmed receipt and receives a question tied to that sending. A covered correction continues on the same desk. Only settled obligations permit the atomic `working → delivered → closed` transition. Internal completion takes the separately guarded `working → closed` path.

The anchor condition in `BUILD.md:662–687` should stand unchanged.

## Coverage and evidence

Static review covered the requested owner obligations, all named PLAN and BUILD sections, the operative piece-27 contract, relevant schema through 0022, database doors and artifact-store interfaces.

**Unmeasured:** concurrency and recovery behavior, actual program execution, receiver effects, installation rollback, project handoffs and performance. No tests, bench operations, network access, edits or subagents were used.

SHA-256 values were checked twice with `sha256sum` and remained identical.

| Reviewed file | SHA-256 |
|---|---|
| `PLAN.md` | `d4fc97d8444c9b0ca92520fe96693247272f45d11dc83e688c7b64b19ed08e14` |
| `stage-1/BUILD.md` | `bb12a05a24aba775d3419f3a54133fcdc975974839fa4e7feb3065db11dd1c40` |
| `stage-1/piece-27/SPEC.md` | `ce853eba99884c74b85f336f77c96d59231ccfe0cf3a9748fc2263d5acdd6ebb` |

**Disposition:** Resolve A1–A5 before relying on the piece-31 proof. Incorporate the B corrections into their owning contracts. Keep the first anchor fixed until the site and both software variants satisfy the corrected conditions.