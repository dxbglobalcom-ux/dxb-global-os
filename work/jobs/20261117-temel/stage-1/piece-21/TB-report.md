## Test Hand B — Piece 21 handover

**All 87 existing cases retained. Typecheck passed. The bench-free suite has one expected failure against the standing SQL.**

Changes are confined to `foundation/tests/law/`. Nothing was staged or committed. No database files, locks or project records were changed.

### Files changed

| File | Change |
|---|---|
| `fixtures/owner-run.ts` | New owner fixture. Establishes the engine, opens numbered runs, ends them with matching outcomes and stages counted losses in the transition transaction. |
| `fixtures/work.ts` | Every new part explicitly carries `attempts: 0` and `cap: 3`. All eight shared exports retain their interfaces. |
| `fixtures/moves.ts` | Updated both transition signatures, run preparation, refusal handling, cascade expectations, alert checks and the open-run invariant. |
| `fixtures/evidence.ts` | Added runs to observer snapshots and the ninth argument to `fn_event`. |
| `fixtures/source.ts` | Reads the three argument lists and checks call arity while distinguishing definitions from calls. |
| `cases/owner.ts` | Updated catalogue signatures, privilege checks and HTTP request arguments. |
| `cases/fixed.ts` | Added `events_run_fkey` and accounted for the new reference to parts. Expanded the corresponding test title. |
| `cases/rows.ts` | Updated the set of keepers reachable through `TRUNCATE CASCADE`. |
| `cases/guard.ts` | Explicit null `run_id` on direct event inserts and staged-event expectations. |
| `cases/writer.ts` | Explicit null `run_id` on direct and expected events. |
| `cases/pairs.ts` | Prepared the cap and the late dependency needed for the outage-to-waiting path. |
| `cases/dependencies.ts` | Prepared counted losses before cap blocks and documented owner-supplied runs for late dependencies. |
| `cases/story.ts` | The cap road now has three distinct runs and three counted losses. |
| `cases/at-once.ts` | Both sessions end runs in lock order. Retained a direct door-contention check alongside the owner-prepared completion. |
| `without-the-bench.test.ts` | Updated synthetic rows, events, signature controls and the real-source comparison. Added planted wrong-run comparisons within the existing case. |

### Refused moves involving `working`

| Refusal | Preparation |
|---|---|
| `part.no_such_move` into `working` | The owner supplies a matching open run, including illegal source statuses. The self-pair reuses its existing open run. |
| `part.job_not_routed` | The ready part has its own open run before the request, including the late-dependency variant. |
| `part.dependency_not_done` into `working` | The owner opens the run despite the deliberately injected unmet dependency. |
| `part.dependency_not_done` leaving `working` | The owner ends the current run as `outage` before requesting `ready`. |
| `part.job_ended` | Frozen entries receive a staged open run. Frozen exits close the existing run as `job_ended`. Self-pairs retain their run. |
| Malformed calls | Existing parts targeting `working` receive their run while preserving malformed arguments. Missing identifiers remain malformed. |
| Concurrent cancellation | The second session waits for the job before ending the run. The holder checks that both run and part remain available at the barrier. |

Each staged refusal rolls back its preparation. The independent observer compares the complete snapshot afterward.

### Verification

| Check | Result |
|---|---|
| Registration-count script in `/tmp` | **87 → 87**, all unique. 74 instance cases and 13 bench-free cases. No splits or removals. |
| Signature comparison script | `fn_event` 9, `job_transition` 5, `part_transition` 4. Source, catalogue, SQL and applicable HTTP arguments match. |
| File limits and names | 17 files, maximum 15,634 bytes. Names pass. |
| `pnpm -s foundation:typecheck` | **Exit 0.** Earlier missing imports from the concurrent `runs/` work cleared on rerun. |
| `git diff --check -- foundation/tests/law` | Clean. |
| Bench-free Vitest before changes | 13 passed. |
| Bench-free Vitest after changes | **12 passed, 1 failed.** |

Executed:

```sh
pnpm -s exec vitest run --config foundation/tests/vitest.config.ts law/without-the-bench.test.ts
```

**The sole observed red case** is `L9 Real files present, one door per family and static SQL`.

Its decisive output was:

```text
missing: []
functions/job_transition.sql fn_event requires 9 arguments
functions/part_transition.sql fn_event requires 9 arguments
```

The comparison also identified the missing `run uuid` argument in all three standing definitions. This failure is entirely attributable to the missing signature changes. No required source file was absent.

### Assumptions and remaining verification

- The owner fixture uses the existing `os_engine` service principal, initializes its engine at life 1 and looks 0, and supplies the fixture agent for unnamed seat work.
- Ordinary returns to readiness use `outage`. Counted retries and cap blocks use `broken`. The successful outage-to-waiting pair receives a late unmet dependency.
- The owner stages the counted loss immediately before calling the inner law. Testing the production claim, counter implementation and wake remains with the separate `runs/` assignment.
- The existing cancellation case includes a second, direct `waiting → ready` contention probe because the owner’s preparatory job lock would otherwise conceal whether the transition door itself waits correctly.

**Unverified:** The 74 instance cases were deliberately not run under the bench restriction. Their runtime results, including the catalogue-signature case `L5 L10 L11 Sole signatures, owners and privileges`, require the lead’s bench. I cannot classify unexecuted cases as observed failures.

The changed lines were reviewed against the twelve design smells. The new helper is untracked and ready for the lead’s review alongside the fourteen modified files.