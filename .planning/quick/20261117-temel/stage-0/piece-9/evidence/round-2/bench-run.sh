#!/bin/bash
# Piece 9, second round, while its tests are written: one hand at a time on the bench, and the chain's three files of
# the round in their OLD form (what HEAD holds: the first design) or their NEW form (the second round's bytes).
#   bench-run.sh old <command…>   — db/schema/0005-broadcast.sql and db/functions/liveness_beat.sql as HEAD holds
#                                    them, db/functions/broadcast.sql ABSENT: the new cases must be red here
#   bench-run.sh new <command…>   — the three files of evidence/round-2/ PRESENT; the old form again afterwards
# The command runs from the repository's root. Waits up to 2 minutes for another hand (exit 99: run it again).
set -u
ROOT="/home/dxb/DxB Global OS"
HERE="$ROOT/.planning/quick/20261117-temel/stage-0/piece-9/evidence/round-2"
MODE="${1:?old or new}"; shift
[ "$MODE" = old ] || [ "$MODE" = new ] || { echo "bench-run: old or new, not '$MODE'" >&2; exit 2; }
exec 9>"/tmp/claude-1000/dxb-9-bench.lock"
flock -w 120 9 || { echo "bench-run: another hand holds the bench — run the same command again" >&2; exit 99; }
old() {
  cp "$HERE/old/0005-broadcast.sql" "$ROOT/db/schema/0005-broadcast.sql"
  cp "$HERE/old/liveness_beat.sql" "$ROOT/db/functions/liveness_beat.sql"
  rm -f "/home/dxb/DxB Global OS/db/functions/broadcast.sql"
}
trap old EXIT
old
if [ "$MODE" = new ]; then
  cp "$HERE/0005-broadcast.sql" "$ROOT/db/schema/0005-broadcast.sql"
  cp "$HERE/liveness_beat.sql" "$ROOT/db/functions/liveness_beat.sql"
  cp "$HERE/broadcast.sql" "$ROOT/db/functions/broadcast.sql"
fi
cd "$ROOT" && "$@"
