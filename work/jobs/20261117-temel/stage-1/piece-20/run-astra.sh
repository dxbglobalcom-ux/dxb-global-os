#!/usr/bin/env bash
# One Astra session: the brief named by the first argument (TC: the tests' audit taken; TD: the code). Its exit wakes the lead.
R="/home/dxb/DxB Global OS"; J="$R/work/jobs/20261117-temel/stage-1/piece-20"; N="${1:?name of the brief}"
echo 100 > /proc/self/oom_score_adj 2>/dev/null
codex exec -m gpt-6.3-astra -c model_reasoning_effort=high -s workspace-write -C "$R" -o "$J/$N-report.md" "$(cat "$J/$N-ASTRA-BRIEF.txt")" > "$J/$N-astra.raw" 2>&1
code=$?; echo "EXIT $code" >> "$J/$N-astra.raw"; echo "$N exit=$code"; exit $code
