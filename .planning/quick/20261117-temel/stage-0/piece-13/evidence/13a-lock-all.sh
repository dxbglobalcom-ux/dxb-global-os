#!/bin/bash
# Part 13a, step 4: every lock made again once, from the index, without --anew (their inputs changed: the lock tool and a root script).
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; E="$R/.planning/quick/20261117-temel/stage-0/piece-13/evidence"
cd "$R" || exit 1
echo "== HEAD $(git rev-parse HEAD)" > "$E/13a-lock-all.log"
for n in 1 2 3 4 5 6 7 8 9 10 11; do
  pnpm -s foundation:lock "piece-$n" >> "$E/13a-lock-all.log" 2>&1; code=$?
  echo "lock piece-$n exit=$code"; echo "== lock piece-$n exit=$code" >> "$E/13a-lock-all.log"
  [ "$code" = 0 ] || exit 1
done
grep -E "^(LOCK_WRITTEN|LOCK_REFUSED|REMADE)" "$E/13a-lock-all.log"
