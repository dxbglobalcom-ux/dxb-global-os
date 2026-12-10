#!/bin/bash
# Piece 12: every lock at HEAD — did the trial's package break anything else.
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; E="$R/.planning/quick/20261117-temel/stage-0/piece-12/evidence"
cd "$R" || exit 1
echo "== HEAD $(git rev-parse HEAD)"
pnpm -s foundation:verify --all --rev HEAD > "$E/verify-all.log" 2>&1; echo "verify --all exit=$?"; grep -E "LOCK_GREEN|LOCK_RED|LOCKS_" "$E/verify-all.log"
