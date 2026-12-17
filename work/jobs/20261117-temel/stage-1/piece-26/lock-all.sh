#!/usr/bin/env bash
# Every lock that stands, made again from the index (the tests are staged first). Prints one line a lock.
R="/home/dxb/DxB Global OS"; cd "$R" || exit 1; red=0
for n in 1 2 3 4 5 6 7 8 9 10 11 13 15 16 17 18 19 20 21 22 23 24 25 26 32; do
  pnpm -s foundation:lock "piece-$n" 2>/tmp/p26-lock.err | tail -1 | grep LOCK_WRITTEN || { echo "RED piece-$n $(tail -2 /tmp/p26-lock.err)"; red=1; }
done; exit $red
