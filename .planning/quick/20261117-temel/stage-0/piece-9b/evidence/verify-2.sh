#!/bin/bash
# Piece 9b after the audit's corrections (tests only): every lock at HEAD.
R="/home/dxb/DxB Global OS"; E="$R/.planning/quick/20261117-temel/stage-0/piece-9b/evidence"
cd "$R" || exit 1
echo "== HEAD $(git rev-parse HEAD)"
pnpm -s foundation:verify --all --rev HEAD > "$E/verify-all-2.log" 2>&1; echo "verify exit=$?"; grep -E "^LOCK_GREEN|^LOCK_RED|^LOCKS_" "$E/verify-all-2.log" | cut -c1-60
