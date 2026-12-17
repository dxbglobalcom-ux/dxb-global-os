**Hold piece 32.** The code has three blocking gaps. The runner does not enforce the per-tool allow-list when the SDK dispatches a call. A head can send valid-sized messages faster than the SDK or its consumer can retire them, growing memory in the resident runner. The disk watcher misses allocated blocks held by open files whose directory entries are gone. I found no direct route from an ordinary hand to the holding’s credentials, databases, repository or another client’s directory in the static review. Live isolation remains **UNVERIFIED**.

I audited source `4f7efe87`, tests `3d480edb`, the contract through §8, and the installed SDK 0.3.337. The saved run records **86 passed** over the named code revision. The code revision includes changes to three fixtures relative to the locked test revision, and the original opening fixture has a defect detailed below. I read no other audit reports, made no repository writes, and used no real credentials, service sockets, model calls or internet access. [Contract](/home/dxb/DxB%20Global%20OS/work/jobs/20261117-temel/stage-1/piece-32/SPEC.md) · [Saved run](/home/dxb/DxB%20Global%20OS/work/jobs/20261117-temel/stage-1/piece-32/evidence/audited-run.out:79)

## Part 1 — Before opening the code

These were the failure hypotheses I recorded from the contract alone.

| | A way the code could be wrong while its tests pass |
|---|---|
| 1 | A later mount could expose a host subtree again after an earlier option hid it. |
| 2 | A launcher or filter descriptor could reach the untrusted executable. |
| 3 | The launch broker could inherit a credential or private variable from the runner. |
| 4 | An incorrect seccomp jump or ABI check could allow a prohibited syscall. |
| 5 | The filesystem could be private while a kernel object or process remains shared. |
| 6 | A read-only host mount could still expose a working host socket. |
| 7 | The path validated at opening could name a different object by the time it is mounted. |
| 8 | An input copied into a new directory could actually be a hard link to an outside inode. |
| 9 | A failed opening could leave a folder, socket, listener or transient scope behind. |
| 10 | Two concurrent openings could acquire the same folder or overlapping folders. |
| 11 | A process could survive the runner’s death before its parent-death mechanism is in place. |
| 12 | A child could close its streams and stay alive past `close()`. |
| 13 | A descendant could retain a stream and prevent shutdown from completing. |
| 14 | A queued hand or starting head could cross the shutdown boundary. |
| 15 | A later timeout could overwrite the original cause of an end. |
| 16 | An incomplete launch frame could allow work before the terminator arrives. |
| 17 | A tool call could evade the initial gate at a chunk, line or parser boundary. |
| 18 | Duplicate keys or malformed messages could be interpreted differently by the wall and SDK. |
| 19 | An SDK default could re-enable tools or consume input before the wall is ready. |
| 20 | The proxy could validate one DNS answer and connect to a different address. |
| 21 | A peer could keep proxy buffers or connection work alive past the request deadline. |
| 22 | A file reply could carry the right tag with invalid counts, bytes or content type. |
| 23 | A file hand could open a different object from the one it checked. |
| 24 | An observer could miss disk usage, double-count it, or let a final answer through before its verdict. |
| 25 | UTF-8 cuts, malformed bytes and line counting could violate the stated byte limits. |
| 26 | A timing assertion, mock or synthetic mutation could pass while the production boundary stayed open. |

## Part 2 — Contract and code

### Decisions 1–19

Source locations below refer to `foundation/wall/src/` at `4f7efe87`.

