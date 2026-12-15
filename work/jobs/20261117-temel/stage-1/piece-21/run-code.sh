#!/usr/bin/env bash
# One Astra session writes the code in a copy of its own: run-code.sh <copy's directory> <effort> <name of the report> [<brief: TD, CF>]. Its exit wakes the lead.
J="/home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-21"; W="${1:?directory}"; E="${2:?effort}"; N="${3:?name}"
echo 100 > /proc/self/oom_score_adj 2>/dev/null
s=$(date +%s)
codex exec -m gpt-6.3-astra -c model_reasoning_effort="$E" -s workspace-write -C "$W" -o "$J/$N-report.md" "$(cat "$J/${4:-TD}-ASTRA-BRIEF.txt")" > "$J/$N-astra.raw" 2>&1
code=$?; echo "EXIT $code seconds=$(( $(date +%s) - s ))" >> "$J/$N-astra.raw"; tail -1 "$J/$N-astra.raw"; exit $code
