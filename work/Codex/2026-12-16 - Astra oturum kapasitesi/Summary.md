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
