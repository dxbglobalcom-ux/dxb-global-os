#!/usr/bin/env bash
J="/home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-0/piece-9/round-2-audit"
cd "/home/dxb/DxB Global OS" || exit 1
tools/scripts/governance/fable-audit.sh "$J" "$J/audit-brief-fable.txt" high > "$J/fable-audit.out" 2>&1
echo "EXIT $?" >> "$J/fable-audit.out"; tail -3 "$J/fable-audit.out"
