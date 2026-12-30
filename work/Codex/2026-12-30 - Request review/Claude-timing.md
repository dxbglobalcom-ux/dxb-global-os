# Claude command hook measurements, 30 December 2026

[Request review](Summary.md) · [Measurement script](measure_claude.py)

## Scope and result

The local hooks added about a quarter second to a reply without tools and about one second to a turn with ten short shell calls in this isolated test. A new session incurred about another half second. These numbers measure hook execution on this machine. They do not measure reading, reasoning, extra steps taken because of an instruction, or time until the CEO sees an answer.

From the project root, run `python3 -B 'work/Codex/2026-12-30 - Request review/measure_claude.py'`. Results in milliseconds. Times are individual minima, medians and maxima, rounded to the nearest millisecond. Observed ranges are sample ranges, not worst-case guarantees.

| Measured interval | Samples | Min | Median | Max |
|---|---:|---:|---:|---:|
| Session start, once per opening | 5 | 475 | 486 | 496 |
| Hook delta per turn with no tools | 9 | 240 | 242 | 246 |
| Hook delta per turn with one Bash call | 9 | 313 | 317 | 325 |
| Hook delta per turn with ten sequential Bash calls | 9 | 958 | 987 | 1,014 |

Each pair ran the same number of `bash -c pwd` calls, with and without hooks, alternating the order. The delta is the elapsed time difference per pair. Hook subprocesses within one event ran concurrently. Event groups ran in order. The following breakdown is already included in the applicable totals.

| Event | Commands per event | Samples | Min | Median | Max |
|---|---:|---:|---:|---:|---:|
| UserPromptSubmit | 4 | 27 | 184 | 190 | 197 |
| PreToolUse, Bash | 3 | 99 | 22 | 23 | 28 |
| PostToolUse, Bash | 1 | 99 | 47 | 51 | 58 |
| Stop | 3 | 27 | 48 | 51 | 56 |

## Inputs and checks

The script reads the local global, project and project-local Claude settings and checks the hook counts. For these events, global settings supply the cost, prompt, command, context, away and reply checks. Project settings add the opening, effort and quiet checks, plus dxb_session.py on submit, after selected tools and at stop. A separate rate-limit failure handler does not apply to a successful turn. The pre-tool match differs by tool. A Read invokes only the cost check. Bash invokes all three pre-tool commands plus the post-tool check. No enabled plugin hook was added to this replay.

The test used Bubblewrap with a read-only project, read-only global hook directory, no network, an empty temporary home and private runtime. The synthetic user prompt asked for the current directory. A recent synthetic quota timestamp prevented a refresh. The context marker was 10 percent. There was no active job, real user message, handover, quota event, or live model call. The actual command stayed fixed in both runs. The 119-byte pre-tool command rewrite was generated but not applied to the test command. The new-session output was 7,840 bytes and the combined submit output was 1,767 bytes including serialization. The two CLAUDE.md files measured 6,921 bytes globally and 13,998 in the project with `wc -c ~/.claude/CLAUDE.md .claude/CLAUDE.md`. These file sizes do not establish which text was loaded or its processing cost.

As a cross-check, the script aggregates live hook telemetry for local Claude session 903ab67c, 14:00–14:59 UTC on 30 December. It found one 523 ms session opening, 29 recorded pre-tool successes at 21–27 ms (median 23) and four stop summaries whose slowest individual command took 56–63 ms (median 58). Recorded turns lasted 7.886 to 257.339 seconds. These are different turns with different work. The logs do not provide a complete per-turn breakdown for submit and post-tool hooks. Subtracting these measurements from a live turn would not isolate model time.

The concurrent runner is a test harness. Actual scheduling, job state, caches, tool choices, threshold warnings, retries, model latency and UI delivery may change the result. No live settings were changed.

## Supplemental model-response comparison

The second experiment used six short, fresh Claude CLI invocations in an empty temporary working directory. Authentication was the existing Max subscription. The native status check reported claude.ai, Max, first party, with ample recent included allowance. Each response stream reported overage rejected. All six responses came from claude-opus-5-6 and returned exactly 42 in three output tokens. High was requested in every invocation. The stream check verified the model. There is no independent effort readback here.

Both arms used the same internal arithmetic prompt and minimal system instruction, with no tools, MCP servers, retained conversation or ordinary project discovery. The treatment appended the project core from .claude/CLAUDE.md, with the personal form of address removed. Its measured snapshot was 13,963 bytes after that edit, SHA-256 86281c508886ce99698a08077ed3f47609202142cd7d16da73e63713f3275dad. The working tree changed between the earlier file-size inventory and this run. The same text was held in memory across the six calls. No project switch or persistent setting was changed. No user request or project task was used as the prompt.

Each timing starts immediately before process launch. First text ends at the first non-empty streamed text delta. Full time ends on CLI exit. Results in milliseconds.

| Pair and order | First text, base | First text, core | Change | Full, base | Full, core | Change |
|---|---:|---:|---:|---:|---:|---:|
| 1 base then core | 1,176 | 1,454 | +278 | 1,936 | 2,083 | +147 |
| 2 core then base | 838 | 1,079 | +241 | 1,710 | 1,701 | −9 |
| 3 base then core | 2,539 | 1,006 | −1,533 | 3,371 | 1,699 | −1,672 |

The median paired change was +241 ms to first text and −9 ms to exit. Total input rose from 815 to 6,302 tokens. Pair 1 had no reported cache reads. Both later pairs read 813 and 6,300 cached tokens respectively. The sign reversal and wide spread prevent a stable estimate of added latency. The negative median for full time does not establish a speedup.

Command used once from project root, consuming subscription allowance, `timeout 105 python3 -B 'work/Codex/2026-12-30 - Request review/measure_claude_response.py' --run-six`. [The script](measure_claude_response.py) has time-sensitive checks for the original quota evidence and the reviewed text digest. It stops if those checks no longer match. This test isolates core text under a fixed prompt. It does not include global or project hook execution, a full interactive session, task selection, subsequent file reads, or the time spent acting on instructions. Its medians cannot simply be added to the independent hook timings.
