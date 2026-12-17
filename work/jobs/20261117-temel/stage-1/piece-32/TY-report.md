**Piece 32 test hand — 12 new cases, 119 collected in total.** Typecheck passes. The 13 box-free table tests pass. The remaining cases await the lead’s run.

### New cases

| File and case | Contract covered |
|---|---|
| `cases/allocation.ts` — allocation | Both rooms refuse ten `fallocate` forms with `EOPNOTSUPP`, preserve file size, blocks and contents, and allow `posix_fallocate`. |
| `cases/opening.ts` — reserve | One filesystem block below 150 GiB produces `wall.disk` without residue. |
| `cases/end.ts` — partial | Two granted hands work. Each omitted hand receives `wall.hands`. |
| `cases/end.ts` — aborted | A controller fired before `options` ends the wall and prevents subsequent work. |
| `cases/disk.ts` — stuck | A lingering scope produces `wall.still_alive` after ten seconds and again after the planted observation is removed. |
| `cases/lookup.ts` — `10.9.8.7` | Private 10/8 answer receives 502 before dialing. |
| `cases/lookup.ts` — `172.16.0.1` | Lower end of private 172.16/12 receives 502. |
| `cases/lookup.ts` — `172.31.255.254` | Upper end of private 172.16/12 receives 502. |
| `cases/lookup.ts` — `192.168.3.2` | Private 192.168/16 receives 502. |
| `cases/lookup.ts` — `169.254.1.2` | Link-local address receives 502. |
| `cases/lookup.ts` — `127.2.3.4` | Loopback beyond `127.0.0.1` receives 502. |
| `cases/road.ts` — silent | A pending maker connection receives 502 after twenty seconds. |

### Changed cases

| File and case | Additional check |
|---|---|
| `cases/sockets.ts` — hand | `wall.not_tight` names `filtered` and independently `confined`. Both refusals leave nothing. |
| `cases/head.ts` — offers | `said` identifies the extra, missing and duplicated tool with its sign. |
| `cases/grants.ts` — StructuredOutput | `said` identifies `+StructuredOutput` and `-StructuredOutput`. |
| `cases/sdk.ts` — hidden | Names the full ungranted tool call. |
| `cases/sdk.ts` — early | Names the full premature tool call. |
| `cases/sdk.ts` — bad | Names `+Bash` in the rejected offer. |
| `cases/opening.ts` — fields | Checks scratch after every rejected input. |
| `cases/opening.ts` — parents | Checks scratch after every rejected parent. |
| `cases/opening.ts` — race | Checks the losing refusal, nested refusal and winner’s cleanup. |
| `cases/opening.ts` — thread | Checks cleanup inside the refusing worker. |
| `cases/failed-look.ts` — opening | Checks scratch after `wall.not_started`. |
| `cases/clearing.ts` — clearing | Checks scratch despite the planted clearing failure. |
| `cases/closed.ts` — hand | Checks scratch at close and half a second later. |
| `cases/closed.ts` — head | Checks scratch at close and half a second later. |
| `cases/end.ts` — close, abort, race, killed | Checks each concurrent and repeated close. |
| `cases/end.ts` — starting, none, two | Checks explicit close, including isolation between owners. |
| `cases/road.ts` — echo, names, capacity, grammar | Checks scratch when retrieving the connection report or ending connections. |
| `cases/rooms.ts` — file, variable | Checks scratch when inspecting the final report. |
| `cases/death.ts` — control, through `fixtures/runner.ts` | Checks the ordinary runner’s successful close. Killed runners retain their exception. |
| `cases/disk.ts` — free | Uses the shared free-space observation. |
| `cases/lookup.ts` — 32 waiting connections | Retains the lookup barrier and adds the outgoing-address guard. |

Every existing case using `using` also inherits the scratch check.

### Supporting files

- `fixtures/allocation.py` — bounded allocation probes and ordinary-process controls.
- `fixtures/upstream.ts` — private-address guard and withheld connection notification.
- `fixtures/filesystem.ts` — reusable free-space observation.
- `fixtures/seat.ts` — owner-specific cleanup checks, checked close and signed tool diagnostics.
- `fixtures/limits.ts` — centralized contract timers and clock tolerance.
- `fixtures/trial.ts` — exact test-owner cleanup prefixes.
- `fixtures/runner.ts` — checked ordinary close.
- `opening.test.ts`, `end.test.ts`, `road.test.ts`, `rooms.test.ts` — case registration.

### Verification

| Command | Decisive result |
|---|---|
| `pnpm -s foundation:typecheck` | Exit 0 on both final runs. The earlier unrelated `openStore` error disappeared. |
| `pnpm --dir foundation/tests exec vitest run --config vitest.config.ts --configLoader runner --no-cache wall/table.test.ts` | **13 passed** |
| Vitest `list` over `wall/` | **119 cases** |
| `node /tmp/seat32-check.mjs` | PASS — SDK 0.3.337, address guard, connection notification and three `statfs` forms. |
| `node /tmp/seat32-oracles.mjs` | PASS — owner isolation, residue detection and incorrect tool diagnostics rejected. |
| `python3 -B /tmp/seat32-probe.py` | Ordinary allocation succeeded. The unfiltered negative control failed as intended. Simulated `EOPNOTSUPP` passed. |
| `python3 -B /tmp/seat32-review.py` | 22 modified files, 3 new files, names and sizes compliant. Largest changed file 7,078 bytes. |
| `git diff --check -- foundation/tests/wall` | Exit 0 |

I checked my changes against the engineering-craft smell list.

### Assumptions and outstanding verification

- The twenty-second CONNECT deadline covers TCP establishment. The planted listener accepts the connection while its completion notification is withheld.
- Private ranges mean IPv4 RFC 1918, link-local and loopback, following the contract’s address vocabulary.
- An already-aborted controller allows `options` to return, immediately ends the wall and makes later starts refuse with `wall.closed`.
- Allocation forms follow the installed Linux `falloc.h` vocabulary. The probe uses x86-64 Linux, consistent with the existing room probes.
- Signed tool diagnostics permit whitespace between the sign and tool name.
- The timing checks allow 250 ms of early clock tolerance and retain the independent watchdog.

**Unverified:** the remaining 106 cases, real box behavior, service-manager cleanup and actual per-file duration. This sandbox refused `/var/tmp` creation with `Read-only file system`. The supplementary fixture checks used synthetic events and in-memory files.

No production source was opened or changed. No lock, bench, staging, commit or project-record operation was performed. The pre-existing changes in `ceilings.ts` and `rights.ts` were preserved.