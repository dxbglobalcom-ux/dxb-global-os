#!/bin/bash
# Second run (the first did not set the logins' passwords, so the clock never started): only the clock's run.
# The lead's measurement before piece 10's contract: the two candidate files (0006 the library's text owned by
# os_owner, 0007 the engine's rights) put through the REAL chain on a fresh instance; the three real texts printed;
# what stands in os_clock; then the clock run as os_engine with migration off on a schedule row the installer placed.
# The candidates leave db/schema on every path.
set -u
R="/home/dxb/DxB Global OS"; M="$R/.planning/quick/20261117-temel/stage-0/piece-10/evidence/measure-1"; HM="$R/.planning/quick/20261117-temel/stage-0/piece-10/evidence/hand-measure"
echo 100 > /proc/self/oom_score_adj 2>/dev/null
chain() { node "$R/foundation/chain/src/cli.ts" "$@"; }
bench() { node "$R/foundation/bench/src/cli.ts" "$@" 2>/dev/null | tail -1 | sed 's/sysid=[0-9]*/sysid=<n>/'; }
back() { rm -f "/home/dxb/DxB Global OS/db/schema/0006-clock.sql" "/home/dxb/DxB Global OS/db/schema/0007-clock-engine.sql"; echo "== down: $(bench down)"; echo "== $(bench status)"; echo MEASURE_END; }
trap back EXIT
cd "$R" || exit 1
echo "== fresh: $(bench fresh)"
chain inventory > "$M/fresh.inventory.txt" 2>/dev/null
cp "$M/0006-clock.sql" "$M/0007-clock-engine.sql" "$R/db/schema/"
echo "== chain up: $(chain up 2>&1 | tail -1)"
node "$R/foundation/bench/src/cli.ts" logins >/dev/null 2>&1; echo "== logins set: exit $?"
echo "== the installer places a queue and a schedule row; os_engine runs the clock, migration off"
node "$HM/q4b-preinstall.mjs" > "$M/preinstall.out" 2>&1; tail -3 "$M/preinstall.out" | cut -c1-300
export P10_MARK="$(grep -o 'p10-b-installer-[0-9]*' "$M/preinstall.out" | head -1)"
node "$HM/q4-run.mjs" b real 100 > "$M/clock-run.out" 2>&1; cat "$M/clock-run.out" | cut -c1-400
