## Piece 26 — file store

**Implemented. Typecheck passed. All 138 store cases passed on ext4 and tmpfs.**

One environment limitation remains. `/var/tmp` is mounted read-only in this session. I measured on the same physical ext4 filesystem instead, using a temporary directory within the permitted source tree. All temporary files were removed.

### 1. Files written

All seven files are under `foundation/store/src/`.

| File | Responsibility | Bytes |
|---|---|---:|
| [index.ts](foundation/store/src/index.ts) | Public asynchronous interface | 1,022 |
| [faults.ts](foundation/store/src/faults.ts) | Error codes, original causes and resource cleanup | 1,567 |
| [folders.ts](foundation/store/src/folders.ts) | Descriptor-based traversal, ownership, permissions and separation | 4,511 |
| [list.ts](foundation/store/src/list.ts) | Canonical list, hashing and validation | 2,177 |
| [take.ts](foundation/store/src/take.ts) | Collection, entry classification and refusals | 3,753 |
| [objects.ts](foundation/store/src/objects.ts) | Streaming, immutable publication, durability and verification | 4,045 |
| [layout.ts](foundation/store/src/layout.ts) | Verified reconstruction and atomic delivery | 2,831 |

No dependency added. No `any`. Every file is below 20,000 bytes. I reviewed the implementation against the twelve smells in `codebase-design.md`.

No tests, contracts, records or lockfiles changed. Nothing staged or committed.

### 2. Verification

**✓ VERIFIED**

`pnpm -s foundation:typecheck` returned `exit 0`.

I ran each test file separately using `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts store/<file>`.

| Test file | ext4 | tmpfs |
|---|---:|---:|
| damage.test.ts | 15 passed | 15 passed |
| entries.test.ts | 26 passed | 26 passed |
| lists.test.ts | 38 passed | 38 passed |
| package.test.ts | 6 passed | 6 passed |
| paths.test.ts | 36 passed | 36 passed |
| races.test.ts | 17 passed | 17 passed |
| **Total** | **138 passed** | **138 passed** |

The original, unmodified environment produced five passes and 133 failures at fixture creation, all with `EROFS: read-only file system, mkdtemp '/var/tmp/store26-XXXXXX'`.

For the two successful runs, an external temporary Node preload redirected only that exact fixture-directory prefix. Test sources, assertions, package code and filesystem operations remained unchanged.

Additional independent probes passed:

- 246 deliberately shortened writes completed with identical output.
- A zero-progress write failed without publishing an object.
- An injected `ENOSPC` followed by cleanup `EIO` retained both errors.
- A same-size source rewrite was refused as `changed`.
- Invalid runtime argument types were refused with their contract codes.
- `umask 0777` produced the required final permissions. The first probe exposed an initialization defect, which I corrected before rerunning the suites.
- Directory-sync failures during first publication and reuse both prevented success. Retry succeeded and preserved both abandoned incoming names.
- Replacing `objects/` with a symlink after opening the store was refused by both operations.

No test contradicted the contract.

### 3. Measurements

The ext4 benchmark used device `66306`, independently confirmed by `stat` for both `/var/tmp` and the permitted measurement directory.

Each operation ran in a separate Node process. Peak memory is `process.resourceUsage().maxRSS`. Input generation and independent output verification were outside the timed interval. The large file contained actual random bytes. The small files contained 20,000 random bytes each.

| Workload | Operation | Seconds | Peak RSS |
|---|---|---:|---:|
| 1 × 2 GiB | `take` | 1.672 | 76,988 KiB |
| 1 × 2 GiB | `layOut` | 1.487 | 77,944 KiB |
| 2,000 × 20 KB | `take` | 23.338 | 78,280 KiB |
| 2,000 × 20 KB | `layOut` | 0.421 | 76,880 KiB |

Independent SHA-256 comparison returned `verified 1` and `verified 2000`.

The small-file ingestion cost includes the required per-object durability barriers. I retained those barriers.

Cleanup verification returned `temporary directories removed`.

### 4. Decision 18 — implementation trace