| Decision | Where it stands |
|---|---|
| 1. Separate head and hands | `rooms.ts:30–35,65–69` creates a fresh room for each launch, with the working folder mounted only in hands and observers. |
| 2. Bubblewrap and user scopes | `boxes.ts:10–28` uses the absolute launcher paths and sets the user scope and slice. |
| 3. Opening and refusal | `opening.ts:12–65` checks the fields in order and `index.ts:50–59` uses exclusive directory creation. `opening.ts:73–88` checks staged inputs. `index.ts:92–99` can skip refusal cleanup if draining fails. |
| 4. Opening probe | `probe.ts:9–23,25–88` implements `tight`, the startup timeout and the two-way canary. Its syscall observations supplement the filter inspection. |
| 5. Common confinement | `rooms.ts:13–27` supplies the common namespaces, mounts and environment. `filter.ts:14–26` builds the common filter. Actual descriptor closure and mount behavior depend on bubblewrap. |
| 6. Scope, ceilings and startup mark | `boxes.ts:20–28,46–97`, `rooms.ts:34,39–62` and `files.ts:158–169` set the scope limits and enforce readiness before complete input. The manager-registration race remains unverified. |
| 7. Hand room | `rooms.ts:30–35` supplies `/work`, the hand environment and EOF for Bash’s input once the launcher reads the script. `rooms.ts:13–25` supplies the shared configuration. |
| 8. Shell behavior | `hands.ts:18–72,143–148` validates, times and records the shell. `output.ts:4–34` preserves raw counts and bounded output. The configured timer clears at process exit, ahead of the stream-close event. |
| 9. File hands | `files.ts:14–169` implements the contained file operations. `hands.ts:37–70` and `output.ts:37–74` cap and check replies. Path resolution and the final syscall can disagree under concurrent edits, and reply validation has gaps. |
| 10. Hand queue and disk | `hands.ts:76–136` implements four active, sixteen waiting, FIFO and serialized writers. `probe.ts:91–116` implements the read-only disk look. Open files without names escape its per-folder byte count. |
| 11. Hand names and check order | `contract.ts:3` and `hands.ts:84–88,123–168` implement the names, reach and precedence of closed, grant, readiness, shape and capacity. |
| 12. Head room and login | `rooms.ts:38–69` and `options.ts:6–17` supply the mounts, proxy and environment. The forwarder starts before the token is set. `head.ts:18–39,55–65` gives incomplete protection against the token appearing in output. |
| 13. One road out | `road.ts:5–112` checks the destination, pins its IPv4 answer, bounds header reads and handles connections. A timed-out resolution can remain outstanding, and the diagnostic buckets share the 50-name allowance. |
| 14. SDK options and process interface | `options.ts:20–65` and `policy.ts:3–74` implement the option policy. `head.ts:43–106` supplies the adapter, but registers process-error listeners without delivering an `error` event to them. |
| 15. `init` and tool gate | `lines.ts:3–77` checks offers, blocks pre-init tool calls and bounds each line. It does not enforce the tool list at dispatch or bound total SDK backlog. `head.ts:55–65` can change a frame after validation. |
| 16. First end and admission stop | `index.ts:39–47` closes admission before settling the first cause. `hands.ts:131–136` discards queued work and stops active hands. A previously completed hand can still have an answer pending during its final disk look. |
| 17. Close barrier | `index.ts:32–37,87–90` reuses a single close promise and retains the work folder. `boxes.ts:100–130` waits for process and cgroup disappearance, but relies on one constructed cgroup path and does not reconcile late scope registration with the manager. |
| 18. Runner death | `boxes.ts:20–28`, `rooms.ts:15–16,34,51–62` and `files.ts:158–169` combine parent death, PID namespace teardown and an input barrier. The saved run covers several death barriers. I could not verify them live in this session. |
| 19. Containment of box output and errors | `boxes.ts:53–91`, `hands.ts:18–72`, `head.ts:18–105` and `road.ts:34–112` own the streams and termination handles. The per-line bound does not bound downstream queues, and stderr’s synchronous catch does not contain a rejected promise from an asynchronous sink. |

### Mounts, descriptors and filter

The launcher is `systemd-run --user --scope` → `env -i` → `choom` → `prlimit` → `bwrap`. The launcher receives three stream descriptors and two setup descriptors. Descriptors 3 and 4 carry the NUL-delimited mount and environment options and the cBPF filter. The command line carries neither the token nor the working-folder path. The head’s bootstrap starts the proxy forwarder with null stdin and stdout before reading the token. Bash replaces its input with `/dev/null` once it has read the complete order. The recorded room cases assert that the final command sees only descriptors 0, 1 and 2. I did not independently verify every exec transition. [Launcher](/home/dxb/DxB%20Global%20OS/foundation/wall/src/boxes.ts:20) · [Room tests](/home/dxb/DxB%20Global%20OS/foundation/tests/wall/cases/rooms.ts:56)

