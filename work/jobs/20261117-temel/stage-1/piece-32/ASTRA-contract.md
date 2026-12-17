# Piece 32 — blind contract audit

**Verdict: BLOCKED. Correct the contract before writing the tests.**

The two-box design is sound enough to keep. The contract does not yet establish that the worker cannot reach another client's files, that every worker dies with its owner, or that a hostile worker cannot exhaust the machine through the runner.

I found three particularly consequential defects.

- The SDK can execute a tool before the runner has checked the session's offered tools. I reproduced this with the installed SDK.
- A worker's folder can contain a perfectly ordinary-looking file that is also a file outside the folder. The proposed opening check accepts it.
- The claimed disk reserve and the two-second death guarantee are stronger than the mechanisms specified to enforce them.

The corrections below preserve the two-box design and the stage's scope.

## Basis of the audit

I read the requested sections of the plan and build cut, all four receipts in full, the relevant measurement scripts, the installed SDK's declarations and implementation, the local Linux and systemd manuals, and the relevant test-launcher code.

| Reference | Source |
|---|---|
| S | [Blind contract](work/jobs/20261117-temel/stage-1/piece-32/blind/SPEC.md) |
| PLAN | [Foundation plan](work/jobs/20261117-temel/PLAN.md) |
| BUILD | [Stage 1 build cut](work/jobs/20261117-temel/stage-1/BUILD.md) |
| M2 | [Original measurement](work/jobs/20261117-temel/stage-1/M2/RECEIPT.md) |
| A | [M2b-A](work/jobs/20261117-temel/stage-1/M2b/A/RECEIPT.md) |
| B | [M2b-B](work/jobs/20261117-temel/stage-1/M2b/B/RECEIPT.md) |
| C | [M2b-C](work/jobs/20261117-temel/stage-1/M2b/C/RECEIPT.md) |
| SDK | Installed `@anthropic-ai/claude-agent-sdk@0.3.337`, `sdk.d.ts` and `sdk.mjs` |

The repository advanced from `5794e975` to `c6ecdd83` during the audit. I compared the Git objects of PLAN, BUILD and all four receipts. They remained identical. The knowledge graph was three commits behind the final HEAD, so the findings use the source documents directly.

The audited blind copy's SHA-256 is `59720269e788668cf01929a28149d5ab4fa819ecd48917f00c23b74f07c62e5e`.

I wrote nothing into the repository. No actual worker, model, database, credential or external network was used.

---

# Part 1 — failure scenarios recorded before opening the contract

These were recorded before reading the blind copy.

| # | Failure scenario |
|---:|---|
| 1 | The launcher exposes its environment through the box's PID 1. |
| 2 | Host `/proc` exposes another process's command line. |
| 3 | An inherited descriptor retains access to a host file or socket. |
| 4 | A later mount exposes a directory hidden by an earlier mount. |
| 5 | A read-only directory contains a usable Unix socket. |
| 6 | A shared network namespace exposes abstract sockets. |
| 7 | A host port remains reachable over IPv6. |
| 8 | The proxy accepts an unintended destination. |
| 9 | DNS changes the address between checking and connecting. |
| 10 | A hand reaches the head's login or messaging socket. |
| 11 | A shared kernel resource crosses session boundaries. |
| 12 | A client's `@` reference attaches a private file. |
| 13 | A slash command changes the model or settings. |
| 14 | A connector or built-in tool appears uninvited. |
| 15 | A tool acts before the runner checks the offered list. |
| 16 | An old handler acts for another run. |
| 17 | A retry trusts a file from the first attempt. |
| 18 | A link changes between inspection and opening. |
| 19 | A pre-existing hard link exposes another client's bytes. |
| 20 | A FIFO blocks collection indefinitely. |
| 21 | A filename changes a command or corrupts a report. |
| 22 | A file helper returns malformed or oversized data. |
| 23 | Output exhausts the runner or disappears into an inaccessible file. |
| 24 | A child exits before consuming input and breaks the runner's stream. |
| 25 | Fast allocation or many tiny files exhaust the disk. |
| 26 | A child exceeds memory while its parent reports success. |
| 27 | The runner dies before the parent-death signal is armed. |
| 28 | The spawning thread ends while the runner remains alive. |
| 29 | A detached descendant survives a group kill. |
| 30 | The head dies while a hand keeps writing. |
| 31 | A timed-out handler continues after the SDK gives up. |
| 32 | A queued call starts during shutdown. |
| 33 | A late kill hits a reused PID. |
| 34 | Collection begins while a writer remains alive. |
| 35 | A normal site, image or check exceeds a limit with no visible reason. |

---

# Part 2 — the audit

## 2.1 Does it do what was asked?

### BUILD §6, piece 32, sentence by sentence

| BUILD obligation | Contract | Assessment |
|---|---|---|
| `foundation/wall`, tests independent of the chain | S11, 94, 98 | Met in scope. The test environment has two problems described below. |
| Two layers covering the session and shell | S17–20 | **Met by named adaptation.** Side-by-side boxes have measured support. |
| The part's working folder writable | S19, 53 | Met for hands with write authority. Folder provenance remains open. |
| Repository write-denied | S19, 34, 44–45 | Stronger intended exclusion. Incomplete against aliases and pre-existing links. |
| Construction home write-denied | S19, 34, 44 | The real home is absent as a mount. A permitted folder can still be a writable subtree of that home. The extent of this exception needs naming. |
| Secrets read-denied | S19, 34, 71–76 | **Incomplete.** The head's necessary sign-in is an explicit exception. Hard links, inherited resources and output handling remain open. |
| No route to either database | S44, 53, 73 | The namespace design supports it. The allowed folder and proxy do not yet guarantee it. |
| No network from the shell at stage 1 | S53 | Private loopback for a same-order check is reasonable. Name this adaptation explicitly and close other host communication paths. |
| Artifact store out of reach | S19, 34, 125 | **Missing as an enforceable condition.** The store has no exclusion rule in `openWall`. |
| Runtime tools held to an allow-list | S19, 74–78 | Zero built-ins is a good adaptation. The offered-tool check occurs too late to authorize execution. |
| Runtime sub-agents off | S75–78 | Supported by the chosen options. The required negative execution case is missing. |
| Seat dies with its runner | S49, 82–84 | **Unmet in the start window.** See A4–A6. |
| Plain-process canary for runner environment through `/proc` | S102 | Present. Must include the launcher and inherited descriptors. |
| Bench password file | S98, 102 | Generic adjacent file present. Name the planted password-file case explicitly. |
| Login file | S98, 106 | Head's intended access is tested. A simultaneous hand's refusal of the very same sign-in is missing. |
| Bench port | S102 | Present, with a contradictory network restriction in S11 and S98. |
| Repository | S100–102 | Present. Needs a writable planted repository control and alias cases. |
| Outbound connection | S102 | **Missing.** Looking up a name and trying local addresses do not test an outbound socket independently. |
| Tool outside the list | S104, 106 | A denied hand and altered `init` are tested. Actual attempted dispatch before and after authorization is missing. |
| Runner killed | S108 | Present. Timing and coverage are insufficient. |
| Messaging token and socket remain M2's receipt | S18, 53, 71 | Correct to leave the underlying runtime facility with M2. Piece 32 still owes proof that its hands cannot reach the head's messaging facility. |

### PLAN §2 C and the artifact boundary

| PLAN obligation | Assessment |
|---|---|
| 274–281, authority and client scope | The database doors belong to later pieces. Piece 32 must prevent the filesystem from becoming a substitute unguarded door. The current folder contract cannot establish that. |
| 282–284, no unrecorded worker | The built-in Agent/Task facility is excluded by design. A real negative case and protection against additional in-process tools are still needed. |
| 285, no database login or credentials in an agent's possession | The runtime's authentication is a necessary trusted-process exception. State explicitly that the model and hands must have no access to it. The credential-bearing runtime must be trusted and pinned. |
| 285–288, binding in runner code, no replacement under a held key | Primarily 39's. S130 does not carry the full binding and server-replacement obligation forward. |
| 288–291, authority of tools, short answers and grant publication | These belong to the tool and database doors. The wall contributes bounded output. Its current output contract can still lose an answer. |
| 292–295, allow-listed environment for every child, including launchers | The design is correct. The launcher, diagnostics, SDK additions, internal forwarder and application-created descriptors still need precise treatment. |
| 296, sandbox per seat role | S28, 35, 67, 130 provide the mechanism for a common profile and selected hands. The runner must refuse a disagreement with the actual grant rows. |
| 297, writable working folder | Sound subject to A1–A3. |
| 297, protected repository and home | Intended, with the folder exception and alias risks above. |
| 297, secrets read-denied | Incomplete. |
| 297–298, neither database reachable | Incomplete. |
| 298, no shell or file tool without a wall | S35, 67 support this. The in-process server registry must obey the same restriction. |
| 298–300, artifact files cannot bypass authority checks | Incomplete. There is no positive definition of what may be mounted or copied into a hand's folder. |
| 299–300, before the other-client trial | Correct order. The physical and logical cases are different and both must remain. |
| PLAN §2 D, 332–336, immutable hash-addressed artifact bytes | Correctly owned by 26. The handoff needs a fresh attempt folder, a successful close, a stable collection boundary and a current-run check. |

