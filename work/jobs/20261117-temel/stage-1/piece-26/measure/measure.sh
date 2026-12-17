#!/usr/bin/env bash
# One measurement file on the bench: measure.sh a|b|c. The fixture raises the instance and removes it at the end.
R="/home/dxb/DxB Global OS"; L="$(dirname "$(readlink -f "$0")")"; F="${1:?a, b or c}"
echo 100 > /proc/self/oom_score_adj 2>/dev/null
[ "$(pnpm -s --dir "$R" foundation:instance status | tail -1)" = "INSTANCE_ABSENT" ] || { echo "NOT_RUN the bench is taken"; exit 2; }
echo "### file $F $(date -u +%FT%TZ)" >> "$L/measured.txt"
MEASURE_FILE="$F.test.ts" NO_COLOR=1 timeout 200 pnpm -s --dir "$R" exec vitest run --config "$L/vitest.config.ts" > "$L/$F.out" 2>&1; x=$?
[ "$(pnpm -s --dir "$R" foundation:instance status | tail -1)" = "INSTANCE_ABSENT" ] || pnpm -s --dir "$R" foundation:instance down | tail -1
grep -E '^ *(Tests|✓|×|FAIL)' "$L/$F.out" | head -20
echo "exit=$x bench=$(pnpm -s --dir "$R" foundation:instance status | tail -1)"; exit $x
