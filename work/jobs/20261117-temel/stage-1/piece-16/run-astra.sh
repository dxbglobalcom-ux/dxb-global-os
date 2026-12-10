#!/usr/bin/env bash
# The same blind brief on Astra (xhigh), on his word of 2026-12-09: an important piece is audited by Astra too.
J="/home/dxb/DxB Global OS/.planning/quick/20261117-temel/stage-1/piece-16"
cd "/home/dxb/DxB Global OS" || exit 1
scripts/governance/refuter.sh --model astra --effort xhigh \
  --deny-read /tmp/claude-1000 --deny-read /home/dxb/.claude/projects --deny-read /home/dxb/.claude-mem \
  "$(cat "$J/blind/AUDIT-BRIEF.txt")" > "$J/ASTRA.raw" 2>&1
echo "EXIT $?" >> "$J/ASTRA.raw"
tail -c 300 "$J/ASTRA.raw"