Bubblewrap creates the mount namespace, explicitly requests user, PID, network, IPC, UTS and cgroup namespaces, then mounts `/usr` read-only and masks `/usr/local` over it. It installs the compatibility symlinks, private `/proc` and `/dev`, the 512 MiB `/tmp`, and the selected `/etc` objects before applying room-specific mounts. A read-only bind prevents writes from inside the room. Host-side changes by the system or deployment owner can still change the mounted contents. This applies to `/usr`, the selected `/etc` files and directory, the repository-owned file helper and identity files, the runtime and a supplied login file. The runner and hands can change the work folder, and the observer sees a read-only bind of it. PID, network and IPC separation support the expected process, TCP, abstract Unix socket and IPC boundaries. Pathname Unix sockets depend on the visible mounts. Scope limits govern resource use. The keyring requires its own filter checks. [Mount order](/home/dxb/DxB%20Global%20OS/foundation/wall/src/rooms.ts:13) · [Room tests](/home/dxb/DxB%20Global%20OS/foundation/tests/wall/cases/rooms.ts:21)

I imported the commit-matching `filter()` in Node and dumped the buffer. It emitted **200 bytes, 25 instructions**. Each row is an eight-byte little-endian `sock_filter`. Below, targets are zero-based, with offsets applied from the next instruction. [Filter source](/home/dxb/DxB%20Global%20OS/foundation/wall/src/filter.ts:4)

| PC | Emitted bytes | Action and targets |
|---:|---|---|
| 0 | `2000000004000000` | Load architecture at offset 4 → 1 |
| 1 | `150001003e0000c0` | x86-64 architecture → 3, otherwise → 2 |
| 2 | `0600000001000500` | Return `ERRNO(EPERM)` |
| 3 | `2000000000000000` | Load syscall number at offset 0 → 4 |
| 4 | `3500000100000040` | Number ≥ `0x40000000` → 5, otherwise → 6 |
| 5 | `0600000001000500` | Return `ERRNO(EPERM)` |
| 6 | `15000001f8000000` | `add_key` 248 → 7, otherwise → 8 |
| 7 | `0600000001000500` | Return `ERRNO(EPERM)` |
| 8 | `15000001f9000000` | `request_key` 249 → 9, otherwise → 10 |
| 9 | `0600000001000500` | Return `ERRNO(EPERM)` |
| 10 | `15000001fa000000` | `keyctl` 250 → 11, otherwise → 12 |
| 11 | `0600000001000500` | Return `ERRNO(EPERM)` |
| 12 | `1500000141010000` | `bpf` 321 → 13, otherwise → 14 |
| 13 | `0600000001000500` | Return `ERRNO(EPERM)` |
| 14 | `150000012a010000` | `perf_event_open` 298 → 15, otherwise → 16 |
| 15 | `0600000001000500` | Return `ERRNO(EPERM)` |
| 16 | `1500000143010000` | `userfaultfd` 323 → 17, otherwise → 18 |
| 17 | `0600000001000500` | Return `ERRNO(EPERM)` |
| 18 | `15000001a9010000` | `io_uring_setup` 425 → 19, otherwise → 20 |
| 19 | `0600000001000500` | Return `ERRNO(EPERM)` |
| 20 | `15000001aa010000` | `io_uring_enter` 426 → 21, otherwise → 22 |
| 21 | `0600000001000500` | Return `ERRNO(EPERM)` |
| 22 | `15000001ab010000` | `io_uring_register` 427 → 23, otherwise → 24 |
| 23 | `0600000001000500` | Return `ERRNO(EPERM)` |
| 24 | `060000000000ff7f` | Return `ALLOW` |

