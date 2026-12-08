#!/bin/bash
# Piece 15, closing: the new lock judged at the tests' commit (the two files absent — red is owed), then every lock at HEAD.
set -u
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; E="$R/.planning/quick/20261117-temel/stage-1/piece-15/evidence"
pnpm -s --dir "$R" foundation:verify piece-15 --rev 17e4fe0a576b5aba0dd08e9b92d33e040a786a56 > "$E/verify-red-at-the-tests-commit.out" 2>&1
echo "$(date +%H:%M:%S) verify piece-15 at the tests' commit exit=$? $(grep -E '^LOCK_' "$E/verify-red-at-the-tests-commit.out" | tail -1 | cut -c1-160)" | tee -a "$E/verdict.log"
pnpm -s --dir "$R" foundation:verify --all --rev HEAD > "$E/verify-final.out" 2> "$E/verify-final.err"
echo "$(date +%H:%M:%S) verify --all at $(git -C "$R" rev-parse --short HEAD) exit=$? $(tail -1 "$E/verify-final.out")" | tee -a "$E/verdict.log"
pnpm -s --dir "$R" foundation:typecheck > /dev/null 2>&1; echo "$(date +%H:%M:%S) typecheck exit=$?" | tee -a "$E/verdict.log"
