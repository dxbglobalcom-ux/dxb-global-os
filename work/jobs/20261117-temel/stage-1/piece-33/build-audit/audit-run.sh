#!/usr/bin/env bash
# Piece 33a: the code's blind pass by Opus 5.5 at xhigh: audit-run.sh <the code's commit>. One wake for the lead.
R="/home/dxb/DxB Global OS"; J="$R/work/jobs/20261117-temel/stage-1/piece-33"; A="$J/build-audit"; T=0267c65c; C="${1:?commit of the code}"
echo 100 > /proc/self/oom_score_adj 2>/dev/null
[ -s "$J/evidence/audited-run.out" ] || { echo "NOT_RUN the code's first run is missing"; exit 2; }
sed -e "s/@TESTS@/$T/g" -e "s/@CODE@/$C/g" "$A/blind/BRIEF.template.txt" > "$A/blind/BRIEF.txt"
s=$(date +%s); "$R/tools/scripts/governance/fable-audit.sh" "$A" "$A/blind/BRIEF.txt" xhigh opus > "$A/opus.out" 2>&1; code=$?
echo "OPUS: $(tail -1 "$A/opus.out") minutes=$(( ($(date +%s) - s) / 60 ))"; exit $code
