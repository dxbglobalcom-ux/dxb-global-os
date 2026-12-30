# Codex local timing, 30 December 2026

**Scope.** The CEO asked for the combined cost of the rules. This measures the local commands associated with a routine turn and the size of the supplied text. It cannot isolate how long the model spends interpreting that text or the cost of extra decisions it makes because of it. Actual incident timing is reported separately.

## Reproduction

From the checkout root, run `python3 -B 'work/Codex/2026-12-30 - Request review/measure_codex.py'`. The first run completed with exit 0. The script uses the installed project and global hook manifests, the real checkout read-only, a private Bubblewrap namespace, no network, an in-memory copy of the continuity registry, temporary runtime and synthetic session, and a local stand-in for the three effort queries and setting update. No live session settings, phone, remote APIs or prompts were used.

Each of nine rounds measures a fresh startup, one synthetic phone question, one effort selection, a context check, a batch of five short local reads per profile and both stop commands. A single read uses the first sample in each batch. Profile order alternates. The no-hook reference runs the identical reads without the hooks or helper calls, entirely inside the harness. Each aggregate sums measured subprocess intervals in that round. Components are reused across profiles, not independent samples. Timing excludes initial namespace creation, fixture setup, client scheduling, model and communication time. Commands are serial. A client running two checks in parallel can spend less. Reference sources, file cache and machine load can vary.

### Milliseconds, median and observed range

| Scenario | One read | Five reads |
|---|---:|---:|
| Reads alone | 2 [2–3] | 9 [8–11] |
| Existing turn, exec_command hooks | 353 [348–367] | 579 [564–609] |
| Fresh session, exec_command hooks | 851 [838–859] | 1,074 [1,060–1,099] |
| Existing turn, exec_command hooks plus effort and context checks | 539 [531–550] | 759 [745–791] |
| Fresh session, exec_command hooks plus effort and context checks | 1,033 [1,018–1,048] | 1,254 [1,243–1,281] |
| Fresh session, Bash hooks including both global prechecks, without helpers | 894 [872–899] | 1,281 [1,257–1,304] |

The paired fresh exec_command difference from the raw baseline without helper calls was 849 ms for one read and 1,065 ms for five. The effort and context commands, each with a matching post-tool hook, took 185 [180–191] ms together. The global prechecks match Bash but not the literal exec_command name. The actual logging layer labels the phone actions exec and wait. The sample does not establish that its nested commands each fired a post-tool hook.

| Event | Samples | Milliseconds | Input bytes | Context or output bytes |
|---|---:|---:|---:|---:|
| Startup | 9 | 496 [487–500] | 221 | 7,680 |
| Prompt submit | 9 | 227 [225–238] | 254 | 1,467–1,492 |
| Post-tool | 108 | 53 [49–63] | 370–459 | 0 |
| Bash precheck, cost | 45 | 19 [17–22] | 280 | 0 |
| Bash precheck, command | 45 | 22 [21–30] | 280 | 0 |
| Stop, both combined | 9 | 71 [70–74] | 265 each | 0 |

The two AGENTS files measured 8,241 and 14,276 bytes. The separately opened dxb-team3 guide was 19,166 bytes. It is not counted as always supplied.

## Incident evidence

Python JSONL inspection of local Codex sessions dated 30 December, one-based lines. For each of 01a2c77a, 01a2c795 and 01a2c765, subtract task_started at line 2 from the prompt hint at line 16. The intervals were 1.254, 1.309 and 1.279 seconds respectively. They include other client startup. Summing UTF-8 bytes of the message text at 11, 12 and 16 (position, combined instructions including environment, prompt hint) gave 31,622, 31,655 and 31,948 bytes. The complete first model inputs at line 23 were 28,101, 28,169 and 28,187 tokens including unrelated system, tool and context material. These are not rule-only token counts.

In 01a2c77a, subtract the successful phone directory result at 273 from the live-screen command at 393. Match custom_tool_call and custom_tool_call_output by call_id strictly between those lines. The 16 non-overlapping calls occupied 57.339 of the 136.711 seconds. The remaining 79.372 seconds were outside those calls. Over the whole exchange from 255 to 480, 30 non-overlapping calls occupied 80.628 of 226.543 seconds. The remainder includes model steps, follow-up, scheduling, and any unlogged overhead. There is no basis to assign it all to the rules.

