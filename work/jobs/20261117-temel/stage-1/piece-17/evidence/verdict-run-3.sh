#!/bin/bash
# Piece 17, the second verdict taken up after its lock commit was made pure (the chain's contract text had ridden
# in it: `lock-commit-impure`, every lock red in seven seconds — the lead's slip, the commit made again without it).
set -u
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; E="$R/.planning/quick/20261117-temel/stage-1/piece-17/evidence"
say() { echo "$(date +%H:%M:%S) $*" | tee -a "$E/verdict-3.log"; }
stop() { say "STOP: $*"; exit 1; }
: > "$E/verdict-3.log"; say "at $(git -C "$R" rev-parse --short HEAD)"
pnpm -s --dir "$R" foundation:verify --all --rev HEAD > "$E/verify-all-3.out" 2> "$E/verify-all-3.err"; x=$?; say "verify --all exit=$x $(tail -1 "$E/verify-all-3.out" | cut -c1-120)"; [ $x -eq 0 ] || stop "verify --all"
pnpm -s --dir "$R" foundation:test > "$E/battery-3.out" 2>&1; x=$?; say "battery exit=$x $(grep -E 'Tests ' "$E/battery-3.out" | tail -1 | cut -c1-120)"; [ $x -eq 0 ] || stop "the battery"
pnpm -s --dir "$R" tools:test > "$E/tools-3.out" 2>&1; x=$?; say "tools:test exit=$x $(grep -E 'Tests ' "$E/tools-3.out" | tail -1 | cut -c1-120)"; [ $x -eq 0 ] || stop "tools:test — $(grep -E '^ FAIL' "$E/tools-3.out" | cut -c1-140 | tr '\n' ';')"
say END
