## Piece 32 — test hand report

**21 new cases, 107 cases total. Typecheck passed. All 13 box-free tests passed.** The 94 cases requiring boxes remain for the lead's run.

All changes are under `foundation/tests/wall/`. No production source, project records, locks or Git staging were touched.

### New cases

| File | Case | Contract exercised |
|---|---|---|
| `cases/sockets.ts` | Hand | §2.5 — four permitted socket families, 40 and 29 refused with EPERM, ordinary and paired calls, low 32 bits, outside controls, first-probe refusal. |
| `cases/sockets.ts` | Head | §2.5 — the same socket controls in the runtime's room. |
| `cases/held.ts` | Held streams | §2.8 — a timed hand answers while another hand retains both output descriptors. |
| `cases/descriptors.ts` | Two spare descriptors | §§2.6, 19 — launch failure answers safely and the runner survives. |
| `cases/descriptors.ts` | Six spare descriptors | The same requirement at the second measured shortage. |
| `cases/descriptors.ts` | Nine spare descriptors | The same requirement at the third measured shortage. |
| `cases/closed.ts` | Hand startup | §2.17 — 30 closes within 50 ms, each bounded at five seconds, immediate and delayed scope checks. |
| `cases/closed.ts` | Head startup | The same startup race for the head. |
| `cases/rights.ts` | Recursive 644 | §2.10 — nested directories regain owner permissions, file permissions survive, next read succeeds. |
| `cases/rights.ts` | Nested 000 | §2.10 — the closed directory is reopened without changing unrelated permissions. |
| `cases/rights.ts` | `/work` 000 | §2.10 — the working root is reopened before the next hand. |
| `cases/rights.ts` | Over limit | §2.10 — excess storage remains discoverable behind a closed directory. |
| `cases/disk.ts` | Free space | §2.10 — the disk verdict says `free`. |
| `cases/disk.ts` | Lingering scope | §2.10 — the disk verdict says `scope`. |
| `cases/grants.ts` | Structured output | §2.15 — `StructuredOutput` is required exactly when `outputFormat` is given. |
| `cases/sdk.ts` | Hidden handler | §2.15 — the real SDK executes the granted handler, then the wall stops the ungranted call before its handler runs. |
| `cases/lines.ts` | Separators | §2.15 — U+2028 and U+2029 retain their meaning without literal separators reaching the reader. |
| `cases/lines.ts` | Minute limit | §2.15 — 255 MB passes, 257 MB triggers `noise`, with runner memory measured. |
| `cases/lines.ts` | Embedded sign-in | §2.12 — whole and embedded replacement, the 16-character boundary, error callback and verdict. |
| `cases/lookup.ts` | Concurrent resolution | §2.13 — connections two through 32 wait behind one outstanding address lookup. |
| `cases/clearing.ts` | Failed cleanup | §2.3 — the original refusal survives an injected cleanup failure and the remaining resources are cleared. |

### Changed standing cases

| File | Case | Contract change |
|---|---|---|
| `cases/ceilings.ts` | Entries | §2.10 — require `said: "entries"`. |
| `cases/ceilings.ts` | Space | §2.10 — require `said: "bytes"`. |
| `cases/failed-look.ts` | Active file hand | §2.10 — require `said: "silent"`. |
| `cases/failed-look.ts` | Periodic look | §2.10 — require `said: "silent"`. |
| `cases/failed-look.ts` | Failed opening | §2.3 — require the final 300 bytes of the launch diagnostic. |
| `cases/fault.ts` | Head startup | §2.16 — require the launch's own diagnostic in `said`. |
| `cases/head.ts` | Stream | §§2.14, 19 — add a rejected `stderr` promise alongside the synchronous exception. |
| `cases/road.ts` | Names | §2.13 — an unreadable name consumes none of the 50 named positions. |

I reviewed every existing case against the revised contract. I found no standing assertion requiring a read-only look, an empty `said` for the changed verdicts, or wall termination solely because directory permissions were removed. The existing permission-denied regular-file case remains valid under §2.9.

### Fixtures and registration

| File | Change |
|---|---|
| `fixtures/sockets.py` | Private VSOCK echo listener and common inside/outside socket probes. |
| `fixtures/filesystem.ts` | Isolated filesystem observation and failure injection. |
| `fixtures/conversation.ts` | Independent counters for granted and hidden handlers. |
| `fixtures/sdk.ts` | Optional second in-process SDK handler. |
| `fixtures/runtime.py` | Second MCP request after the granted handler's confirmed reply. |
| `fixtures/seat.ts` | Return refusal messages and support draining runtime output without retaining lines. |
| `fixtures/reply.ts` | Planted launch diagnostic. |
| `fixtures/limits.ts` | Centralized additional time bounds. |
| `fixtures/trial.ts` | Descriptor-limited child runner. |
| `fixtures/scopes.ts` | Cleanup of an empty, exactly named test-owned scope following failure. |
| `ceilings.test.ts`, `end.test.ts`, `hands.test.ts`, `head.test.ts`, `opening.test.ts`, `road.test.ts`, `rooms.test.ts`, `sdk.test.ts`, `time.test.ts` | Register the new cases with the existing trial harness. |

### Verified

- `pnpm -s foundation:typecheck` — exit **0**.
- `pnpm exec vitest run --config foundation/tests/vitest.config.ts --configLoader runner --no-cache wall/table.test.ts` — **13 passed**.
- Vitest collection — **107 distinct cases**, 21 additional.
- Real SDK 0.3.337, box-free stand-in control — `hidden 1 1`. Both handlers executed without the wall. The other five SDK conversation controls also passed.
- Descriptor controls — reached `EMFILE`, freed 2, 6 and 9 descriptors independently, then restored the remainder.
- Filesystem interception controls — synchronous, promise and callback forms passed.
- Python fixtures parsed successfully. Stand-in controls preserved both raw separators and the planted value.
- `git diff --check` — clean. Mechanical checks covered all **35 changed or added files**, including size, filename and whitespace requirements.

I completed the engineering-craft review over my changes.

### Unverified and assumptions

**The lead still needs to demonstrate the red run against `4f7efe87` and the green run against the corrected wall.** I cannot claim either result from this sandbox.

- The private VSOCK listener failed here at socket creation with `PermissionError: [Errno 1] Operation not permitted`. `/var/tmp` is also unwritable here. Neither result proves the wall's isolation.
- The first-probe negative control substitutes the `filtered` finding at the JSON observation boundary. It verifies the refusal path. The independent room probes verify actual socket restrictions. This does not independently prove that the wall's own first probe exercises every socket restriction.
- The free-space, lingering-scope, resolution and cleanup tests assume observable Node filesystem and DNS operations. Their interception points need confirmation on the lead's machine.
- The contract gives no numerical runner-memory allowance for the minute test. I used a **192 MiB peak-RSS growth ceiling**, with a draining reader.
- The stream test allows five seconds after the sender's scope disappears, providing scheduling tolerance around the contractual one-second cutoff.
- The startup race permits additional attempts when machine load places a close outside the requested 50 ms window. Thirty qualifying attempts are required.
- The cleanup test reports an injected I/O error after the first directory removal succeeds physically, allowing independent verification of subsequent clearing without deliberately leaving inaccessible residue.

No bench, lock tool, browser, Docker or live sign-in was used. No commit was made.