Implemented the 33a corrections in nine files. No changes were staged or committed. The generated `doors.ts`, test sources, bench and shared records remain untouched.

### Changes by file

| File | Change |
|---|---|
| `engine/package.json` | Added the `./seat` export. |
| `engine/src/index.ts` | Removed the root frame export and shared the login refusal check. |
| `engine/src/database.ts` | Set connection lock timeouts to one second for the engine and twenty seconds for seats. |
| `engine/src/loop.ts` | Continued past blocked reports and renewals, retained the claim barrier, moved reconnect recovery after a complete round, and set the idle interval to 30.25 seconds. |
| `engine/src/frame.ts` | Implemented renewal refusal exits, login refusal exit 3, and graceful cancellation with a nine-second ceiling. Work stays on its existing thread. |
| `engine/src/seats.ts` | Limited recovery to one claim until a real assignment begins, preserved retry distance, handled login refusal, bounded forced termination, and cleared outstanding timers. |
| `engine/src/main.ts` | Added a bounded exit fallback for lingering process handles. |
| `engine/unit/dxb-engine.service` | Corrected the program path to `foundation/runner/src/main.ts`. |
| `chain/src/types.ts` | Rejected composite results while retaining composite input support. |

All paths are relative to `foundation/`.

### Verified

- `pnpm -s foundation:typecheck` — **exit 0**.
- `git diff --check` — **clean**.
- `node frame.mjs` — **22 cases passed** using real child processes and a stand-in driver. Graceful settlement took 1,005 ms, and unresponsive work exited after 9,005 ms.
- `node engine/loop.mjs` — reconnect distances of **1,002 / 2,001 / 4,002 ms**. The first completed beat preceded the recovery announcement. A blocked report did not prevent another report.
- `node engine/seats.mjs` — four failed starts, single-claim recovery, retry progression through 300 seconds, login refusal and termination deadline passed.
- `node cli.mjs` — simulated stuck process produced exit 1, with the CLI gone **255 ms after `ended`**. Login refusal produced exit 1 without a broken report. Repeated stop produced exit 0.
- `node catalogue.mjs` — two valid cases passed and seven composite-result cases raised.
- Additional checks passed for timer cleanup, isolated seat imports, argument validation, simulated name contention, file sizes and prohibited filename fragments.

The temporary trials are under `/tmp/engine33.5LuEB9ux`.

### Unverified

`pnpm -s foundation:test --no-cache --configLoader runner engine/without-the-bench.test.ts` returned **5 passed, 1 failed**. The remaining case requires socket creation, which this sandbox rejects with `listen EPERM`. An independent Node socket probe reproduced the restriction. Separate argument, file-mode and simulated name-contention checks passed.

Real PostgreSQL locking, catalogue reproduction, relay failures, systemd scopes, service restart and the complete bench suite remain for the lead's environment.

### Implementation decisions

- Reserved exit 3 for a seat that acknowledged a real assignment. An unstarted program still follows failed-start recovery.
- Applied lock timeouts immediately after connection establishment.
- Preserved the existing exit 1 for an unexpected channel disconnect. The contract specifies termination without assigning that exit number.
- Used a 250 ms unreferenced CLI fallback, allowing ordinary shutdown to finish naturally.
- Rejected composite results through domains, arrays and output parameters as well as direct composite returns.
- Reviewed the changed lines against the twelve design smells and removed duplicate fatal reporting found during the trials.

One handling issue occurred during inspection. An existing measurement script contained sample connection details that appeared in tool output. I did not use them or copy them into the implementation or trial scripts.