| Contract requirement | File and lines |
|---|---|
| One asynchronous interface, no login or job knowledge | `index.ts:1–27` |
| Six error codes, original machine cause retained | `faults.ts:3–18,28–53` |
| Absolute root, existing folder, no links, process ownership and mode 700 | `folders.ts:5–47,57–65,90–94` |
| Create or revalidate `objects/` and `incoming/` | `folders.ts:49–55,95–113` |
| `take` returns a version or refusals | `take.ts:7–27,73–83` |
| Absolute owned room, valid relative place, held-folder traversal | `folders.ts:57–85`, `take.ts:12–15,40–54` |
| Refuse the whole on an unsafe entry, first 100 and remainder | `take.ts:17–38,45–82` |
| Link, hard link, pipe, socket, device, special bits, unreadable and changed entries | `take.ts:30–38,51–75`, `objects.ts:24–38,73–74` |
| Bad names, invalid UTF-8, count, apparent size, empty input and empty folders | `take.ts:40–50,70–82`, `list.ts:8–15` |
| Preserve refusal path text and warn the caller about JSON rendering | `take.ts:23–26,43–50`, `index.ts:11–15` |
| Open without following worker links or blocking on special files | `folders.ts:5–15`, `take.ts:51–68` |
| Single-pass copy and hash, complete writes, unchanged source | `objects.ts:8–38,62–77` |
| Mode 400, file sync, exclusive hard link, directory sync, incoming cleanup | `objects.ts:62–96` |
| Existing object verified against size and digest, directory synced on reuse | `objects.ts:40–60,81–94` |
| Missing and damaged objects distinguished without repair | `objects.ts:43–59` |
| Entire list and supplied hash validated before reconstruction | `index.ts:22–24`, `list.ts:31–58` |
| Absent absolute destination, private owned parent, store separation | `layout.ts:7–18,47–53`, `folders.ts:71–78` |
| Verified sibling staging, atomic publication, loser protects winner | `layout.ts:20–75` |
| Output files 600, folders 700, no executable files | `layout.ts:30–42,62–64`, `folders.ts:49–55` |
| Cleanup after failure, original cause retained | `layout.ts:56–64`, `faults.ts:28–53` |
| No object removal or modification, cleanup limited to own incoming file | `objects.ts:62–96`, `layout.ts:57–61` |
| Collection only after successful wall shutdown | `index.ts:11–15` documents the runner's required precondition. `take.ts:64–75` and `objects.ts:24–38,73–74` detect observed changes. |

**Decision 2** is implemented in `list.ts:8–58`. The writer has one canonical representation, ASCII byte ordering, SHA-256 and LF termination. The reader checks the 600,000-byte ceiling, grammar, ordering, uniqueness, ancestor collisions, file count and aggregate size.

### 5. Contract choices

- **Linux descriptor handling.** I used Linux `O_PATH`, `O_NOFOLLOW`, `O_NONBLOCK` and `/proc/self/fd`. This allows classification before opening a device for I/O and reopening the exact pinned regular inode. Node 22 does not expose `O_PATH`, so its Linux value is documented in `folders.ts`.
- **Buffer size.** Each operation owns one reusable 256 KiB buffer.
- **Change detection.** Source checks include nanosecond modification and change times, size and link count. Stored-object verification permits change-time movement caused by a concurrent publisher removing its incoming hard link.
- **Existing object permissions.** A stored object with a mode other than 400 is treated as damaged.
- **Refusal ordering.** The first 100 follow filesystem traversal order. Invalid directory names refuse that entry without descending into it. Empty input uses `path: ""`. An already-refused tree receives no additional synthetic `empty` refusal.
- **Absolute paths.** I reject `..` and symlink components throughout caller-supplied paths. This prevents normalization from concealing an unsafe component.
- **Failed durability barrier.** A failed object-directory sync leaves the incoming name for later cleanup and returns failure.
- **Concurrent delivery.** Each successful version contains at least one file. Linux directory rename cannot replace another contender's nonempty published directory. The private destination parent is assumed to remain under the trusted caller's control.
- **Cleanup errors.** The original failure remains the primary error. Additional cleanup faults are retained in `cleanup`.
- **Wall lifecycle.** The store has no wall handle in its contracted interface. The runner must enforce the shutdown precondition.

### 6. Coverage limits

**⚠ UNVERIFIED**

- The exact `/var/tmp` execution remains blocked by the read-only mount. Both native fixture creation and the benchmark directory creation returned `EROFS`.
- A physical power interruption was not performed. The publication sequence and process-kill cases provide evidence within the contract's stated limit.
- A genuinely exhausted filesystem was not created. The suite exercised a real `EFBIG` limit, and the supplemental probe injected `ENOSPC`.
- Database parity and live wall lifecycle enforcement require the other pieces and their authorized integration runs. No bench or instance was touched.
- The standing suite alone would not establish restrictive-umask handling, same-size rewrites, simultaneous primary and cleanup failures, zero-progress writes, or failed directory synchronization on reuse. The supplemental probes exercised those cases.

The implementation is ready for the lead's independent review and audit.