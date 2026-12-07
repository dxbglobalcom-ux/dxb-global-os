#!/bin/bash
# Part 13b, the timeout measured. Phase A: every lock, three times, alone. Phase B: lock 8 twenty times beside a
# second load (the typecheck in a loop). The probe witnesses the port throughout. Nothing is changed for the timeout.
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; E="$R/.planning/quick/20261117-temel/stage-0/piece-13/evidence/13b-timeout"
cd "$R" || exit 1
echo "== HEAD $(git rev-parse HEAD) $(date -Is)"
node "$E/probe.mjs" > "$E/probe.log" 2>&1 & PROBE=$!
trap 'kill $PROBE $LOAD 2>/dev/null' EXIT
for i in 1 2 3; do
  echo "A$i start $(date -Is)"
  pnpm -s foundation:verify --all --rev HEAD > "$E/A$i.log" 2>&1; echo "A$i exit=$? end $(date -Is) $(grep -E '^LOCKS_' "$E/A$i.log") timeouts=$(grep -c 'timeout expired' "$E/A$i.log")"
done
( while :; do pnpm -s foundation:typecheck >/dev/null 2>&1; done ) & LOAD=$!
for i in $(seq 1 20); do
  echo "B$i start $(date -Is)"
  pnpm -s foundation:verify piece-8 --rev HEAD > "$E/B$i.log" 2>&1; echo "B$i exit=$? end $(date -Is) $(grep -E '^LOCK_' "$E/B$i.log" | cut -c1-30) timeouts=$(grep -c 'timeout expired' "$E/B$i.log")"
done
kill $LOAD 2>/dev/null; pkill -P $LOAD 2>/dev/null
echo "== done $(date -Is)"
pnpm -s foundation:instance status
