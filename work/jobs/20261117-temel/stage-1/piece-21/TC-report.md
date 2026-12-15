## Test Hand C — handover

**C1–C11 addressed.** Twelve cases added, ten files changed under `foundation/tests/runs/`. The standing `law/` tests remain byte-for-byte unchanged. No database files changed. Nothing staged or committed.

### Case counts

Measured by a registration-only script in `/tmp/dxb-hand-c.Xpg3d9rc/count.cjs`, without executing test bodies.

| Directory | Before | After | Change |
|---|---:|---:|---:|
| `runs/` | 165 | 177 | +12 |
| `law/` | 87 | 87 | 0 |
| **Total** | **252** | **264** | **+12** |

### Changes and the incorrect implementations they catch

Paths below are relative to `foundation/tests/runs/`.

| Item | File and case title | Incorrect behavior caught |
|---|---|---|
| C1 | `cases/claim-races.ts` — **C After a stale first choice the taken job is held and the untried job is free** | Releasing the taken job or locking an untried job. The passed-over job is excluded from the probe. |
| C2a | `cases/claim-races.ts` — **C The only job starts waiting after the read, claim answers again without a write** | Returning `nothing` after losing the only candidate, or committing unexpected changes. |
| C2b | `cases/claim-races.ts` — **C First job held, second loses its only eligible part, again without a row wait** | Returning `nothing`, taking an ineligible part, waiting for the held job, or committing unexpected changes. |
| C3 | `cases/claims.ts` — **K Job order ignores an earlier ready part with an unfinished dependency** and **K Job order ignores an earlier ready part with no worker** | Ordering jobs by all ready parts instead of their earliest eligible part. |
| C4 | `cases/fences.ts` — **E run_end records job_ended even when the agent is suspended** | Recording `withdrawn` or `broken`, counting a loss, or moving the frozen part. |
| C5 | `cases/spending.ts` — **S Machine and studio reject a mismatched agent and use the part's role without one** | Accepting a mismatched agent, using the job type’s seat for tool authorization, or requiring an agent where the lane permits none. |
| C6 | `cases/ends.ts` — **E End table job_ended**, **E Oldest beat breaks a tie within job_ended**, **E Sweep orders job end, outage, withdrawal, loss and oldest beat, one per call**. `cases/fences.ts` — **E job_ended before four looks, sweep**, **E Job end precedes suspension, earlier life precedes both for the worker** | Returning `job_ended` or any other value in `became` where the frozen part remains `working`. |
| C7 | `cases/fences.ts` — **E run.not_current precedes a missing model row**, **…tool row**, **…replaces row**, and **E Empty model and tool ids precede run.not_current** | Looking up missing secondary rows before checking the run, or postponing empty-id validation. |
| C7 | `cases/permissions.ts` — **P Empty ids precede isolation and actor, missing rows follow both** | Treating empty and nonexistent ids as the same validation step. |
| C7 | `cases/spending.ts` — **S Four model statuses, only this seat's tool, model before replacement** and **S Owner writes another service's run, no act, spend or sweep crosses services** | Looking up a missing replacement before rejecting an inactive model, or rejecting ownership before an empty required id. |
| C8 | `cases/structure.ts` — **R Columns, defaults, always-enabled guards and both partial indexes** | Wrong names for any of the six attempt/call guards, or an extra `ended_at` argument in the second guard. |
| C9 | `cases/law.ts` — **W Missing run at the writer and both moves, real run may act across jobs** | Wrong SQLSTATE, wrong door prefix, or judging a forbidden transition before detecting a missing run. |
| C10 | `five-workers.test.ts` — **C Measure one failure across five hundred parts** | A valid measurement being cut short by the engine session’s 12-second statement timeout. |
| C11 | `cases/claims.ts` — **K Seat assignment counts open machine and studio runs across jobs** | Counting only seat-lane runs, or ignoring either machine or studio workload. |

`cases/barrier.ts` supports C2b with a two-phase observation. It observes the initial table-lock wait, then requires the claim to finish while the older job-row lock remains held.

### Verification

**Typecheck passed.**

`pnpm -s foundation:typecheck` → exit **0**, no diagnostics.

Both permitted Vitest files were run separately and repeated after the final edits.

| Command | Decisive output |
|---|---|
| `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts runs/without-the-bench.test.ts` | **13 passed, 1 failed** |
| `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts law/without-the-bench.test.ts` | **12 passed, 1 failed** |

**Neither failure is caused by absent files alone.**

- `runs/without-the-bench.test.ts:159` — the twelve expected new SQL files are absent. Additionally, the standing `part_transition.sql` lacks its required `parts.attempts` write.
- `law/without-the-bench.test.ts:267` — no files are missing. The three standing signatures lack `run uuid`, and both transition functions still call `fn_event` with eight arguments.

I checked the existing SQL signatures and call sites against those diagnostics. Both failures correspond to outstanding piece-21 implementation work. The planted controls passed. No implementation was written to turn them green.

The counting and inspection scripts also confirmed:

- 17 files remain in `runs/`.
- Largest file is **18,418 bytes**.
- All six required guard names are present in the expectations.
- No second guard expectation includes `ended_at`.
- All original `law/` file hashes match.
- No duplicate registered case titles.

I reviewed my changed lines against the twelve engineering-craft smells and consolidated repeated tool setup and empty-id checks.

### Contract interpretation and limits

- **C5:** The requested mismatched-role fixture is impossible under `parts_agent_fkey`, defined at `db/schema/0016-jobs-parts-and-the-law.sql:68`. It references `os.agents(id, seat_role_id)` through `(agent_id, seat_role_id)` on every lane. The new case explicitly expects that key’s `23503` refusal on both lanes, then tests tool authorization through reachable unnamed-agent parts.
- **C2b:** I used an owner-inserted late dependency to make the second candidate ineligible. A savepoint releases the table lock while retaining the first job’s row lock.
- **C7:** The existing missing-id cases had no contradictory expectations. I retained them and added competing-refusal coverage. An empty `replaces` remains valid.
- **C9:** All three own-name checks already existed. I strengthened precedence coverage in `runs/cases/law.ts`. No conflicting `law/` case was found.
- **C10:** I interpreted 120 seconds as the measured SQL statement’s bound. The existing 180-second outer Vitest allowance remains available for setup and cleanup.
- **C11:** The new case exercises both non-seat lanes through the claiming service. It does not independently establish cross-service load counting.

**⚠ UNVERIFIED — bench execution.** I did not run either fresh-instance file, `five-workers.test.ts`, or any database-dependent command. The new behavioral cases, synchronization timing and actual 500-part measurement remain for the lead’s bench run. No independent audit or acceptance is claimed.