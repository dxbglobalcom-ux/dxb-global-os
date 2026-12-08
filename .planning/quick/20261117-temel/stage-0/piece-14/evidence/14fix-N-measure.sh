#!/bin/bash
# Piece 14, hand N: a fresh instance, the real chain up, the measurement of 14fix-N-measure.mjs, the instance removed on
# every path. Run as one command under the bench's flock (/tmp/claude-1000/bench-14.flock); the four port numbers are held
# by the lead's holder. No secret printed.
R="/home/dxb/DxB Global OS"; E="$R/.planning/quick/20261117-temel/stage-0/piece-14/evidence"
run() { env -i PATH="$PATH" HOME="$HOME" DXB_FOUNDATION_LOCK_WAIT=60 node "$@"; }
bench() { run "$R/foundation/bench/src/cli.ts" "$@" 2>>"$E/14fix-N-measure.bench.err" | tail -1 | sed 's/sysid=[0-9]*/sysid=<n>/'; }
down() { echo "== down: $(bench down)"; echo "== status: $(bench status)"; }
trap down EXIT
: > "$E/14fix-N-measure.bench.err"
echo "== HEAD $(git -C "$R" rev-parse HEAD) $(date -Is)"
echo "== before: $(bench status)"
echo "== fresh: $(bench fresh)"
echo "== chain: $(run "$R/foundation/chain/src/cli.ts" up 2>>"$E/14fix-N-measure.bench.err" | tail -1)"
run "$E/${1:-14fix-N-measure.mjs}"; echo "== measure exit=$?"