### Findings

Evidence from `git show` and `git grep` below is from the named revisions. The SDK line numbers refer to the installed `sdk.mjs` as resolved from the wall package.

| Class and claim | Verdict | Finding and evidence | Correction required |
|---|---|---|---|
| **A1. The advertised tool list is not a dispatch allow-list.** | **STANDS AFTER ATTEMPTED REFUTATION** | `lines.ts:12–29` checks tool calls only for readiness and validates names only in `init`. After a good `init`, the SDK routes calls to the named in-process server. It does not reapply the wall’s list when choosing a handler within that server. A supplied server that registers additional handlers therefore exposes more authority than `given.tools` grants. Reading the CLI options and SDK dispatch together was decisive. `git show 4f7efe87:foundation/wall/src/lines.ts` shows the `!working` guard. The resolved SDK’s lines 185 and 189 show server lookup and transport dispatch. The locked test server registers a single handler, so its successful call cannot distinguish these two boundaries. [Wall gate](/home/dxb/DxB%20Global%20OS/foundation/wall/src/lines.ts:8) · [Test conversation](/home/dxb/DxB%20Global%20OS/foundation/tests/wall/fixtures/conversation.ts:6) | Enforce the exact server and tool grant at the host-side dispatch boundary, on every call. Reject ambiguous protocol frames before dispatch. |
| **A2. A head can grow memory outside its scope.** | **STANDS AFTER ATTEMPTED REFUTATION** | The wall limits one line and applies backpressure to the immediate `PassThrough`. The SDK can keep consuming that stream while retaining parsed messages in its own queue. It also launches control handling independently of the read loop. A slow consumer or outstanding handlers can therefore accumulate host-side work. The head’s cgroup cannot cap the resident runner. `git show 4f7efe87:foundation/wall/src/head.ts` shows `stdout.write` as the backpressure signal. The resolved SDK’s line 158 shows `queue.push(e)` without a queue ceiling, and line 183 dispatches control handling without awaiting it. I checked for the SDK’s bounded duplicate-response structures. Those cap different state. [Transport](/home/dxb/DxB%20Global%20OS/foundation/wall/src/head.ts:49) · [Line ceiling](/home/dxb/DxB%20Global%20OS/foundation/wall/src/lines.ts:40) | Bound admitted bytes, message rate and in-flight calls at the runner boundary. Terminate the wall when it exceeds a budget and settle or cancel its pending work. |
| **A3. The 1 GiB disk observer misses live allocations.** | **STANDS AFTER ATTEMPTED REFUTATION** | `probe.ts:96–112` counts blocks reachable through directory entries. Linux retains blocks for an unlinked file until its last descriptor closes. The observer sees the aggregate free space decline, but its remaining trigger is the whole-filesystem 100 GiB reserve. A hand can therefore keep substantial disk allocation across successive looks while remaining below the reported per-folder count. This persists beyond the contract’s acknowledged gap between looks. `git show 4f7efe87:foundation/wall/src/probe.ts` shows `os.fwalk` and `st_blocks` from entries. The installed `unlink(2)` manual confirms the lifetime of those blocks. The locked disk test leaves its files named. [Observer](/home/dxb/DxB%20Global%20OS/foundation/wall/src/probe.ts:91) · [Ceiling test](/home/dxb/DxB%20Global%20OS/foundation/tests/wall/cases/ceilings.ts:7) | Account for allocations held by live hands as well as named files, or enforce storage at a boundary that charges both to the attempt. |
| **B1. Credential handling depends on output representation.** | **STANDS AFTER ATTEMPTED REFUTATION** | `head.ts:47,55–65` checks the original frame and then replaces only an exact quoted token in the raw bytes. Longer strings or different encodings of the same text can escape that operation. A replacement can also change the already-validated frame the SDK receives. `git show 4f7efe87:foundation/wall/src/head.ts` shows the raw-byte `includes(quoted)` check after the gate. The fixture looks for a particular planted marker in the eventual messages. I did not establish that ordinary client text makes the installed runtime return the credential. [Transport](/home/dxb/DxB%20Global%20OS/foundation/wall/src/head.ts:43) · [SDK test](/home/dxb/DxB%20Global%20OS/foundation/tests/wall/cases/sdk.ts:20) | Validate and emit the same parsed representation. Expose bounded, sanitized diagnostics from the credential holder. |
| **B2. File path checks can lose a race with a shell.** | **STANDS AFTER ATTEMPTED REFUTATION** | `files.ts:14–51` resolves names and returns a string path. `load` and `replace` later use that path for separate syscalls. `O_NOFOLLOW` protects the final component of the read, while earlier directory components are resolved again. A simultaneous shell can make a file hand act on a different box-local object or return the wrong answer. The separate mount namespace still bounds what the hand can reach. `git show 4f7efe87:foundation/wall/src/files.ts` shows the path being passed back into `openSync` and `renameSync`. The installed `openat2(2)` manual describes directory-relative confinement. [File helper](/home/dxb/DxB%20Global%20OS/foundation/wall/src/files.ts:14) | Anchor operations to a work-root descriptor and use constrained, descriptor-relative resolution and replacement. |
| **B3. File replies accept impossible data.** | **STANDS AFTER ATTEMPTED REFUTATION** | `output.ts:50–64` verifies image MIME membership, canonical base64 and length, but does not compare the image signature to the MIME type. Its line count treats an empty body as one line in the in-range, uncut branch. An impossible reply can therefore look like successful work to the caller. `git show 4f7efe87:foundation/wall/src/output.ts` shows both checks. [Reply validator](/home/dxb/DxB%20Global%20OS/foundation/wall/src/output.ts:37) | Match the signature to the reported type and enforce the reader’s empty-page and line invariants in the reply validator. |
| **B4. Startup rejection and stream faults have cleanup gaps.** | **STANDS AFTER ATTEMPTED REFUTATION** | In `index.ts:92–99`, a rejected `group.drain()` skips removal of the temporary directory and release of the folder reservation. In `index.ts:69–79`, a staged-input or environment failure consumes the one start before taking the wall through `end`. In `head.ts:35,99–105`, a synchronous stderr throw is caught, a rejected asynchronous return is ignored, and the process adapter emits only `exit`. `git show` of those sources and the SDK’s `SpawnedProcess` declarations at lines 10735–10782 establish the mismatch. The direct-head test covers a synchronous callback throw. [Opening](/home/dxb/DxB%20Global%20OS/foundation/wall/src/index.ts:69) · [Adapter](/home/dxb/DxB%20Global%20OS/foundation/wall/src/head.ts:83) · [Test](/home/dxb/DxB%20Global%20OS/foundation/tests/wall/cases/head.ts:7) | Route startup failures through one terminal path, unwind independently owned resources even when draining fails, and contain asynchronous sink failure. Implement the adapter’s process-error event. |
| **B5. Proxy accounting and pending work outlive their stated limits.** | **STANDS AFTER ATTEMPTED REFUTATION** | A request timeout closes the client but does not cancel its pending `lookup`. Replacements can create more outstanding DNS work while earlier requests remain unresolved. Also, `counts.size` counts `unreadable` against the 50 distinct readable names. Connections inside a normal established tunnel use stream backpressure. `git show 4f7efe87:foundation/wall/src/road.ts` shows the uncancelled `await resolve(host)` and the shared map. [Proxy](/home/dxb/DxB%20Global%20OS/foundation/wall/src/road.ts:20) | Bound or share outstanding resolution work and give the two summary buckets separate accounting. |
| **B6. The close result can precede final operation bookkeeping.** | **STANDS AFTER ATTEMPTED REFUTATION** | A hand callback creates a result, then waits for the final look and scope removal before answering the caller. If an ordinary close arrives during that wait, `stop` changes the task’s internal state but the captured result can still resolve successfully. `git show 4f7efe87:foundation/wall/src/hands.ts` shows the result captured at lines 62–70 and returned after the asynchronous barrier at lines 102–114. Scope drain itself is a separate promise. [Hand lifecycle](/home/dxb/DxB%20Global%20OS/foundation/wall/src/hands.ts:95) | Define one completion point for a hand and use it for the first cause, the caller’s answer and the close barrier. |
| **B7. The locked suite and the green receipt differ.** | **STANDS AFTER ATTEMPTED REFUTATION** | `git diff --stat 3d480edb 4f7efe87 -- foundation/tests/wall` reports three changed files. At the locked revision, `cases/opening.ts:39,50–52` passes a numeric `file` to a fixture expression that calls `startsWith` before `openWall` is reached. The descriptor fixture also changed where it observes descriptors. The locked suite’s ordinary `init` fixture serializes with `json.dumps` and registers one tool. It leaves out a same-server forbidden handler, duplicate-key policy, sustained SDK backlog and unlinked live disk blocks. [Saved run](/home/dxb/DxB%20Global%20OS/work/jobs/20261117-temel/stage-1/piece-32/evidence/audited-run.out:79) · [Stand-in](/home/dxb/DxB%20Global%20OS/foundation/tests/wall/fixtures/runtime.py:9) | Name the fixture revision in the receipt. Add canary cases at the missing boundaries and confirm each case fails when its corresponding protection is removed. |
| **C1. Some assertions give weaker evidence than their labels suggest.** | **STANDS AFTER ATTEMPTED REFUTATION** | `fixtures/runner.ts:18–29` holds the death barrier before exec of the actual launcher. It does not hold a manager registration in flight. `fixtures/scopes.ts:9–16` treats a missing slice as no scopes, and its own cleanup uses a saved PID after a membership check. `cases/road.ts:39–43` accepts several HTTP results where the contract specifies 400 and uses an elapsed-time window that can fail under heavy scheduling delay. The room tests query real host interface and path metadata, but the reviewed fixture connects to planted sockets and reads only its own canaries and sandbox metadata. `git show` at `3d480edb` supplies each of those lines. [Death fixture](/home/dxb/DxB%20Global%20OS/foundation/tests/wall/fixtures/runner.ts:15) · [Scope fixture](/home/dxb/DxB%20Global%20OS/foundation/tests/wall/fixtures/scopes.ts:6) · [Proxy tests](/home/dxb/DxB%20Global%20OS/foundation/tests/wall/cases/road.ts:34) | Put the barrier at manager registration, clean the fixture’s own scope by scope identity, and assert the contracted response with a controlled request deadline. |

