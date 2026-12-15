#!/usr/bin/env bash
# Two Astra sessions of the test side, side by side on paths that do not meet; one wake for the lead.
R="/home/dxb/DxB Global OS"; J="$R/work/jobs/20261117-temel/stage-1/piece-20"
echo 100 > /proc/self/oom_score_adj 2>/dev/null
run() { codex exec -m gpt-6.3-astra -c model_reasoning_effort=high -s workspace-write -C "$R" -o "$J/$1-report.md" "$(cat "$J/$1-ASTRA-BRIEF.txt")" > "$J/$1-astra.raw" 2>&1; echo "EXIT $?" >> "$J/$1-astra.raw"; }
run TA & A=$!
run TB & B=$!
wait "$A"; wait "$B"
echo "TA: $(tail -c 120 "$J/TA-astra.raw" | tr '\n' ' ')"; echo "TB: $(tail -c 120 "$J/TB-astra.raw" | tr '\n' ' ')"
