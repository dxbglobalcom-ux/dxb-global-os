# Test output and quota

The CEO requested a standing way to reduce unnecessary token use while preserving quality. [Team3 §5](../../../.claude/skills/dxb-team3/audit.md#5-tests) now sets the same procedure for [Codex](../../../.agents/skills/dxb-team3/audit.md#5-tests) and Claude Code. Scripts run the required checks and retain full evidence with secrets excluded. The first reading covers exit status, scope, counts, skips and warnings. Reviewers can inspect the complete evidence. Missing or conflicting information calls for a closer look.

The lead compared six completed Vitest logs with their short summaries. The full logs contained 354,335 bytes. The summaries used 1,223 bytes and identified all eleven failing file occurrences. All six truncated outputs and an empty output were recognized as incomplete. This compares text size on one sample. It does not measure a guaranteed token or billing saving.

The source and generated copies matched. The opening checks passed 6/6 and the decision register passed. The independent wording check is separate.
