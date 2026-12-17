## Piece 33a — code hand report

**Implementation written. Typecheck passed. Live verification remains with the lead.**

### Files written

| File | Implementation |
|---|---|
| `foundation/engine/src/index.ts` | `runEngine`, exclusive engine name, signals, shutdown and exit codes |
| `src/contract.ts` | Ask validation, `EngineRefused`, capacity and JSON reporting |
| `src/database.ts` | Driver connections, seven doors, timeouts and error classification |
| `src/loop.ts` | Serial rounds, wake coalescing, backoff, reconnection and recovery checks |
| `src/clock.ts` | Clock startup, error handling and disposal |
| `src/scopes.ts` | Scoped launch, parent-death protection and owner-specific cleanup |
| `src/seats.ts` | Process supervision, delivery trials, capacity and broken-run reporting |
| `src/frame.ts` | `serve(work)`, parent validation, renewal, cancellation and completion |
| `src/main.ts` | Strict CLI and private login-file handling |
| `unit/dxb-engine.service` | Restart policy, database ordering and memory limits |
| `foundation/chain/src/types.ts` | Catalogue generator and CLI, including composite arguments |
| `foundation/chain/src/doors.ts` | Generator-produced provisional signatures for the seven engine doors |

The two required chain exports already existed in the shared tree. I left them intact.

### ✓ Verified

| Command | Decisive result |
|---|---|
| `pnpm -s foundation:typecheck` | Exit 0 |
| `python3 /tmp/dxb33-code/shapes.py` | `shape checked, 18 CLI refusals OK` |
| `node /tmp/dxb33-code/loop.mjs` | Serial calls, recovery, retirement before replacement, retry and wake spacing passed. Measured 203 ms |
| `node /tmp/dxb33-code/frame.mjs` | All 11 real child-process trials passed, including periodic renewal and cancellation |
| `node /tmp/dxb33-code/seats.mjs` | `clock refusal OK`, `seat lifecycle OK` |
| `node /tmp/dxb33-code/engine.mjs` | All five exit codes and immediate stop passed with stand-ins |
| `node /tmp/dxb33-code/scopes.mjs` | Stale scopes removed, adjacent owner preserved with stand-ins |
| `node /tmp/dxb33-code/generate.mjs` | Seven deterministic signatures, nullable results, composite array and default passed |
| `python3 /tmp/dxb33-code/catalogue.py` | CLI replaced a stale private copy, reproduced identical bytes and refused mode 0640 |
| `python3 /tmp/dxb33-code/check.py` | 12 files checked, largest 6,000 bytes, filenames and exports passed |

I also reviewed my changes against the twelve codebase-design smells.

### ⚠ Unverified

`pnpm -s foundation:test engine/without-the-bench.test.ts --no-cache --configLoader runner` produced **4 passed, 1 failed**.

The remaining case, `ask shape, CLI shape, file mode and abstract name precede even a first connection`, stopped at its sentinel listener with `EPERM`. A separate abstract-socket probe received the same refusal. I independently verified its input and file-mode checks. Real socket exclusivity remains unverified.

The shared database, live scopes, service manager, clock recovery, relay cases, full suite and piece verification were not run in this sandbox.

**The lead must regenerate `foundation/chain/src/doors.ts` against the real catalogue before committing.** The current file was generated from synthetic catalogue rows derived from the seven SQL signatures. The catalogue comparison remains outstanding.

### Decisions where the contract left room

- The clock runs in a worker thread within the engine process. This allows disposal of a partially started clock, including handles its own `stop()` cannot reach. Its five options remain unchanged.
- Recovery performs renewals after both sweeps and before claims. An unresolved renewal collision holds claims until verification succeeds.
- A renewal refused because the job ended or the agent became inactive reports `failed` to `run_end`. The database determines the overriding outcome.
- The frame waits for its first successful renewal before calling work. Subsequent renewal retries leave work running.
- Channel closure gets 100 ms for a normal process exit to arrive before forced termination.
- The service uses a 512 MB ceiling, six restart steps, and provisional company service and program paths. The actual machine installation and production seat program remain future work.
- Login files must be regular files of exactly mode 0600. Symlinks and multiline contents are refused.
- The generator covers the `os` schema's non-trigger functions and tables, with nullable function fields and composite members.

I found no committed test that demonstrably contradicts the contract.

No bench access, installation, dependency change, test change, record change, staging or commit. No part of 33b was implemented.