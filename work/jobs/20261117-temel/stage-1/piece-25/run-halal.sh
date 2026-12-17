#!/usr/bin/env bash
# The halal screen's suites on the bench, exactly as the tree stands: run-halal.sh <name of the output> [<paths under foundation/tests>]. One wake for the lead.
R="/home/dxb/DxB Global OS"; O="$R/work/jobs/20261117-temel/stage-1/piece-25/evidence/${1:?name}.out"; shift
[ $# -gt 0 ] || set -- halal/
echo 100 > /proc/self/oom_score_adj 2>/dev/null
[ "$(pnpm -s --dir "$R" foundation:instance status | tail -1)" = "INSTANCE_ABSENT" ] || { echo "NOT_RUN the bench is taken"; exit 2; }
{ git -C "$R" rev-parse HEAD; git -C "$R" status --short -- db foundation; } > "$O"
NO_COLOR=1 pnpm -s --dir "$R" exec vitest run --config foundation/tests/vitest.config.ts "$@" >> "$O" 2>&1; code=$?
grep -E '^ *(Tests|Test Files) ' "$O"; echo "instance: $(pnpm -s --dir "$R" foundation:instance status | tail -1)"; echo "exit=$code"; exit $code
