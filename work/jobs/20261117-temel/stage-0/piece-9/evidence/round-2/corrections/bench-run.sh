#!/bin/bash
# Piece 9, round 2, the corrections after the second audit: one hand at a time on the bench, and the chain's fifth file
# as the tree holds it (OLD: the policies say topic, extension, private) or CORRECTED (they also say the event, the
# payload's kind and its id).
#   bench-run.sh old <command…>   — db/schema/0005-broadcast.sql as HEAD holds it: the new cases must be red here
#   bench-run.sh new <command…>   — the corrected bytes PRESENT; the old form again afterwards
# The command runs from the repository's root. Waits up to 2 minutes for another hand (exit 99: run it again).
set -u
ROOT="/home/dxb/DxB Global OS"
HERE="$ROOT/.planning/quick/20261117-temel/stage-0/piece-9/evidence/round-2/corrections"
MODE="${1:?old or new}"; shift
[ "$MODE" = old ] || [ "$MODE" = new ] || { echo "bench-run: old or new, not '$MODE'" >&2; exit 2; }
exec 9>"/tmp/claude-1000/dxb-9-bench.lock"
flock -w 120 9 || { echo "bench-run: another hand holds the bench — run the same command again" >&2; exit 99; }
old() { cp "$HERE/old/0005-broadcast.sql" "$ROOT/db/schema/0005-broadcast.sql"; }
trap old EXIT
old
if [ "$MODE" = new ]; then cp "$HERE/0005-broadcast.sql" "$ROOT/db/schema/0005-broadcast.sql"; fi
cd "$ROOT" && "$@"
