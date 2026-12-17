#!/usr/bin/env bash
# One Astra session at high, read-only: the question of the CEO measured. Its exit wakes the session that asked.
R="/home/dxb/DxB Global OS"; J="$R/work/jobs/20261217-temel-her-ise-uyar-mi"
echo 100 > /proc/self/oom_score_adj 2>/dev/null
codex exec -m gpt-6.3-astra -c model_reasoning_effort=high -s read-only -C "$R" -o "$J/REPORT.md" "$(cat "$J/ASTRA-BRIEF.txt")" < /dev/null > "$J/astra.raw" 2>&1
code=$?; echo "EXIT $code" >> "$J/astra.raw"; echo "exit=$code"; exit $code
