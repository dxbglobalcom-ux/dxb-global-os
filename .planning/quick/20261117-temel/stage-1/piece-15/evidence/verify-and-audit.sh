#!/bin/bash
# Piece 15: every lock at HEAD once more (the inventory now names piece 15), and beside it the blind pass by two.
set -u
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; J="$R/.planning/quick/20261117-temel/stage-1/piece-15"
( pnpm -s --dir "$R" foundation:verify --all --rev HEAD > "$J/evidence/verify-2.out" 2> "$J/evidence/verify-2.err"
  echo "$(date +%H:%M:%S) verify exit=$? $(tail -1 "$J/evidence/verify-2.out")" >> "$J/evidence/verdict.log"
  cp "$J/evidence/verify-2.out" "$J/blind/verify.out" ) &
V=$!
"$J/run-audits.sh" > "$J/evidence/audits.out" 2>&1 &
A=$!
wait "$V"; wait "$A"
tail -2 "$J/evidence/verdict.log"; cat "$J/evidence/audits.out"
