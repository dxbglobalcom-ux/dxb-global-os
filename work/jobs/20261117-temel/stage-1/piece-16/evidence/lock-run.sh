#!/bin/bash
# Piece 16, the tests' commit prepared: the tests staged alone, each moved lock made again, the new lock made.
set -u
R="/home/dxb/DxB Global OS"; E="$R/.planning/quick/20261117-temel/stage-1/piece-16/evidence"
say() { echo "$(date +%H:%M:%S) $*" | tee -a "$E/lock.log"; }
: > "$E/lock.log"
git -C "$R" add -A -- foundation/tests foundation/locks/inventory.json; say "staged exit=$?"
for p in piece-1 piece-5 piece-6 piece-7 piece-8 piece-9 piece-10 piece-13 piece-15; do
  pnpm -s --dir "$R" foundation:lock $p > "$E/lock-$p.out" 2> "$E/lock-$p.err"; say "$p exit=$? $(tail -1 "$E/lock-$p.out" | cut -c1-200)"
done
pnpm -s --dir "$R" foundation:lock piece-16 foundation/tests/identity > "$E/lock-piece-16.out" 2> "$E/lock-piece-16.err"; say "piece-16 exit=$? $(tail -1 "$E/lock-piece-16.out" | cut -c1-200)"
git -C "$R" status --short foundation/locks | tee -a "$E/lock.log"
say END