The measured local checks add latency. They do not explain the minutes spent on a sequence of unsuccessful searches. The local replay does not include model processing. No live controls were disabled.

## Additional live CLI comparison

The follow-up compared extra procedural text on an identical fixed question. These runs used the signed-in ChatGPT CLI 0.180.0 with the model set to gpt-6.3-astra and effort low. The latest local quota readings before the experiment showed 23 percent weekly usage. There were no API keys selected or billing changes. Neither live workflows nor protection settings were changed. The two test commands below each consume six additional short model replies if repeated.

- `python3 -B 'work/Codex/2026-12-30 - Request review/measure_codex_response.py' --short`
- `python3 -B 'work/Codex/2026-12-30 - Request review/measure_codex_response.py' --matched`

A was the 266-byte question alone. B added a synthetic example of a company's procedures to the same question. The first run added 1,669 bytes on authority and acceptance. The second added exactly 31,622 bytes, matching the screen incident's combined instructions, opening and hint. This version used generic cases about governance, ownership, handovers, verification and reporting, grouped into sections of 8,241, 14,383, 7,605 and 1,393 bytes. It excluded private jobs, names, actual instructions from the director and source conversations. It matched size using repeated procedural themes. It did not replicate the exact content, authority or interactions of project rules. Both conditions had the same normal client context and were run from the same empty temporary folder per comparison. No study data was installed as instructions.

The CLI ran read-only, ephemeral, with no memory retrieval, search or subagents. The script timed launch to first completed visible answer, turn completion and process exit using the monotonic clock. The JSON stream gave no individual text-token time. All twelve replies returned exactly NO, five output tokens, zero reported reasoning tokens, no other tool items and zero exit status.

| Sample | Order | A first / turn / exit (s) | B first / turn / exit (s) | B minus A first (s) | A / B cached input tokens |
|---|---|---|---|---:|---:|
| Short 1 | AB | 3.795 / 3.816 / 4.995 | 4.015 / 4.037 / 5.233 | +0.220 | 3712 / 3712 |
| Short 2 | BA | 3.778 / 3.796 / 5.136 | 4.280 / 4.301 / 5.514 | +0.502 | 3712 / 3712 |
| Short 3 | AB | 3.447 / 3.465 / 4.574 | 3.491 / 3.512 / 4.775 | +0.044 | 0 / 0 |
| Matched 1 | AB | 4.667 / 4.687 / 5.925 | 3.741 / 3.761 / 5.077 | −0.926 | 13696 / 3712 |
| Matched 2 | BA | 4.366 / 4.390 / 5.524 | 3.774 / 3.794 / 4.915 | −0.592 | 3712 / 3712 |
| Matched 3 | AB | 3.170 / 3.190 / 4.252 | 5.341 / 5.367 / 6.520 | +2.171 | 0 / 3712 |

The short sample used 13,988 vs 14,299 input tokens and had first-answer medians of 3.778 vs 4.015 seconds. The size-matched sample used 13,990 vs 19,981 input tokens and had first-answer medians of 4.366 vs 3.774 seconds. Its process exit medians were 5.524 vs 5.077 seconds. Timing differences reversed direction across pairs. There is no reliable speedup or slowdown estimate for the matched sample. Caching, startup, network and service variation are included. These CLI times cannot be added to the separate hook timing. The cost of the agent choosing extra work in real projects remains distinct from text-processing latency.

## Current shared core

A third comparison used the actual generated AGENTS.md as reference text with the personal address removed. Command `python3 -B 'work/Codex/2026-12-30 - Request review/measure_codex_response.py' --core` consumed six short responses using the same read-only CLI and fixed question. This isolates additional text, not the combined authority, active hooks and actions of a real session. The three pairs had first answer times of 3.575 / 3.539, 4.741 / 3.317 and 3.415 / 3.579 seconds (without / with). The signed changes were −36, −1,424 and +164 ms. Input rose from 13,994 to 17,682 tokens. All six returned the exact answer without tools. The paired median −36 ms is smaller than the variation between runs. This does not establish a speedup or a dependable total delay.
