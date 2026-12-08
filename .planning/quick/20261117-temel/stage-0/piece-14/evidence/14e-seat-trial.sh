#!/usr/bin/env bash
# Part 14e (piece 14 SPEC §3 item 3): piece 12 has no lock by its cut — the seat's trial run once more at the final
# revision, a bench instance standing; the instance is removed after. The receipt is kept beside piece 14's
# contract; piece 12's own receipt of 2026-12-07 is left as it stands, to compare with. The four ports are held by
# the lead's holder. One background command.
R="/home/dxb/DxB Global OS"; E="$R/.planning/quick/20261117-temel/stage-0/piece-14/evidence"
echo 100 > /proc/self/oom_score_adj
{
  echo "HEAD $(git -C "$R" rev-parse HEAD) $(date -Is) holder: $(ps -eo pid,args | grep -c '[p]ort-keeper.py$')"
  git -C "$R" status --short -- foundation db package.json pnpm-lock.yaml pnpm-workspace.yaml
  pnpm -C "$R" -s foundation:instance up 2>&1 | tail -3; echo "up exit=${PIPESTATUS[0]}"
  pnpm -C "$R" -s foundation:seat-trial --receipt "$E/14e-seat-trial-receipt.json" > "$E/14e-seat-trial.out" 2>&1; echo "trial exit=$?"
  pnpm -C "$R" -s foundation:instance down 2>&1 | tail -2; echo "down exit=${PIPESTATUS[0]}"
  tail -1 "$E/14e-seat-trial.out"
  echo "ended $(date -Is) $(pnpm -C "$R" -s foundation:instance status | tail -1)"
} > "$E/14e-seat-trial.log" 2>&1
tail -8 "$E/14e-seat-trial.log" | cut -c1-400