### Refuted and unverified claims

- **REFUTED — A second DNS lookup can change the tunnel destination.** `git show 4f7efe87:foundation/wall/src/road.ts` shows that all IPv4 answers are checked and `upstream.connect` receives the checked number. The numeric-address exception is in the contract. No DNS or socket was contacted to reach this conclusion. [Proxy](/home/dxb/DxB%20Global%20OS/foundation/wall/src/road.ts:5)
- **REFUTED — Spacing, key order or ordinary chunk splitting alone bypasses the `init` check.** The wall buffers by line and both parsers use `JSON.parse`. A read-only Node harness accepted a valid reordered `init` exactly once after I split it across chunks. In the inspected versions both parsers give duplicate keys last-value semantics. The wall lacks an explicit duplicate-key policy, and B1 shows that its transformation after checking can make the delivered frame differ. The saved run reports passing real-SDK cases for an early tool call and for a bad `init` followed by a tool call in the same write. [Parser](/home/dxb/DxB%20Global%20OS/foundation/wall/src/lines.ts:8) · [Saved SDK run](/home/dxb/DxB%20Global%20OS/work/jobs/20261117-temel/stage-1/piece-32/evidence/audited-run.out:75)
- **REFUTED — The output cut mishandles every exact-limit answer.** A read-only Node harness ran `capture(8, 16)` with 24 ordinary bytes in two writes and recovered all 24. A one-line in-memory copy changing `<=` to `<` failed that assertion. The locked shell test has the same exact-boundary assertion at 24,000 stdout and 10,000 stderr bytes and tests two-, three- and four-byte edge letters. The mutation was measured in memory. The boxed test was not rerun. [Capture](/home/dxb/DxB%20Global%20OS/foundation/wall/src/output.ts:15) · [Shell edges](/home/dxb/DxB%20Global%20OS/foundation/tests/wall/cases/shell.ts:43)
- **UNVERIFIED — Every process and scope disappears under all close and death interleavings.** Admission changes synchronously before cancellation. The production path uses held process handles and scope identities. The remaining cases are manager registration during close, a process that closes its streams while alive, and a descendant that keeps streams open after the principal exits. `boxes.ts:86–90,100–130` can declare the observed cgroup gone when the constructed path is absent, with no manager acknowledgement in that path. The installed `bwrap(1)` and `pid_namespaces(7)` manuals support the intended parent-death and PID-namespace behavior once setup is complete. They do not prove the registration race. A close barrier needs an acknowledged scope lifetime or a test of that interleaving. [Scope handling](/home/dxb/DxB%20Global%20OS/foundation/wall/src/boxes.ts:81)
- **UNVERIFIED — Live mounts, descriptor closure, all kernel object families and real-runtime handling of hostile client text.** The source and M2/M2b receipts support the named mechanisms. The historically measured suite is useful for corroboration. It cannot establish the state of this audit environment or complete the contract’s live-model receipt. The exact probe below failed before a box was created. Static findings above stand on the cited source. [Namespace setup](/home/dxb/DxB%20Global%20OS/foundation/wall/src/rooms.ts:13) · [Measured limits](/home/dxb/DxB%20Global%20OS/work/jobs/20261117-temel/stage-1/piece-32/SPEC.md:127)

