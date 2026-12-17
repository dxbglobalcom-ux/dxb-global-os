# Project language and shared working rules

The CEO asked for English throughout project work, with Turkish reserved for direct communication with him. He also requested one dedicated worker to compare the active Claude and Codex instructions against his full set of applicable rules and make the two environments follow the same working principles.

The [language directive](../../../ceo/directives/00-CEO-DIRECTIVE-LANGUAGE.md) already prescribes English. The workstation's global Codex file had instead required Turkish names and summaries. That conflicting instruction was removed. The [source](../../../.claude/CLAUDE.md#3-language) now explicitly covers internal messages and handovers, and the [Codex mirror](../../../AGENTS.md#3-language) was generated from it. Existing source material and historical links remain intact.

The opening checks passed 6/6, the ledger passed and the mirror check returned SYNC_OK. The [shared recall reader](../../../tools/scripts/ops/dxb_project_memory.py) still recognizes only the previous summary naming convention. Its compatibility check, the complete working-rule comparison, changes and verification in a fresh session are pending under the same assignment.
