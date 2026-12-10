#!/bin/bash
# Part 13a, step 5: the typecheck, then every lock at HEAD.
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; E="$R/.planning/quick/20261117-temel/stage-0/piece-13/evidence"
cd "$R" || exit 1
echo "== HEAD $(git rev-parse HEAD)"
pnpm -s foundation:typecheck; echo "typecheck exit=$?"
pnpm -s foundation:verify --all --rev HEAD > "$E/13a-verify-all.log" 2>&1; echo "verify --all exit=$?"
grep -E "^(NOTE lock-remade|OFFENCE|LOCK_GREEN|LOCK_RED|LOCKS_)" "$E/13a-verify-all.log"
