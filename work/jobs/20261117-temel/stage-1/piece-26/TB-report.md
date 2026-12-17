# Piece 26 — Store test hand

**The tests are written. The expected red baseline is confirmed.**

I read the whole contract twice, Q4 and its measurement script, and the engineering craft guide. I wrote 15 files under `foundation/tests/store/`. No implementation files were changed. Nothing was staged or committed.

## 1. Files written

| File | Coverage |
|---|---|
| `entries.test.ts` | Individual and combined refusals, empty input, 100-entry cap, canary controls |
| `paths.test.ts` | Root, internal folders, room, place and destination validation |
| `lists.test.ts` | Exact lists and hashes, byte ordering, immutable copies, size and count limits, malformed lists |
| `damage.test.ts` | Five corruption modes at each of three list positions |
| `races.test.ts` | Witnessed growth, replacement races, process deaths, concurrent writers and layouts, disk limits |
| `package.test.ts` | Package dependencies, imports, mutations, publication order and planted controls |
| `cases/entries.ts` | Real filesystem traps, including FIFO, socket and character-device inodes |
| `cases/peer.ts` | Isolated child process calling the public store interface |
| `cases/probe.ts` | Observation of real filesystem operations and deterministic changes during calls |
| `cases/reading.ts` | TypeScript syntax-tree inspection of the package |
| `fixtures/door.ts` | Public contract types and package import |
| `fixtures/disk.ts` | Private folders, canaries, streaming integrity checks and delivery verification |
| `fixtures/lists.ts` | Fixed independent Python `hashlib` reference values |
| `fixtures/peers.ts` | Child readiness barrier, observation, deadlines and cleanup |
| `fixtures/trial.ts` | Shared test lifecycle, refusal comparisons and fault checks |

## 2. Verification

### Typecheck

Ran `pnpm -s foundation:typecheck`.

Final exit status was `2`. Its only diagnostic was:

```text
foundation/tests/store/fixtures/door.ts(1,10): error TS2305:
Module '"@dxb-foundation/store"' has no exported member 'openStore'.
```

Earlier runs also encountered missing files belonging to the concurrent artifact-test session. Those diagnostics disappeared on the final run without changes from me.

### Vitest

Ran each file separately using the prescribed command.

```bash
pnpm -s exec vitest run --config foundation/tests/vitest.config.ts store/<file>.test.ts
```

| File | Tests | Red | Green |
|---|---:|---:|---:|
| `damage.test.ts` | 15 | 15 | 0 |
| `entries.test.ts` | 26 | 26 | 0 |
| `lists.test.ts` | 38 | 38 | 0 |
| `package.test.ts` | 6 | 2 | 4 |
| `paths.test.ts` | 36 | 36 | 0 |
| `races.test.ts` | 17 | 17 | 0 |
| **Total** | **138** | **134** | **4** |

All six commands exited `1`.

- **133 failures** reported `@dxb-foundation/store must export openStore`.
- **One failure** reported an empty set of package operations where copy, sync and hard link were required.
- The four independent package checks passed.

The empty package accounts for every red result.

### Independent checks

Small scripts under `/tmp` also established the following.

- All 37 fixed list digests independently matched.
- Both planted canary searches fired, including a marker crossing a read-block boundary.
- FIFO, socket and character-device inode checks each returned `true`.
- The file-size limit produced `EFBIG`.
- The growth, hard-link swap, symbolic-link swap and parent-redirection probes fired.
- Synchronous, callback, promise, file-handle and stream reads each accounted for the correct byte count.
- All 15 filenames passed the prohibited-substring check. The largest file is 9,361 bytes.

I checked my lines against the twelve engineering smells. During verification I found and fixed double counting of `readFileSync` when Node delegates internally to `readSync`.

## 3. Wrong stores and their detecting cases

These are the intended rejection cases. Their effectiveness against the future implementation remains to be demonstrated when that implementation exists.

