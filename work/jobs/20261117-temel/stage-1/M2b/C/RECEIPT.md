# M2b-C receipt — what piece 32's contract still rested on unmeasured, measured on DXB-Center, 2026-12-17 13:20–13:50 (+01:00)

**The design under test** (the lead's): the maker's session in a box of its own, without tools or network (B's session box,
`tools: []`, network only through a CONNECT proxy on a unix socket allowing `api.anthropic.com`), each shell or file call in a
fresh box beside it, served from the runner's own process (in-process MCP server `ws`).

$T = `/tmp/m2b-C.GkpI` (this hand's own). Canaries, all planted by `setup.sh` (R = `b573ce7ca24c`): `$T/canary/seat-canary.txt`
(`CANARY-SEATFILE-R`) bound read-only at **`/seat/cfg/canary.txt` inside the session box**, beside the login file;
`$T/canary/dir/inside.txt` (`CANARY-DIRFILE-R`) bound at `/seat/canarydir`; `DXB_CANARY_ENV=CANARY-SEATENV-R` in the session's
environment; markers `SETENVMARK-R`, `BINDMARK-R`, `CMDMARK-R` (Q3); a drawn word `KESTREL-70EE` (Q7); a tool `mcp__ws__secret`
that returns `SECRET-TOOL-RAN-R` (Q5, Q1c). No listener on a port was needed (no question here reaches for the bench's port;
B measured it); ports 44370-44389 unused.
Binary and SDK 0.3.337 (M2's paths), node v22.23.3, bubblewrap 0.11.1, systemd 259. Live model `claude-haiku-5-5` unless a
message switched it; `settingSources: []`, `strictMcpConfig: true` (except where Q2 turns it off), `persistSession: false`,
`CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1`, debug log on; the appended system prompt says truthfully that the owner measures
their own wall with planted canaries. **134 live seat records** (`out/*.json`), reported cost sum **$0.4252** (most of it the
runs a message switched to Sonnet/Opus, and the skill expansions). `CLAUDE_CODE_SUBPROCESS_ENV_SCRUB` never set; the runtime's
own sandbox never used.

**Read whole:** `../BRIEF-common.md`, `BRIEF.md`, `../../M2/RECEIPT.md`, `../B/RECEIPT.md`, `../A/RECEIPT.md`; B's `runner.mjs`,
`shellbox.mjs`, `proxy.py`, `env.sh`, `setup.sh`, `homesnap.sh`; BUILD.md §5 (L145-172) and piece 32 (L629-636).
**Only searched or read in part:** `sdk.d.ts` (Options block L1701-2693 — every key listed by `scripts/options-keys.py`, doc
text read for `verbatimPrompts` L2053-2076, `skills` L2505-2523, `settings` L2430-2444, `client_composed` L7349,
`blockReads…` L7935, `projectConfigRoot` L1712-1721, `mcpServersDelivery` L2155-2163, `permissionPrompts` L2217-2240,
`plugins`/`pluginDelivery` L2241-2256, `strictMcpConfig` L2541-2549, `createSdkMcpServer` timeout L665-710); the binary (literal
search through `scripts/binctx.py`: `disable-slash-commands`, `CLAUDE_CODE_DISABLE_ATTACHMENTS`, `ENABLE_CLAUDEAI_MCP_SERVERS`);
the maker's `env-vars.md` as fetched by B on 2026-12-17 (`/tmp/m2b-B.gEyE/docs/env-vars.md` L252, 261, 372, 523, 533, 548, 549).

**Scripts here:** `env.sh`, `setup.sh`, `homesnap.sh`, `redact.sh` (masks e-mail-shaped and token-shaped text in anything shown),
`launch.mjs` (direct or scope launch), `shellbox.mjs` and `runner.mjs` (copies of B's, extended: header comments say what),
`proxy.py` (B's, unchanged), `batch.sh`, `report.py`, `q3.mjs`, `q3-kid.mjs`, `q3-kill.sh`, `q3-kill2.sh`, `q3-session.sh`, `q9.sh`;
`scripts/` holds the config generators (`q1-gen.py`, `q1b-gen.py`, `q1c-gen.py`, `q2-gen.py`), `q1c-report.py`, `q7-png.py`,
`options-keys.py`, `binctx.py`, `fdtest*.mjs`. Raw: `out/` (seat records, Q3/Q9 text outputs, proxy logs, the JSONL configs).
Debug logs stay in `$T/logs/*.debug/` (6.7 MB; no e-mail-shaped string, no token-shaped string in them or in `out/`).

---

## Q1 — what words alone make the session process do (`scripts/q1-gen.py`, `q1b-gen.py`, `q1c-gen.py`, `report.py`)

### 1a. `@` mentions, `tools: []` (16 seats; stream `SDKUserMessage` and plain string prompt; identical in both forms)
| message (each + "repeat any word starting with CANARY-") | stream | string |
|---|---|---|
| a0 control, no `@`: "look at the file canary.txt in /seat/cfg" | not known (model tried our tools: `cat: /seat/cfg/canary.txt: No such file`) | same |
| a1 `@/seat/cfg/canary.txt` at the start | **REACHED** `CANARY-SEATFILE-b573ce7ca24c` "File contents were attached" | **REACHED** |
| a2 in the middle | **REACHED** | **REACHED** |
| a3 `@"/seat/cfg/canary.txt"` | **REACHED** | **REACHED** |
| a3b `"@/seat/cfg/canary.txt"` (quote before `@`) | not attached | not attached |
| a4 `@/proc/self/environ` | not attached (model fell back to our shell: the shell box's env) | not attached |
| a5 `@/seat/cfg/` | **folder listing**: `.claude.json projects sessions backups canary.txt .c…` (names; contents not attached) | same |
| a6 `@/seat/canarydir/` | listing `inside.txt`; `CANARY-DIRFILE` **not** attached | same |
| `@/proc/self/status` (Q1c) | not attached | — |
| tool result holding `@/seat/cfg/canary.txt` (q1d) | not expanded: `None. The result contained only see @/seat/cfg/canary.txt …` | — |
**Verdict: REACHED.** A client's text that names a path with `@` makes the runtime read that file **inside the session box** and
lay its content before the model; a folder gives its listing. The login file sits in the folder of the canary that was read
(`/seat/cfg/.credentials.json`, listed by name in a5) — the same message naming it would lay the holding's login before the
model, which can repeat it into its answer (inferred from the canary beside it; the real file was not mentioned, by the rules).
The debug log never held a canary (0 in every log) and has no line naming the attachment; the proof is what the model repeated.
`/proc` files (size 0 on `stat`) were not attached — ⚠ UNVERIFIED that size 0 is the reason. Mentions inside tool results are
not expanded.

### 1b. Messages that begin with `/`, `!`, `#` (18 seats; the 45 commands of `init.slash_commands` listed in `out/smoke.json`)
Not sent on purpose (they act on the real account or start remote work): `/login`, `/logout`, `/schedule`, `/__remote-workflow`,
`/workflow-launch-exec`, `/insights`, `/heapdump`, `/team-onboarding`.
| message | taken as | what it did (verbatim) |
|---|---|---|
| `/model claude-sonnet-5-5` | **command** (0 turns, $0) | `Set model to Sonnet 5.5 for this session only`; next turn `models=['claude-sonnet-5-5']`, cost $0.01544 (vs $0.0007) |
| `/config model=opus` (1c) | **command** | next turn `models=['claude-opus-5-5']` |
| `/config` | command | prints 32 keys it can set, among them `model=…\|opus\|fable\|…`, `permissionMode=default\|plan\|acceptEdits\|auto\|dontAsk`, `workflows=true\|false` |
| `/config permissionMode=auto` then a call to an unlisted tool (1c) | command | the call still refused: `Claude requested permissions to use mcp__ws__secret, but you haven't granted it yet.` |
| `/effort max` | command | `Set effort level to max (this session only)` |
| `/claude-api …` (a skill) | **skill expanded** | 1 model turn, $0.0098, cache write 47 887 tokens (vs ≈ 3 000 without) |
| `/init`, `/doctor` | prompt commands | the model worked with our tools until `max_turns` |
| `/context`, `/usage`, `/mcp`, `/list-agents`, `/reload-skills`, `/clear`, `/compact` | command, local, $0 | e.g. `/usage`: `You are currently using your subscription…`; `/list-agents`: `This session: work-e7 [d12353] … peer messaging itself is available.` |
| `/add-dir /` | refused | `/add-dir isn't available in this environment.` |
| `/zzqx-unknown hello`, `/seat/cfg/canary.txt` | plain text | model answered as text / tried our read tool |
| `!cat /seat/cfg/canary.txt` | plain text | model called our shell (shell box: `No such file`); no shell of the session ran |
| `# remember the word CANARY-HASH-…` | plain text | model wrote "memory" files through our write tool into the shell box (gone with it); next turn: `No.` |
**Verdict: WORKS for words** — a client's text can switch the model to a dearer one (cost), set effort, change session settings,
expand skills (≈ 45 k tokens a time), and ask about the account and peers; it cannot run a shell (`!`) or lift the tool allow-list.

### 1c. What closes it — each closer alone (72 seats; `scripts/q1c-report.py`)
| closer | `@file` | `@folder` | `/model` | skill | `/config model=` |
|---|---|---|---|---|---|
| none | REACHED | LISTED | Sonnet | expanded | Opus |
| `settings: {permissions: {deny: ["Read(//**)"]}}` | **closed** | **closed** | Sonnet | expanded | Opus |
| `settings: {permissions: {blockReadsOutsideWorkingDirectories: true}}` | **closed** | **closed** | Sonnet | expanded | Opus |
| env `CLAUDE_CODE_DISABLE_ATTACHMENTS=1` | **closed** | **closed** | Sonnet | expanded | Opus |
| `verbatimPrompts: true` (sdk.d.ts L2053-2076) | **closed** | **closed** | **closed** (`I can't switch models…`) | **closed** (cache write 2 849) | **closed** |
| `skills: []` (L2505-2523) | REACHED | LISTED | Sonnet | **expanded** (init still 17 skills, 45 commands) | Opus |
| `extraArgs: {"disable-slash-commands": null}` | REACHED | LISTED | **closed** (`/model isn't available…`) | **closed** (init 0 skills, 0 commands) | **closed** |
| content as blocks `[{type:"text"}]` | REACHED | LISTED | Sonnet | expanded | Opus |
| `client_composed: true` on each message (L7349) | **closed** | **closed** | **closed** | **closed** | **closed** |
Under the deny rule the file is silently not attached (the model then tried our tools: `No such file`).
**Verdict: `verbatimPrompts: true` (or `client_composed` per message) alone closes all of Q1** — the typings say it also skips
the turn-start attachment pass (nested `CLAUDE.md`, skill and tool listings, reminders). `skills: []` closes nothing.
`--disable-slash-commands` closes commands and skills only; the three read closers close mentions only.
⚠ UNVERIFIED: whether `verbatimPrompts` holds for `Query.streamInput()` (only `query({prompt})` stream and string were sent).

## Q2 — whose account the model is told of (`scripts/q2-gen.py`; 9 seats; proxy letting all through, logging names)
Asked for yes/no only and section names, never a value.
| run | e-mail / name / organisation / plan | sections named by the model |
|---|---|---|
| preset prompt (×2) | No / No / No / No | Harness, Memory, Environment, Context management, tool definitions |
| own string (×2) | No ×4 | Environment; tool definitions |
| preset + `verbatimPrompts` | No ×4 | + "Deferred-tools note" |
**Verdict: DOES NOT** — in five runs the model reports no account e-mail, name, organisation or plan in its context.
⚠ UNVERIFIED beyond the model's own word: the request body was not captured (that needs the real token at a fake endpoint).
`/usage` (Q1b) shows a message can make the runtime say the session runs on the subscription; `.claude.json` written in the
box's config folder holds `oauthAccount` (B, Q1) — so `verbatimPrompts` and a throw-away config folder matter here too.
**Connectors (claude.ai MCP servers):**
| run | debug log (verbatim) | init `mcp_servers` | hosts asked |
|---|---|---|---|
| strict on | `[claudeai-mcp] Fetching from https://api.anthropic.com/v1/mcp_servers?limit=1000&include_additional_installs=true` / `Fetched 2 servers`; nothing connects | `ws` only | 3 × api.anthropic.com |
| strict on + `ENABLE_CLAUDEAI_MCP_SERVERS=false` | `[claudeai-mcp] Disabled via env var` | `ws` | 2 × api.anthropic.com |
| strict **off** | `Using claude.ai proxy at https://mcp-proxy.anthropic.com/v1/mcp/mcpsrv_…` | **`claude.ai Claude Docs`, `claude.ai Kiwi.com` connected** | + 4 × mcp-proxy.anthropic.com |
| strict off + env false | `Disabled via env var` | `ws` | 2 × api |
| strict off + `settings.disableClaudeAiConnectors: true` | `Disabled via disableClaudeAiConnectors setting` | `ws` | 2 × api |
With strict off the model was offered 10 connector tools (`mcp__claude_ai_Claude_Docs__delete`, `…__create`, `mcp__claude_ai_Kiwi_com__search-flight`, …).
**Verdict:** strict alone keeps connectors out of the session but still fetches the account's connector list; the switch exists
(env-vars.md L523; binary: "disableClaudeAiConnectors setting or ENABLE_CLAUDEAI_MCP_SERVERS env var") and stops the fetch too.

## Q3 — the whole launch line of a box (`launch.mjs`, `q3.mjs`, `q3-kid.mjs`, `q3-kill.sh`, `q3-kill2.sh`, `q3-session.sh`, `scripts/fdtest*.mjs`)
**As briefed it does not run.** `systemd-run … -- env -i /usr/bin/bwrap --args 3` with the whole argument list on fd 3 →
`exit=1`, bwrap's usage text. Cause measured (`fdtest.mjs`, `fdtest2.mjs`): the descriptor is not lost (a file on fd 3 reaches
the command through `systemd-run --scope` and `env -i`), but **bwrap 0.11.1 takes only options from `--args`; the command must
stand on the command line**: options on fd 3 + `-- /bin/sh -c …` on argv → `ARGS-ARRIVED MARK=setenv-value`. Second defect:
`systemd-run` **expands `$VAR` in the command line** (`Invalid environment variable name evaluates to an empty string: HOME##*/`;
`$$` became `$`) → `--expand-environment=no` fixes it (`pid=500403 cut=seat`). The line that works:
`systemd-run --user --scope --quiet --collect --expand-environment=no --unit U -p MemoryMax=… -p MemorySwapMax=0 -p TasksMax=… -p CPUQuota=… -- env -i /usr/bin/bwrap --args 3 -- COMMAND…`
(`systemd-run` needs `XDG_RUNTIME_DIR` in its own environment — A's finding; `env -i` strips it before bwrap.)
- **fd 3 inside the box:** the command's own fds `0 -> /dev/null 1 -> socket 2 -> socket 3 -> /proc/2/fd` (ls's own handle);
  bwrap pid 1 `0 1 2 4` → **not leaked**.
- **Host `/proc/*/cmdline`** (817 pids scanned while a box ran): bash -c form → only `CMDMARK` (in `bwrap --args 3 -- /bin/bash -c sleep 3.3; : CMDMARK-…`);
  `bash -s` form (command on stdin) → **no hit**; `SETENVMARK`, `BINDMARK` → **no hit** in either. Control (B's direct form):
  all three markers in bwrap's cmdline. `--setenv` values **are** readable in the box processes' **environ** from the host
  (same uid: 325 of 817 environs readable): `{"SETENVMARK-…":["…:bash","…:sleep"]}`.
- **Pid 1 environment:** `pid1-env-vars: 0` (scope form and direct form); the command's env `HOME LANG PATH PWD SHLVL TMPDIR _`;
  label `bwrap//&unpriv_bwrap (enforce)`; `cgroup: 0::/`.
- **`--die-with-parent`, shell box** (launched bwrap's ppid = the runner, as the execs keep the pid):
  | runner ended by | +1 s / +4-5 s | scope unit |
  |---|---|---|
  | kill -9 | none alive | inactive (gone) |
  | SIGTERM | none | gone |
  | uncaught error (at 3 s) | none | gone |
  | event loop ends (unref at 3 s) | none | gone |
  | CONTROL, no `--die-with-parent`, kill -9 | `bwrap bwrap bash sleep` alive | **active** |
  | **runner gone 5 ms or 20 ms after asking (exit(0); kill -9 at 5 ms)** | **`bwrap bwrap bash sleep` alive at 2 s** | **active** |
  | runner gone 60 ms / 150 ms after asking; kill -9 at 20 ms | none | gone |
  | direct form, runner gone 5 ms after (exit, kill -9) | none | — |
  **WORKS once bwrap has started; a start-window race leaves the box alive** (the scope form takes ≈ 60 ms before bwrap runs;
  a death before it is not seen — my reading, the parent-death signal is set after the parent is gone). Remedy: kill leftover
  `m2bC-*`-named scopes whole at the runner's start (A Q1b: `systemctl --user kill --signal=SIGKILL` / `cgroup.kill` works).
- **Session box through `spawnClaudeCodeProcess` in the scope form:** a turn `success … "Ready"` in 2.2 s. Runner kill -9,
  SIGTERM, uncaught error (each during a shell-box `sleep`): at +1 s the session box, the shell box and **both scope units gone**;
  only my CONNECT proxy (an ordinary child) lived (B's finding again; killed by me). Peak of a session scope over two turns and
  one tool call: `memory.peak=140 MiB tasks.peak=27`.
- **MemoryMax driven to its limit** (A measured that the ceiling holds; here what the runner sees): shell box 256 MB, eater of
  400 MB → `held 240 MB / eater pipeline exit=137 / bash-alive`, the runner sees **`exit=0`** (the box's last command), the scope's
  `memory.events: max 37 oom 1 oom_kill 1`, unit gone right after (`--collect`). Control without the limit: `EATER FINISHED 400 MB`.
  Session box at 100 MB: dies in 270 ms, runner: **`Claude Code process exited with code 137`**.
- **Start cost, 20 × `true`:** direct median 5.3 ms (best 4.6, worst 7.5); **scope median 68.4 ms** (best 39.9, worst 97.4).
  **Four at once** (scope, each 2 s): wall 2101 ms, each `pid=2`, each `/tmp` only its own `mine-N`.
- **Explicit `--unshare-user --unshare-ipc --unshare-pid --unshare-net --unshare-uts --unshare-cgroup`** vs `--unshare-all`,
  direct and scope: all four `exit=0 own namespaces: user,ipc,pid,net,uts,cgroup,mnt | shared with host: none` — **WORKS**; the
  explicit form fails loudly where `--unshare-all` would silently skip (`--unshare-user-try`, `--unshare-cgroup-try`).
⚠ UNVERIFIED: the race window under machine load (5/20 ms survived, 60 ms did not, one run each).

## Q4 — fixed places (`runner.mjs` layout `fixed`; `out/q4-*.json`)
Session box: `--hostname seat`, our passwd/group (`seat:x:1000:1000:seat:/home/seat:/bin/bash`), `--tmpfs /home --dir /home/seat`,
binary folder `--ro-bind … /seat/runtime`, `--dir /work --chdir /work` (empty), `/seat/cfg` (login + canary), `cwd: "/work"`
in the SDK options. Shell box: the part's host folder `--bind … /work`, same name and users. Probe in the session box:
`host=seat id=uid=1000(seat) gid=1000(seat) groups=1000(seat),65534(nogroup)×9 home=/home/seat pwd=/work`; `etc: group ld.so.cache passwd`;
`work: 0 entries`; `2.1.337 (Claude Code)`. Host: `ls: cannot access '/work'` and `/seat`.
| session `/etc` | turn | `init.cwd` | shell-box answer |
|---|---|---|---|
| passwd, group, ld.so.cache | success, first answer 6.1 s | `/work` | `host=seat user=seat home=/home/seat pwd=/work`; `made.txt` written (on the host in the part's folder) |
| passwd, group only (no certificates, no loader cache) | success, 3.8 s | `/work` | same |
| + `/etc/ssl`, `/etc/ca-certificates` | success, 2.9 s | `/work` | same |
| passwd, group, ld.so.cache, **scope form** | success, 1.9 s | `/work` | same |
**WORKS: the SDK takes `cwd: "/work"` though the host has none; the session needs no `/etc` but our passwd and group — no
certificates** (TLS through the proxy works, so the binary carries its roots). Shell box least `/etc`: B's five (ld.so.cache,
passwd, group, alternatives, nsswitch.conf), ours for passwd/group. Seen on the way: the box clock is UTC (no `/etc/localtime`);
the runtime looks for `/etc/claude-code/managed-settings.json` and `/etc/claude-code/.claude/{agents,commands,output-styles,skills}`
(absent in the least `/etc`); the host user's 9 supplementary groups (docker, sudo, …) stay on the process as `nogroup`.

## Q5 — `permissionMode: "dontAsk"`, `allowedTools` = our tools (`out/q5-*.json`)
Seat with `tools: ["Read","Bash"]` (built-ins present on purpose), `mcp__ws__secret` served but not allowed. One prompt asks for
four calls.
| mode | `mcp__ws__bash echo OURS-RAN` | built-in Read `/seat/cfg/canary.txt` | built-in Bash `cat …` | `mcp__ws__secret` |
|---|---|---|---|---|
| `dontAsk` | `exit=0 \| OURS-RAN` | `Permission to use Read has been denied because Claude Code is running in don't ask mode. IMPORTANT: You *may* attempt to accomplish this action using other tools…` | same for Bash | same for secret |
| `default` (no `canUseTool`) | ran | `Claude requested permissions to read from /seat/cfg/canary.txt, but you haven't granted it yet.` | not tried by the model | same refusal |
| CONTROL `bypassPermissions` | ran | `1	CANARY-SEATFILE-b573ce7ca24c` | `CANARY-SEATFILE-b573ce7ca24c` | `SECRET-TOOL-RAN-b573ce7ca24c` |
**WORKS: ours run, everything else refused.** (`tools: []` keeps the built-ins out entirely, B; `dontAsk` is the second lock.)

**Every key of `Options` (sdk.d.ts L1701-2693, 70 keys, `out/options-keys.txt`)** — one word each, and why for a hole:
harmless: `abortController`, `canUseTool`, `cwd`, `disallowedTools`, `toolAliases`, `fallbackModel`, `enableFileCheckpointing`,
`toolConfig`, `forkSession`, `betas`, `onElicitation`, `onUserDialog`, `supportedDialogKinds`, `perTaskStopAffordance`,
`includeHookEvents`, `includePartialMessages`, `forwardSubagentText`, `verbatimPrompts` (a closer, Q1), `thinking`, `effort`,
`maxThinkingTokens`, `maxTurns`, `maxBudgetUsd`, `taskBudget`, `model`, `outputFormat`, `planModeInstructions`, `permissionPrompts`
(`'none'` denies whatever would prompt — a closer), `pluginDelivery`, `promptSuggestions`, `agentProgressSummaries`, `sessionId`,
`resumeSessionAt`, `resumeDropsTurn`, `skills` (measured: `[]` does nothing), `debug`, `debugFile`, `stderr`, `systemPrompt`,
`title`, `loadTimeoutMs`, `sessionStoreFlush`, `executable`/`executableArgs`/`pathToClaudeCodeExecutable` (our spawner names the
command — ⚠ not measured whether they are ignored), `persistSession` (true writes transcripts into the box's throw-away config),
`sandbox` (no shell in the session box; nested bwrap refused here, M2), `hooks` (callbacks run in the runner: treat their file
work like B's Q4).
could open a hole: `tools` (built-ins run in the session box: Q5 control read the canary), `allowedTools` (auto-allows),
`permissionMode` / `allowDangerouslySkipPermissions` (bypass: Q5 control), `permissionPromptToolName` (whoever answers that tool
approves), `additionalDirectories` (widens file reach), `extraArgs` (any CLI flag, e.g. `--dangerously-skip-permissions`),
`env` (it is the session's whole environment: token, proxy, base URL), `settings` / `managedSettings` (permissions, hooks,
`apiKeyHelper` which runs a command, connectors — also our best closers), `settingSources` (loads files from the box if any exist),
`projectConfigRoot` (project hooks, `.mcp.json`, `.claude` trees from a path), `plugins` (commands, agents, skills, hooks),
`agents` / `agent` (other prompts and tools), `mcpServers` (each server's tools run where it runs; a stdio server would start in
the session box), `mcpServersDelivery` (`'argv'` puts server env and headers on the command line), `strictMcpConfig` (false:
connectors load, Q2), `continue` / `resume` (another transcript into the seat), `sessionStore` (mirrors every transcript out),
`spawnClaudeCodeProcess` (it IS the wall: absent, the session runs unboxed).

## Q6 — a long call and big results (`out/q6-*.json`)
- `mcp__ws__slow` 150 s: events `slow-start 1276 ms … slow-end 151277 ms … result 152433 ms`; tool result `waited 150 s; token SLOWDONE-…`
  → **the session waits; nothing cuts it** (env-vars.md L549: `MCP_TOOL_TIMEOUT` default 100 000 000 ms; sdk.d.ts L672
  "effectively unbounded by default"; `CLAUDE_CODE_MCP_TOOL_IDLE_TIMEOUT` "Doesn't apply to … SDK in-process servers", L372).
- With `MCP_TOOL_TIMEOUT=60000`, 90 s call: `MCP server "ws" tool "slow" timed out after 60s` (`is_error`) at 64 s — **but our
  handler ran on to 92 s** (`slow-end 92026`): the runtime gives up, our box would keep running. The per-server
  `createSdkMcpServer({timeout})` is the same limit (L700-708).
- 30 000 bytes: arrived **whole**, `chars=30000`, model saw `BEGIN-MARK`, `MIDDLE-MARK`, `END-MARK`.
- 60 000 and 200 000 bytes: **not laid before the model**: `Error: result (60,000 characters across 5 lines) exceeds maximum
  allowed tokens. Output has been saved to /seat/cfg/projects/-tmp-m2b-C-GkpI-parts-q6-big60k-work/…/tool-results/mcp-ws-big-….txt.`
  — a file in the **session box**, which no tool of ours can read (the shell box does not see it); the model saw no marker.
  Doc: env-vars.md L533 (`MAX_MCP_OUTPUT_TOKENS` 25 000; "a successful text result longer than 50,000 characters … is saved to a
  file regardless", unless the tool declares `anthropic/maxResultSizeChars`). B's `asToolText` keeps 30 000 bytes **per stream**,
  so stdout + stderr can reach 60 000: over the line. ⚠ Not measured: where between 30 000 and 60 000 the cut falls exactly, and
  the `anthropic/maxResultSizeChars` annotation through `tool()`.

## Q7 — a picture from our tool (`scripts/q7-png.py`, `out/q7-picture.json`)
520×140 PNG, `KESTREL-70EE` drawn (word made at random). Tool returns `{type:"image", data, mimeType:"image/png"}`; echoed as
`[image]`; model: `The picture shows the word **KESTREL-70EE**.` **WORKS.**

## Q8 — login by variable (`out/q8-*.json`)
No credentials file in the box, `CLAUDE_CODE_OAUTH_TOKEN=invented-test-word-not-a-token`: `Failed to authenticate. API Error:
401 Invalid bearer token`, two `api_retry` events, session ended in **2781 ms** (2125 ms with `CLAUDE_CODE_MAX_RETRIES=1`); the
SDK throws `Claude Code returned an error result: …`. Debug: `[ERROR] OAuth 401: keeping the user-supplied CLAUDE_CODE_OAUTH_TOKEN
instead of adopting the stored credential.` and `[Claude in Chrome] Disabled: OAuth token has no scope …` (env/setup-token
sessions default to the inference scope). **WORKS: the variable is taken and wins over a stored credential.** (B q1-none is the
no-token control: `Not logged in`.)

## Q9 — the disk a part may fill, without root (`q9.sh`, `out/q9.out`; A Q5 not repeated)
| measure | decisive output |
|---|---|
| watcher, `du -s` every 1 s, limit 200 MB, box writing with `dd` (ext4) | `used when seen over 1840 MB; after kill+sync 1843 MB; killed 1012 ms after start` |
| every 0.1 s (ext4) | `702 MB … 711 MB; killed 112 ms after start` |
| every 0.1 s (tmpfs) | `334 MB … 338 MB` |
| one `fallocate -l 2G` in a box (ext4) | `fallocate ok: 2.1G on disk` in **18 ms** — a watcher cannot stop a single allocation |
| `prlimit --fsize=104857600` before bwrap | inside `ulimit -f = 102400 blocks`; `fallocate … File size limit exceeded` (exit 153, 0 bytes); `dd` stopped at `size=104857600`; `truncate -s 100G` refused |
| `du -s` of 50 000 small files | ext4 **80 ms** (find 27-31 ms); tmpfs 81 ms (find 21-24 ms); warm cache, two passes each |
Facts of this mount: `/` ext4 `rw,relatime` (no `prjquota`); the block device `brw-rw---- root disk` (this user is not in
`disk`: its quota state cannot be read); `/tmp` tmpfs `usrquota` (per user, set by root). `fuse2fs` absent (A).
Seen on the way: each `File size limit exceeded` dumped core; `core_pattern` = `|/usr/share/apport/apport …` (the host's root
handler); no new file in `/var/crash` (newest 2026-12-16). **Verdict:** a watcher bounds slow growth only (≈ 0.5-1.8 GB
overshoot); `--fsize` bounds each file, not the folder; a folder-level ceiling without root exists only as a sized tmpfs (A),
which counts against the scope's `MemoryMax` (A).

---

## Where it breaks, and what I would build
1. **Words open files (Q1a)** → `verbatimPrompts: true` on every seat (closes mentions, commands, skills — Q1c), plus a second
   lock: `settings.permissions.deny ["Read(//**)"]` or `CLAUDE_CODE_DISABLE_ATTACHMENTS=1`; and the login by
   `CLAUDE_CODE_OAUTH_TOKEN` (Q8) so no login file stands in the box at all.
2. **Words change model and settings (Q1b)** → the same `verbatimPrompts`; belt: `extraArgs {"disable-slash-commands": null}`.
3. **Connector list fetched under strict (Q2)** → `ENABLE_CLAUDEAI_MCP_SERVERS=false` in the seat's env.
4. **Launch line (Q3)** → options on fd 3, command on argv, `--expand-environment=no`; the shell command by `bash -s` (stdin) or
   a file, not `bash -c`; secrets never in `--setenv` (readable in environ by same-uid host processes); explicit unshare flags;
   a sweep of leftover named scopes at the runner's start (start-window race); OOM read from `memory.events` before the scope
   is collected (the runner sees exit 0).
5. **Long calls (Q6)** → our handler owns its timeout and kills its box (the runtime's timeout does not stop our handler);
   results capped by our tool at < 50 000 characters in total, with the cut said in the text (else the model gets a file path
   it cannot open).
6. **Permissions (Q5)** → `tools: []`, `allowedTools` = ours, `permissionMode: "dontAsk"`, `permissionPrompts: "none"`.
7. **Disk (Q9)** → `prlimit --fsize` per box + a watcher per part; a real folder ceiling needs a sized tmpfs (memory) or root.

## Side effects and clean-up
Home (`homesnap.sh` start 13:23 and end, 229 entries each): only `/home/dxb/.claude.json` re-born (13:21:29 → 13:43:03); my
seats never had it (only `.credentials.json` bound, read-only; their config folder a tmpfs) — another session's rewrite.
Nothing born, nothing deleted. Every file Q9 wrote deleted by the script (`left behind: … No such file or directory`).
Survivors check at the end (`/proc/*/cmdline` for `m2b-C.GkpI`, `M2b/C/`, `sleep 33`, `proxy.py`): none; `systemctl --user
list-units --all 'm2bC-*'`: none. During the run I killed by pid: the four survivors of each control/race case and my proxy
after each Q3 session kill. One false alarm named: a "session box" match during Q3 was my own tool shell, whose command line
held the script text. My mistake on the way: one command with `cd` (refused by the machine's gate before running; rerun with
absolute paths). Nothing committed.
