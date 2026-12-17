## Piece 33a — test hand report

**17 new cases, 10 existing cases revised.** Vitest collected 127 steps across 10 files, up from 107. The increase includes three lifecycle steps for the new test file.

All repository changes are under `foundation/tests/engine/`. Nothing was staged or committed. The engine source, database, locks and shared records were untouched.

## 1. New cases

Each row identifies the contract sentence exercised by the case.

| File | Case | Contract |
|---|---|---|
| `cases/reconnect.ts` | Seat login refused with `28P01` | §2.8 — seat exits 3, engine exits 1, no loss, successor completes the outage's work. |
| | Seat login refused with `28000` | §2.8 — the same protection applies across class 28. |
| | Seat reconnect refused with `3D000` while ending work | §2.8 — refusal at any seat connection costs no part. |
| | Three consecutive incomplete rounds | §2.11 — reconnect distances of 1, 2 and 4 seconds, recovery announcement and reset only after a complete round. |
| | Renewal collision after reconnect | §2.11 — both living runs renewed before the first claim, verified independently through their database rows. |
| `cases/reports.ts` | Dead seat with its job row held | §2.5 — another job starts, beats and reports while the first report is blocked. The first finishes after release. |
| | Seat waits for a locked job | §2.5 — the seat's twenty-second lock timeout and successful retry. |
| | Unasked choice gate rejects `done` | §2.8 — real law refusal, frame exits 1, engine reports `broken` once. Ordinary work provides the control. |
| | Loop receives `40P01` reporting a dead seat | §2.5 — collision retried, other worker survives, replacement completes. |
| `cases/starts.ts` | Four simultaneous failed starts | §2.8 — four initial losses, one claim after the first retry, one after repair, remaining claims only after a real `begun`. Measures the 30 and 60 second retry distances. |
| `cases/stops.ts` | Stop during silent initial trial | §2.10 — exit 0, no claim or loss. |
| | Stop while reconnect is refused | §2.10 — exit 0 without waiting for database recovery. |
| | Stop during outstanding reconnect `LISTEN` | §2.10 — exit 0, ready work remains unclaimed. |
| | Single stop with delayed work settlement | §2.8 — work settles one second after abort, frame waits and exits 0 without reporting an end. |
| | Double stop with delayed work settlement | §2.10 — two calls in the same JavaScript turn, clean exit 0. |
| `cases/catalogue.ts` | Composite return type | §2.14 — scalar generation succeeds, a named composite raises, removing it restores generation, rollback restores the original catalogue. |
| `without-the-bench.test.ts` | Exclusive `serve` export | §2.8 — `serve` is available from the seat entry point alone. |

## 2. Existing cases revised

| File | Case | Contract correction |
|---|---|---|
| `cases/frame.ts` | Trial validates its parent | §2.8 — explicitly checks the successful trial's exit 0. |
| | `run.job_ended` | §2.8 — abort, exit 1, no frame `run_end`. Parent report produces `job_ended`. |
| | `run.agent_not_active` | §2.8 — abort, exit 1, no frame `run_end`. Parent report produces `withdrawn`. |
| | `run.not_current` | §2.8 — abort, exit 0, no frame report. |
| | `run.not_yours` | §2.8 — abort, exit 0, no frame report. |
| | Parent closes channel | §2.8 — process ends without reporting. Exit 0 is an assumption described below. |
| `cases/collisions.ts` | Real PostgreSQL deadlock | §2.5 — moved the real deadlock to the seat connection because the loop's new one-second timeout can race deadlock detection. The loop retains separate collision coverage. |
| | One minute of `again` | §2.6 — maximum round distance corrected to 30.25 seconds. |
| `cases/rest.ts` | 125 seconds idle | §2.6 — verifies exactly one additional database look at every successive idle beat and the 30.25-second distance. |
| `cases/database.ts` | Both seats survive an outage | §2.11 — waits for the recovery announcement after the complete round, avoiding a race with output delivery. |

