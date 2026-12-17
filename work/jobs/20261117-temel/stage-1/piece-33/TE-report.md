## Piece 33a — test hand report

**Written before the implementation.** All 26 new files are under `foundation/tests/engine/`. Vitest collected **107 cases**, comprising 83 subject cases and 24 instance lifecycle steps.

The suite is ready for the lead's first red run. Live behaviour remains unverified.

### Files written

| File | Responsibility |
|---|---|
| `without-the-bench.test.ts` | Ask validation, CLI, address-file permissions, exclusive name, library imports, unit text and relay controls |
| `round.test.ts` | Round, capacity, catalogue and collision cases |
| `death.test.ts` | Engine deaths, lifecycle, service restart and worker endings |
| `delivery.test.ts` | Broken program delivery and repair |
| `frame.test.ts` | Independent seat-frame behaviour |
| `recovery.test.ts` | Database outages and lost answers |
| `rest.test.ts` | Idle operation for 125 seconds |
| `retries.test.ts` | Collision retries, silent trial and sustained `again` |
| `startup.test.ts` | Startup refusal, clock and database backoff |
| `cases/round.ts` | Door ordering, IPC, process isolation, wake scheduling and 100-part workload |
| `cases/capacity.ts` | Window readings, age, exceptions and process-based capacity |
| `cases/catalogue.ts` | Generated types, catalogue equality, transactional probe and private CLI regeneration |
| `cases/collisions.ts` | Real row contention, deadlock, transient SQLSTATEs and retry scheduling |
| `cases/database.ts` | Connection loss, silent lines, server termination, clock recovery and withheld replies |
| `cases/death.ts` | Death matrix, spawning window, descendants, stale scopes and competing engines |
| `cases/ends.ts` | Worker failures, loss accounting, blocked alert and broken delivery |
| `cases/frame.ts` | Parent validation, renewal refusals, cancellation and repeated endings |
| `cases/rest.ts` | Idle observations, startup backoff and clock refusal |
| `cases/unit.ts` | Private runtime unit, automatic restart and cleanup |
| `fixtures/driver.ts` | Separate `runEngine` process and controllable window |
| `fixtures/program.mjs` | File-controlled seat using `serve` or raw IPC |
| `fixtures/process.ts` | Private directories, child processes, inspection and cleanup |
| `fixtures/relay.ts` | PostgreSQL protocol relay and fault injection |
| `fixtures/scene.ts` | Shared stage, observable outcomes, engine looks and lifecycle |
| `fixtures/shape.ts` | Synchronous refusal probe |
| `fixtures/time.ts` | Watchdogs, condition polling and timing tolerances |

### Contract §3 coverage

| Contract requirement | Case or cases |
|---|---|
| Ready work starts autonomously, committed claim precedes work, `done`, `failed`, following part | `alone: trial, committed claim, exact IPC…` |
| Lost wake | `server ends LISTEN…`, `listener falls silent between rounds…` |
| Lock held beyond one second | `a real job lock outlasts the claim second…` |
| Deadlock with another worker surviving | `real deadlock in broken end…`, plus injected `40P01` |
| Hundred simultaneously ready parts, no duplicates, capacity respected | `100 parts in one commit…` |
| Free, full, absent, stale, future and throwing windows | Ten parameterized window cases |
| Full leaves running workers alone, unknown permits one and its successor | Window cases and `a completed row does not free capacity…` |
| SIGKILL, SIGTERM and internal error during work, startup and committed claim | Nine death-matrix cases |
| Death during spawning, no surviving descendants | `kill at first visible spawn…`, `SIGKILL cannot leave an uncooperative child or its box…` |
| Recovery without counted loss, exactly one completion | Death matrix and private-unit restart |
| Stale scope removed, neighbouring owner untouched | `stale scope is gone before database contact…` |
| Duplicate name, two names sharing one login | `same name touches nothing…` |
| Raised work, killed process, nonzero exit, third loss and alert | `raised, killed and exit 23 lose exactly once each…` |
| Program broken initially, continuing beats, repair | `bad delivery…`, `trial silent for thirty seconds…` |
| Program breaks between parts, one loss before recovery | `program breaks between parts…` |
| Hung worker and silent zero exit, four looks, predecessor gone before replacement | `raw` and `zero` loss cases |
| Job ended, agent suspended, run withdrawn | Independent frame refusal cases |
| Database disappears during two active runs | `both seats finish through an outage…` |
| Database absent at startup | `database unavailable before start…` |
| Silent connection and stalled server | Listener silence, two-second listener probe and thirty-second loop timeout |
| Committed claim answer lost | `committed run_claim reply swallowed…` |
| Sweep answer lost with a live worker | `committed engine_sweep reply swallowed…` |
| Clock resumes writing | Outage recovery and runtime clock-error cases |
| Sustained `again` for one minute | `again for one minute…` |
| Idle for over two minutes | `125 seconds idle…` |
| Refused clock | `clock refuses version 35 once…` |
| Clock-library import ownership | `only the clock imports pg-boss…` |
| Automatic restart under a private service name | `private user unit starts a scoped seat…` |
| Address confidentiality | Shared process/output checks, seat reports and service-output checks |

