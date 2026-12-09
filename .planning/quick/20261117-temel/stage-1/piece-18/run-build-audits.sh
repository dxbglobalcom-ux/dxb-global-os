#!/usr/bin/env bash
# The blind pass over piece 18's commits: Sol and Astra side by side from one brief; one wake for the lead.
# The contract's own audit (fable-audit.md), the contract with its §9, the first forms in blind/, the build cut's
# note, the measure and STATE are denied: an auditor does not see another's verdict.
J="/home/dxb/DxB Global OS/.planning/quick/20261117-temel/stage-1/piece-18"
cd "/home/dxb/DxB Global OS" || exit 1
echo 100 > /proc/self/oom_score_adj 2>/dev/null
D=(--deny-read /tmp/claude-1000 --deny-read /home/dxb/.claude/projects --deny-read /home/dxb/.claude-mem --deny-read "$J/fable-audit.md" --deny-read "$J/SPEC.md" --deny-read "$J/blind/SPEC.md" --deny-read "$J/blind/AUDIT-BRIEF.txt" --deny-read "$J/blind/TRIAL.md" --deny-read "$J/ASTRA.raw" --deny-read "$J/T2-HAND-BRIEF.txt" --deny-read "$J/T3-HAND-BRIEF.txt" --deny-read "/home/dxb/DxB Global OS/.planning/quick/20261019-degerli-is-danisma/MEASURE.md" --deny-read "/home/dxb/DxB Global OS/.planning/STATE.md")
( scripts/governance/refuter.sh --effort xhigh "${D[@]}" "$(cat "$J/blind/BUILD-AUDIT-BRIEF.txt")" > "$J/SOL.raw" 2>&1; echo "EXIT $?" >> "$J/SOL.raw" ) & S=$!
( scripts/governance/refuter.sh --effort xhigh --model astra "${D[@]}" "$(cat "$J/blind/BUILD-AUDIT-BRIEF.txt")" > "$J/ASTRA-build.raw" 2>&1; echo "EXIT $?" >> "$J/ASTRA-build.raw" ) & A=$!
wait "$S"; wait "$A"
echo "SOL:   $(tail -c 160 "$J/SOL.raw" | tr '\n' ' ')"
echo "ASTRA: $(tail -c 160 "$J/ASTRA-build.raw" | tr '\n' ' ')"