## 3. Supporting files

| File | Change |
|---|---|
| `fixtures/program.mjs` | Imports `serve` from `@dxb-foundation/engine/seat`. Adds the simultaneous failure barrier, controlled `begun` and delayed settlement. |
| `fixtures/driver.ts` | Adds deterministic double stop and acknowledgement of a stop during reconnect. |
| `fixtures/time.ts` | Centralizes the 30.25-second round distance and the progress bound. |
| `starts.test.ts` | Gives the long failed-start sequence its own instance. |
| `death.test.ts` | Registers the stop cases. |
| `recovery.test.ts` | Registers the reconnect cases. |
| `round.test.ts` | Registers the report and composite cases. |

The standing relay, room, scene, stage and instance were reused without modification.

## 4. Remaining §3 coverage

I read the standing cases against the revised contract.

| §3 subject | Cases holding it |
|---|---|
| Scripted programs, barriers, aged looks, relay failures and cleanup | `fixtures/program.mjs`, `scene.ts`, `relay.ts`, `process.ts` and the existing run fixtures |
| Alone, committed claim, successor, wake, contention and 100 parts | `round.ts`, `collisions.ts`, `database.ts` |
| Capacity, reading age, future readings, exceptions and running workers | `capacity.ts` |
| Death, claim/start races, orphan cleanup, name and life ownership | `death.ts`, `unit.ts` |
| Broken, blocked, lost, refused renewals and delivery failures | `ends.ts`, `frame.ts`, `starts.ts`, `reports.ts` |
| Database disappearance, silence, missing answers and clock recovery | `database.ts`, `reconnect.ts` |
| Every sentence of **After the code's audit** | Sections 1 and 2 above |
| Rest, retry frequency, clock refusal, imports, service restart and private output | `rest.ts`, `collisions.ts`, `unit.ts`, `without-the-bench.test.ts` and the shared process checks |

No §4 case was added.

## 5. Verification

**✓ VERIFIED**

| Command | Decisive result |
|---|---|
| `pnpm -s foundation:typecheck` | Exit 0, no diagnostics |
| `node --check foundation/tests/engine/fixtures/program.mjs` | Exit 0 |
| `pnpm -s exec vitest list --config foundation/tests/vitest.config.ts --configLoader runner --no-cache engine/` | 127 unique steps, 10 files, 100 non-lifecycle cases |
| Targeted `foundation:test` for wire reader, relay, unit configuration and exclusive seat export | **4 passed** |
| `git diff --check -- foundation/tests/engine` | Exit 0 |
| `/tmp/33a-review.py` | 31 files checked, largest 10,036 bytes |

I also checked my changes against the twelve smells in `codebase-design.md`.

**⚠ UNVERIFIED**

- The CLI and address-file case was attempted. Its local listener failed with `listen EPERM` under sandbox restrictions.
- The package import scanner was excluded because it reads the engine source directory.
- Database, scope, process-death, clock and real timing cases require the lead's bench run.
- Red against the earlier implementation, green against the corrected implementation, and the four-minute file ceilings remain unmeasured.

## 6. Contract assumptions

- **Closed parent channel.** §3 requests a number, while §2.8 specifies termination without assigning one. I used **0**, leaving the run open for recovery. This is the outstanding interpretation.
- **Within seconds.** I used a ten-second outer progress bound for the held-job scenario. The loop's actual lock wait is separately checked against one second.
- **Simultaneous failures.** The four initial failures constitute one failure wave. Their retry distances are measured as 30 seconds, then 60 seconds after the next failed real start.
- **Recovery wording.** The recovery assertion follows the existing suite's output vocabulary because the contract does not prescribe JSON event names.
- **Law refusal.** I used the actual unasked `ceo.choice` gate as the refusal witness and ordinary completed work as its control.

**Ready for the lead's live run.** The test-writing work is in the shared tree. Runtime acceptance remains open.