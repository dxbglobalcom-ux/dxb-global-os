#!/usr/bin/env bash
# Piece 20: the law's cases on a fresh instance, the files of the tree. One wake for the lead; its last line is the verdict.
R="/home/dxb/DxB Global OS"; O="$R/work/jobs/20261117-temel/stage-1/piece-20/evidence/law-run.out"
echo 100 > /proc/self/oom_score_adj 2>/dev/null
[ "$(pnpm -s --dir "$R" foundation:instance status | tail -1)" = "INSTANCE_ABSENT" ] || { echo "LAW_NOT_RUN the bench is taken"; exit 2; }
NO_COLOR=1 pnpm -s --dir "$R" exec vitest run --config foundation/tests/vitest.config.ts law > "$O" 2>&1; code=$?
echo "instance: $(pnpm -s --dir "$R" foundation:instance status | tail -1)"
grep -E '^ *(Tests|Test Files) ' "$O"
echo "LAW exit=$code"; exit $code
