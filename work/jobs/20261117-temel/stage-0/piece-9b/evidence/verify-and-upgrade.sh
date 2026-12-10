#!/bin/bash
# Piece 9b, the lead's verdict: every lock at HEAD, then the real chain's upgrade from the standing from.txt.
R="/home/dxb/DxB Global OS"; E="$R/.planning/quick/20261117-temel/stage-0/piece-9b/evidence"
cd "$R" || exit 1
echo "== HEAD $(git rev-parse HEAD)"
pnpm -s foundation:verify --all --rev HEAD > "$E/verify-all.log" 2>&1; echo "verify exit=$?"; grep -E "LOCK_GREEN|LOCK_RED|LOCKS_" "$E/verify-all.log"
"$R/.planning/quick/20261117-temel/stage-0/piece-8/evidence/real-upgrade.sh" > "$E/real-upgrade.out" 2>&1; echo "upgrade exit=$?"; grep -E "^(SNAPSHOT|ROWS_KEPT|OUTSIDE|SEPARATION)|REAL_UPGRADE|FAILED" "$E/real-upgrade.out"
