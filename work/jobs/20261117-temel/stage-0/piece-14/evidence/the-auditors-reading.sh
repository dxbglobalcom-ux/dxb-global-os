#!/bin/bash
# Piece 14: a fresh instance, the real chain up, the auditor's login made, the reading through it, the instance removed
# on every path. One background command. The four port numbers are held (the machine's wall, PLAN §12). No secret printed.
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; E="$R/.planning/quick/20261117-temel/stage-0/piece-14/evidence"
K="$R/.planning/quick/20261117-temel/stage-0/piece-13/evidence/timeout-cause/port-keeper.py"
python3 "$K" $$ & sleep 1
run() { env -i PATH="$PATH" HOME="$HOME" DXB_FOUNDATION_LOCK_WAIT=300 node "$@"; }
bench() { run "$R/foundation/bench/src/cli.ts" "$@" 2>>"$E/the-auditors-reading.bench.err" | tail -1 | sed 's/sysid=[0-9]*/sysid=<n>/'; }
down() { echo "== down: $(bench down)"; echo "== $(bench status)"; }
trap down EXIT
: > "$E/the-auditors-reading.bench.err"
echo "== HEAD $(git -C "$R" rev-parse HEAD) $(date -Is)"
echo "== before: $(bench status)"
echo "== fresh: $(bench fresh)"
echo "== chain: $(run "$R/foundation/chain/src/cli.ts" up 2>>"$E/the-auditors-reading.bench.err" | tail -1)"
echo "== auditor: $(bench auditor)"
run "$E/the-auditors-reading.mjs" > "$E/the-auditors-reading.out" 2> "$E/the-auditors-reading.err"; echo "reading exit=$?"
tail -1 "$E/the-auditors-reading.out"; wc -lc "$E/the-auditors-reading.out"; head -c 600 "$E/the-auditors-reading.err"