Additional §2 coverage includes start ordering, transaction separation, renewal before reclaim, `job.need_unmet`, transient error classes, shutdown codes, IPC message shape, scope limits, wake coalescing, generated composite arguments and nullable results.

### Verification performed

**✓ Verified**

- `vitest list --config foundation/tests/vitest.config.ts --no-cache --configLoader runner engine/` — **107 cases collected across nine files**.
- Targeted Vitest execution of the two offline relay cases — **2 passed, 3 skipped**.
- `node --check foundation/tests/engine/fixtures/program.mjs` — exit 0.
- Automated file checks — **26 files**, largest **9,982 bytes**, no forbidden filenames, duplicate case titles or trailing whitespace.
- Reviewed the written files against the twelve engineering-craft smells.

**Typecheck**

`pnpm -s foundation:typecheck` reported exactly five diagnostics:

- `TS2307` — `@dxb-foundation/chain/types`
- `TS2307` — `@dxb-foundation/chain/doors`
- `TS2305` — `runEngine` in the driver
- `TS2305` — `EngineRefused` in the shape probe
- `TS2305` — `runEngine` in the shape probe

These are the anticipated missing implementation exports. No other TypeScript diagnostics remained.

**⚠ Unverified**

The bench, service manager, live scopes, real PostgreSQL protocol traffic and implementation-dependent cases were not run. A local TCP-listener capability check returned `EPERM`.

The four-minute duration per file requires measurement on the lead's machine. The files are divided to accommodate the contract timers and instance creation.

### Assumptions and outstanding limits

1. **Generated types.** The structural checks use the measurement's `args` and `returns` convention. The contract does not prescribe those property names.
2. **JSON records.** The contract specifies meanings without fixing event spellings. The checks accept several English spellings and verify identifiers separately.
3. **Seat startup.** The spawning-window case kills at the first observable direct child. It cannot guarantee that the scheduler exposes the exact pre-`setpriv` interval on every run. The independent wrong-parent case covers the corresponding safeguard.
4. **Backoff.** Startup retry reaches and repeats thirty seconds. Broken-program retry exercises thirty and sixty seconds. The five-minute ceiling remains untested in real elapsed time because the requested per-file limit is four minutes.
5. **Stale directories.** Cleanup checks for remaining directories under the random owner name. The suite does not plant a directory under `/tmp`, respecting your `/var/tmp` fixture restriction.
6. **Silent connections.** The relay suppresses traffic while retaining the TCP connection. The keepalive setting is additionally observed through Linux TCP timers. A network-namespace packet-loss experiment was not performed.
7. **Timing.** The window cases use 595 and 605 seconds on either side of the ten-minute boundary to avoid scheduling ambiguity.
8. **Service installation.** The runtime test substitutes private execution paths and removes company database dependencies from its temporary unit copy. The original unit's ordering is checked separately.

### Lock handoff

The lead needs the test directory and the package linkage present in the candidate index, then:

```bash
pnpm foundation:lock piece-33 foundation/tests/engine
```

Expected collection from this tree is **107 cases**. Check the protected-file closure and any unresolved-import notices before recording the lock.

After the independent implementation is committed:

```bash
pnpm foundation:verify piece-33 --rev <implementation-commit>
```

I ran no lock tool, installation or bench operation. I made no commit, staging change or shared-record edit. All 26 files remain untracked for the lead's review.