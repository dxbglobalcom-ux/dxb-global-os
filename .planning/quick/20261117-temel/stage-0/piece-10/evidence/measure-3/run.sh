#!/bin/bash
# The lead's measurement of the corrected files (after the two audits): 0006 with the two CHECKs on queue, 0007 with
# column grants on version — as the working tree holds them — through the real chain on a fresh instance; the three
# real texts; the clock run as os_engine.
set -u
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; M="$R/.planning/quick/20261117-temel/stage-0/piece-10/evidence/measure-3"; HM="$R/.planning/quick/20261117-temel/stage-0/piece-10/evidence/hand-measure"
chain() { node "$R/foundation/chain/src/cli.ts" "$@"; }
bench() { node "$R/foundation/bench/src/cli.ts" "$@" 2>/dev/null | tail -1 | sed 's/sysid=[0-9]*/sysid=<n>/'; }
back() { echo "== down: $(bench down)"; echo "== $(bench status)"; echo MEASURE_END; }
trap back EXIT
cd "$R" || exit 1
cp "$R/db/schema/0006-clock.sql" "$R/db/schema/0007-clock-engine.sql" "$M/"
echo "== fresh: $(bench fresh)"
chain inventory > "$M/fresh.inventory.txt" 2>/dev/null
echo "== chain up: $(chain up 2>&1 | tail -1)"
node "$R/foundation/bench/src/cli.ts" logins >/dev/null 2>&1; echo "== logins set: exit $?"
chain snapshot > "$M/real.snapshot.txt" 2>"$M/snapshot.err"; echo "snapshot lines=$(wc -l < "$M/real.snapshot.txt")"
chain outside --before "$M/fresh.inventory.txt" > "$M/real.outside.txt" 2>"$M/outside.err"; echo "outside lines=$(wc -l < "$M/real.outside.txt")"
chain separation > "$M/real.separation.txt" 2>"$M/separation.err"; echo "separation lines=$(wc -l < "$M/real.separation.txt")"
chain rows > "$M/real.rows.txt" 2>"$M/rows.err"; echo "rows lines=$(wc -l < "$M/real.rows.txt")"
echo "== the installer places a queue and a schedule row; os_engine runs the clock, migration off"
node "$HM/q4b-preinstall.mjs" > "$M/preinstall.out" 2>&1; tail -2 "$M/preinstall.out" | cut -c1-300
export P10_MARK="$(grep -o 'p10-b-installer-[0-9]*' "$M/preinstall.out" | head -1)"
node "$HM/q4-run.mjs" b real 100 > "$M/clock-run.out" 2>&1; cat "$M/clock-run.out" | cut -c1-300
