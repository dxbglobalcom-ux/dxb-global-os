#!/bin/bash
# Piece 8, while its tests are written: one hand at a time on the bench, and the chain's two new files present or not.
#   bench-run.sh red   <command…>   — the command runs with the two files ABSENT
#   bench-run.sh green <command…>   — … with them PRESENT (the measured bytes), and absent again afterwards
# The two: db/schema/0004-liveness.sql · db/functions/liveness_beat.sql.
# The command runs from the repository's root. Waits up to 40 minutes for the other hand.
set -u
ROOT="/home/dxb/DxB Global OS"
HERE="$ROOT/.planning/quick/20261117-temel/stage-0/piece-8/evidence"
MODE="${1:?red or green}"; shift
[ "$MODE" = red ] || [ "$MODE" = green ] || { echo "bench-run: red or green, not '$MODE'" >&2; exit 2; }
exec 9>"/tmp/claude-1000/dxb-8-bench.lock"
flock -w 2400 9 || { echo "bench-run: the other hand held the bench for 40 minutes" >&2; exit 99; }
out() {
  rm -f "/home/dxb/DxB Global OS/db/schema/0004-liveness.sql"
  rm -f "/home/dxb/DxB Global OS/db/functions/liveness_beat.sql"
}
trap out EXIT
out
if [ "$MODE" = green ]; then
  cp "$HERE/0004-liveness.as-measured.sql" "$ROOT/db/schema/0004-liveness.sql"
  cp "$HERE/liveness_beat.as-measured.sql" "$ROOT/db/functions/liveness_beat.sql"
fi
cd "$ROOT" && "$@"