### BUILD §11 — every row naming 32 or 39

| Line | Obligation | Disposition |
|---:|---|---|
| 852 | Granted tools only, slug mapping, handler reach mismatch stops start, profile columns | **Partial.** S67 and 130 name `HANDS` and comparison. Require the exact pre-start comparison, including `door` handlers, omission, duplication and wrong reach. S133's deferred role-specific ceilings are reasonable under the stage facts. |
| 855 | No sub-agent can be opened, as a case. Generated types at their first consumer | **Missing case.** Keep the generated-types obligation with 18/33 as BUILD assigns it. |
| 857 | Refuse an inactive agent | 21/39. No database responsibility for 32. Name the runner's check before opening and on actions. |
| 859 | The current page reaches the assembler's input | 38/39. S129 protects transport, but the assembly case remains with those pieces. |
| 861 | Name the owner of the `bubblewrap` STACK entry | Met by S20. Include `socat` and any other actual launch dependency. |
| 880 | Outer doors for result, new parts and `called` reason | 39. No new wall interface needed. |
| 886 | `fn_run_may_act` before every act, with the required lock and ended-run case | 39 for tool dispatch. Essential to the wall's dispatch handoff. |
| 892 | Thirty-second renewal, `broken` without an answer, immutable run binding, committed call row before work, recorded refusals | **Partial and important.** S82 provides an end notification. S130 omits the rest of the explicit handoff. |
| 900 | No new need while the part is worked | 24/39. Preserve the authorized input snapshot when preparing the folder. |
| 906 | Another run's ID under the same login | **Missing wall-to-runner case.** Two different filesystem folders in S108 do not exercise this condition. |
| 909 | Four desk tools, bound run and budget, stable request ID, commit before answer, refused question recorded | 39. A wall shutdown or timeout must preserve the information needed for reconciliation. |
| 910 | Record what actually reached the worker, with freshness checks before `done` | 39 supplies evidence to 40. Output saved to an inaccessible SDK file cannot count as delivered. |
| 916 | Memory tools, run binding, stable request and recovery, refused recall | 39. Add the same-login substitution case to its named handoff. |
| 945 | Screening run with the prescribed information and only authorized tools | 38/39. The case requires a wall with no machine hands and only the permitted reporting capability. |

The contract need not implement those database responsibilities. It must leave an interface that lets their owners fulfill them.

---

## 2.2 Blocking findings

**A** means the test and implementation writers should not proceed on the present wording. **B** means a correction belongs in this contract now. This is a read-only audit, so the corrections are specified here and remain unapplied.

### A1 — The mounted folder does not establish whose bytes it contains

**Claim ·** S19, 29–35, 53, 116 and 130 establish that a hand sees only the files of its own part.

**Verdict · REFUTED**

**Finding.** An eligible directory can contain a pre-existing hard link to a file outside it. Its real path, ownership and permission checks can all pass. The link is an ordinary file from inside the box. A read exposes the outside bytes. An ordinary shell write through the link can change those bytes.

Checking the directory's own real path does not detect this.

The directory can also contain a pre-existing socket, an external mount or material left by an earlier attempt. Nothing expressly excludes the artifact store, a login file's directory or an unrelated visible directory under the user's home.

**Evidence.** A200–206 measured successful reads of a pre-existing hard link through both Read and Grep. B147–155 measured the distinction between an existing link and creating a new cross-mount link. M2 54–55 measured a reachable Unix socket through a read-only bind.

**Correction required.**

- Give every attempt a newly created, private directory under a trusted, designated workspace root.
- Put only authorized inputs into it through fresh copies of verified regular files.
- Exclude hard-linked inputs, special files, unexpected mounts and all protected roots, including the artifact store.
- Pin and verify the identity of the directory actually mounted.
- Define where the trusted bootstrap files, runtime, login and road socket may reside relative to it.
- Add cases where every ordinary path check passes but the contents are unsafe.

The runner remains responsible for authorization. The wall must enforce the physical conditions on which that authorization relies.

### A2 — The first try and folder watcher can turn the runner into the way out

**Claim ·** S38–39 and 65 make the runner's dealings with a hostile working folder safe.

**Verdict · REFUTED**

**Finding.** The first try creates a file in a directory accepted with existing contents. The specification does not require exclusive creation, a fresh unpredictable name, verification of the same inode from both sides, or safe removal.

The watcher traverses the directory from the host while four hands can change its contents. A directory can be replaced between inspection and descent. A standard path-based recursive traversal can then enter a target outside the folder. A final-component no-follow check does not protect the preceding components.

A very deep tree, unreadable directory, undecodable filename or continuously changing directory can also block or exhaust the trusted runner.

**Evidence.** B143–155 demonstrates host-side reads and directory listing following links outside the box. `openat2(2)` expressly distinguishes protection of the whole path from `O_NOFOLLOW` on the last component. Node 22's public `fs` interface has no `openat2` operation.

**Correction required.** Keep inspection of hostile descendants inside an isolated process with the same restricted filesystem view, or specify an equivalent race-resistant descriptor-based implementation. Give it bounded time, memory, depth and entry count. Never traverse through a failed inspection. Treat failure to measure as a visible failure.

Create and verify the first try's file exclusively. A pre-existing file, link, incorrect nonce, wrong inode or cleanup failure must refuse opening.

### A3 — The disk reserve is not enforced

**Claim ·** S37, 47, 65–66 and 114 guarantee that a worker can overfill the folder by approximately 2 GB while the machine retains 20 GB.

**Verdict · REFUTED**

**Finding.** The 2 GB figure is an observation from one writing workload. It is not a bound.

The once-per-second watcher can miss a whole short-lived order. A per-file limit does not bound the number of files, aggregate allocation, directory entries, allocated blocks held through open files or other concurrent walls. Several writers can consume the reserve before the next observation.

The proposed cleanup exception gives another unrestricted shell to the same worker while the folder is already over its limit.

**Evidence.** C249–260 measured 1,843 MB after a one-second check, 711 MB after a tenth-second check and a 2 GB allocation in 18 ms. A240 measured multiple files exceeding the nominal individual limit in aggregate.

**Correction required.**

1. Withdraw the numerical guarantee immediately.
2. Select an actually bounded storage arrangement before allowing hostile writes on a shared filesystem, or obtain an explicit decision accepting the remaining machine-wide exhaustion risk.
3. Enforce aggregate admission across walls, including memory and storage headroom.
4. Check at admission, while running and after completion.
5. Define allocated bytes, apparent bytes, inode counts, inaccessible entries, threshold equality and measurement failure.
6. Replace unrestricted over-limit cleanup with a trusted, bounded operation.

A sized filesystem or a bounded memory-backed workspace has costs. Those costs must be measured against the site and picture workload. The current ext4 watcher cannot establish a hard reserve.

### A4 — The head can survive the runner's death during launch

**Claim ·** S49 and 84 guarantee both rooms disappear within two seconds of the runner's death. The head needs no start mark.

**Verdict · REFUTED**

**Finding.**

1. The runner starts the scope command.
2. The runner dies before bubblewrap has armed its parent-death signal.
3. The remaining launch chain proceeds under its new parent.
4. The head starts without its original owner.
5. Closing stdin is the only specified immediate protection.

The receipt cited for closing stdin records substantially longer survival than two seconds. A runtime may also remain busy before it reads stdin. An engine startup sweep cannot enforce a deadline measured from the preceding runner's death.

**Evidence.** C139–155 measured surviving scopes in the early-death window. A81–94 recorded a session surviving for several seconds. `PR_SET_PDEATHSIG(2const)` states that a parent already gone when the signal is established causes no notification.

**Correction required.** Establish an independent lifetime relationship covering **the head, the first try, every hand and every helper**, from the beginning of launch. Use the measured service-bound scope mechanism where applicable, together with a positive release condition that prevents the runtime from starting after its owner has disappeared.

Require a test that deliberately delays each launch stage and kills the runner at that point. A head stand-in that ignores stdin must also die.

### A5 — Scope ownership and recovery are insufficiently defined

**Claim ·** S46, 83–84 and 127 identify the scopes that piece 33 may safely terminate.

**Verdict · REFUTED**

**Finding.** A random wall ID identifies a wall. It does not identify which bench run or engine generation owns it. A sweep that removes every `dxb-seat-*` scope can kill another live bench's workers. A sweep that refuses ambiguous scopes can leave a dead engine's workers alive.

