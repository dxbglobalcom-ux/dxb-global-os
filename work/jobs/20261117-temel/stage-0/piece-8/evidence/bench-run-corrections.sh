#!/bin/bash
# Piece 8, the audit's corrections: one hand at a time on the bench, and the chain's fourth file as committed or as corrected.
#   bench-run-corrections.sh red   <command…>   — db/schema/0004-liveness.sql as committed at a3b574ba
#   bench-run-corrections.sh green <command…>   — … as corrected (the measured bytes); as committed again afterwards
# The command runs from the repository's root. Waits up to 40 minutes for the other hand.
set -u
ROOT="/home/dxb/DxB Global OS"
HERE="$ROOT/.planning/quick/20261117-temel/stage-0/piece-8/evidence"
MODE="${1:?red or green}"; shift
[ "$MODE" = red ] || [ "$MODE" = green ] || { echo "bench-run-corrections: red or green, not '$MODE'" >&2; exit 2; }
exec 9>"/tmp/claude-1000/dxb-8-bench.lock"
flock -w 2400 9 || { echo "bench-run-corrections: the other hand held the bench for 40 minutes" >&2; exit 99; }
committed() { cp "$HERE/0004-liveness.at-a3b574ba.sql" "$ROOT/db/schema/0004-liveness.sql"; }
trap committed EXIT
committed
[ "$MODE" = green ] && cp "$HERE/0004-liveness.as-measured.sql" "$ROOT/db/schema/0004-liveness.sql"
cd "$ROOT" && "$@"
