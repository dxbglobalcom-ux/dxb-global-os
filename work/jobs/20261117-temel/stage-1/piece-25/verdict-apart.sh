#!/usr/bin/env bash
# The verdict in two halves: "early" needs no bench and runs beside other tests; "verify <revision>" re-proves every lock. One wake each.
R="/home/dxb/DxB Global OS"; O="$R/work/jobs/20261117-temel/stage-1/piece-25/evidence/verdict"
cd "$R" || exit 1; echo 100 > /proc/self/oom_score_adj 2>/dev/null; mkdir -p "$O"; export NO_COLOR=1
if [ "$1" = early ]; then
  pnpm -s foundation:typecheck > "$O/typecheck.out" 2>&1; a=$?
  pnpm -s tools:test > "$O/tools.out" 2>&1; c=$?
  echo "rev=$(git rev-parse --short HEAD) typecheck=$a tools=$c ($(grep -E '^ +Tests ' "$O/tools.out" | tail -1 | xargs))" | tee "$O/EARLY.txt"
else
  C="${2:?revision}"; pnpm -s foundation:verify --all --rev "$C" > "$O/verify-all.out" 2>&1; b=$?
  echo "rev=$C verify=$b ($(tail -1 "$O/verify-all.out")); $(cat "$O/EARLY.txt")" | tee "$O/VERDICT.txt"
fi
