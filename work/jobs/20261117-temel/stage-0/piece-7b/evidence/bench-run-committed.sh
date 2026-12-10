#!/bin/bash
# Piece 7b, the corrections: one hand at a time on the bench. The command runs from the repository's root.
set -u
exec 9>"/tmp/claude-1000/dxb-7b-bench.lock"
flock -w 2400 9 || { echo "bench-run: the bench was held for 40 minutes" >&2; exit 99; }
cd "/home/dxb/DxB Global OS" && "$@"
