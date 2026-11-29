#!/bin/bash
# Piece 10: one hand at a time on the foundation's bench. The command runs from the repository's root.
#   bench-run.sh <command…>
# Waits up to 2 minutes for another hand (exit 99: run the same command again).
set -u
ROOT="/home/dxb/DxB Global OS"
exec 9>"/tmp/claude-1000/dxb-10-bench.lock"
flock -w 120 9 || { echo "bench-run: another hand holds the bench — run the same command again" >&2; exit 99; }
cd "$ROOT" && "$@"
