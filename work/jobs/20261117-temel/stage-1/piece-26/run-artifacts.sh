#!/usr/bin/env bash
# Piece 26's suites on the bench, exactly as the tree stands: run-artifacts.sh <name of the output> [<paths under foundation/tests>]. One wake for the lead.
# TREE=<a copy> runs them there; the output stands here all the same.
H="/home/dxb/DxB Global OS"; R="${TREE:-$H}"; O="$H/work/jobs/20261117-temel/stage-1/piece-26/evidence/${1:?name}.out"; shift
[ $# -gt 0 ] || set -- artifacts/
echo 100 > /proc/self/oom_score_adj 2>/dev/null
[ "$(pnpm -s --dir "$R" foundation:instance status | tail -1)" = "INSTANCE_ABSENT" ] || { echo "NOT_RUN the bench is taken"; exit 2; }
{ echo "tree=$R"; git -C "$R" rev-parse HEAD; git -C "$R" status --short -- db foundation; } > "$O"
s=$(date +%s)
NO_COLOR=1 pnpm -s --dir "$R" exec vitest run --config foundation/tests/vitest.config.ts "$@" >> "$O" 2>&1; code=$?
grep -E '^ *(Tests|Test Files) ' "$O"; echo "seconds=$(( $(date +%s) - s ))" | tee -a "$O"
echo "instance: $(pnpm -s --dir "$R" foundation:instance status | tail -1)"; echo "exit=$code"; exit $code
