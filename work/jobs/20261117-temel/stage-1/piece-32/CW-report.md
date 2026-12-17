## Piece 32 — code hand report

**Implementation written. Typecheck and all 13 box-independent locked tests passed. Real-box verification remains with the lead.**

Only `foundation/wall/src/` changed. No tests, dependencies, locks, contracts, records or Git staging were changed.

### Files written

| File | Responsibility |
|---|---|
| `index.ts` | Opening, lifecycle, first-cause termination and repeated close |
| `contract.ts` | Public types, refusals, hand grants and argument checks |
| `opening.ts` | Ordered admission checks, folder reservation and input inspection |
| `boxes.ts` | Scope launch, descriptors, startup deadline, termination and scope removal |
| `rooms.ts` | Shared isolation settings, hand execution and head bootstrap |
| `filter.ts` | Classic BPF syscall filter |
| `passwd`, `group` | Private seat identity |
| `probe.ts` | Opening self-check, `tight` and read-only disk inspections |
| `hands.ts` | FIFO scheduling, four active hands, sixteen waiting, serialized mutations and limits |
| `files.ts` | Standalone file program, path resolution, atomic replacement, editing and paginated reads |
| `output.ts` | Bounded shell output and file-response validation |
| `policy.ts` | Exhaustive SDK option classification |
| `options.ts` | SDK option construction and launch-environment validation |
| `lines.ts` | Streaming initialization checks and early tool-call rejection |
| `head.ts` | SDK process adapter, startup handshake, diagnostics and termination |
| `road.ts` | CONNECT authorization, address checks, connection limits and reporting |

### ✓ Verified

| Command | Decisive result |
|---|---|
| `pnpm -s foundation:typecheck` | Exit 0 |
| `pnpm -s foundation:test wall/table.test.ts --no-cache` | 13 passed |
| `node /tmp/wall32.3bcApy/check.mjs` | 25 BPF instructions, 3,072 decisions, 24 UTF-8 output edges, 39 file commands and four head streams passed |
| `node /tmp/wall32.3bcApy/atomic.mjs` | 886 concurrent reads observed complete files |
| `node /tmp/wall32.3bcApy/open.mjs` | 31 opening refusals, worker thread, SDK resolution, input traps and option checks passed |
| `node /tmp/wall32.3bcApy/roadfull.mjs` | Simulated CONNECT responses, capacity, name aggregation and five private DNS refusals passed |
| `node /tmp/wall32.3bcApy/wrong.mjs` | Seven malformed or mismatched file replies refused |
| `node /tmp/wall32.3bcApy/more.mjs` | Five real-SDK stand-in scenarios, scheduling, output limits, abort, head death, timeout, stalled disk inspection and stalled startup passed with a substitute launcher |
| `python3 /tmp/wall32.3bcApy/checktree.py` | 17 files, largest 6,568 bytes, names and whitespace passed |

The trials exposed a descriptor problem. Node's extra duplex descriptors did not deliver EOF using `end()` alone. The launcher now closes each descriptor after its write completes. The substitute-launcher integration passed afterward.

I completed the design-smell review over my changes.

### ⚠ Unverified

- Actual bubblewrap isolation, installed seccomp enforcement, systemd ceilings, scope disappearance and runner-death barriers.
- Real UNIX and TCP forwarding. Both listener attempts returned `EPERM` in this sandbox. The fallback exercised the protocol using in-memory duplex streams.
- The remaining locked cases requiring `/var/tmp`, service-manager access or boxes.
- Live-model execution and the independent audits.

### Locked-test findings

1. **`cases/opening.ts:52`** calls `file?.startsWith("/")` for the deliberately malformed `{ file: 1 }` example. Node reproduced `TypeError: 1?.startsWith is not a function` before the wall receives the request. Decision 3 requires `wall.login`.
2. **`fixtures/seat.ts:19`** creates the parent without an explicit mode. This shell's `0002` mask produced `0775` in the equivalent trial. Decision 3 requires refusal of a group-writable parent. The lead should verify the bench's mask.

I preserved both contract requirements and changed neither test.

### Implementation choices

Where the contract left discretion, I chose:

- Twelve random hexadecimal characters for wall identifiers.
- UID and GID 1000 for the measured seat identity.
- Python bootstrap with a readiness check for `socat`, followed by the login mark and runtime execution.
- A 40-link traversal limit, strict UTF-8 paths, and exclusive temporary files beside their destinations.
- Allocated disk blocks counted once per inode, with directory entries counted individually.
- IPv4 DNS resolution with the checked numerical address used for connection, including rejection of shared-address and multicast ranges.
- Strict SDK server-instance checks and frozen fixed options.
- Direct scope termination through `cgroup.kill`, with exact-unit `systemctl` fallback.

**The code is ready for the lead's real-machine run and line review. No commit was made.**