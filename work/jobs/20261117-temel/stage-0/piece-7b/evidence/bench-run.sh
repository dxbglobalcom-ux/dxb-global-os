#!/bin/bash
# Piece 7b, while its tests are written: one hand at a time on the bench, and the chain's new file present or not.
#   bench-run.sh red   <command…>   — the command runs with db/schema/0003-old-definer-functions-closed.sql ABSENT
#   bench-run.sh green <command…>   — … with it PRESENT (the measured bytes), and absent again afterwards
# The command runs from the repository's root. Waits up to 40 minutes for the other hand.
set -u
ROOT="/home/dxb/DxB Global OS"
HERE="$ROOT/.planning/quick/20261117-temel/stage-0/piece-7b/evidence"
MODE="${1:?red or green}"; shift
[ "$MODE" = red ] || [ "$MODE" = green ] || { echo "bench-run: red or green, not '$MODE'" >&2; exit 2; }
exec 9>"/tmp/claude-1000/dxb-7b-bench.lock"
flock -w 2400 9 || { echo "bench-run: the other hand held the bench for 40 minutes" >&2; exit 99; }
out() { rm -f "/home/dxb/DxB Global OS/db/schema/0003-old-definer-functions-closed.sql"; }
trap out EXIT
out
[ "$MODE" = green ] && cp "$HERE/0003.as-measured.sql" "$ROOT/db/schema/0003-old-definer-functions-closed.sql"
cd "$ROOT" && "$@"
