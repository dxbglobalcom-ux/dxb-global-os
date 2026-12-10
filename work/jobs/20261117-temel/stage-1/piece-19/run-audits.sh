#!/usr/bin/env bash
# The blind pass over piece 19's contract, before its tests: two auditors side by side from one brief; one wake for the lead.
J="/home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-19"
cd "/home/dxb/DxB Global OS" || exit 1
echo 100 > /proc/self/oom_score_adj 2>/dev/null
D=(--deny-read /tmp/claude-1000 --deny-read /home/dxb/.claude/projects --deny-read /home/dxb/.claude-mem)
( tools/scripts/governance/refuter.sh --effort xhigh --model astra "${D[@]}" "$(cat "$J/blind/AUDIT-BRIEF.txt")" > "$J/ASTRA.raw" 2>&1; echo "EXIT $?" >> "$J/ASTRA.raw" ) & A=$!
( tools/scripts/governance/fable-audit.sh "$J" "$J/blind/AUDIT-BRIEF.txt" high > "$J/fable-audit.out" 2>&1; echo "EXIT $?" >> "$J/fable-audit.out" ) & F=$!
wait "$A"; wait "$F"
echo "ASTRA: $(tail -c 160 "$J/ASTRA.raw" | tr '\n' ' ')"
echo "FABLE: $(tail -2 "$J/fable-audit.out" | tr '\n' ' ')"
