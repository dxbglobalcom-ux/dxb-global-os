#!/bin/bash
# Piece 9b, the lead's run before the lock commit: every directory of foundation/tests with the piece's code present.
set -u
R="/home/dxb/DxB Global OS"; E="$R/.planning/quick/20261117-temel/stage-0/piece-9b/evidence/lead-run"
cd "$R" || exit 1
for d in snapshot upgrade separation outside roles liveness broadcast; do
  pnpm -s foundation:test "foundation/tests/$d/" > "$E/$d.out" 2>&1
  echo "== $d exit=$? $(grep -E '^ *(Test Files|Tests) ' "$E/$d.out" | tr -s ' ' | tr '\n' ' ')"
done
echo "== $(node "$R/foundation/bench/src/cli.ts" status 2>/dev/null | tail -1 | sed 's/sysid=[0-9]*/sysid=<n>/')"
