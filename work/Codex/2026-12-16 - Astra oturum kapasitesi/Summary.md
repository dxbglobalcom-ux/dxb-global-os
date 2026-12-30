# Astra context trial, 30 December 2026

## Later Codex-only handover trial

The CEO selected this temporary Codex Astra trial for DxB 3 and DxB 4. The proposal and reply are in the original Opus conversation e647dfb4-947f-4b40-b887-5f5363a76189, lines 485 and 489. Preparation starts at 80% (200,000 of 250,000 usable tokens), with verified acceptance due by 90% (225,000). No earlier context reminders. The margin reduces the risk of compaction before transfer. Claude retains its own thresholds. The measurements below describe the preceding configuration.

On 30 December, `python3 -B tools/tests/hooks/dxb-continuity.test.py` passed 64 tests. Fresh readings replace earlier trial markers or clear them below 80%. Without a reading, an older high marker still signals the deadline. The tests cover exact token boundaries, jumps, compaction, and silent readings including 50%. `pnpm tools:test tools/tests/hooks` passed 221 tests across 12 files, including the Claude gate. `tools/scripts/governance/sync-codex-mirror.sh --check` reported SYNC_OK. No live transfer at the new thresholds was tested.

## Earlier capacity measurement

The CEO requested a return to a smaller window, specifying 250k. The measured former default was 272,000 nominal and 258,400 usable. This trial uses exactly 250,000 usable. Both user and project settings changed from 872000 to 263158. Only the context key changed in each parsed TOML. The CEO did not change effort settings or handover percentages.

Evidence from the managed server, Codex CLI 0.180.0. User config/batchWrite with expectedVersion and reloadUserConfig returned ok. Project config had a separate override. config/read for home and checkout each returned model_context_window 263158. A trial override and two fresh ephemeral thread/start and turn/start calls without a window override (home and checkout) returned GPT-6.3 Astra, WINDOW_OK, thread/tokenUsage/updated modelContextWindow 250000 and turn/completed. The original thread still reported 828400. No existing session was restarted. For the new window the 40/45/50 percent marks are 100000/112500/125000. A live handover at those marks remains untested.

Overnight review, Berlin time. The 29 December exit in the [supervision review](../2026-12-30%20-%20Astra%20supervision/Summary.md) was outside Persistent. The DxB 3 trial started Persistent at 00:10 on 30 December (01a2c371, lines 2434–3654). It continued through incoming questions. Receiver 01a2c427 confirmed acceptance at line 135. A separate headphone transfer reached the context boundary and lost tab verification (01a2c43d lines 2574–3179). Opus hit its five-hour limit at 04:18 (01a2c4c1 line 2324), followed by successful Astra transfer to 01a2c4f6 line 251. No equivalence between Persistent and High or XHigh was established. See [OpenAI](https://learn.chatgpt.com/docs/long-running-work).

# Handover deadline and effort in chat, 22 December 2026

The CEO requested advance planning and transfer by 50% of usable context. He also requested the effort label in the conversation. See the [decision register](../../../ceo/ceo-approvals.json) for the private source references and the [earlier measurements](Özet.md) for capacity.

Both clients now prompt for planning at 40%, closeout at 45% and recovery only if transfer has not finished by 50%. The lead must transfer earlier when the next phase cannot fit. At 828,400 usable tokens these readings are 331,360, 372,780 and 414,200. The independent review found a 45% label on the 50% alert. The corrected test checks the actual threshold even after a jump.

The [shared instructions](../../../.claude/CLAUDE.md) require the current effort at the start of replies and updates. Only a selected level may be reported as selected when the actual step is unavailable. The live meter reported Medium. Two earlier configuration updates reported High. The terminal only displays live levels while active.

## Checks

- `python3 -B tools/tests/hooks/dxb-continuity.test.py` ran 57 tests, OK.
- `pnpm tools:test tools/tests/hooks/context-gate.test.ts` passed 30 tests using the installed Claude hook.
- `pnpm foundation:typecheck` exited 0. `pnpm tools:test tools/tests/hooks` passed 205 tests.
- `bash tools/scripts/governance/sync-codex-mirror.sh --check` returned SYNC_OK. The opening ruler passed 6/6.

The reminders cannot interrupt a model step or guarantee successor availability. Claude checks on prompts. Astra also checks selected tool events and turn end. Check actual acceptance timing on the next live assigned transfer. No artificial transfer was made in this conversation.