A remembered numeric PID is also insufficient for late cleanup after process exit and reuse.

**Evidence.** BUILD640–641 explicitly restricts recovery to the engine's own bench run. A45–62 demonstrates cgroup membership and scope-wide termination. A67–72 demonstrates why PID existence alone is an unreliable liveness test.

**Correction required.** Bind every scope to a trusted engine and bench identity. Record enough manager-owned identity to distinguish this invocation from a reused name. Define the startup sweep, the behavior on a name collision and the absence of the manager during cleanup.

Use verified scope membership or stable process handles for termination. Never kill a later process from an old numeric PID.

### A6 — The lifecycle has no complete ordering rule

**Claim ·** S49, 64–65 and 82–84 guarantee that work ends once, nothing starts after closure, and collection is safe.

**Verdict · REFUTED**

**Finding.** Several valid implementations could disagree in dangerous ways.

| Interleaving | Failure permitted by the wording |
|---|---|
| Two simultaneous `openWall` calls | Both check availability before either reserves the directory. |
| Opening fails after creating the road | The caller receives a refusal and has no wall to close. |
| A hand obtains a slot just as shutdown begins | It launches after shutdown took its snapshot of live processes. |
| The fifth hand waits and the head dies | It may wait forever or start after death. |
| An edit waits behind another edit | Closure may reject one operation while leaving its serialized successor runnable. |
| `options()` returns, then `close()` finishes | The saved spawner can still be called unless explicitly revoked. |
| Two queries reuse one options object | The second call to `options()` is never made, so `wall.used` need not fire. |
| `init` fails while the head exits | Either `session` or `offers_more` can win. |
| `close()` and head exit occur together | The reported cause depends on event delivery order. |
| Spawn fails before an `exit` event | A promise waiting only for exit never settles. |
| Cancellation arrives during the last write | The file may have changed despite a `closed` or `stopped` answer. |
| A scope is still alive after ten seconds | The reservation's subsequent lifetime, retry and recovery are unspecified. |

**Evidence.** B176–183 measured the head dying while a separate hand remained alive. C222–224 measured an SDK timeout with the handler continuing. The SDK's `SpawnedProcess` and `SpawnOptions` contracts explicitly separate cancellation, process exit and shutdown.

**Correction required.** Specify the lifecycle and the exact operation that wins each race.

- Reserve the workspace atomically before asynchronous initialization.
- Account for starting, running, queued and serialized calls.
- Stop admission synchronously when termination begins.
- Recheck authorization and state immediately before launch.
- Revoke saved options and allow the head spawner to succeed once.
- Settle each accepted call exactly once.
- Share one close operation between all callers.
- Release the workspace only after verified quiescence.
- Preserve quarantine on cleanup uncertainty.
- Give `ended` and successful `close()` distinct meanings.

Interrupted shell work may have partially changed the workspace. Its output must remain ineligible for collection until the current attempt satisfies the handoff contract.

### A7 — `heard(init)` is too late to authorize work

**Claim ·** S74–78 establish that a tool outside the required session configuration cannot execute.

**Verdict · REFUTED — reproduced**

**Finding.** The SDK consumes the runtime's control messages independently of the caller consuming the ordinary message iterator. An `init` frame can be received first, followed by a tool call. The in-process handler can run before the caller retrieves `init` and passes it to `heard`.

The proposed check therefore detects some incorrect sessions after an effect has already happened.

**Evidence.** I used the installed SDK with a synthetic in-memory process, an ordinary SDK server and a harmless counter handler. No runtime was launched.

The observed sequence was:

```text
init put on stream
sample call put on stream
handler
consumer received init
```

The implementation agrees. `sdk.mjs:183` dispatches control requests directly and queues ordinary messages. Lines 185 and 189 forward MCP requests to the registered transport.

**Correction required.**

- Every effectful handler must check a positive, current authorization state inside its own dispatch path.
- No handler may perform work before a valid initialization has been accepted.
- Missing, late, malformed or changed initialization must fail closed.
- The handler must independently check its immutable run binding, granted tool and the current wall state.
- Piece 39 must commit the call record and check authority before the effect.
- A blocked initialization must end with a bounded, visible reason.

Retain `heard` as an independent check. It cannot be the sole execution gate.

### A8 — The server configuration can contain more authority than its declared tool list

**Claim ·** S67, 74–78 and 130 ensure that only the tools named by the runner can be used.

**Verdict · REFUTED**

**Finding.** An in-process server may contain several tools while `given.tools` names just one of them. The SDK's `allowedTools` grants automatic permission. It does not remove other tools from the server.

An SDK server also supports its own tool policies and timeout. A server with the right name can contain a different live instance, a different registered tool set, or a tool with a mismatched reach.

**Evidence.**

- SDK declarations 1758–1764 distinguish automatic permission from availability.
- SDK 1343–1367 permits a live instance, timeout and policy entries.
- C's `q5-dontask.json` lists the ungranted `mcp__ws__secret` in `init.tools`, even though that call was refused.
- SDK 675–678 says schema conversion can silently omit an individual tool with a warning.

**Correction required.** Build or accept an immutable, verified per-run registry containing exactly the granted definitions. Check instance identity, actual definitions, server names, tool names, reach, duplication, unsupported policies and timeout settings. Reject discrepancies before any effect.

Give the logical server binding and its removal sequence to 39 expressly.

### A9 — The trusted runtime and login boundary is too broad

**Claim ·** S30–36 and 71–76 protect the holding's authentication.

**Verdict · REFUTED**

**Finding.** The stated runtime check accepts any regular executable the user can execute. A runtime located in mutable work material would satisfy this condition. That program would be handed the holding's sign-in and the permitted maker connection.

An executable's path can also change after validation. The file-login alternative is similarly unrestricted in provenance.

This is an interface defect even with a trusted runner. A future configuration error can select executable or login material from the wrong location.

**Evidence.** S30–31 require only an absolute regular file and, for the runtime, execute permission. C168–184 measured a fixed runtime layout. B54–60 measured sensitive account data written by the runtime. C239–244 established that the token variable is actually used.

**Correction required.** Pin the trusted runtime by the installed version and trusted source, bind the verified file identity, and exclude all writable workspaces. Define an isolated test-only selection for the stand-in runtime and sign-in.

The forwarder must receive no credential-bearing environment or unnecessary descriptors. The runtime alone receives the credential. Production must not silently fall back to the file-login path.

### A10 — The launch protocol is underspecified at the security boundary

**Claim ·** S44–49, 53, 71 and 94 specify a safe launch that preserves both secrecy and complete commands.

**Verdict · REFUTED**

**Finding.** The contract reserves a descriptor for options, but it does not define the complete descriptor table, the fixed program that receives the order, the framing of the mark, or how the head receives the SDK's arguments.

The following failures are possible.

- Treating all bubblewrap arguments as descriptor input prevents execution.
- Forwarding SDK arguments exposes dynamic values through host command lines.
- A command that contains the mark is parsed incorrectly.
- A short write or premature EOF releases an incomplete operation.
- Reading a shell program directly from standard input lets the shell's commands consume remaining program bytes.
- Passing the permitted 200,000-byte script as one argument exceeds the Linux per-argument limit on this machine.
- A helper inherits a descriptor or the head's authentication that it does not need.

