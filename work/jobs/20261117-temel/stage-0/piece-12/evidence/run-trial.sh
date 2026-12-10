#!/usr/bin/env bash
# The trial at a committed revision, with a bench instance up; the instance is removed after.
R="/home/dxb/DxB Global OS"; E="$R/.planning/quick/20261117-temel/stage-0/piece-12/evidence"
echo 100 > /proc/self/oom_score_adj
{
  echo "HEAD $(git -C "$R" rev-parse HEAD)"
  pnpm -C "$R" -s foundation:instance up 2>&1 | tail -3; echo "up exit=${PIPESTATUS[0]}"
  pnpm -C "$R" -s foundation:seat-trial --receipt "$E/seat-trial-receipt.json" > "$E/seat-trial.out" 2>&1; echo "trial exit=$?"
  pnpm -C "$R" -s foundation:instance down 2>&1 | tail -2; echo "down exit=${PIPESTATUS[0]}"
  tail -1 "$E/seat-trial.out"
} > "$E/run-trial.log" 2>&1
tail -6 "$E/run-trial.log"
