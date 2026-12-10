#!/bin/bash
# Piece 11, the lead's verdict: lock 11 at HEAD, every lock at HEAD, then the foundation's suite.
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; E="$R/.planning/quick/20261117-temel/stage-0/piece-11/evidence"
cd "$R" || exit 1
echo "== HEAD $(git rev-parse HEAD)"
pnpm -s foundation:verify piece-11 --rev HEAD > "$E/verify-11-fixed.log" 2>&1; echo "verify piece-11 exit=$?"; grep -E "^(JUDGE|LOCK_)" "$E/verify-11-fixed.log"
pnpm -s foundation:verify --all --rev HEAD > "$E/verify-all-fixed.log" 2>&1; echo "verify --all exit=$?"; grep -E "LOCK_GREEN|LOCK_RED|LOCKS_" "$E/verify-all-fixed.log"