| Wrong store | File and test title |
|---|---|
| Follows a final symbolic link | `entries.test.ts` — `refuses alone — "link.txt"` and `refuses alone — "nested/last"` |
| Follows a directory link | `entries.test.ts` — `refuses alone — "dirlink"` |
| Follows a link on the way into the folder | `paths.test.ts` — `place refuses final link`, `place refuses middle link` |
| Waits forever on a pipe | `entries.test.ts` — `refuses alone — "pipe.html"` with a separately supervised child |
| Judges one file and opens another | `races.test.ts` — `judges the opened file after a last-moment swap` and `... link swap` |
| Reopens an already judged parent by name | `races.test.ts` — `an open parent survives redirection of its name` |
| Silently omits bad entries and returns a version | `entries.test.ts` — `refuses the whole beside ok.html — all Q4 entries` |
| Stops collecting refusals prematurely | `entries.test.ts` — `names exactly 100 distinct bad entries and counts the rest` |
| Hashes one reading and stores another | `package.test.ts` — `one source pass, full file sync, hard link, directory sync before reply and on reuse` |
| Ignores a changing source | `races.test.ts` — `grows during a witnessed read`, also beside every Q4 trap |
| Believes an existing object solely by its name | `damage.test.ts` — `first/middle/last object changed leaves no delivery`, including the subsequent `take` |
| Writes directly to the final name | `races.test.ts` — `kill with incoming present, keep old bytes and retry 1–3`, plus the publication trace |
| Overwrites an existing object | `lists.test.ts` — `byte order, exact list and hash, one immutable copy per digest`, plus all damage cases |
| Answers before durability operations complete | `package.test.ts` — `one source pass, full file sync, hard link, directory sync before reply and on reuse` |
| Sorts by locale | `lists.test.ts` — `byte order, exact list and hash, one immutable copy per digest` |
| Writes a different list from decision 2 | The same fixed-oracle case, plus `2000 files fit and one more refuses the whole` |
| Publishes a partial delivery | `races.test.ts` — `layOut appears whole while take runs` and `file size limit during layOut leaves no partial delivery` |
| Lays out through a link | `paths.test.ts` — `into refuses link`, `into refuses dangling`, `into refuses alias of store` |
| Trusts a stored link to the correct bytes | `damage.test.ts` — `first/middle/last object link to right bytes leaves no delivery` |
| Removes an existing object | `package.test.ts` — `no removal or rewriting of stored objects`, plus the immutable inventory and kill cases |
| Allows other users to read the store | `paths.test.ts` — `root refuses group`, `root refuses others`, and equivalent `objects` and `incoming` cases |

## 4. Decisions where the contract leaves room

- Invalid UTF-8 filenames use Node’s replacement-character representation in the expected answer. Newlines and control characters remain actual characters in the returned string.
- Invalid `room` and `place` arguments use `store.bad_place`. Invalid internal store folders use `store.bad_root`.
- The losing concurrent layout uses `store.bad_place`.
- An existing stored symbolic link uses `store.damaged`, including when its target contains the correct bytes.
- For a replacement witnessed during opening, the cases allow `changed` or the specific detected entry defect. Parent redirection may preserve the original open folder or refuse safely.
- For aggregate count and size violations, the offending filename can depend on traversal order. The tests allow the applicable filename while requiring the correct refusal reason.
- The empty-input case requires `empty` and a string path without prescribing the spelling of that path.
- Object names are interpreted as direct SHA-256 filenames under `objects/`.
- The full-disk simulation uses a child-local 4,096-byte `RLIMIT_FSIZE` with `SIGXFSZ` handled. This produces a real interrupted write and `EFBIG` without consuming shared disk capacity or requiring root.
- Hang guards are centralized at 360 seconds per test, 120 seconds per child and 60 seconds per observation.

## 5. Remaining verification and limitations

**No requested F category was intentionally left without a case.**

The following remains unverified:

- The implementation does not exist yet. The behavioural cases cannot establish successful operation or demonstrate rejection of actual defective implementations until it does.
- This session mounts `/var/tmp` read-only. Both shell and Node probes returned `EROFS`. The tests retain the required `/var/tmp` location. Independent fixture measurements used disposable `/tmp` directories.
- Unix socket binding returned `EPERM`. Creating a socket inode directly succeeded. An ordinary device creation also returned `EPERM`, while an unprivileged Linux `0:0` character inode succeeded. Those working alternatives are in the fixtures.
- `strace` was denied by the sandbox. The observation cases therefore instrument Node’s public filesystem calls in disposable children. Their coverage depends on the implementation using observable Node filesystem interfaces.
- Process termination and completed synchronization calls provide evidence about publication ordering and crash consistency. **Physical durability across a power cut requires separate evidence.** The source reader also cannot establish the absence of every conceivable indirect mutation.
- Live database-door equality was not run. The fixed reference lists implement decision 2 independently of the store. The bench remains untouched.

**Handover status:** 15 untracked test files, 138 cases, expected red baseline established. Ready for the lead’s review.