**Evidence.** C123–138 and [C's launch script](work/jobs/20261117-temel/stage-1/M2b/C/launch.mjs) establish the options/command distinction and the expansion flag. `execve(2)` limits one argument to 32 pages. This machine reports 4,096-byte pages, giving 131,071 usable bytes for a single argument.

**Correction required.**

Specify the actual launch protocol, including:

- The fixed executable chain and which process must retain the child PID.
- `--expand-environment=no`, an explicit clean environment and the distinction between launcher and box variables.
- An explicit descriptor inventory for all stages, including the internal forwarder.
- Fixed bootstrap arguments on the host. Dynamic parameters travel through bounded, unambiguous frames.
- Full message validation, positive readiness and a separate commit indication before execution.
- EOF, truncated frame, extra bytes, cancellation and broken-pipe behavior.
- A separate closed input for the executed shell program.
- No dynamically supplied shell interpolation in the trusted launcher.

Measure the complete final form. The receipts establish its components, not this exact protocol.

### A11 — The file-door contract is vulnerable to concurrent path changes

**Claim ·** S59–65 makes file calls stay in `/work` and ensures serialized edits survive.

**Verdict · REFUTED**

**Finding.** Resolving a path and later opening it are different operations. Another allowed hand can change an ancestor or replace the final entry between them.

The fact that file handling happens inside a box limits host damage. It does not enforce the promised `/work`-only file API. Another location inside the hand's box, including process-related files, can be reached if resolution is implemented carelessly.

Two serialized edits do not exclude an overlapping shell, a differently spelled path or another operation through an alias.

**Evidence.** B143–155. A207 records detected link changes in the runtime's own tool, which has a different implementation. `openat2(2)` describes whole-path confinement and magic-link protection.

**Correction required.** Define the safe resolution mechanism and concurrency semantics. Use one of the following defensible approaches.

- Exclude concurrent mutators during sensitive file operations, coupled with safe resolution inside the isolated filesystem.
- Use descriptor-relative operations that maintain the containment invariant throughout lookup, creation, reading and replacement.

Define treatment of existing hard links, internal symlinks, missing targets, permissions, atomic replacement, stale observations and uncertain writes. Add a deliberately synchronized replacement case.

### A12 — The runner remains exposed to hostile stream and helper answers

**Claim ·** S54–63, 71–78 and 106 bound what a hostile child can do to the runner.

**Verdict · REFUTED**

**Finding.** The shell's retained output is bounded. The head's protocol stream, helper reply, helper stderr, queued writes and parsing work have no corresponding complete bound.

A large unfinished protocol line can force allocation before the SDK receives a message. An invalid helper response can claim success or contain an enormous encoded field. A child that exits early can leave the runner writing into closed streams. A callback that throws can abort cleanup.

The SDK's custom spawner does not automatically deliver the supplied stderr callback.

**Evidence.** B123–125 measured a naïve collector reaching 561 MB RSS. SDK `sdk.mjs:182` installs the stderr decoder in its local-spawn path.

I measured the custom-spawn path with an in-memory stderr stream:

```text
errorsSeen: 0
stderrBytes: 17
```

All 17 diagnostic bytes were left unread by the SDK.

**Correction required.**

- Bound every child-to-runner channel before parsing.
- Define maximum frame size, total bytes, queue depth, retained stderr and invalid-frame behavior.
- Validate helper result schemas, lengths, types and encoded image sizes.
- Drain stderr explicitly and sanitize it across chunk boundaries.
- Handle spawn errors, input and descriptor errors, premature closure and backpressure.
- Keep process supervision independent of stream completion.
- Make the runner's diagnostics safe against terminal controls, multiline names and credential-bearing errors.

### A13 — The maker road does not fully establish its destination or lifetime

**Claim ·** S32 and 73 permit one destination and safely handle all refused requests.

**Verdict · REFUTED**

**Finding.** `host:port` and letter-for-letter comparison leave the target grammar, resolution policy and connection lifecycle unspecified.

A trusted configuration mistake or unexpected resolver answer could point the approved hostname at a local service. A request accepted after a textual comparison can be connected using a different resolution. A request can also consume a connection slot indefinitely after its header has been accepted.

Recording arbitrary requested names creates a second output channel. The rejected material might contain control characters, private text or a credential deliberately supplied by the head.

**Evidence.** B87–101 demonstrates successful CONNECT to the maker and refusal of several targets. The measurement proxy is a prototype. Its successful trials do not establish all the properties required by S73.

**Correction required.**

- Define the production authority as a fixed hostname and port supplied through 37.
- Give test-only loopback destinations a separate construction path.
- Validate exact request framing and authority syntax.
- Resolve through the trusted runner, validate the resulting destination and connect to that same vetted address.
- Keep end-to-end TLS validation in the trusted runtime.
- Bound incomplete headers, upstream connection attempts, idle tunnels, both directions of data buffering and the pending connection queue.
- Define responses for malformed, oversized, timed-out, overloaded and unavailable destinations.
- Count sanitized destination identifiers with an overflow bucket. Never return arbitrary request text.
- On closure, terminate every accepted connection and pending lookup or connection attempt.

The narrow CONNECT road is sufficient for the stage. A general-purpose proxy adds unnecessary authority.

### A14 — Successful closure does not yet prove collection is safe

**Claim ·** S83, 125 and 130 make successful closure sufficient to collect the part's output.

**Verdict · REFUTED**

**Finding.** The contract does not distinguish an attempt's folder from a part's folder. A new attempt can inherit files from an earlier failed attempt. Successful closure of the second wall says nothing about who made those files.

There is also a gap between successful closure and collection. Releasing the directory for another wall during that gap permits new writes while the collector reads.

Finally, 39 is meant to provide an artifact hand-in tool. A tool cannot close the entire session, wait for that session's termination and then reliably return its answer to the same session.

**Evidence.** BUILD585–591 requires current-attempt provenance. BUILD683–695 requires artifact hand-in and a checked result. B150–155 demonstrates changing files during collection.

**Correction required.**

- Give each attempt an exclusive workspace generation.
- Let hand-in record a request or explicitly define another safe immutable transfer point.
- Stop admission, close all writers and transfer exclusive ownership to the collector.
- Keep the workspace unavailable to new walls until collection or quarantine ends.
- Piece 26 must verify the current run again and store only immutable, validated bytes under their hash.
- Piece 39 must define what the worker is told before and after this transfer.

---

## 2.3 Further findings to correct now

| ID | Claim and verdict | Finding and evidence | Correction required |
|---|---|---|---|
| **B1** | S44–45, the mount inventory is exact. **REFUTED** | The order of mounts is unspecified. A read-only `/usr` and an empty `/usr/local` depend on the order of application. Host `/usr` and `/etc/alternatives` can contain additional mounted material. `bwrap(1)` applies filesystem operations in argument order. | Specify the ordered mount inventory. Mount the base before its masks. Check for unexpected submounts. Include the helper, authentication and proxy mounts explicitly. |
| **B2** | S44, no additional host capability remains. **UNVERIFIED** | C184 measured nine supplementary groups surviving as unmapped groups. `--new-session` creates a POSIX session. `session-keyring(7)` documents inheritance of the kernel session keyring across fork and exec. `systemd.exec(5)` defaults user services to inherited keyrings. The contract says nothing about this. | Verify and isolate inherited security resources with planted canaries. Deny unnecessary keyring operations or establish an independent empty keyring. Verify effective credentials, groups, capabilities and `NoNewPrivs`. Do not defer a demonstrated credential route to stage 2. |
| **B3** | S44 and 117, private `/proc` contains only harmless facts. **UNVERIFIED** | PID isolation hides host processes. It does not hide every globally shared kernel object or all mount metadata. `proc_pid_mountinfo(5)` records the bind source's root. S117 admits the workspace path. | Use opaque workspace names. Check kernel-resource access separately from the PID list. Define which metadata is intentionally visible. |
| **B4** | S47, no core dump can wake the host handler. **REFUTED** | The machine reports a piped Apport `core_pattern`. `core(5)` states that `RLIMIT_CORE` is ignored for piped core dumps. C257 observed the existing host handler. Absence of a new crash file does not establish that the handler never ran. | Specify and verify an effective mechanism for this kernel. Until demonstrated, remove the stronger claim and avoid crash-based tests against the real host handler. |
| **B5** | S47, `oom_score_adj=500` guarantees first termination. **REFUTED** | `proc_pid_oom_score_adj(5)` defines an adjustment to a heuristic. Other processes and memory use affect selection. | Describe it as a preference. Verify the actual adjustment inside the box. Require group-wide OOM behavior and independent protection of the runner. |
| **B6** | S47 and 56, whole-box OOM and `machine` are observable. **UNVERIFIED** | C157–160 recorded a child OOM with final exit zero. S89 reports a later whole-box kill without reproducible launch parameters in the blind copy. A bare SIGKILL does not identify its cause. | Specify `OOMPolicy=kill` or an equivalent verified setting, how the manager's result or `memory.events` is retained before collection, and an unknown-cause outcome. |
| **B7** | S37–39, every startup failure has one answer. **REFUTED** | Missing binary, missing controller, denied namespace, failed proxy bind, missing manager, failed probe and insufficient storage overlap. No timeout or precedence is stated. | Define startup deadlines, refusal precedence and cleanup for every partially created resource. |
| **B8** | S38–39, `tight(found)` is a complete oracle. **REFUTED** | Expected variable names, network representation, PID counting, capability fields, confinement label and the meaning of `folder:null` are unspecified. C131–138 measured a bubblewrap PID 1 and shell-added names. An empty environment and an invalid probe can otherwise pass the same check. | Define the exact evidence structure, expected sets, comparison order and failure on missing or malformed evidence. Include the launcher and effective resource controls. |
| **B9** | S48, a launcher receives none of the runner's variables. **REFUTED as written** | C129 requires `XDG_RUNTIME_DIR` for `systemd-run`. Node 22's `child_process` implementation also propagates `NODE_V8_COVERAGE` under conditions even with an explicit environment. | Define separate launcher, bubblewrap, hand, forwarder and runtime environments. Construct clean own-property lists and reject unexpected values. Give the service-manager address only to its launcher. |
| **B10** | S48 and 102, no path or value appears in any command line. **REFUTED as written** | Fixed executable paths, unit names and ordinary programs' names necessarily appear. C133–136 proved the narrower protection of dynamic data at launch. A worker can also create its own command lines after launch. | Prohibit exposure of credentials, client material, dynamic paths, schemas, scripts and orders through the trusted launcher. Define which fixed arguments are permitted and inspect the relevant process tree. |
| **B11** | S53, no input once the order is read. **UNVERIFIED** | B122 tested `/dev/null`. The new marked input protocol has different semantics. A shell reading its own program from stdin can consume later program text as command input. | Define separate program delivery and `/dev/null` for ordinary command stdin. Test `cat`, `read`, early exit and a script with following commands. |
| **B12** | S56–58, exact shell outcome and byte counts. **REFUTED** | The distinction between signal, shell-encoded exit, launcher failure and machine termination is absent. Invalid UTF-8 replacement changes byte length. It is unclear whether NUL removal occurs before cutting or counting. | Define raw byte counts, UTF-8 decoding, replacement and truncation order, marker format, threshold equality, null fields and termination precedence. |
| **B13** | S60–63, the file API has complete result semantics. **REFUTED** | Invalid UTF-8, zero bytes, image identification, line endings, partial lines, empty replacements, missing parents, overlapping matches and exhausted permissions have no unique result. | Adopt a precise result table and the edge rules in §2.6 below. |
| **B14** | S60 and 130, ordinary text answers always reach the worker. **REFUTED** | A 40,000-byte read of 2,000 lines beginning at line 1,000,000 becomes 56,000 characters with ordinary numbering. C225–232 measured inaccessible file fallback beyond the SDK limit. | Cap the complete rendered tool result after numbering and framing. Preserve continuation information. Account for the token limit as well as the character limit. |
| **B15** | S64–65, a queue of waiting calls remains safe. **REFUTED** | Concurrency is limited to four running hands. The waiting queue and total queued input bytes are unlimited. A 60-second file limit may expire entirely while waiting. | Bound queue count and bytes. Define fairness, admission, cancellation, deadline origin and the response to overload. |
| **B16** | S71–78, account connectors and all implicit runtime behavior are covered. **REFUTED in part** | C113–120 measured a connector-list fetch even with strict mode. The third environment switch is not spelled out in S71 or S75. C's measured connected examples were Docs and Kiwi, with no evidence there for the particular mail claim in S76. | Fix the three environment switches and the separate command-line switch by exact spelling and value. Remove the unsupported account-specific example. |
| **B17** | S74–77 and 106, the tested SDK is necessarily the installed target. **REFUTED — measured** | Node and TypeScript resolve version **0.3.259** from `foundation/tests` and **0.3.337** from `foundation/wall`. The former currently comes from the user's parent `node_modules`. | Give the tests an explicit dependency on the same pinned SDK, or resolve through the wall package's declared dependency. Assert the version and resolved declaration source under the lock's extracted copy. |
| **B18** | S37 and 100, absence of the manager's address is a valid standalone test. **REFUTED in part** | [The lock launcher](foundation/lock/src/run.ts#L24) deliberately gives children only `PATH` and `HOME`. C's successful launcher constructed the runtime directory from the UID. An omitted ambient address is therefore normal under the judge. | Specify how the trusted launcher derives or receives its service-manager address. Test unavailable service management separately from an absent inherited variable. |
| **B19** | S82–83, `ended` and `close` convey sufficient failure information. **REFUTED** | An SDK initialization error, launch failure, authentication failure, aborted query, invalid wire frame, process kill and a normal process exit without a result can collapse into the same report. | Provide a bounded diagnostic category and phase alongside process facts. Piece 39 owns the final run outcome. A zero exit alone must never establish an answer. |
| **B20** | S89–90 and 137, a live try can follow this build in the stated order. **UNVERIFIED** | The real token's browser approval is assigned to 44. BUILD150 and 720 reserve live seats behind E1. The blind copy supplies no live command or explicit distinction between a controlled measurement and a live business seat. | Name the permitted measurement, credential source, approval prerequisite, command and receipt fields. Until then keep the live result explicitly pending. |

### Older matters — C

Named only, as requested.

- M2 10–17 — persistent home-directory placeholders and the login-shell side effect.
- M2 118–120 — what the runtime's own messaging token and socket authorize beyond the measured existence and connection.
- BUILD65–69 and M1 — subscription authorization and provider terms remain with their existing owner.

---

## 2.4 Reach analysis

The following conclusions distinguish the measured mechanisms that survive attempted refutation from the remaining uncertainty.

| Path | Verdict | Reason |
|---|---|---|
| A hand directly reading the runner's environment through ordinary host PID paths | **STANDS AFTER ATTEMPTED REFUTATION** | M2 established the PID 1 trap. C's clean launcher and explicit PID namespace removed the measured exposure. |
| A hand reaching the host's ordinary TCP and UDP network by the box's own network namespace | **STANDS AFTER ATTEMPTED REFUTATION** | B103–117 and C163–165 support the explicit network namespace. A final combined launch still needs the contract cases. |
| A hand reaching a host abstract Unix socket by its original name | **STANDS AFTER ATTEMPTED REFUTATION** | A146–181 establishes the namespace distinction and measured refusal. |
| A hand reaching a pathname socket merely because the bind is read-only | **REFUTED as protection** | M2 54–55 measured a successful connection. The socket must be absent. |
| A hand reading the head's private configuration through the intended sibling-box layout | **STANDS AFTER ATTEMPTED REFUTATION** | B185–198 gives good evidence for the separation. Test the final simultaneous layout again. |
| A hand reaching a secret through a pre-existing filesystem alias | **REFUTED** | A1. |
| A hand communicating through a file-descriptor-bearing pathname socket in the shared working directory | **UNVERIFIED** | Unix sockets support descriptor transfer. S53 explicitly permits a shared writable directory between concurrent calls. Keep the runner independent of EOF as a death proof. |
| A hand retaining unintended descriptors through the scope and bubblewrap launch | **UNVERIFIED** | C131–132 covers one descriptor arrangement. The new marked protocol and helper arrangement have additional descriptors. |
| A hand inheriting host key material or unintended kernel authority | **UNVERIFIED** | B2–B3. A private PID list does not answer these questions. |
| The head reading the real work folder directly | **STANDS AFTER ATTEMPTED REFUTATION** | The empty `/work` layout was measured in C168–181. |
| The head reaching the internet directly | **STANDS AFTER ATTEMPTED REFUTATION** for the measured layout | B87–101 supports network isolation. The runner's permitted CONNECT road remains separately accountable. |
| The head receiving its sign-in | **STANDS AFTER ATTEMPTED REFUTATION** as intentional runtime access | C239–244 established use of the token variable. Its protection from model-directed execution depends on A7–A10. |
| A client's words causing file mention or command expansion under `verbatimPrompts` | **STANDS AFTER ATTEMPTED REFUTATION** for the measured prompt forms | C83–97. Keep the independent attachment and slash-command protections. |
| A client's words inducing a permitted hand to act outside its authority | **REFUTED as fully protected** | An allowed tool is an execution path. The filesystem, handler and run-binding defects remain consequential even when prompt expansion is disabled. |

The hand's private loopback is useful for a site and browser check within one order. The contract should explicitly allow that isolated communication. It must continue to deny host routes, shared host sockets and external network access.

---

## 2.5 SDK audit

### Which options are real?

All eleven proposed caller-supplied names have corresponding entries in SDK 0.3.337. One has a different meaning at the wall boundary.

| `given` field | SDK declaration | Contract correction |
|---|---:|---|
| `tools` | 1764, 1821 | Translate the wall's full MCP names to `allowedTools`. Keep SDK `tools` fixed to `[]`. |
| `mcpServers` | 2142 | Accept verified SDK instances only. Exclude stdio, HTTP and SSE configurations. |
| `model` | 2168 | Take from the authorized model selection. Validate the returned `init.model`. |
| `systemPrompt` | 2651 | Restrict to a string as stated. The SDK also accepts arrays and structured prompt configurations. |
| `effort` | 772, 2096 | Validate the actual allowed enum and model compatibility. |
| `thinking` | 2089, 10996–11020 | Validate the discriminated shape and optional display and budget fields. |
| `maxTurns` | 2110 | Define permitted integer range and default owner. |
| `outputFormat` | 1194–1197, 2181 | Only the intended JSON-schema form. Bound its size and depth. Check its effect on the offered tools and structured output. |
| `includePartialMessages` | 2045 | Boolean. Do not treat partial messages as completed acts. |
| `abortController` | 1706 | Observe immediate cancellation independently of the SDK's delayed forwarded signal. |
| `stderr` | 2541 | The custom spawner must implement the delivery and sanitization. |

### What must be fixed by the wall?

The contract should give the following exact settings.

| Setting | Required value or treatment |
|---|---|
| `tools` | `[]` |
| `allowedTools` | Exact verified full names |
| `mcpServers` | Exact per-run, verified SDK instances |
| `settingSources` | `[]` |
| `strictMcpConfig` | `true` |
| `persistSession` | `false` |
| `permissionMode` | `"dontAsk"` |
| `permissionPrompts` | `"none"` |
| `verbatimPrompts` | `true` |
| `cwd` | `"/work"` |
| `extraArgs` | Only the fixed `disable-slash-commands` entry with `null` value |
| `env` | Newly constructed allow-list |
| `spawnClaudeCodeProcess` | The single-use, revocable wall spawner |

The environment switches should be stated separately.

```text
CLAUDE_CODE_DISABLE_ATTACHMENTS=1
ENABLE_CLAUDEAI_MCP_SERVERS=false
CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1
```

`permissionPrompts: "none"` is a real option. It suppresses interactive permission requests. The existing permission rules still decide.

`skills: []` cannot replace these settings. C89 measured skill expansion with that option.

### What the SDK actually adds

I ran a read-only Node 22 measurement using SDK 0.3.337 and a custom spawner that stopped before launching a process. I measured both an empty tool set and an SDK MCP server with one harmless tool.

The four additional variables were:

```text
CLAUDE_CODE_ENTRYPOINT=sdk-ts
CLAUDE_AGENT_SDK_VERSION=0.3.337
CLAUDE_CODE_SDK_READS_SESSION_STATE=1
BUN_ENABLE_CRASH_REPORTING=0
```

The nonempty configuration produced these arguments.

```text
--output-format
stream-json
--verbose
--input-format
stream-json
--thinking=adaptive
--effort=high
--max-turns=4
--model=canary
--json-schema=<serialized schema>
--permission-prompts=none
--allowedTools=mcp__ws__sample
--tools=
--setting-sources=
--strict-mcp-config
--permission-mode=dontAsk
--include-partial-messages
--no-session-persistence
--disable-slash-commands
```

The measured empty configuration omitted the optional arguments and `--allowedTools`.

`verbatimPrompts` did not add a CLI switch. The SDK marked the delivered user message `client_composed: true`. The system prompt and SDK-server manifest were carried in initialization messages.

These results create four additional requirements.

1. Dynamic arguments must not be copied directly into the host launcher's visible command line.
2. SDK `sdk.mjs:189` can inject tracing propagation fields from an active instrumentation context. Unexpected additions must be refused. Validate fixed values as well as names.
3. The custom spawn function is synchronous under SDK declarations 2674–2692 and 10735–10818. The contract must define how the returned stream interface behaves while the underlying launch is still pending.
4. The SDK's shutdown signal is forwarded after an approximately two-second grace period. Its cleanup sequence cannot establish the wall's own two-second death guarantee.

### Does `heard` arrive in time?

**No.** A7 is experimentally established.

The SDK's `init` includes tool names, server status and source, model, CLI version, permission mode, directory, agents, skills, commands and plugins. The contract checks only a subset.

Check the expected version, model, server source and connected status as well as the exact names. Reject duplicates and missing initialization. Treat advisory permission-denial messages carefully. SDK declarations 6357–6364 state that they can be incomplete. Piece 39 needs a separately defined refusal-recording path.

### Does the proposed option table cover future changes?

The installed `Options` declaration contains **70 top-level optional keys**.

A required mapping over `keyof Options` is a useful safeguard. A runtime own-key check remains necessary. The implementation also knows internal options outside the public declaration. Nested server and option values need validation independently.

The negative type-check case must compile a deliberately missing key against the same installed declaration. It must fail for that missing key specifically.

### Test-version mismatch — decisive local evidence

I checked ESM resolution from each package using:

```bash
for directory in foundation/tests foundation/wall
do
  (
    cd "$directory" &&
    node --input-type=module -e \
      'console.log(import.meta.resolve("@anthropic-ai/claude-agent-sdk"))'
  )
done
```

The respective resolved package versions were:

```text
foundation/tests   0.3.259
foundation/wall    0.3.337
```

TypeScript's NodeNext module resolution independently returned:

```text
foundation/tests/wall/s.test.ts  0.3.259 sdk.d.ts
foundation/wall/src/index.ts     0.3.337 sdk.d.ts
```

This can invalidate the most important SDK contract cases before a single wall test has been written.

---

## 2.6 Fixed enough for two independent writers?

**No.** The following decisions would presently require the writers to guess.

| Area | Missing agreement |
|---|---|
| Exported interface | Exact TypeScript signatures, promise versus synchronous return, nullable fields, `HANDS` structure, exported result and failure types. |
| `ask` | Unknown, inherited, duplicate or explicitly undefined properties. Which malformed condition wins when several apply. |
| `hands` | Array order, duplicates, unknown values and whether an empty array is the sole no-hand form. |
| Folder | Trusted root, generation ownership, root aliases, ownership through ancestors, ACLs, mount boundaries, simultaneous reservations and release. |
| Login | Exact exclusive union, invalid characters, path identity, refusal of mixed forms and safe diagnostic wording. |
| Maker | Hostname grammar, port range, IPv6 form, permitted numeric destinations, production and test selection. |
| Self-test | Exact `found` representation, expected shell-added names, PID 1 accounting, namespace identities, capability fields, error ordering. |
| Start | Timeout, readiness, mark encoding, partial writes, cancellation, EOF and launcher diagnostics. |
| Shell | Raw byte unit, accepted string encoding, default options, exit versus signal, null versus absent fields, truncation marker and duration clock. |
| Text read | Whether `lines` means requested or returned count, LF and CRLF, final newline, empty file, `from` beyond EOF, invalid UTF-8, NUL, long-line continuation and `cut` on ordinary results. |
| Image read | Signature lengths, malformed images, unsupported pictures, MIME spelling, base64 validation and precedence of size versus binary refusal. |
| Write | Existing symlink policy, missing parents, ownership and permissions, empty text, byte limits and uncertain interruption during replacement. |
| Edit | Empty `old`, overlapping occurrences, literal replacement characters, missing file, binary input, resulting size limit, permission bits and edits through aliases. |
| File errors | Exact mapping for permission failure, symlink loops, invalid path, too-long name, exhausted space, quota, changed file and invalid helper answer. |
| Concurrency | Queue bound, fairness, time spent waiting, whether order starts at acceptance or launch, mutation serialization and cancellation. |
| Disk | Decimal or binary units, allocated versus apparent size, links, inode limits, inaccessible entries, cleanup mode and repeated failed measurements. |
| `options` | Every fixed name and value, nested schemas, mutation after return, second-spawn behavior, invalid `given` and failed first call. |
| `heard` | Missing `init`, unexpected repeats, repeated valid `init`, changed model or version, duplicate names, malformed messages and messages received after closure. |
| `ended` | Cause precedence, startup failure, query failure without child exit, abort, and whether it waits for cleanup. |
| `close` | Concurrent callers, repeated rejection, recovery after `still_alive`, socket accounting format, order and overflow, quarantined folder ownership. |

One particularly important distinction concerns refusal precedence.

- An ungranted operation should be refused before examining hostile parameters or launching anything.
- A closed wall should admit no new work.
- An operation already admitted needs a defined terminal result when closure, a limit and process exit race.
- A file operation that might already have committed must not be reported as certainly untouched.

The contract should publish these outcomes once as a small state and result table. That is sufficient for independent writers.

---

## 2.7 Ceilings and numbers

The measured machine has 24 available processors and approximately 30 GiB of physical memory. A single fully occupied wall can request approximately 9 GiB and 1,152 tasks from the stated individual ceilings.

| Choice | Judgment | Required change or measurement |
|---|---|---|
| Head, 1 GB and 128 tasks | Reasonable starting point. C156 measured 140 MiB and 27 tasks in a small session. | Measure a full site session with images, context growth and the actual tool registry. |
| Hand, 2 GB and 256 tasks | Generous for shell and file operations. Browser sufficiency remains unverified. | Measure the browser check, fonts and image work together. |
| Two processors per box | Reasonable for the stage. | Verify cgroup CPU enforcement, without assuming CPU quota limits thread creation. |
| Four hands simultaneously | Potentially excessive across multiple seats. | Require aggregate admission before 39 makes real seats available. |
| No swap | Sound. | Confirm effective `memory.swap.max`, including parent limits. |
| OOM preference 500 | Useful preference. | Remove the universal first-to-die assertion. |
| `/tmp` 512 MB | Plausible for small jobs. | Include other writable memory-backed paths in the memory assessment, including `/dev/shm` and configuration writes. |
| One file 1 GB | Much larger than any demonstrated stage-1 artifact. | Prefer the smallest measured ceiling that carries the browser and image jobs. This does not solve aggregate storage. |
| Folder 2 GB and 100,000 entries | Ample for the demonstrated bakery site. | Require effective containment and bounded measurement. |
| 20 GB free reserve | Sensible objective, currently unenforced. | A3. |
| Script 200,000 bytes | Reasonable through a framed stream. | Exceeds a single Linux argument on this machine. |
| Shell 120 seconds, maximum 600 | Reasonable starting limit. | Define queue time and cancellation. C measured a 150-second tool, so some legitimate calls will need an explicit higher allowance. |
| File calls 60 seconds | Generous for ordinary files. | Require immediate refusal of special files. Include all preparation and waiting behavior in the time contract. |
| Shell 8 MB total output | Reasonable safety limit. | Test combined streams and retain only bounded data. Define limits in exact bytes. |
| Retained shell output 24,000 + 10,000 bytes | Reasonable for normal text. | Bound the complete rendered response and token use. |
| Text read 40,000 bytes and 2,000 lines | Too loose for the SDK in the worst case. | B14. |
| Text file 20 MB | Reasonable with bounded processing. | Avoid full-file splitting into huge numbers of JavaScript strings. |
| Write/edit 1,000,000 bytes | Reasonable for the site's text. | Apply edit limits to the resulting file and bound replacement inputs. |
| Picture 3,500,000 bytes | **UNVERIFIED.** It becomes 4,666,668 base64 characters before framing. | Test the largest accepted image through the actual SDK and maker. Measure each supported format and provide a clear refusal or reduction policy. |
| CONNECT 16 KB and 10 seconds | Reasonable header bounds. | Add accepted-tunnel deadlines and pending-work limits. |
| 32 connections and 50 recorded names | Generous for the three observed requests in C's restricted runs. | Specify rejection, overflow, sanitized accounting and closure of pending connections. |
| Two seconds after runner death | Desirable operational target. | Require independent supervision. Define the response when kernel or manager cleanup cannot be observed within the deadline. |
| Ten seconds for close | Reasonable failure threshold. | Preserve quarantine on timeout. A timeout cannot grant permission to collect. |
| Twelve random letters/digits | Sufficient for ordinary accidental collision resistance. | Specify a cryptographic generator, collision handling and independent ownership identity. |

The most pressing numerical issue is aggregate resource use. Three walls at their individual maxima approach the machine's physical memory before accounting for the operating system, database, runner and other work.

---

## 2.8 The cases in §5

### Cases missing from the present contract

| Group | Cases to add |
|---|---|
| **O — opening** | Pre-existing hard link, socket, mount and unauthorized regular input. Protected store and runtime overlap. Same inode through different names. Two simultaneous opens. First-try collision and failed cleanup. Insufficient disk and failed measurement. Verified absence of the manager. Partial initialization failure. |
| **B — both rooms** | Descriptor inventory at every launch stage. Additional inherited variable. Unexpected mounted subtree. Exact `/usr/local` masking order. Supplementary groups and planted kernel keyring. Closed real sign-in path from the simultaneous hand. Private IPC and absence of external routes independently of DNS. |
| **H — hands** | Incomplete mark, extra frame, broken input, early exit, cancellation while writing, script containing framing-like data, command consuming stdin. Malformed helper reply. Concurrent ancestor replacement. Hard-link input. Invalid filename bytes and newline names. Disk threshold crossed and order completed between observations. |
| **S — head** | Actual SDK `query` against a stand-in transport. Handler before the caller consumes `init`. No initialization. Unconnected server. Wrong source, model or version. Duplicate tools. Real registry containing an additional tool. Saved spawner reuse after close. Partial protocol frame and stderr saturation. |
| **E — end** | Kill during head startup and first try. Delayed scope establishment. Closing during launch. Concurrent close callers. Failure before spawn. Aborted query. Head exit racing a limit. Queue cancellation. Live descriptor held elsewhere. Delayed manager response. Failed cleanup and attempted collection. PID or unit-name reuse. Two independent bench owners. |
| **Across 32/39** | Another run under the same login, rejected before an effect. Tool row committed before execution. Refusal recorded. Worker renewal while tools wait. Old session revoked before successor. |
| **Across 26/39** | Failed attempt leaves a valid-looking artifact. A new attempt must never collect it. Successful hand-in remains bound to the current run and verified bytes. |

### Cases that can pass without proving the claim

**B21 · Claim — Every negative case has a meaningful control. Verdict — REFUTED.**

S98's universal rule cannot be fulfilled literally. An ordinary host process cannot write a root-owned `/usr`, manufacture every restricted namespace, or legitimately reach every protected target.

A refused connection proves little when the listener never started. A missing command proves little about confinement. A test of `heard` with an invented extra tool proves that the comparison works, but it does not prove that the real dispatch path waits for the comparison.

**Evidence.** M2 41 measured host `EACCES` on `/usr` and boxed `EROFS`. The reasons differ. C's permission controls distinguished availability from denial.

**Correction required.** Use planted writable substitutes, verify the expected refusal reason and establish that the relevant canary is genuinely reachable before the negative assertion. Use an opened positive control only in a disposable, isolated fixture. Exercise the actual path whose failure would cause harm.

---

**B22 · Claim — The specified sub-agent case proves that no sub-agent can be opened. Verdict — REFUTED.**

S106 checks an altered list. It never requires an actual attempted Agent/Task invocation to be refused. A model saying it lacks a tool is also weak evidence.

**Evidence.** A208 and B164–168 include model statements. B165–167 provides stronger evidence for a forced disabled Read invocation.

**Correction required.** Require the actual negative execution case under the pinned runtime, accounting for both names and any aliases. Check that no worker is created and no unapproved handler runs.

---

**B23 · Claim — The fixed startup timings reliably exercise the race. Verdict — REFUTED.**

S108 kills at 5, 20 and 60 milliseconds. Those points can all land before spawning, after startup or in different phases on a busy machine. A trial can pass without entering the vulnerable interval.

The demand that none of those orders be half done also exceeds the guarantee of the mark. Once the complete order is released, immediate death can interrupt a legitimate filesystem operation.

**Evidence.** C147–166 explicitly limits the timing measurement. S89 records a considerably different start time.

**Correction required.** Add observable synchronization barriers before scope entry, before readiness, before the complete mark, after release and during work. Kill at each barrier. Require zero execution before release and safe handling of interrupted work after release. Retain the timed trials as supplementary stress cases.

---

**B24 · Claim — The resource cases are stable and cannot harm the workstation. Verdict — REFUTED.**

Ten million lines can exceed the 8 MB output ceiling long before all ten million lines are produced. An RSS difference sampled after completion depends on garbage collection and unrelated work. A memory test performed before confirming effective cgroup enforcement can pressure the real host. A disk-filling test on a shared filesystem can consume real space.

**Evidence.** A226 documents independent safety bounds around its resource consumers. B123–125 gives the measured output and memory behavior.

**Correction required.** Use independent outer limits, reduced test ceilings, controlled input sizes, confirmed group enforcement and isolated disposable storage. Check peak retained data or bounded memory growth in a fresh test runner. Test the output-kill path separately from a long successful output path.

---

**B25 · Claim — The canary tests never touch something real. Verdict — REFUTED as written.**

S11 limits network use to loopback. S102 asks for every address of the machine. A genuine DNS lookup can leave the machine. Opening actual bus or container sockets, scanning every unrelated process's arguments and exercising the real crash handler can involve real session data or services.

**Evidence.** A140–181 intentionally surveyed genuine machine sockets. That was a measurement under its own brief. It is unsuitable as an ordinary repeated contract test.

**Correction required.** Plant every target. Restrict command-line inspection to processes belonging to the fixture. Use isolated network controls for non-loopback routes. Inspect protected socket locations without connecting to genuine services. Never print the contents of an unexpected read.

---

## 2.9 Death and ordering — required behavior

This is the smallest lifecycle contract I would give the two writers.

| Event | Required outcome |
|---|---|
| Invalid request | No resource acquisition. One defined refusal. |
| Valid opening begins | Workspace identity reserved before the first asynchronous gap. |
| First try fails | All owned processes, scopes, temporary files and listeners reclaimed or explicitly quarantined. |
| Runner disappears before readiness | No worker program released. Independent supervision removes the launch chain. |
| Runner disappears before complete order | No part of the order executes. |
| Runner disappears after release | Every owned process is terminated. Interrupted output remains uncollectable. |
| Head initialized correctly | Authorized handlers may begin their own run and grant checks. |
| Head initialization fails or never arrives | No effectful handler runs. The wall ends visibly. |
| Fifth hand waits | Remains bounded and cancellable. Rechecks wall and run authority before admission. |
| A hand exceeds a limit | The entire affected box is terminated. The reason is preserved. Its slot remains occupied until death is established. |
| Head dies | Admission closes immediately. Starting, running and queued hands are ended or refused. The road is closed. |
| Runner calls `close()` twice | Both callers observe one cleanup operation and the same terminal result. |
| Cleanup times out | No collection, workspace reuse or later admission. The result names the unresolved resource. |
| Engine restarts | Only the dead invocation's verified scopes are removed before new work using that workspace is admitted. |

The Node worker-thread refusal is justified. A67–72 establishes the creating-thread behavior. Keep the actual `spawn` on the main thread as well. A check at `openWall()` alone would be insufficient if launch were later delegated to a worker.

Scope-wide termination and PID namespaces are the appropriate mechanisms for descendants. The group-kill and plain parent-death approaches that A measured do not independently cover detached descendants.

---

## 2.10 What is more than this piece needs?

Five simplifications would reduce work without weakening the boundary.

1. **Keep the sibling boxes.** A resident preview service, namespace entry mechanism and nested sandbox are unnecessary for this stage.
2. **Keep one common resource profile.** Role-specific resource columns can wait until there is an actual second profile.
3. **Avoid a general-purpose proxy.** A narrowly specified, single-authority CONNECT service with bounded diagnostics covers the measured need.
4. **Avoid a production file-login fallback.** A canary file supports the tests. A second long-lived production authentication route adds renewal and account-data risks.
5. **Replace impossible universal assertions with measurable invariants.** The literal absence of every command-line path, exact RSS behavior and an absolute two-second cleanup promise under every kernel condition create brittle tests.

I would keep the per-opening self-test. A change to AppArmor, cgroup delegation or namespace behavior can invalidate a previously green installation. Its value depends on checking the actual security conditions.

I would also keep the exact SDK-option inventory. SDK 0.3.337 already shows why silent behavior changes matter.

---

## 2.11 Handings-on in §7

| Owner | Assessment and correction |
|---|---|
| **26 — artifacts** | Correct owner. Add attempt identity, exclusive transfer after successful closure, independent safe recursion, rejection of special files or unsafe links, byte and count limits, and fresh current-run verification. Define how an unwalled seat hands in content without a filesystem tool. |
| **30 — browser check** | Correct concern, incomplete ownership. The browser, fonts, sandbox compatibility and actual memory requirements need a named deliverable and owner. S126 calls for another piece without assigning one. Select the owner before the browser check is depended upon. |
| **33 — engine** | Correct owner for aggregate ceilings, startup recovery and service configuration. Replace the global `dxb-seat-*` sweep with owned invocation recovery. Cover the interval between a sweep ending a run and a new claim. |
| **37 — model door** | Correct owner for provider authentication and authorized endpoint configuration. Add pinned runtime identity, authentication expiry, cost and outage reporting, attempted model changes and handling of startup errors without repeated uncontrolled retries. |
| **38 — assembler** | Correct owner for treating client text as untrusted. Keep the measured prompt forms. The declarations also cover `streamInput()`, but its use beyond the measured forms remains a separate verification obligation. |
| **39 — runner** | The largest missing handoff. Add immutable run binding, grant comparison, actual handler reach, authorization before every effect, committed call records, stable request IDs, refusal recording, thirty-second renewal, `broken` on missing answer, initialized-handler gating, server retirement and exclusive workspace transfer. |
| **40 — quality and handover** | **Missing owner in S121–133.** Include termination of the old session before a successor can act, collection uncertainty, stale output and the check result tied to the exact artifact version. |
| **41 — executor** | The standing BUILD contract correctly owns the final hash verification and outward credentials. Record the wall's dependency on that separation. No executor credential or artifact-store mount belongs in a seat. |
| **42 — intake** | S131 assumes a reusable `box`, but S11 and 94 expose only the wall-oriented interface. Define a reusable internal primitive if needed. The mailbox reader requires a separately reviewed credential and network policy. |
| **44 — live trial** | Correct owner for the human identity step and final live subscription proof. Resolve the earlier piece-32 live trial's credential and authorization prerequisites. |
| **Stage 2** | Appropriate owner for broader syscall reduction, new resource profiles and further hardening. Any presently demonstrated route to credentials, shared kernel authority or uncontrolled machine exhaustion requires a stage-1 decision. |

---

## 2.12 Verification and remaining uncertainty

### Verified during this audit

| Check | Decisive result |
|---|---|
| `node --version` | `v22.23.3` |
| `bwrap --version` | `bubblewrap 0.11.1` |
| `systemd-run --version` | `systemd 259` |
| Installed SDK declaration inventory | `70` top-level option names |
| SDK custom-spawner dry run | Four added environment variables and the arguments listed above |
| SDK in-memory dispatch experiment | `handler` occurred before `consumer received init` |
| SDK custom-spawner stderr experiment | `errorsSeen: 0`, `stderrBytes: 17` |
| Node and TypeScript resolution from both packages | Tests `0.3.259`, wall `0.3.337` |
| `getconf PAGE_SIZE` | `4096` |
| `/proc/sys/kernel/core_pattern` | Piped host Apport handler |
| PLAN, BUILD and all four receipt objects | Unchanged across the two observed HEAD revisions |

### UNVERIFIED — requires the owner's bench

There is no implementation or locked suite for this blind contract yet. I cannot honestly report a passed wall. The following are the exact verification commands for the corrected implementation and cases once committed.

```bash
pnpm foundation:typecheck
pnpm foundation:verify piece-32 --rev "$(git rev-parse HEAD)"
```

For the focused case groups proposed in this audit, using the existing Vitest configuration:

```bash
pnpm --dir foundation/tests exec vitest run \
  --config vitest.config.ts wall \
  --testNamePattern='opening|mount|descriptor|keyring|canary'
```

```bash
pnpm --dir foundation/tests exec vitest run \
  --config vitest.config.ts wall \
  --testNamePattern='dispatch|initialization|permission|sub-agent|stderr'
```

```bash
pnpm --dir foundation/tests exec vitest run \
  --config vitest.config.ts wall \
  --testNamePattern='death|startup|close|queue|scope|recovery'
```

```bash
pnpm --dir foundation/tests exec vitest run \
  --config vitest.config.ts wall \
  --testNamePattern='disk|memory|output|image|file|link|collection'
```

These are proposed case names for the test writer. The full locked verification remains authoritative. Each filtered run must show that it collected the intended cases.

The unresolved physical measurements are:

- The final descriptor layout and complete launch chain under the resident user service.
- Launch-window death of the head, hands, self-test and forwarder.
- Effective limits, actual OOM cause reporting and inherited kernel resources.
- Workspace containment under synchronized concurrent changes.
- Browser memory, fonts and sandbox compatibility.
- The largest supported picture and complete rendered text results.
- Real subscription authentication, expiry behavior and the combined live bakery trial.

**The live proof has no executable command defined in S90.** That is a contract omission. I recommend assigning an on-demand command such as `pnpm --dir foundation/wall run live:piece32` with its exact prerequisites and receipt format. That command does not exist in the audited contract today.

---

# Part 3 — what is still missing

The brief requires the following properties that the current contract does not establish.

1. A workspace containing only authorized bytes from the current attempt.
2. Physical exclusion of the artifact store, credentials and other clients' files, including aliases.
3. Safe inspection of hostile directories by the trusted runner.
4. A defensible aggregate storage limit or an explicit decision on the remaining exhaustion risk.
5. Continuous ownership of every process from launch through verified termination.
6. Recovery restricted to the correct engine and bench invocation.
7. Authorization inside each tool handler before any effect.
8. An exact correspondence between registered tools, granted tools and actual handler reach.
9. A pinned, trusted credential-bearing runtime.
10. A complete launch, descriptor, input and output protocol.
11. Bounded and sanitized handling of hostile child and proxy data.
12. A single unambiguous lifecycle for simultaneous operations, cancellation and cleanup failure.
13. A safe, exclusive transition from an attempt's workspace to immutable artifact collection.
14. Defined refusal, failure and diagnostic outcomes that let honest work fail visibly.
15. Tests against the correct SDK version, with deterministic race conditions and genuinely isolated controls.
16. Explicit ownership of the remaining obligations in 26, 30, 33, 37, 39, 40, 42 and 44.

## The three things I would change first

### 1. Make the workspace a fresh, exclusive possession of one attempt

Define its trusted creation, authorized inputs, physical isolation, enforceable resource boundary and exclusive transfer to the collector.

This closes the most direct route to another client's files and protects the integrity of what the holding delivers.

### 2. Establish independent ownership from the first instant of launch

Cover the head, every hand, the first try and the forwarder. Specify the launch barriers, service relationship, scope identity, cancellation and recovery.

The promise that nobody leaves a worker running must hold even when the runner disappears before its first instruction of cleanup.

### 3. Put authorization inside every effectful tool handler

Require verified initialization, immutable run identity, actual grants and committed call records before execution. Pin the SDK used by the tests and include the reproduced delayed-consumer case.

**The two-box design should proceed after these corrections. The present contract should not be locked.**