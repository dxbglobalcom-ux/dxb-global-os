## Piece 32 — test hand report

**86 cases collected across 15 test files.** Typecheck passed. The pre-implementation run is red as expected. The boxed cases remain unverified.

### Files written

All test material is under `foundation/tests/wall/`.

| Test file | Cases | Subject |
|---|---:|---|
| `opening.test.ts` | 8 | Opening, validation order, folders, races, worker threads and planted inputs |
| `table.test.ts` | 13 | `tight`, `HANDS`, SDK options and compiler control |
| `rooms.test.ts` | 3 | Both rooms, isolation, launch and ceilings |
| `hands.test.ts` | 6 | Shell, lifetime, output retention, UTF-8 cuts and queue |
| `files.test.ts` | 5 | Reading, images, links, replacement and atomicity |
| `ceilings.test.ts` | 7 | Tasks, memory, files, disk and unanswered measurements |
| `replies.test.ts` | 6 | Malformed, excessive, absent and interrupted file replies |
| `time.test.ts` | 4 | Startup and file-hand timeouts |
| `options.test.ts` | 3 | Given, fixed and refused options |
| `head.test.ts` | 4 | Runtime streams, offers, initial inputs and noise |
| `road.test.ts` | 5 | CONNECT, counting, capacity, grammar and loopback resolution |
| `sdk.test.ts` | 5 | Real SDK handler, early and bad calls, Agent and Task |
| `end.test.ts` | 7 | Closing, abort, head death and independent walls |
| `death.test.ts` | 4 | Runner termination |
| `barriers.test.ts` | 6 | Interrupted launches and partial orders, with a complete-order control |

**Case programs** in `cases/`:

- `opening.ts`, `rooms.ts`, `launch.ts` exercise opening and isolation.
- `shell.ts`, `read.ts`, `files.ts`, `ceilings.ts`, `failed-look.ts`, `fault.ts` exercise the hands and their failure paths.
- `options.ts`, `head.ts`, `road.ts`, `sdk.ts` exercise the head.
- `end.ts`, `death.ts` exercise shutdown and runner loss.

**Fixtures** in `fixtures/`:

- `contract.ts`, `seat.ts`, `trial.ts`, `limits.ts`, `scopes.ts` provide the independent contract vocabulary, isolated test processes, bounds and cleanup.
- `installed.ts`, `sdk.ts`, `table.ts`, `conversation.ts` resolve the wall’s installed SDK, inspect its declarations and exercise its protocol.
- `runtime.py`, `maker.ts`, `road.py` provide the runtime and maker stand-ins.
- `room.py`, `plant.py`, `tasks.py`, `hidden.py`, `orders.ts` provide the room probes, private planted kernel key, task and lifetime controls.
- `observe.ts`, `reply.ts`, `runner.ts` provide launch observation, substituted replies and the runner killed by the cases.

### Verified

| Command or check | Decisive result |
|---|---|
| `pnpm -s foundation:typecheck` | Exit `0` |
| `pnpm -s exec vitest list --config foundation/tests/vitest.config.ts --no-cache --configLoader native wall/` | 86 unique cases, 15 test files |
| `pnpm -s foundation:test --no-cache --configLoader native wall/table.test.ts` | 12 failed, 1 passed |
| Same command filtered to `complete table` | 1 passed |
| Real SDK stand-in control | Good, early and bad calls each reached the handler once without the wall. Agent and Task received permission errors. |
| Compiler control | 70 installed option names. Complete table passed. Removing `sandbox` produced a diagnostic naming `sandbox`. |
| Pipe substitution control | Empty, nonsense, malformed and excessive replies delivered 0, 9, 23 and 6,000,023 bytes respectively. |
| File audit | 50 files, 94,430 bytes total. Every file below 20,000 bytes. Filename restrictions and Python syntax passed. |

The twelve red checks concern the absent exports of the unwritten package.

I reviewed my changes against the twelve engineering-craft smells and consolidated duplicated interception, timing and SDK-resolution logic.

### Unverified and remaining limitations

- The sandbox refused both loopback TCP and abstract Unix listeners with `EPERM`. The boxed tests, service-manager scopes, kernel canary, resource limits, death barriers and cleanup require the lead’s environment.
- Actual per-file execution times have not been measured. Each boxed file has a 215-second watchdog budget.
- The other local addresses are checked through packet-free route probes. Direct listener connections use loopback.
- The device case uses `/dev/null` outside `/work`. A device node planted inside `/work` was not exercised.
- Actual low-free-disk conditions and an unkillable scope producing `wall.still_alive` have not been induced.
- The live-model trial remains outside this assignment.

### Contract assumptions requiring the lead’s eye

1. Direct `options` and start refusals may be synchronous. `openWall` and hand calls are awaited.
2. `tools` is classified as `given` in the option table, while the resulting SDK `tools` is fixed to `[]`.
3. Proxy `let` counts successful connections numerically. Malformed requests and interrupted headers allow the refusal variants exercised in `road.ts`.
4. Output omission counts include bytes dropped to preserve whole UTF-8 characters.
5. Internal file symlinks are followed on replacement. Circular links return `failed`, and oversized writes return `too_big`.
6. Memory and file ceilings use binary units. The output and text limits use the exact decimal byte counts in the contract.
7. Launch barriers and synthetic file replies assume observable Node child-process launches with the contracted scope names and stdin handshake. These fixtures are the most implementation-sensitive part of the suite.
8. The ownership and namespace probes assume this machine’s x86-64 Linux, unified cgroups and user-manager slice layout.

### Lock handover

After reviewing the diff and staging the complete test directory, the lead should run:

```bash
pnpm foundation:lock piece-32 foundation/tests/wall
```

Expected collection count is **86**. The resulting record belongs at `foundation/locks/piece-32.json`.

After the separate implementation session:

```bash
pnpm foundation:verify piece-32 --rev <code-commit>
```

I ran no lock tool, started no bench, wrote nothing under `foundation/wall/`, and performed no Git mutation.

**Scope exception:** The session-level instruction required three status replacements in `work/STATE.md`. I made those replacements and verified that all other text remained unchanged. This is the only repository change outside the requested test directory.