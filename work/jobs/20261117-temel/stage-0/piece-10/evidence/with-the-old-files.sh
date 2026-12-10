#!/bin/bash
# Piece 10, after the audits: run a command with the UNCORRECTED two schema files in place (as commit 23d268da holds
# them), so that the corrections' new cases are seen red; the corrected bytes (measure-3/) are put back on every path.
#   with-the-old-files.sh <command…>      — holds the bench lock itself; exit 99: another hand holds it, run again
set -u
R="/home/dxb/DxB Global OS"; E="$R/.planning/quick/20261117-temel/stage-0/piece-10/evidence"
exec 9>"/tmp/claude-1000/dxb-10-bench.lock"
flock -w 120 9 || { echo "with-the-old-files: another hand holds the bench — run the same command again" >&2; exit 99; }
back() { cp "$E/measure-3/0006-clock.sql" "$E/measure-3/0007-clock-engine.sql" "$R/db/schema/"; }
trap back EXIT
cp "$E/old-files/0006-clock.sql" "$E/old-files/0007-clock-engine.sql" "$R/db/schema/"
cd "$R" && "$@"