```text
$ /usr/bin/bwrap --ro-bind /usr /usr --symlink usr/lib /lib --symlink usr/lib64 /lib64 --unshare-all /usr/bin/true
bwrap: No permissions to create a new namespace, likely because the kernel does not allow non-privileged user namespaces.
```

The commit-matching source passed the following command with exit 0. A separate read-only Node check counted **70 SDK option keys** and verified the fixed values. The SDK’s installed code translates the empty built-in tool list, settings list and permission configuration into launch options. Its `verbatimPrompts` path marks messages as client-composed. This verifies the options and transport implementation as inspected. End-to-end behavior through the real runtime remains unverified. [Options](/home/dxb/DxB%20Global%20OS/foundation/wall/src/options.ts:51) · [Policy table](/home/dxb/DxB%20Global%20OS/foundation/wall/src/policy.ts:3)

```sh
foundation/wall/node_modules/.bin/tsc --noEmit --incremental false \
  --module nodenext --target es2022 --strict --skipLibCheck \
  --allowImportingTsExtensions foundation/wall/src/index.ts
```

## Part 3 — What the contract asks for that the code does not deliver

- Exact per-tool enforcement across the SDK dispatch boundary, using the same frame the wall validated.
- A bound on retained host-side messages, in-flight work and unresolved proxy lookups, with failure contained to the wall.
- Per-attempt disk accounting that includes allocations held by live hands after the names disappear.
- File operations anchored to the checked directory under concurrent changes, and reply validation that enforces the declared content type and line counts.
- Complete refusal cleanup, reliable process-error delivery, containment of asynchronous diagnostic failures, and a single completion point for hand answers and close.
- A scope shutdown barrier that accounts for registration still in flight, plus evidence that the locked suite can detect failures at these boundaries.
- Complete diagnostic accounting for 50 readable destinations alongside the separate summary buckets.

**The first three changes**

1. Enforce the exact tool grant inside the runner at dispatch. Give the gate and SDK a single validated protocol representation.
2. Bound bytes, queued messages and outstanding calls before the SDK can retain them. Tie those budgets to wall shutdown and pending-work settlement.
3. Enforce or measure disk use at the attempt boundary, including open unlinked files, and verify that the stop occurs while the per-attempt limit is exceeded, before the shared reserve is at risk.
