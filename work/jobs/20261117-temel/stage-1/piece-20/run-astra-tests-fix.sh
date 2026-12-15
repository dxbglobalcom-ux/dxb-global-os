#!/usr/bin/env bash
# One Astra session of the test side: the audit's findings taken in foundation/tests/law/. Its exit wakes the lead.
R="/home/dxb/DxB Global OS"; J="$R/work/jobs/20261117-temel/stage-1/piece-20"
echo 100 > /proc/self/oom_score_adj 2>/dev/null
codex exec -m gpt-6.3-astra -c model_reasoning_effort=high -s workspace-write -C "$R" -o "$J/TC-report.md" "$(cat "$J/TC-ASTRA-BRIEF.txt")" > "$J/TC-astra.raw" 2>&1
code=$?; echo "EXIT $code" >> "$J/TC-astra.raw"; echo "TC exit=$code"; exit $code
