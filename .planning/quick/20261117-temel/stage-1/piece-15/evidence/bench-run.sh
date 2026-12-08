#!/bin/bash
# Piece 15, while its tests are written: one hand at a time on the bench, and the piece's two chain files present or not.
#   bench-run.sh red   <command…>   — the command runs with db/schema/0008-principals.sql and db/functions/fn_actor.sql ABSENT
#   bench-run.sh green <command…>   — … with both PRESENT (the contract's bytes), and absent again afterwards
# The command runs from the repository's root. Waits up to 3 minutes for the other hand (exit 99: run it again).
set -u
ROOT="/home/dxb/DxB Global OS"
HERE="$ROOT/.planning/quick/20261117-temel/stage-1/piece-15/evidence"
MODE="${1:?red or green}"; shift
[ "$MODE" = red ] || [ "$MODE" = green ] || { echo "bench-run: red or green, not '$MODE'" >&2; exit 2; }
exec 9>"/tmp/claude-1000/dxb-15-bench.lock"
flock -w 180 9 || { echo "bench-run: the other hand holds the bench — run the same command again" >&2; exit 99; }
out() { rm -f "/home/dxb/DxB Global OS/db/schema/0008-principals.sql" "/home/dxb/DxB Global OS/db/functions/fn_actor.sql"; }
trap out EXIT
out
if [ "$MODE" = green ]; then
  cp "$HERE/0008-principals.contract.sql" "$ROOT/db/schema/0008-principals.sql"
  cp "$HERE/fn_actor.contract.sql" "$ROOT/db/functions/fn_actor.sql"
fi
cd "$ROOT" && "$@"
