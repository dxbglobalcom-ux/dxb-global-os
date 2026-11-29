#!/bin/bash
# Piece 10, the lead's verdict: every lock at HEAD, then the real chain's upgrade from the standing from.txt.
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; E="$R/.planning/quick/20261117-temel/stage-0/piece-10/evidence"
cd "$R" || exit 1
echo "== HEAD $(git rev-parse HEAD)"
pnpm -s foundation:verify --all --rev HEAD > "$E/verify-all-2.log" 2>&1; echo "verify exit=$?"; grep -E "LOCK_GREEN|LOCK_RED|LOCKS_" "$E/verify-all-2.log"
"$R/.planning/quick/20261117-temel/stage-0/piece-8/evidence/real-upgrade.sh" > "$E/real-upgrade-2.out" 2>&1; echo "upgrade exit=$?"; grep -E "^(SNAPSHOT|ROWS_KEPT|OUTSIDE|SEPARATION)|REAL_UPGRADE|FAILED" "$E/real-upgrade-2.out"
