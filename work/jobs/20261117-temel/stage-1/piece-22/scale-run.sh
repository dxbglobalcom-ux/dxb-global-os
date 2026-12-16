#!/usr/bin/env bash
# Contract §3: the true doors on a desk of 200,000 entries: scale-run.sh <name>. Writes evidence/<name>.table and .out; asserts nothing.
R="/home/dxb/DxB Global OS"; J="$R/work/jobs/20261117-temel/stage-1/piece-22/evidence"; N="${1:?name}"; D="$R/foundation/tests/scale-of-the-desk"
echo 100 > /proc/self/oom_score_adj 2>/dev/null
[ "$(pnpm -s --dir "$R" foundation:instance status | tail -1)" = "INSTANCE_ABSENT" ] || { echo "NOT_RUN the bench is taken"; exit 2; }
mkdir "$D" || exit 2; trap 'rm -f "$D/scale.test.ts"; rmdir "$D"' EXIT
cp "$J/scale.test.ts.txt" "$D/scale.test.ts"
SCALE_OUT="$J/$N.table" NO_COLOR=1 pnpm -s --dir "$R" exec vitest run --config foundation/tests/vitest.config.ts scale-of-the-desk/ > "$J/$N.out" 2>&1; c=$?
echo "instance: $(pnpm -s --dir "$R" foundation:instance status | tail -1)"; echo "SCALE exit=$c"; exit $c
