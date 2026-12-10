#!/usr/bin/env bash
J="/home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-0/piece-10/audit"
cd "/home/dxb/DxB Global OS" || exit 1
tools/scripts/governance/fable-audit.sh "$J" "$J/audit-brief.txt" high 2>&1 | tail -3
