# Message approval

The CEO requested a preview and a separate yes or no for every external message after a reply was sent with extra wording. The September H18 exception for routine correspondence was still active. The assistant incorrectly inferred permission from agreement on the subject and sent text the CEO had not seen.

[Decision](../../../ceo/ceo-approvals.json) `preview-before-every-message-2026-12-23` replaces that exception. Updated [project source](../../../.claude/CLAUDE.md), [generated instructions](../../../AGENTS.md), and both local clients’ global instructions. Condensed opening guidance and headings to fit the existing size limit.

## Checks

- A Python comparison of the normalized message paragraph in all four files returned “4 matching instructions, 0 old exemptions”.
- `bash tools/scripts/governance/sync-codex-mirror.sh --check` returned “SYNC_OK mirror matches source”.
- `node --no-warnings tools/tests/hooks/opening-budget.ts` returned 6/6 PASS, core 13953 bytes. `node --no-warnings tools/tests/records/records-truth.ts` returned 6/6 PASS. `pnpm verify:ledger` returned “ledger truth OK”.
- Two independent read-only reviews found no issue. A changed text, changed recipient or resend requires another preview and yes. Other approval requirements remain intact.
- A separate dry run with a fictional seller and initial agreement before any preview produced a German draft, Turkish translation and yes/no question. No live send was attempted in these checks.

The change applies to assistant instructions. It introduces no platform-level block. Behavior across all live clients remains unverified. [Verification procedure](../../../.agents/skills/dxb-verify/SKILL.md) contains six sections.
