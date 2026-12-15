#!/usr/bin/env bash
# The first run of code A, then the three auditors at once. One wake for the lead.
J="/home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-21"; B="$J/build-audit/blind"
"$J/run-copy.sh" /home/dxb/dxb-p21-a first-A
cp "$J/evidence/first-A.out" "$J/evidence/first-B.out" "$B/outputs/"
"$J/build-audit/audit-run.sh"
