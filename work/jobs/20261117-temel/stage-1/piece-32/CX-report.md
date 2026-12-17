Implemented all 14 corrections across 11 files in `foundation/wall/src/`. The code is ready for the lead's boxed verification. No commit, staging, dependency changes or test edits.

### Corrections

| # | Files | Result |
|---|---|---|
| 1 | `filter.ts`, `probe.ts` | Both socket calls permit families 1, 2, 10 and 16 only. The opening probe checks family 40. |
| 2 | `boxes.ts`, `index.ts`, `probe.ts` | A launch without a PID throws before registration. Each caller handles the failure. |
| 3 | `boxes.ts` | Scope removal requests a named stop, including before readiness. Cleanup retains the ten-second bound. |
| 4 | `boxes.ts` | Readiness requires the expected scope directory. |
| 5 | `boxes.ts` | Hand streams are cut one second after exit. Head streams retain their remaining output. |
| 6 | `rooms.ts`, `probe.ts`, `hands.ts` | Reopens inaccessible directories, preserves other permission bits and reports the five disk causes. |
| 7 | `index.ts`, `head.ts`, `probe.ts` | Launch diagnostics reach `said` and `wall.not_started`, with redaction. |
| 8 | `options.ts`, `lines.ts` | `StructuredOutput` is required exactly when `outputFormat` is supplied. |
| 9 | `lines.ts` | Checks individual and batched tool calls against the granted names before forwarding. |
| 10 | `lines.ts` | Escapes both Unicode separators and enforces a rolling 256 MB minute limit. |
| 11 | `head.ts` | Redacts embedded JSON sign-ins and handles rejected diagnostic promises. |
| 12 | `road.ts` | Shares an outstanding lookup and counts 50 readable names separately from both collecting names. |
| 13 | `index.ts` | Owner-prefixed temporary directories and independent cleanup steps preserve the original refusal. |
| 14 | `output.ts` | Rejects an empty text answer claiming a positive line count. |

### ✓ Verified

- `pnpm -s foundation:typecheck` — exit 0.
- `pnpm -s foundation:test wall/table.test.ts --no-cache` — **13 passed**.
- `git diff --check -- foundation/wall` — exit 0.
- Temporary trials under `/tmp/wall32.5bq8stpz/` passed, including:
  - All 33 filter instructions and 118,800 simulated decisions.
  - Real descriptor exhaustion with `EMFILE`, synchronous refusal and successful drain.
  - Plain Node file operations and forged empty-line rejection.
  - 512,000 small JSON lines, minute expiry and limit-plus-one rejection. Peak RSS was 80,892 KiB.
  - Real SDK with a plain stand-in runtime across six modes. The granted handler ran once and the hidden handler zero times.
  - Actual directory permission recovery, simulated disk limits, cleanup failure injection, delayed scopes, held hand streams and slow head output.
  - Simulated scope timeout at 10,000 ms and successful cleanup after disappearance.
  - Thirty-two waiting connections sharing one simulated lookup, with both collecting names outside the fifty-name allowance.

The largest source file is 6,592 bytes. Filename checks and the engineering-craft review passed.

### ⚠ Unverified — lead's bench required

Real bubblewrap isolation, installed kernel filter enforcement, systemd scope races, cross-hand descriptor transfer, network forwarding and the complete wall suite remain unverified here. Creating the planted Unix listener returned `EPERM`, so the road trial used in-memory connections.

**Test integration finding:** the concurrent `cases/disk.ts` currently intercepts `existsSync` and Node's `statfs`. The implementation checks scopes with `statSync` and measures free space with Python's `statvfs` inside the look. Those injections will not reach the corresponding measurements. I left the tests untouched.

### Implementation choices

- Millisecond buckets provide a bounded rolling-minute counter.
- Scope stops use the existing 20 ms polling interval and bounded `systemctl` calls.
- A missing PID produces a synchronous generic launch diagnostic because Node delivers the underlying error asynchronously.
- Malformed, failed or unanswered disk measurements produce `silent`.
- Redaction handles JSON escaping, preserves punctuation and distinguishes the 15/16-character threshold.
- Cleanup preserves the first refusal even when a later removal fails.

The shared records were updated concurrently by the lead. I made no record changes.