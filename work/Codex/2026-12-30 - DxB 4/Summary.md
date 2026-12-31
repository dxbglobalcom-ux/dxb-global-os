# DxB 4 — an explicit choice for one job

## Current effort settings · 31 December

The CEO confirmed the change in 01a2c95e, lines 1584–1602. The [shared skill](../../../.claude/skills/dxb-4/SKILL.md#effort-by-task) holds the current levels for both clients. The original launch settings below are historical. The [private comparison](../2026-12-30%20-%20Agency%20production%20comparison/Summary.md#graphite-and-sand--31-december) preceded this change.

Checks on the update: mirror comparison passed. The ledger, opening and records checks passed. The seat, opening and continuity suites passed 51 tests. Both skill copies matched the approved task levels, including production retries. Live switching across the new task boundaries remains untested.

## Original scope · 30 December

The CEO requested a shared skill available on demand in Claude Code and Codex. Source conversation 01a2c4ab-f9e9-7db1-9c2a-4fbdb1a0927f, lines 928, 944, 984, 1030, 1092, 1122, 1149, 1180, 1278–1387, 1464, 1475, 1503, 1914 and 1934. The later corrections give the deputy the engineer's level and Astra the deputy's level. Future use and any change of default are separate decisions.

## Delivered

[Shared source](../../../.claude/skills/dxb-4/SKILL.md) · [Generated counterpart](../../../.agents/skills/dxb-4/SKILL.md) · [Inventory](../../../.claude/CUPBOARD.md) · [Base process](../../../.claude/skills/dxb-team3/SKILL.md)

Initial implementation 48d8c1e19, corrections a1862e902. Explicit selection by name or ordinary language applies only to that job. Astra conveys intent, sets the Opus deputy's High or XHigh level and verifies fidelity and risk. The deputy writes the working brief and selects the separate engineer's effort. Easy uses Sonnet Medium or High, ordinary Opus Medium or High, hard Opus High or XHigh. Both copies point to the existing shared procedures. The DxB 3 description was condensed to fit the opening budget. The body, roster, supporting files, launch defaults and hooks are unchanged.

## Independent review and fixes

The first candidate received separate read-only Fable and Sol reviews, launched with the third-auditor and auditor seats. Fable reported seven B findings and one pre-existing C observation. Sol reported three A and two B findings. Three findings overlapped. The lead checked the fixes without a second audit.

- Kept final review depth with Astra. The production side cannot reduce the required checks. Preserved CEO-specified methods and style while leaving the solution open.
- Clarified when the deputy opens, the single plan, verified continuation and the first Astra start from Claude Code. A queued message is not ownership.
- Preserved the writer instructions for direct CLI launches. Kept retries within each authorized band even after an unsuccessful High attempt. Role changes outside those bands remain with the CEO.
- Restored the original default trigger language and cupboard heading. The older observation about direct critical launches in DxB 3 was outside this change.

## Evidence and limits

[Private local checks](file:///home/dxb/.local/share/dxb/dxb-team4-1230/checks/) · [Fable](file:///home/dxb/.local/share/dxb/dxb-team4-1230/review/audits/third-auditor.md) · [Sol](file:///home/dxb/.local/share/dxb/dxb-team4-1230/review/audits/auditor.md)

- Both pre-change inventories lacked dxb-4. The live Codex skills/list and the Claude Code command list then contained both skills. Sixteen read-only client checks covered direct calls, natural language including Turkish, questions, planning, a quoted example and continuity. The first continuity prompt was inconclusive in one client and interrupted in the other. Both returned the correct choices and retry policy after explicit read-only lookup. A Claude tool result of false in the error field means no tool error. A Codex file read shows access, not assignment.
- Private check-inventory.py confirmed 23 relative links per client, all six engineer options, identical skill files and unchanged DxB 3 procedures. Private recheck.py distinguished all ten corrected cases from the first revision. An isolated app-server confirmed a fresh empty thread's ID, checkout, model, effort and status before any turn. No actual job was sent.
- `pnpm -s tools:test tools/tests/governance/seats.test.ts tools/tests/hooks/opening-budget.test.ts tools/tests/hooks/continuity.test.ts` passed 51 tests. `python3 -B tools/tests/hooks/dxb-continuity.test.py` passed 61. The skill validator passed both pairs. The opening and records checks each passed 6/6. Ledger, roster and mirror checks passed.
- This is readiness evidence. No live DxB 4 job, transfer, production result, cost advantage or superiority over DxB 3 was tested. The CEO will choose trials.
