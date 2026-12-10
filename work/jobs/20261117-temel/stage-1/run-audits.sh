#!/usr/bin/env bash
# The blind pass over stage 1's cut and the plan's adaptation: the two auditors side by side, one wake for the lead.
J="/home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1"
cd "/home/dxb/DxB Global OS" || exit 1
(
  tools/scripts/governance/refuter.sh --effort xhigh --model astra \
    --deny-read /tmp/claude-1000 --deny-read /home/dxb/.claude/projects --deny-read /home/dxb/.claude-mem \
    "$(cat "$J/blind/AUDIT-BRIEF.txt")" > "$J/ASTRA.raw" 2>&1
  echo "EXIT $?" >> "$J/ASTRA.raw"
) &
A=$!
(
  tools/scripts/governance/fable-audit.sh "$J" "$J/blind/AUDIT-BRIEF.txt" high > "$J/fable-audit.out" 2>&1
  echo "EXIT $?" >> "$J/fable-audit.out"
) &
F=$!
wait "$A"; wait "$F"
echo "ASTRA: $(tail -c 200 "$J/ASTRA.raw" | tr '\n' ' ')"
echo "FABLE: $(tail -2 "$J/fable-audit.out" | tr '\n' ' ')"
