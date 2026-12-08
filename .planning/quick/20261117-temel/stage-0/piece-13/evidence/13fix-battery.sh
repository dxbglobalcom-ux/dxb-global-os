#!/bin/bash
# The fixes of piece 13's audit, both hands' work together, before any commit: the typecheck, then the whole battery
# as step 26 starts it (the running node, the runner's own script, the lock runner's guards; PATH and HOME alone) —
# with the lead's outside sidecar beside it (its first real run). One background command.
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; E="$R/.planning/quick/20261117-temel/stage-0/piece-13/evidence"
cd "$R" || exit 1
S="$HOME/.local/state/dxb/foundation-bench-sidecar/13fix-battery-$(date -u +%Y%m%d-%H%M%S)"
echo "== $(date -Is) HEAD $(git rev-parse --short HEAD) status-before: $(node foundation/bench/src/cli.ts status 2>/dev/null | tail -1)"
node_modules/.bin/tsc -p foundation/tsconfig.json; echo "typecheck exit=$?"
"$E/timeout-sidecar.sh" "$S" $$ > "$S.sidecar.out" 2>&1 &
env -i PATH="$PATH" HOME="$HOME" node foundation/tests/node_modules/vitest/vitest.mjs run --config foundation/tests/vitest.config.ts --allowOnly=false --retry=0 --expect.requireAssertions > "$E/13fix-battery.stdout" 2> "$E/13fix-battery.stderr"
code=$?
echo "battery exit=$code $(date -Is)"
grep -E "^\s*(Test Files|Tests|Duration)\s" "$E/13fix-battery.stdout"
grep -E "^ (FAIL|×)|timeout expired|CONNECT_STOPPED" "$E/13fix-battery.stdout" | cut -c1-260 | head -40
echo "== status-after: $(node foundation/bench/src/cli.ts status 2>/dev/null | tail -1)"
echo "== sidecar: $S  sockets=$(wc -l < "$S/sockets.log" 2>/dev/null) db=$(wc -l < "$S/db.log" 2>/dev/null)"
